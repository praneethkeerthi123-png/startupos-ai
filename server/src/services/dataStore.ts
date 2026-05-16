import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { AIHistoryType, TaskPriority, TaskStatus, taskPriorities, taskStatuses } from "../constants.js";
import { AIHistory } from "../models/AIHistory.js";
import { PendingWorkspace } from "../models/PendingWorkspace.js";
import { Task } from "../models/Task.js";
import { TeamMember } from "../models/TeamMember.js";
import { User } from "../models/User.js";

type StoreMode = "local" | "mongo";

export interface PublicUser {
  _id: string;
  name: string;
  email: string;
  companyName: string;
  role: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserRecord extends PublicUser {
  passwordHash: string;
}

export interface TeamMemberRecord {
  _id: string;
  owner: string;
  name: string;
  email: string;
  role: string;
  department: string;
  avatarColor: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskRecord {
  _id: string;
  owner: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  assignedTo?: TeamMemberRecord;
  source: "manual" | "ai";
  createdAt: string;
  updatedAt: string;
}

export interface AIHistoryRecord {
  _id: string;
  owner: string;
  type: AIHistoryType;
  input: unknown;
  output: unknown;
  metadata?: {
    model?: string;
    demoMode?: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface PendingWorkspaceRecord {
  _id: string;
  provider: "local" | "stripe";
  sessionId: string;
  checkoutUrl: string;
  status: "pending" | "paid" | "completed" | "expired";
  amount: number;
  currency: string;
  user: {
    name: string;
    email: string;
    passwordHash: string;
    companyName: string;
    role: string;
  };
  createdUserId?: string;
  createdAt: string;
  updatedAt: string;
}

interface LocalTaskRecord extends Omit<TaskRecord, "assignedTo"> {
  assignedTo?: string;
}

interface LocalDb {
  users: UserRecord[];
  teamMembers: TeamMemberRecord[];
  tasks: LocalTaskRecord[];
  aiHistory: AIHistoryRecord[];
  pendingWorkspaces: PendingWorkspaceRecord[];
}

const localDbPath = path.resolve(process.cwd(), "data/startupos-ai.local.json");
let mode: StoreMode = "local";
let cache: LocalDb | null = null;

function now() {
  return new Date().toISOString();
}

function createId() {
  return crypto.randomUUID();
}

function publicUser(user: UserRecord): PublicUser {
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

function normalizeDate(value?: string | Date | null) {
  if (!value) {
    return undefined;
  }

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function serializeUser(doc: any): PublicUser {
  const value = doc.toJSON ? doc.toJSON() : doc;
  return {
    _id: String(value._id),
    name: value.name,
    email: value.email,
    companyName: value.companyName,
    role: value.role,
    createdAt: value.createdAt ? new Date(value.createdAt).toISOString() : undefined,
    updatedAt: value.updatedAt ? new Date(value.updatedAt).toISOString() : undefined
  };
}

function serializeUserWithPassword(doc: any): UserRecord {
  const value = doc.toObject ? doc.toObject() : doc;
  return {
    _id: String(value._id),
    name: value.name,
    email: value.email,
    passwordHash: value.passwordHash,
    companyName: value.companyName,
    role: value.role,
    createdAt: value.createdAt ? new Date(value.createdAt).toISOString() : undefined,
    updatedAt: value.updatedAt ? new Date(value.updatedAt).toISOString() : undefined
  };
}

function serializeMember(doc: any): TeamMemberRecord {
  const value = doc.toJSON ? doc.toJSON() : doc;
  return {
    _id: String(value._id),
    owner: String(value.owner),
    name: value.name,
    email: value.email,
    role: value.role,
    department: value.department,
    avatarColor: value.avatarColor,
    createdAt: new Date(value.createdAt ?? Date.now()).toISOString(),
    updatedAt: new Date(value.updatedAt ?? Date.now()).toISOString()
  };
}

function serializeTask(doc: any): TaskRecord {
  const value = doc.toJSON ? doc.toJSON() : doc;
  return {
    _id: String(value._id),
    owner: String(value.owner),
    title: value.title,
    description: value.description ?? "",
    status: value.status,
    priority: value.priority,
    dueDate: normalizeDate(value.dueDate),
    assignedTo: value.assignedTo && typeof value.assignedTo === "object" ? serializeMember(value.assignedTo) : undefined,
    source: value.source ?? "manual",
    createdAt: new Date(value.createdAt ?? Date.now()).toISOString(),
    updatedAt: new Date(value.updatedAt ?? Date.now()).toISOString()
  };
}

function serializeHistory(doc: any): AIHistoryRecord {
  const value = doc.toJSON ? doc.toJSON() : doc;
  return {
    _id: String(value._id),
    owner: String(value.owner),
    type: value.type,
    input: value.input,
    output: value.output,
    metadata: value.metadata,
    createdAt: new Date(value.createdAt ?? Date.now()).toISOString(),
    updatedAt: new Date(value.updatedAt ?? Date.now()).toISOString()
  };
}

function serializePendingWorkspace(doc: any): PendingWorkspaceRecord {
  const value = doc.toJSON ? doc.toJSON() : doc;
  return {
    _id: String(value._id),
    provider: value.provider,
    sessionId: value.sessionId,
    checkoutUrl: value.checkoutUrl,
    status: value.status,
    amount: value.amount,
    currency: value.currency,
    user: {
      name: value.user.name,
      email: value.user.email,
      passwordHash: value.user.passwordHash,
      companyName: value.user.companyName,
      role: value.user.role
    },
    createdUserId: value.createdUserId,
    createdAt: new Date(value.createdAt ?? Date.now()).toISOString(),
    updatedAt: new Date(value.updatedAt ?? Date.now()).toISOString()
  };
}

function normalizeLocalDb(db: LocalDb): LocalDb {
  db.pendingWorkspaces ??= [];
  return db;
}

async function ensureLocalDb() {
  if (cache) {
    return cache;
  }

  await fs.mkdir(path.dirname(localDbPath), { recursive: true });

  try {
    const file = await fs.readFile(localDbPath, "utf-8");
    cache = normalizeLocalDb(JSON.parse(file) as LocalDb);
  } catch {
    cache = {
      users: [],
      teamMembers: [],
      tasks: [],
      aiHistory: [],
      pendingWorkspaces: []
    };
    await writeLocalDb(cache);
  }

  return cache;
}

async function writeLocalDb(db: LocalDb) {
  cache = db;
  await fs.writeFile(localDbPath, `${JSON.stringify(db, null, 2)}\n`);
}

function hydrateTask(task: LocalTaskRecord, db: LocalDb): TaskRecord {
  return {
    ...task,
    assignedTo: task.assignedTo ? db.teamMembers.find((member) => member._id === task.assignedTo) : undefined
  };
}

export function setStoreMode(nextMode: StoreMode) {
  mode = nextMode;
}

export function getStoreMode() {
  return mode;
}

export async function initializeLocalStore() {
  await ensureLocalDb();
}

export async function findUserByEmail(email: string) {
  if (mode === "mongo") {
    const user = await User.findOne({ email: email.toLowerCase() });
    return user ? serializeUserWithPassword(user) : null;
  }

  const db = await ensureLocalDb();
  return db.users.find((user) => user.email === email.toLowerCase()) ?? null;
}

export async function findUserById(id: string) {
  if (mode === "mongo") {
    const user = await User.findById(id);
    return user ? serializeUser(user) : null;
  }

  const db = await ensureLocalDb();
  const user = db.users.find((item) => item._id === id);
  return user ? publicUser(user) : null;
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  companyName: string;
  role: string;
}) {
  if (mode === "mongo") {
    const user = await User.create(input);
    return serializeUser(user);
  }

  const db = await ensureLocalDb();
  const timestamp = now();
  const user: UserRecord = {
    _id: createId(),
    ...input,
    email: input.email.toLowerCase(),
    createdAt: timestamp,
    updatedAt: timestamp
  };
  db.users.push(user);
  await writeLocalDb(db);
  return publicUser(user);
}

export async function listTasks(owner: string) {
  if (mode === "mongo") {
    const tasks = await Task.find({ owner }).populate("assignedTo").sort({ createdAt: -1 });
    return tasks.map(serializeTask);
  }

  const db = await ensureLocalDb();
  return db.tasks
    .filter((task) => task.owner === owner)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((task) => hydrateTask(task, db));
}

export async function createTask(input: {
  owner: string;
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | Date | null;
  assignedTo?: string;
  source?: "manual" | "ai";
}) {
  if (mode === "mongo") {
    const task = await Task.create({
      ...input,
      dueDate: normalizeDate(input.dueDate)
    });
    const populated = await task.populate("assignedTo");
    return serializeTask(populated);
  }

  const db = await ensureLocalDb();
  const timestamp = now();
  const task: LocalTaskRecord = {
    _id: createId(),
    owner: input.owner,
    title: input.title,
    description: input.description ?? "",
    status: input.status && taskStatuses.includes(input.status) ? input.status : "Todo",
    priority: input.priority && taskPriorities.includes(input.priority) ? input.priority : "Medium",
    dueDate: normalizeDate(input.dueDate),
    assignedTo: input.assignedTo,
    source: input.source ?? "manual",
    createdAt: timestamp,
    updatedAt: timestamp
  };
  db.tasks.push(task);
  await writeLocalDb(db);
  return hydrateTask(task, db);
}

export async function updateTask(
  owner: string,
  id: string,
  input: Partial<{
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string | Date | null;
    assignedTo: string;
    source: "manual" | "ai";
  }>
) {
  if (mode === "mongo") {
    const task = await Task.findOneAndUpdate(
      { _id: id, owner },
      {
        ...input,
        dueDate: "dueDate" in input ? normalizeDate(input.dueDate) : undefined
      },
      { new: true, runValidators: true }
    ).populate("assignedTo");

    return task ? serializeTask(task) : null;
  }

  const db = await ensureLocalDb();
  const index = db.tasks.findIndex((task) => task._id === id && task.owner === owner);

  if (index === -1) {
    return null;
  }

  const current = db.tasks[index]!;
  const next: LocalTaskRecord = {
    ...current,
    ...input,
    dueDate: "dueDate" in input ? normalizeDate(input.dueDate) : current.dueDate,
    updatedAt: now()
  };
  db.tasks[index] = next;
  await writeLocalDb(db);
  return hydrateTask(next, db);
}

export async function deleteTask(owner: string, id: string) {
  if (mode === "mongo") {
    const task = await Task.findOneAndDelete({ _id: id, owner });
    return Boolean(task);
  }

  const db = await ensureLocalDb();
  const before = db.tasks.length;
  db.tasks = db.tasks.filter((task) => !(task._id === id && task.owner === owner));
  await writeLocalDb(db);
  return db.tasks.length !== before;
}

export async function listTeamMembers(owner: string) {
  if (mode === "mongo") {
    const members = await TeamMember.find({ owner }).sort({ createdAt: -1 });
    return members.map(serializeMember);
  }

  const db = await ensureLocalDb();
  return db.teamMembers
    .filter((member) => member.owner === owner)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createTeamMember(input: Omit<TeamMemberRecord, "_id" | "createdAt" | "updatedAt">) {
  if (mode === "mongo") {
    const member = await TeamMember.create(input);
    return serializeMember(member);
  }

  const db = await ensureLocalDb();
  const duplicate = db.teamMembers.some(
    (member) => member.owner === input.owner && member.email === input.email.toLowerCase()
  );

  if (duplicate) {
    return null;
  }

  const timestamp = now();
  const member: TeamMemberRecord = {
    _id: createId(),
    ...input,
    email: input.email.toLowerCase(),
    createdAt: timestamp,
    updatedAt: timestamp
  };
  db.teamMembers.push(member);
  await writeLocalDb(db);
  return member;
}

export async function updateTeamMember(owner: string, id: string, input: Partial<TeamMemberRecord>) {
  if (mode === "mongo") {
    const member = await TeamMember.findOneAndUpdate({ _id: id, owner }, input, {
      new: true,
      runValidators: true
    });
    return member ? serializeMember(member) : null;
  }

  const db = await ensureLocalDb();
  const index = db.teamMembers.findIndex((member) => member._id === id && member.owner === owner);

  if (index === -1) {
    return null;
  }

  const next = {
    ...db.teamMembers[index]!,
    ...input,
    updatedAt: now()
  };
  db.teamMembers[index] = next;
  await writeLocalDb(db);
  return next;
}

export async function deleteTeamMember(owner: string, id: string) {
  if (mode === "mongo") {
    const member = await TeamMember.findOneAndDelete({ _id: id, owner });
    return Boolean(member);
  }

  const db = await ensureLocalDb();
  const before = db.teamMembers.length;
  db.teamMembers = db.teamMembers.filter((member) => !(member._id === id && member.owner === owner));
  db.tasks = db.tasks.map((task) => (task.assignedTo === id ? { ...task, assignedTo: undefined } : task));
  await writeLocalDb(db);
  return db.teamMembers.length !== before;
}

export async function createPendingWorkspace(
  input: Omit<PendingWorkspaceRecord, "_id" | "createdAt" | "updatedAt" | "status"> & {
    status?: PendingWorkspaceRecord["status"];
  }
) {
  if (mode === "mongo") {
    const pendingWorkspace = await PendingWorkspace.create({
      ...input,
      status: input.status ?? "pending"
    });
    return serializePendingWorkspace(pendingWorkspace);
  }

  const db = await ensureLocalDb();
  const timestamp = now();
  const pendingWorkspace: PendingWorkspaceRecord = {
    _id: createId(),
    ...input,
    status: input.status ?? "pending",
    createdAt: timestamp,
    updatedAt: timestamp
  };
  db.pendingWorkspaces.push(pendingWorkspace);
  await writeLocalDb(db);
  return pendingWorkspace;
}

export async function findPendingWorkspaceBySession(sessionId: string) {
  if (mode === "mongo") {
    const pendingWorkspace = await PendingWorkspace.findOne({ sessionId });
    return pendingWorkspace ? serializePendingWorkspace(pendingWorkspace) : null;
  }

  const db = await ensureLocalDb();
  return db.pendingWorkspaces.find((pendingWorkspace) => pendingWorkspace.sessionId === sessionId) ?? null;
}

export async function updatePendingWorkspace(
  sessionId: string,
  input: Partial<Pick<PendingWorkspaceRecord, "checkoutUrl" | "createdUserId" | "status">>
) {
  if (mode === "mongo") {
    const pendingWorkspace = await PendingWorkspace.findOneAndUpdate(
      { sessionId },
      input,
      { new: true, runValidators: true }
    );
    return pendingWorkspace ? serializePendingWorkspace(pendingWorkspace) : null;
  }

  const db = await ensureLocalDb();
  const index = db.pendingWorkspaces.findIndex((pendingWorkspace) => pendingWorkspace.sessionId === sessionId);

  if (index === -1) {
    return null;
  }

  const next: PendingWorkspaceRecord = {
    ...db.pendingWorkspaces[index]!,
    ...input,
    updatedAt: now()
  };
  db.pendingWorkspaces[index] = next;
  await writeLocalDb(db);
  return next;
}

export async function createAIHistory(input: {
  owner: string;
  type: AIHistoryType;
  input: unknown;
  output: unknown;
  metadata?: AIHistoryRecord["metadata"];
}) {
  if (mode === "mongo") {
    const history = await AIHistory.create(input);
    return serializeHistory(history);
  }

  const db = await ensureLocalDb();
  const timestamp = now();
  const history: AIHistoryRecord = {
    _id: createId(),
    owner: input.owner,
    type: input.type,
    input: input.input,
    output: input.output,
    metadata: input.metadata,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  db.aiHistory.push(history);
  await writeLocalDb(db);
  return history;
}

export async function listAIHistory(owner: string) {
  if (mode === "mongo") {
    const history = await AIHistory.find({ owner }).sort({ createdAt: -1 }).limit(30);
    return history.map(serializeHistory);
  }

  const db = await ensureLocalDb();
  return db.aiHistory
    .filter((history) => history.owner === owner)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 30);
}
