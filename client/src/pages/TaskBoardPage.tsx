import { useEffect, useMemo, useState, type FormEvent } from "react";
import { format } from "date-fns";
import {
  CalendarDays,
  Check,
  Edit3,
  Filter,
  Gauge,
  Layers3,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserRound,
  X
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Loader } from "@/components/ui/loader";
import { Page, PageHeader } from "@/components/ui/page";
import { Select } from "@/components/ui/select";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { taskPriorities, taskStatuses } from "@/lib/constants";
import { initials, priorityColor, statusColor } from "@/lib/utils";
import type { Task, TaskPriority, TaskStatus, TeamMember } from "@/types";

interface TaskForm {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assignedTo: string;
}

const emptyForm: TaskForm = {
  title: "",
  description: "",
  status: "Todo",
  priority: "Medium",
  dueDate: "",
  assignedTo: ""
};

function toDateInput(value?: string) {
  if (!value) {
    return "";
  }

  return value.slice(0, 10);
}

export function TaskBoardPage() {
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [form, setForm] = useState<TaskForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "All">("All");
  const [assigneeFilter, setAssigneeFilter] = useState("All");

  async function loadBoard() {
    setLoading(true);

    try {
      const [taskResponse, memberResponse] = await Promise.all([
        api.get<{ tasks: Task[] }>("/tasks"),
        api.get<{ members: TeamMember[] }>("/team-members")
      ]);
      setTasks(taskResponse.tasks);
      setMembers(memberResponse.members);
    } catch (error) {
      toast({
        title: "Could not load board",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBoard();
  }, []);

  const filteredTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesQuery =
        !normalizedQuery ||
        `${task.title} ${task.description} ${task.assignedTo?.name ?? ""}`.toLowerCase().includes(normalizedQuery);
      const matchesPriority = priorityFilter === "All" || task.priority === priorityFilter;
      const matchesAssignee =
        assigneeFilter === "All" ||
        (assigneeFilter === "Unassigned" ? !task.assignedTo : task.assignedTo?._id === assigneeFilter);

      return matchesQuery && matchesPriority && matchesAssignee;
    });
  }, [assigneeFilter, priorityFilter, query, tasks]);

  const columns = useMemo(
    () =>
      taskStatuses.map((status) => ({
        status,
        tasks: filteredTasks.filter((task) => task.status === status)
      })),
    [filteredTasks]
  );

  const completedTasks = tasks.filter((task) => task.status === "Done").length;
  const completion = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const activeFilters = query || priorityFilter !== "All" || assigneeFilter !== "All";
  const urgentOrHigh = tasks.filter((task) => task.priority === "Urgent" || task.priority === "High").length;
  const aiGenerated = tasks.filter((task) => task.source === "ai").length;
  const unassigned = tasks.filter((task) => !task.assignedTo).length;

  const boardStats = [
    { label: "Done", value: completedTasks, helper: "completed", icon: Check },
    { label: "Priority", value: urgentOrHigh, helper: "high impact", icon: Gauge },
    { label: "AI tasks", value: aiGenerated, helper: "extracted", icon: Sparkles },
    { label: "Owners", value: unassigned, helper: "unassigned", icon: UserRound }
  ];

  function clearFilters() {
    setQuery("");
    setPriorityFilter("All");
    setAssigneeFilter("All");
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEdit(task: Task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: toDateInput(task.dueDate),
      assignedTo: task.assignedTo?._id ?? ""
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);

    const payload = {
      ...form,
      dueDate: form.dueDate || undefined,
      assignedTo: form.assignedTo || undefined
    };

    try {
      if (editingId) {
        const response = await api.patch<{ task: Task }>(`/tasks/${editingId}`, payload);
        setTasks((current) => current.map((task) => (task._id === editingId ? response.task : task)));
        toast({ title: "Task updated", description: response.task.title, type: "success" });
      } else {
        const response = await api.post<{ task: Task }>("/tasks", payload);
        setTasks((current) => [response.task, ...current]);
        toast({ title: "Task created", description: response.task.title, type: "success" });
      }

      resetForm();
    } catch (error) {
      toast({
        title: editingId ? "Could not update task" : "Could not create task",
        description: error instanceof Error ? error.message : "Please check the task details.",
        type: "error"
      });
    } finally {
      setSaving(false);
    }
  }

  async function updateTask(task: Task, payload: Partial<Task>) {
    try {
      const response = await api.patch<{ task: Task }>(`/tasks/${task._id}`, payload);
      setTasks((current) => current.map((item) => (item._id === task._id ? response.task : item)));
    } catch (error) {
      toast({
        title: "Task update failed",
        description: error instanceof Error ? error.message : "Try again.",
        type: "error"
      });
    }
  }

  async function deleteTask(task: Task) {
    try {
      await api.delete(`/tasks/${task._id}`);
      setTasks((current) => current.filter((item) => item._id !== task._id));
      toast({ title: "Task deleted", description: task.title, type: "success" });
    } catch (error) {
      toast({
        title: "Delete failed",
        description: error instanceof Error ? error.message : "Try again.",
        type: "error"
      });
    }
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Execution"
        title="Task Board"
        description="Create, edit, prioritize, assign, and move startup work through the delivery pipeline."
      />

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="grid lg:grid-cols-[0.88fr_1.12fr]">
            <div className="border-b border-black/[0.08] p-5 sm:p-6 lg:border-b-0 lg:border-r">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <Layers3 className="h-4 w-4" />
                    Board intelligence
                  </div>
                  <p className="mt-4 text-5xl font-bold text-foreground">{completion}%</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {filteredTasks.length} of {tasks.length} tasks visible
                  </p>
                </div>
                <Button type="button" variant="secondary" onClick={loadBoard}>
                  Refresh
                </Button>
              </div>
              <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-foreground transition-all" style={{ width: `${completion}%` }} />
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <Filter className="h-4 w-4 text-primary" />
                <p className="text-sm font-semibold text-foreground">Focus controls</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-[minmax(13rem,1fr)_10rem_12rem_auto]">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search tasks, notes, owners..."
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value as TaskPriority | "All")}>
                  <option value="All">All priorities</option>
                  {taskPriorities.map((priority) => (
                    <option key={priority}>{priority}</option>
                  ))}
                </Select>
                <Select value={assigneeFilter} onChange={(event) => setAssigneeFilter(event.target.value)}>
                  <option value="All">All owners</option>
                  <option value="Unassigned">Unassigned</option>
                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name}
                    </option>
                  ))}
                </Select>
                <Button type="button" variant="secondary" onClick={clearFilters} disabled={!activeFilters} className="sm:col-span-2 2xl:col-span-1">
                  <X className="h-4 w-4" />
                  Clear
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <section className="min-w-0 space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-foreground">Pipeline lanes</p>
              <p className="mt-1 text-sm text-muted-foreground">A wider, editorial board view with cards grouped by delivery state.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {taskStatuses.map((status) => (
                <Badge key={status} className={statusColor(status)}>
                  {status}
                </Badge>
              ))}
            </div>
          </div>

          {loading ? (
            <Loader className="h-64" label="Loading task board" />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
              {columns.map((column) => (
                <Card key={column.status} className="min-h-[30rem] overflow-hidden bg-white/72">
                  <CardHeader className="flex flex-row items-center justify-between gap-3">
                    <CardTitle className="text-sm">{column.status}</CardTitle>
                    <Badge className={statusColor(column.status)}>{column.tasks.length}</Badge>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {column.tasks.length ? (
                      column.tasks.map((task) => (
                        <div key={task._id} className="rounded-lg border border-black/[0.08] bg-white p-4 shadow-lift">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-semibold text-foreground">{task.title}</p>
                              <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{task.description || "No description"}</p>
                            </div>
                            <div className="flex gap-1">
                              <Button size="icon" variant="ghost" onClick={() => startEdit(task)} aria-label="Edit task">
                                <Edit3 className="h-4 w-4" />
                              </Button>
                              <Button size="icon" variant="ghost" onClick={() => deleteTask(task)} aria-label="Delete task">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            <Badge className={priorityColor(task.priority)}>{task.priority}</Badge>
                            {task.source === "ai" ? <Badge className="border-primary/20 bg-primary/10 text-primary">AI</Badge> : null}
                          </div>

                          <div className="mt-4 grid gap-2">
                            <Select value={task.status} onChange={(event) => updateTask(task, { status: event.target.value as TaskStatus })}>
                              {taskStatuses.map((status) => (
                                <option key={status}>{status}</option>
                              ))}
                            </Select>
                            <Select value={task.priority} onChange={(event) => updateTask(task, { priority: event.target.value as TaskPriority })}>
                              {taskPriorities.map((priority) => (
                                <option key={priority}>{priority}</option>
                              ))}
                            </Select>
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                            <div className="flex min-w-0 items-center gap-2">
                              {task.assignedTo ? (
                                <>
                                  <span
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white"
                                    style={{ backgroundColor: task.assignedTo.avatarColor }}
                                  >
                                    {initials(task.assignedTo.name)}
                                  </span>
                                  <span className="truncate">{task.assignedTo.name}</span>
                                </>
                              ) : (
                                <span>Unassigned</span>
                              )}
                            </div>
                            {task.dueDate ? (
                              <span className="flex shrink-0 items-center gap-1">
                                <CalendarDays className="h-3.5 w-3.5" />
                                {format(new Date(task.dueDate), "MMM d")}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      ))
                    ) : (
                      <EmptyState icon={Check} title="No cards" description="Tasks moved here will appear in this lane." className="p-6" />
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <aside className="order-first space-y-4 xl:order-none xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader>
              <CardTitle>{editingId ? "Edit task" : "Create task"}</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-3" onSubmit={handleSubmit}>
                <Input
                  placeholder="Task title"
                  value={form.title}
                  onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                  required
                />
                <Input
                  placeholder="Short description"
                  value={form.description}
                  onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                />
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                  <Select
                    value={form.status}
                    onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as TaskStatus }))}
                  >
                    {taskStatuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </Select>
                  <Select
                    value={form.priority}
                    onChange={(event) => setForm((current) => ({ ...current, priority: event.target.value as TaskPriority }))}
                  >
                    {taskPriorities.map((priority) => (
                      <option key={priority}>{priority}</option>
                    ))}
                  </Select>
                  <Select
                    value={form.assignedTo}
                    onChange={(event) => setForm((current) => ({ ...current, assignedTo: event.target.value }))}
                  >
                    <option value="">Unassigned</option>
                    {members.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name}
                      </option>
                    ))}
                  </Select>
                  <Input
                    type="date"
                    value={form.dueDate}
                    onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))}
                  />
                </div>
                <Button className="w-full" disabled={saving}>
                  {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {saving ? "Saving..." : editingId ? "Update task" : "Create task"}
                </Button>
                {editingId ? (
                  <Button type="button" variant="ghost" onClick={resetForm} className="w-full">
                    Cancel edit
                  </Button>
                ) : null}
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Board health</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              {boardStats.map((stat) => (
                <div key={stat.label} className="flex items-center justify-between rounded-lg border border-black/[0.08] bg-white p-3 shadow-lift">
                  <div>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <p className="mt-1 text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.helper}</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted text-foreground">
                    <stat.icon className="h-4 w-4" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </Page>
  );
}
