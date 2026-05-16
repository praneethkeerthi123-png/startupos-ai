export type TaskStatus = "Todo" | "In Progress" | "Review" | "Done";
export type TaskPriority = "Low" | "Medium" | "High" | "Urgent";

export interface User {
  _id: string;
  name: string;
  email: string;
  companyName: string;
  role: string;
}

export interface TeamMember {
  _id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  avatarColor: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  assignedTo?: TeamMember;
  source: "manual" | "ai";
  createdAt: string;
  updatedAt: string;
}

export interface MeetingSummary {
  summary: string;
  decisions: string[];
  actionItems: Array<{
    task: string;
    owner?: string;
    priority?: TaskPriority | string;
    deadline?: string;
  }>;
  blockers: string[];
}

export interface ExtractedTasks {
  tasks: Array<{
    title: string;
    description: string;
    priority: TaskPriority;
    deadline?: string;
  }>;
}

export interface GeneratedEmail {
  subject: string;
  body: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface Analytics {
  metrics: {
    totalTasks: number;
    completedTasks: number;
    inFlightTasks: number;
    completionRate: number;
    teamMembers: number;
  };
  statusDistribution: Array<{ status: TaskStatus; count: number }>;
  priorityDistribution: Array<{ priority: TaskPriority; count: number }>;
  taskCompletion: Array<{ date: string; completed: number }>;
  teamProductivity: Array<{ name: string; completed: number; active: number }>;
}

export interface AIHistoryItem {
  _id: string;
  type: "meeting_summary" | "task_extract" | "email" | "chat";
  input: unknown;
  output: unknown;
  metadata?: {
    model?: string;
    demoMode?: boolean;
  };
  createdAt: string;
}

export interface WorkspaceBrief {
  healthScore: number;
  completionRate: number;
  focus: string;
  risks: string[];
  recommendations: string[];
  topPriorities: Array<{
    id: string;
    title: string;
    priority: TaskPriority;
    status: TaskStatus;
    assignee: string;
  }>;
  statusPulse: Array<{ status: TaskStatus; count: number }>;
  generatedAt: string;
}
