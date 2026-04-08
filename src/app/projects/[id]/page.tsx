"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Plus,
  X,
  TrendingUp,
  AlertTriangle,
  XCircle,
  CheckSquare,
  Square,
  Users,
  UserRound,
  Bell,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { store } from "@/lib/store";
import { ProjectStatus } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_CONFIG: Record<
  ProjectStatus,
  {
    label: string;
    badgeClass: string;
    sectionClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  "going-well": {
    label: "Going Well",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    sectionClass: "border-emerald-500/20 bg-emerald-500/5",
    icon: TrendingUp,
  },
  "needs-attention": {
    label: "Needs Attention",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    sectionClass: "border-amber-500/20 bg-amber-500/5",
    icon: AlertTriangle,
  },
  "at-risk": {
    label: "At Risk",
    badgeClass: "bg-red-500/15 text-red-400 border-red-500/30",
    sectionClass: "border-red-500/20 bg-red-500/5",
    icon: XCircle,
  },
};

function StatusBadge({ status }: { status: ProjectStatus }) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${cfg.badgeClass}`}
    >
      <Icon className="size-3.5" />
      {cfg.label}
    </span>
  );
}

function NoteCard({
  note,
  variant,
  onRemove,
}: {
  note: string;
  variant: "green" | "red";
  onRemove: () => void;
}) {
  const cls =
    variant === "green"
      ? "border-emerald-500/20 bg-emerald-500/8 text-emerald-100"
      : "border-red-500/20 bg-red-500/8 text-red-100";
  return (
    <div
      className={`group flex items-start justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${cls}`}
    >
      <span className="leading-snug">{note}</span>
      <button
        onClick={onRemove}
        className="mt-0.5 shrink-0 rounded p-0.5 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-white/10"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}

function AddNoteInline({
  placeholder,
  onAdd,
}: {
  placeholder: string;
  onAdd: (value: string) => void;
}) {
  const [value, setValue] = useState("");
  const [active, setActive] = useState(false);

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      setActive(false);
      return;
    }
    onAdd(trimmed);
    setValue("");
    setActive(false);
  };

  if (!active) {
    return (
      <button
        onClick={() => setActive(true)}
        className="flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
      >
        <Plus className="size-3.5" />
        Add note
      </button>
    );
  }

  return (
    <div className="flex gap-2">
      <Input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
          if (e.key === "Escape") setActive(false);
        }}
        className="h-8 text-sm"
      />
      <Button size="sm" onClick={submit} disabled={!value.trim()}>
        Add
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => {
          setValue("");
          setActive(false);
        }}
      >
        <X className="size-3.5" />
      </Button>
    </div>
  );
}

export default function ProjectDetailPage() {
  const { data, setData } = useStore();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const project = data.projects.find((p) => p.id === projectId);

  // Edit dialog state
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState<ProjectStatus>("going-well");

  // Delete confirmation state
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Action item checked state (local UI only — for visual feedback)
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-lg font-medium text-muted-foreground">
          Project not found
        </p>
        <Button
          variant="ghost"
          className="mt-3"
          onClick={() => router.push("/projects")}
        >
          <ArrowLeft className="size-4" />
          Back to Projects
        </Button>
      </div>
    );
  }

  const linkedPeople = project.linkedPeople
    .map((id) => data.people.find((p) => p.id === id))
    .filter(Boolean) as (typeof data.people)[number][];

  const openEdit = () => {
    setEditName(project.name);
    setEditDescription(project.description);
    setEditStatus(project.status);
    setEditOpen(true);
  };

  const handleEdit = () => {
    const newData = store.updateProject(data, projectId, {
      name: editName.trim() || project.name,
      description: editDescription.trim(),
      status: editStatus,
    });
    setData(newData);
    setEditOpen(false);
  };

  const handleDelete = () => {
    const newData = store.deleteProject(data, projectId);
    setData(newData);
    router.push("/projects");
  };

  // Going well helpers
  const addGoingWell = (note: string) => {
    setData(
      store.updateProject(data, projectId, {
        goingWell: [...project.goingWell, note],
      })
    );
  };
  const removeGoingWell = (idx: number) => {
    setData(
      store.updateProject(data, projectId, {
        goingWell: project.goingWell.filter((_, i) => i !== idx),
      })
    );
  };

  // Going bad helpers
  const addGoingBad = (note: string) => {
    setData(
      store.updateProject(data, projectId, {
        goingBad: [...project.goingBad, note],
      })
    );
  };
  const removeGoingBad = (idx: number) => {
    setData(
      store.updateProject(data, projectId, {
        goingBad: project.goingBad.filter((_, i) => i !== idx),
      })
    );
  };

  // Action items helpers
  const addActionItem = (item: string) => {
    setData(
      store.updateProject(data, projectId, {
        actionItems: [...project.actionItems, item],
      })
    );
  };
  const removeActionItem = (idx: number) => {
    const key = `${projectId}-${idx}`;
    setCheckedItems((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setData(
      store.updateProject(data, projectId, {
        actionItems: project.actionItems.filter((_, i) => i !== idx),
      })
    );
  };
  const toggleActionItem = (idx: number) => {
    const key = `${projectId}-${idx}`;
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const cfgStatus = STATUS_CONFIG[project.status];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Back link */}
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        All Projects
      </Link>

      {/* Header card */}
      <Card className={`border-l-4 ${cfgStatus.sectionClass} border-l-current`}>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 space-y-2">
              <CardTitle className="text-xl font-bold leading-snug">
                {project.name}
              </CardTitle>
              {project.description && (
                <p className="text-sm text-muted-foreground">
                  {project.description}
                </p>
              )}
              <StatusBadge status={project.status} />
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Edit dialog */}
              <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogTrigger
                  render={
                    <Button variant="outline" size="icon-sm" onClick={openEdit}>
                      <Pencil className="size-3.5" />
                      <span className="sr-only">Edit project</span>
                    </Button>
                  }
                />
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Edit Project</DialogTitle>
                  </DialogHeader>
                  <div className="flex flex-col gap-3 py-1">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium text-muted-foreground">
                        Name
                      </label>
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Project name"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium text-muted-foreground">
                        Description
                      </label>
                      <Textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        placeholder="Project description"
                        className="min-h-[80px] resize-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium text-muted-foreground">
                        Status
                      </label>
                      <Select
                        value={editStatus}
                        onValueChange={(v) =>
                          setEditStatus(v as ProjectStatus)
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="going-well">Going Well</SelectItem>
                          <SelectItem value="needs-attention">
                            Needs Attention
                          </SelectItem>
                          <SelectItem value="at-risk">At Risk</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setEditOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleEdit}
                      disabled={!editName.trim()}
                    >
                      Save Changes
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Delete dialog */}
              <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <DialogTrigger
                  render={
                    <Button variant="destructive" size="icon-sm">
                      <Trash2 className="size-3.5" />
                      <span className="sr-only">Delete project</span>
                    </Button>
                  }
                />
                <DialogContent className="sm:max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Delete Project?</DialogTitle>
                  </DialogHeader>
                  <p className="text-sm text-muted-foreground">
                    Are you sure you want to delete{" "}
                    <span className="font-medium text-foreground">
                      {project.name}
                    </span>
                    ? This action cannot be undone.
                  </p>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setDeleteOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button variant="destructive" onClick={handleDelete}>
                      Delete
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Going Well */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-emerald-400" />
            <h2 className="text-sm font-semibold">Going Well</h2>
            <span className="ml-auto text-xs text-muted-foreground">
              {project.goingWell.length}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {project.goingWell.length === 0 && (
              <p className="text-xs text-muted-foreground/60">
                Nothing noted yet.
              </p>
            )}
            {project.goingWell.map((note, idx) => (
              <NoteCard
                key={idx}
                note={note}
                variant="green"
                onRemove={() => removeGoingWell(idx)}
              />
            ))}
            <AddNoteInline
              placeholder="What's going well?"
              onAdd={addGoingWell}
            />
          </div>
        </section>

        {/* Going Bad */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-4 text-red-400" />
            <h2 className="text-sm font-semibold">Issues / Blockers</h2>
            <span className="ml-auto text-xs text-muted-foreground">
              {project.goingBad.length}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {project.goingBad.length === 0 && (
              <p className="text-xs text-muted-foreground/60">
                No issues — great!
              </p>
            )}
            {project.goingBad.map((note, idx) => (
              <NoteCard
                key={idx}
                note={note}
                variant="red"
                onRemove={() => removeGoingBad(idx)}
              />
            ))}
            <AddNoteInline
              placeholder="What's blocking progress?"
              onAdd={addGoingBad}
            />
          </div>
        </section>
      </div>

      <Separator />

      {/* Action Items */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <CheckSquare className="size-4 text-primary" />
          <h2 className="text-sm font-semibold">Action Items</h2>
          <span className="ml-auto text-xs text-muted-foreground">
            {project.actionItems.length}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {project.actionItems.length === 0 && (
            <p className="text-xs text-muted-foreground/60">
              No action items yet.
            </p>
          )}
          {project.actionItems.map((item, idx) => {
            const key = `${projectId}-${idx}`;
            const checked = checkedItems[key] ?? false;
            return (
              <div
                key={idx}
                className="group flex items-center gap-2.5 rounded-lg border border-border px-3 py-2 transition-colors hover:bg-accent/30"
              >
                <button
                  onClick={() => toggleActionItem(idx)}
                  className="shrink-0 text-muted-foreground hover:text-primary"
                >
                  {checked ? (
                    <CheckSquare className="size-4 text-primary" />
                  ) : (
                    <Square className="size-4" />
                  )}
                </button>
                <span
                  className={`flex-1 text-sm leading-snug ${
                    checked ? "text-muted-foreground line-through" : ""
                  }`}
                >
                  {item}
                </span>
                <button
                  onClick={() => removeActionItem(idx)}
                  className="shrink-0 rounded p-0.5 opacity-0 transition-opacity group-hover:opacity-60 hover:!opacity-100 hover:text-destructive"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            );
          })}
          <AddNoteInline
            placeholder="Add an action item..."
            onAdd={addActionItem}
          />
        </div>
      </section>

      <Separator />

      {/* Who to Poke */}
      {project.whoToPoke.length > 0 && (
        <>
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-amber-400" />
              <h2 className="text-sm font-semibold">Who to Poke</h2>
              <span className="ml-auto text-xs text-muted-foreground">
                {project.whoToPoke.length}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {project.whoToPoke.map((entry, idx) => {
                const person = data.people.find(
                  (p) => p.id === entry.personId
                );
                if (!person) return null;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2.5"
                  >
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-xs font-semibold text-amber-300">
                      {person.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/people/${person.id}`}
                        className="text-sm font-medium text-amber-300 hover:text-amber-200 hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {person.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {entry.reason}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
          <Separator />
        </>
      )}

      {/* Linked People */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="size-4 text-primary" />
          <h2 className="text-sm font-semibold">Linked People</h2>
          <span className="ml-auto text-xs text-muted-foreground">
            {linkedPeople.length}
          </span>
        </div>
        {linkedPeople.length === 0 ? (
          <p className="text-xs text-muted-foreground/60">
            No people linked to this project.
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {linkedPeople.map((person) => (
              <Link
                key={person.id}
                href={`/people/${person.id}`}
                className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5 transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {person.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{person.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {person.role}
                    {person.company !== "Internal"
                      ? ` · ${person.company}`
                      : ""}
                  </p>
                </div>
                <UserRound className="size-3.5 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
