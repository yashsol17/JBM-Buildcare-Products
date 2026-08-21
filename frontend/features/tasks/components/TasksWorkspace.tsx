"use client";

import { useEffect, useState } from "react";
import { Check, Plus, Repeat, Trash2 } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { listStaff } from "@/features/staff/api/staff.api";
import { StaffUser } from "@/features/staff/types/staff.types";
import { createTask, deleteTask, listTasks, updateTask } from "../api/tasks.api";
import { Task, TaskStatus } from "../types/task.types";

interface TasksWorkspaceProps {
  isAdmin: boolean;
}

type StatusFilter = "ALL" | TaskStatus;

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const startOfTomorrow = () => {
  const d = startOfToday();
  d.setDate(d.getDate() + 1);
  return d;
};

export default function TasksWorkspace({ isAdmin }: TasksWorkspaceProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("PENDING");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [staff, setStaff] = useState<StaffUser[]>([]);

  const refresh = () => {
    setLoading(true);
    listTasks({
      status: statusFilter === "ALL" ? undefined : statusFilter,
      overdueOnly: overdueOnly || undefined,
      limit: 200,
    })
      .then((res) => setTasks(res.data.tasks))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load tasks"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timeout = setTimeout(refresh, 0);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, overdueOnly]);

  useEffect(() => {
    if (!isAdmin) return;
    listStaff()
      .then((res) => setStaff(res.data.users.filter((u) => u.role === "MANAGER" && u.isActive)))
      .catch(() => setStaff([]));
  }, [isAdmin]);

  const handleToggleDone = async (task: Task) => {
    setError(null);
    const nextStatus = task.status === "DONE" ? "PENDING" : "DONE";

    // Applied immediately — either flips in place, or drops out of the list
    // right away if it no longer matches the active filter — then confirmed
    // or rolled back once the request resolves.
    setTasks((prev) =>
      statusFilter === "ALL"
        ? prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
        : prev.filter((t) => t.id !== task.id)
    );

    try {
      const res = await updateTask(task.id, { status: nextStatus });
      setTasks((prev) =>
        statusFilter === "ALL" ? prev.map((t) => (t.id === task.id ? res.data.task : t)) : prev
      );
      if (statusFilter !== "ALL") refresh();
    } catch (err) {
      setTasks((prev) =>
        statusFilter === "ALL" ? prev.map((t) => (t.id === task.id ? task : t)) : [...prev, task]
      );
      setError(err instanceof ApiError ? err.message : "Could not update task");
    }
  };

  const handleDelete = async (task: Task) => {
    try {
      await deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete task");
    }
  };

  const today = startOfToday();
  const tomorrow = startOfTomorrow();
  const bucketOf = (task: Task) => {
    if (task.status === "DONE") return "done";
    const due = new Date(task.dueDate);
    if (due < today) return "overdue";
    if (due < tomorrow) return "today";
    return "upcoming";
  };

  const bucketStyles: Record<string, string> = {
    overdue: "border-l-4 border-destructive bg-destructive/5",
    today: "border-l-4 border-amber-400 bg-amber-50",
    upcoming: "border-l-4 border-transparent",
    done: "border-l-4 border-transparent opacity-60",
  };

  return (
    <Card className="rounded-2xl border border-slate-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-700">
            {isAdmin ? "All Tasks" : "My Tasks"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? "Follow-ups and to-dos across every Sales Manager."
              : "Your follow-ups and to-dos for today and beyond."}
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
        >
          <Plus className="mr-1.5 h-4 w-4" /> Add Task
        </Button>
      </div>

      {showAddForm && (
        <AddTaskForm
          isAdmin={isAdmin}
          staff={staff}
          onCancel={() => setShowAddForm(false)}
          onCreated={() => {
            setShowAddForm(false);
            refresh();
          }}
        />
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
        >
          <option value="PENDING">Pending</option>
          <option value="DONE">Done</option>
          <option value="ALL">All</option>
        </select>
        <label className="flex items-center gap-1.5 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={overdueOnly}
            onChange={(e) => setOverdueOnly(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300"
          />
          Overdue only
        </label>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4 space-y-2">
        {loading ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : tasks.length === 0 ? (
          <p className="text-sm text-slate-400">No tasks match this filter.</p>
        ) : (
          tasks.map((task) => {
            const bucket = bucketOf(task);
            return (
              <div
                key={task.id}
                className={`flex items-start gap-3 rounded-lg px-4 py-3 ${bucketStyles[bucket]}`}
              >
                <button
                  type="button"
                  onClick={() => handleToggleDone(task)}
                  aria-label={task.status === "DONE" ? "Mark as pending" : "Mark as done"}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    task.status === "DONE"
                      ? "border-green-500 bg-green-500 text-white"
                      : "border-slate-300 hover:border-[#214B8F]"
                  }`}
                >
                  {task.status === "DONE" && <Check className="h-3.5 w-3.5" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium text-slate-800 ${
                      task.status === "DONE" ? "line-through text-slate-400" : ""
                    }`}
                  >
                    {task.title}
                    {task.recurrenceDays && (
                      <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-normal text-slate-500">
                        <Repeat className="h-3 w-3" /> every {task.recurrenceDays}d
                      </span>
                    )}
                  </p>
                  {task.description && (
                    <p className="mt-0.5 text-xs text-slate-500">{task.description}</p>
                  )}
                  <p className="mt-1 text-xs text-slate-400">
                    Due {new Date(task.dueDate).toLocaleDateString()}
                    {task.lead && ` · Lead: ${task.lead.name}`}
                    {task.customer && ` · Customer: ${task.customer.firstName} ${task.customer.lastName}`}
                    {isAdmin && ` · ${task.assignedTo.firstName} ${task.assignedTo.lastName}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(task)}
                  aria-label="Delete task"
                  className="shrink-0 text-slate-300 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}

function AddTaskForm({
  isAdmin,
  staff,
  onCancel,
  onCreated,
}: {
  isAdmin: boolean;
  staff: StaffUser[];
  onCancel: () => void;
  onCreated: () => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assignedToId, setAssignedToId] = useState("");
  const [recurrenceDays, setRecurrenceDays] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 2) {
      setError("Title must be at least 2 characters");
      return;
    }
    if (!dueDate) {
      setError("Due date is required");
      return;
    }

    setSubmitting(true);
    try {
      await createTask({
        title: title.trim(),
        description: description || undefined,
        dueDate: new Date(dueDate).toISOString(),
        assignedToId: isAdmin && assignedToId ? assignedToId : undefined,
        recurrenceDays: recurrenceDays ? Number(recurrenceDays) : undefined,
      });
      onCreated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add task");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="mt-4 rounded-xl border border-slate-200 bg-slate-50/50 p-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="space-y-1">
          <Label htmlFor="task-title">Title</Label>
          <Input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} className="h-10 rounded-xl" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="task-desc">Description (optional)</Label>
          <Textarea id="task-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="task-due">Due Date</Label>
            <Input
              id="task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-10 rounded-xl"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="task-recur">Repeat every (days, optional)</Label>
            <Input
              id="task-recur"
              type="number"
              min={1}
              max={365}
              value={recurrenceDays}
              onChange={(e) => setRecurrenceDays(e.target.value)}
              placeholder="e.g. 30"
              className="h-10 rounded-xl"
            />
          </div>
        </div>
        {isAdmin && (
          <div className="space-y-1">
            <Label htmlFor="task-assignee">Assign to</Label>
            <select
              id="task-assignee"
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            >
              <option value="">Myself</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="flex gap-3">
          <Button type="submit" disabled={submitting} className="rounded-xl bg-[#214B8F] hover:bg-[#173A70]">
            {submitting ? "Adding..." : "Add Task"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel} className="rounded-xl">
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
