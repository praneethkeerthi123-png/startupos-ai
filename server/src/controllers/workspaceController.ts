import { addDays, isBefore, startOfDay } from "date-fns";
import { taskStatuses, type TaskPriority } from "../constants.js";
import {
  createAIHistory,
  createTask,
  createTeamMember,
  listAIHistory,
  listTasks,
  listTeamMembers
} from "../services/dataStore.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function scorePriority(priority: TaskPriority) {
  const scores: Record<TaskPriority, number> = {
    Low: 1,
    Medium: 2,
    High: 3,
    Urgent: 4
  };

  return scores[priority];
}

export const getWorkspaceBrief = asyncHandler(async (req, res) => {
  const owner = req.user!._id;
  const [tasks, members, history] = await Promise.all([
    listTasks(owner),
    listTeamMembers(owner),
    listAIHistory(owner)
  ]);

  const openTasks = tasks.filter((task) => task.status !== "Done");
  const completedTasks = tasks.filter((task) => task.status === "Done");
  const urgentTasks = openTasks.filter((task) => task.priority === "Urgent" || task.priority === "High");
  const today = startOfDay(new Date());
  const overdueTasks = openTasks.filter((task) => task.dueDate && isBefore(new Date(task.dueDate), today));
  const nextSevenDays = addDays(today, 7);
  const dueSoonTasks = openTasks.filter(
    (task) => task.dueDate && !isBefore(new Date(task.dueDate), today) && isBefore(new Date(task.dueDate), nextSevenDays)
  );
  const completionRate = tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  const coverage = members.length ? Math.round((tasks.filter((task) => task.assignedTo).length / Math.max(tasks.length, 1)) * 100) : 0;
  const riskPenalty = overdueTasks.length * 8 + urgentTasks.length * 4 + Math.max(0, 55 - coverage) / 3;
  const healthScore = Math.max(42, Math.min(98, Math.round(72 + completionRate / 4 + members.length * 2 - riskPenalty)));

  const topPriorities = [...openTasks]
    .sort((a, b) => scorePriority(b.priority) - scorePriority(a.priority))
    .slice(0, 4)
    .map((task) => ({
      id: task._id,
      title: task.title,
      priority: task.priority,
      status: task.status,
      assignee: task.assignedTo?.name ?? "Unassigned"
    }));

  const risks = [
    overdueTasks.length ? `${overdueTasks.length} overdue task${overdueTasks.length === 1 ? "" : "s"} need owner attention.` : "",
    urgentTasks.length ? `${urgentTasks.length} high-priority open task${urgentTasks.length === 1 ? "" : "s"} are competing for focus.` : "",
    coverage < 60 && tasks.length ? "Task ownership coverage is low. Assign owners to keep accountability sharp." : "",
    !members.length ? "No team members added yet. Add the core operating team to unlock productivity analytics." : ""
  ].filter(Boolean);

  const recommendations = [
    overdueTasks.length ? "Clear overdue work before adding new sprint scope." : "Keep the current sprint scope tight and visible.",
    urgentTasks.length > 3 ? "Move urgent work through review daily until the queue is below three items." : "Review high-priority work twice per week.",
    coverage < 80 && tasks.length ? "Assign owners to unowned tasks from the task board." : "Use the AI extractor after meetings to keep follow-ups structured.",
    history.length ? "Review saved AI outputs in Settings and convert useful items into tasks." : "Run the meeting summarizer or email generator to start building AI history."
  ];

  const statusPulse = taskStatuses.map((status) => ({
    status,
    count: tasks.filter((task) => task.status === status).length
  }));

  res.json({
    healthScore,
    completionRate,
    focus: topPriorities[0]?.title ?? "Create the first execution task",
    risks,
    recommendations,
    topPriorities,
    statusPulse,
    generatedAt: new Date().toISOString()
  });
});

export const seedWorkspace = asyncHandler(async (req, res) => {
  const owner = req.user!._id;
  const [existingTasks, existingMembers] = await Promise.all([listTasks(owner), listTeamMembers(owner)]);

  if (existingTasks.length >= 5 && existingMembers.length >= 3) {
    res.json({
      seeded: false,
      message: "Workspace already has rich demo data",
      tasksCreated: 0,
      membersCreated: 0
    });
    return;
  }

  const colors = ["#38bdf8", "#34d399", "#f59e0b", "#f472b6"];
  const memberSeeds = [
    ["Maya Chen", "maya@demo.startupos", "Product Lead", "Product"],
    ["Leo Grant", "leo@demo.startupos", "Engineering Lead", "Engineering"],
    ["Nora Shah", "nora@demo.startupos", "Growth Lead", "Growth"],
    ["Iris Cole", "iris@demo.startupos", "Design Lead", "Design"]
  ] as const;

  const createdMembers = [];
  for (const [index, member] of memberSeeds.entries()) {
    const created = await createTeamMember({
      owner,
      name: member[0],
      email: member[1],
      role: member[2],
      department: member[3],
      avatarColor: colors[index]!
    });

    if (created) {
      createdMembers.push(created);
    }
  }

  const members = await listTeamMembers(owner);
  const assignee = (index: number) => members[index % Math.max(members.length, 1)]?._id;
  const taskSeeds = [
    ["Ship activation checklist", "Launch the onboarding checklist and instrument the first activation milestone.", "In Progress", "Urgent", 2],
    ["Interview five beta customers", "Capture friction points from onboarding and pricing conversations.", "Todo", "High", 4],
    ["Prepare investor update", "Summarize traction, runway, product velocity, and next asks.", "Review", "High", 1],
    ["Create lifecycle email sequence", "Draft onboarding, activation, and reactivation emails for the beta cohort.", "Todo", "Medium", 6],
    ["Instrument dashboard metrics", "Track activation, retention, task completion, and weekly team velocity.", "In Progress", "High", 5],
    ["Polish pricing page narrative", "Tighten hero copy, proof points, and plan comparison.", "Done", "Medium", -1]
  ] as const;

  const createdTasks = [];
  if (existingTasks.length < 5) {
    for (const [index, task] of taskSeeds.entries()) {
      const created = await createTask({
        owner,
        title: task[0],
        description: task[1],
        status: task[2],
        priority: task[3],
        dueDate: addDays(new Date(), task[4]).toISOString(),
        assignedTo: assignee(index),
        source: index === 3 ? "ai" : "manual"
      });
      createdTasks.push(created);
    }
  }

  await createAIHistory({
    owner,
    type: "meeting_summary",
    input: { demo: true },
    output: {
      summary: "Demo workspace seeded with sprint priorities, owners, and an operating cadence.",
      decisions: ["Focus on activation", "Send investor update this week"],
      actionItems: [{ task: "Review seeded priorities", owner: "Founder", priority: "High", deadline: "Today" }],
      blockers: []
    },
    metadata: { model: "demo-seed", demoMode: true }
  });

  res.status(201).json({
    seeded: true,
    message: "Demo workspace loaded",
    tasksCreated: createdTasks.length,
    membersCreated: createdMembers.length
  });
});
