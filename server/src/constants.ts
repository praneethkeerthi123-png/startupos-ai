export const taskStatuses = ["Todo", "In Progress", "Review", "Done"] as const;
export const taskPriorities = ["Low", "Medium", "High", "Urgent"] as const;
export const aiHistoryTypes = ["meeting_summary", "task_extract", "email", "chat"] as const;

export type TaskStatus = (typeof taskStatuses)[number];
export type TaskPriority = (typeof taskPriorities)[number];
export type AIHistoryType = (typeof aiHistoryTypes)[number];
