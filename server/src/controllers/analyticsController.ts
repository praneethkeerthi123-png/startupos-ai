import { subDays, startOfDay } from "date-fns";
import { taskPriorities, taskStatuses } from "../constants.js";
import { listTasks, listTeamMembers } from "../services/dataStore.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getAnalytics = asyncHandler(async (req, res) => {
  const owner = req.user!._id;
  const [tasks, members] = await Promise.all([
    listTasks(owner),
    listTeamMembers(owner)
  ]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.status === "Done").length;
  const inFlightTasks = tasks.filter((task) => task.status === "In Progress" || task.status === "Review").length;
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const statusDistribution = taskStatuses.map((status) => ({
    status,
    count: tasks.filter((task) => task.status === status).length
  }));

  const priorityDistribution = taskPriorities.map((priority) => ({
    priority,
    count: tasks.filter((task) => task.priority === priority).length
  }));

  const taskCompletion = Array.from({ length: 7 }).map((_, index) => {
    const date = startOfDay(subDays(new Date(), 6 - index));
    const nextDate = startOfDay(subDays(new Date(), 5 - index));

    return {
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      completed: tasks.filter(
        (task) =>
          task.status === "Done" &&
          new Date(task.updatedAt) >= date &&
          new Date(task.updatedAt) < nextDate
      ).length
    };
  });

  const teamProductivity = members.map((member) => {
    const assigned = tasks.filter((task) => task.assignedTo?._id === member._id);
    const done = assigned.filter((task) => task.status === "Done").length;

    return {
      name: member.name,
      completed: done,
      active: assigned.length - done
    };
  });

  res.json({
    metrics: {
      totalTasks,
      completedTasks,
      inFlightTasks,
      completionRate,
      teamMembers: members.length
    },
    statusDistribution,
    priorityDistribution,
    taskCompletion,
    teamProductivity
  });
});
