"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { store } from "@/lib/store";
import { Task, TaskColumn, TaskPriority } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Pencil,
  CalendarDays,
  User,
  FolderOpen,
} from "lucide-react";

// ─── Column config ────────────────────────────────────────────────────────────

const COLUMNS: { key: TaskColumn; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "this-week", label: "This Week" },
  { key: "later", label: "Later" },
  { key: "done", label: "Done" },
];

const COLUMN_ORDER = COLUMNS.map((c) => c.key);

function adjacentColumns(column: TaskColumn): {
  prev: TaskColumn | null;
  next: TaskColumn | null;
} {
  const idx = COLUMN_ORDER.indexOf(column);
  return {
    prev: idx > 0 ? COLUMN_ORDER[idx - 1] : null,
    next: idx < COLUMN_ORDER.length - 1 ? COLUMN_ORDER[idx + 1] : null,
  };
}

// ─── Priority helpers ─────────────────────────────────────────────────────────

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  P0: "bg-red-900/60 text-red-300 border-red-700",
  P1: "bg-orange-900/60 text-orange-300 border-orange-700",
  P2: "bg-blue-900/60 text-blue-300 border-blue-700",
  P3: "bg-zinc-800 text-zinc-400 border-zinc-600",
};

// ─── Empty form state ─────────────────────────────────────────────────────────

interface TaskFormState {
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  column: TaskColumn;
  projectId: string;
  personId: string;
}

const EMPTY_FORM: TaskFormState = {
  title: "",
  description: "",
  dueDate: "",
  priority: "P2",
  column: "today",
  projectId: "",
  personId: "",
};

// ─── TaskForm (shared by create & edit dialogs) ───────────────────────────────

interface TaskFormProps {
  form: TaskFormState;
  onChange: (field: keyof TaskFormState, value: string) => void;
  projects: { id: string; name: string }[];
  people: { id: string; name: string }[];
}

function TaskForm({ form, onChange, projects, people }: TaskFormProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-zinc-300">Title</label>
        <Input
          value={form.title}
          onChange={(e) => onChange("title", e.target.value)}
          placeholder="Task title"
          className="bg-zinc-900 border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-violet-500"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-zinc-300">Description</label>
        <Textarea
          value={form.description}
          onChange={(e) => onChange("description", e.target.value)}
          placeholder="Optional description"
          rows={3}
          className="bg-zinc-900 border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-violet-500 resize-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-zinc-300">Due Date</label>
          <Input
            type="date"
            value={form.dueDate}
            onChange={(e) => onChange("dueDate", e.target.value)}
            className="bg-zinc-900 border-zinc-700 text-zinc-100 focus-visible:ring-violet-500 [color-scheme:dark]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-zinc-300">Priority</label>
          <Select
            value={form.priority}
            onValueChange={(v) => onChange("priority", v ?? "P2")}
          >
            <SelectTrigger className="bg-zinc-900 border-zinc-700 text-zinc-100 focus:ring-violet-500">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
              {(["P0", "P1", "P2", "P3"] as TaskPriority[]).map((p) => (
                <SelectItem key={p} value={p} className="focus:bg-zinc-800">
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-zinc-300">Column</label>
        <Select
          value={form.column}
          onValueChange={(v) => onChange("column", v ?? "today")}
        >
          <SelectTrigger className="bg-zinc-900 border-zinc-700 text-zinc-100 focus:ring-violet-500">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
            {COLUMNS.map((c) => (
              <SelectItem key={c.key} value={c.key} className="focus:bg-zinc-800">
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-zinc-300">Project</label>
        <Select
          value={form.projectId || "__none__"}
          onValueChange={(v) => onChange("projectId", !v || v === "__none__" ? "" : v)}
        >
          <SelectTrigger className="bg-zinc-900 border-zinc-700 text-zinc-100 focus:ring-violet-500">
            <SelectValue placeholder="No project" />
          </SelectTrigger>
          <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
            <SelectItem value="__none__" className="focus:bg-zinc-800">
              No project
            </SelectItem>
            {projects.map((p) => (
              <SelectItem key={p.id} value={p.id} className="focus:bg-zinc-800">
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-zinc-300">Person</label>
        <Select
          value={form.personId || "__none__"}
          onValueChange={(v) => onChange("personId", !v || v === "__none__" ? "" : v)}
        >
          <SelectTrigger className="bg-zinc-900 border-zinc-700 text-zinc-100 focus:ring-violet-500">
            <SelectValue placeholder="No person" />
          </SelectTrigger>
          <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
            <SelectItem value="__none__" className="focus:bg-zinc-800">
              No person
            </SelectItem>
            {people.map((p) => (
              <SelectItem key={p.id} value={p.id} className="focus:bg-zinc-800">
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

// ─── Task Card ────────────────────────────────────────────────────────────────

interface TaskCardProps {
  task: Task;
  projectName?: string;
  personName?: string;
  onMove: (id: string, column: TaskColumn) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

function TaskCard({
  task,
  projectName,
  personName,
  onMove,
  onDelete,
  onEdit,
}: TaskCardProps) {
  const { prev, next } = adjacentColumns(task.column);

  return (
    <Card className="bg-zinc-900 border-zinc-700/60 shadow-sm hover:border-violet-700/50 transition-colors group">
      <CardHeader className="pb-2 pt-3 px-3">
        <div className="flex items-start justify-between gap-2">
          <button
            onClick={() => onEdit(task)}
            className="text-left text-sm font-medium text-zinc-100 hover:text-violet-300 transition-colors leading-snug flex-1"
          >
            {task.title}
          </button>
          <Badge
            className={`text-xs px-1.5 py-0.5 border shrink-0 ${PRIORITY_STYLES[task.priority]}`}
          >
            {task.priority}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="px-3 pb-3 flex flex-col gap-2">
        {task.description && (
          <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        <div className="flex flex-col gap-1">
          {task.dueDate && (
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <CalendarDays className="w-3 h-3 shrink-0" />
              <span>{task.dueDate}</span>
            </div>
          )}
          {projectName && (
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <FolderOpen className="w-3 h-3 shrink-0" />
              <span className="truncate">{projectName}</span>
            </div>
          )}
          {personName && (
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <User className="w-3 h-3 shrink-0" />
              <span className="truncate">{personName}</span>
            </div>
          )}
        </div>

        <Separator className="bg-zinc-800" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              disabled={!prev}
              onClick={() => prev && onMove(task.id, prev)}
              className="h-6 w-6 text-zinc-500 hover:text-violet-300 hover:bg-zinc-800 disabled:opacity-20"
              title="Move left"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              disabled={!next}
              onClick={() => next && onMove(task.id, next)}
              className="h-6 w-6 text-zinc-500 hover:text-violet-300 hover:bg-zinc-800 disabled:opacity-20"
              title="Move right"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(task)}
              className="h-6 w-6 text-zinc-500 hover:text-violet-300 hover:bg-zinc-800"
              title="Edit task"
            >
              <Pencil className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(task.id)}
              className="h-6 w-6 text-zinc-500 hover:text-red-400 hover:bg-zinc-800"
              title="Delete task"
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function TasksPage() {
  const { data, setData } = useStore();

  // ── Create dialog state
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<TaskFormState>(EMPTY_FORM);

  // ── Edit dialog state
  const [editOpen, setEditOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editForm, setEditForm] = useState<TaskFormState>(EMPTY_FORM);

  // ── Form helpers
  function handleCreateChange(field: keyof TaskFormState, value: string) {
    setCreateForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleEditChange(field: keyof TaskFormState, value: string) {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  }

  // ── CRUD
  function handleCreate() {
    if (!createForm.title.trim()) return;
    const newData = store.createTask(data, {
      title: createForm.title.trim(),
      description: createForm.description.trim(),
      dueDate: createForm.dueDate,
      priority: createForm.priority,
      column: createForm.column,
      projectId: createForm.projectId || undefined,
      personId: createForm.personId || undefined,
    });
    setData(newData);
    setCreateForm(EMPTY_FORM);
    setCreateOpen(false);
  }

  function handleEditOpen(task: Task) {
    setEditingTask(task);
    setEditForm({
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      priority: task.priority,
      column: task.column,
      projectId: task.projectId ?? "",
      personId: task.personId ?? "",
    });
    setEditOpen(true);
  }

  function handleEditSave() {
    if (!editingTask || !editForm.title.trim()) return;
    const newData = store.updateTask(data, editingTask.id, {
      title: editForm.title.trim(),
      description: editForm.description.trim(),
      dueDate: editForm.dueDate,
      priority: editForm.priority,
      column: editForm.column,
      projectId: editForm.projectId || undefined,
      personId: editForm.personId || undefined,
    });
    setData(newData);
    setEditOpen(false);
    setEditingTask(null);
  }

  function handleMove(id: string, column: TaskColumn) {
    setData(store.updateTask(data, id, { column }));
  }

  function handleDelete(id: string) {
    setData(store.deleteTask(data, id));
  }

  // ── Derived
  const projects = data.projects;
  const people = data.people;

  function projectName(id?: string) {
    if (!id) return undefined;
    return projects.find((p) => p.id === id)?.name;
  }

  function personName(id?: string) {
    if (!id) return undefined;
    return people.find((p) => p.id === id)?.name;
  }

  function tasksForColumn(column: TaskColumn) {
    return data.tasks.filter((t) => t.column === column);
  }

  // ── Render
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-800">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">
            Tasks
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            {data.tasks.length} task{data.tasks.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* New Task dialog */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger
            className="inline-flex items-center gap-1.5 rounded-md bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium px-3 h-8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            onClick={() => setCreateForm(EMPTY_FORM)}
          >
            <Plus className="w-4 h-4" />
            New Task
          </DialogTrigger>
          <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 max-w-md">
            <DialogHeader>
              <DialogTitle className="text-zinc-100">New Task</DialogTitle>
            </DialogHeader>
            <TaskForm
              form={createForm}
              onChange={handleCreateChange}
              projects={projects}
              people={people}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                onClick={() => setCreateOpen(false)}
                className="text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreate}
                disabled={!createForm.title.trim()}
                className="bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-40"
              >
                Create Task
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Kanban board */}
      <div className="overflow-x-auto px-4 py-6">
        <div className="flex gap-4 min-w-max md:min-w-0 md:grid md:grid-cols-4">
          {COLUMNS.map((col) => {
            const tasks = tasksForColumn(col.key);
            return (
              <div
                key={col.key}
                className="w-72 md:w-auto flex flex-col gap-3"
              >
                {/* Column header */}
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-sm font-semibold text-zinc-300 tracking-wide uppercase">
                    {col.label}
                  </h2>
                  <span className="text-xs font-medium bg-zinc-800 text-zinc-400 rounded-full px-2 py-0.5 border border-zinc-700">
                    {tasks.length}
                  </span>
                </div>

                <div
                  className={`h-0.5 rounded-full ${
                    col.key === "today"
                      ? "bg-violet-600"
                      : col.key === "this-week"
                      ? "bg-blue-600"
                      : col.key === "later"
                      ? "bg-zinc-600"
                      : "bg-green-700"
                  }`}
                />

                {/* Task cards */}
                <div className="flex flex-col gap-2">
                  {tasks.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-zinc-800 px-4 py-8 text-center text-xs text-zinc-600">
                      No tasks
                    </div>
                  ) : (
                    tasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        projectName={projectName(task.projectId)}
                        personName={personName(task.personId)}
                        onMove={handleMove}
                        onDelete={handleDelete}
                        onEdit={handleEditOpen}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit task dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-zinc-100">Edit Task</DialogTitle>
          </DialogHeader>
          <TaskForm
            form={editForm}
            onChange={handleEditChange}
            projects={projects}
            people={people}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              onClick={() => setEditOpen(false)}
              className="text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditSave}
              disabled={!editForm.title.trim()}
              className="bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-40"
            >
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
