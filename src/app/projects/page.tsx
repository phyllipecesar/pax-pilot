"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  FolderKanban,
  Users,
  CheckSquare,
  TrendingUp,
  AlertTriangle,
  XCircle,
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
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_CONFIG: Record<
  ProjectStatus,
  { label: string; className: string; icon: React.ComponentType<{ className?: string }> }
> = {
  "going-well": {
    label: "Going Well",
    className:
      "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    icon: TrendingUp,
  },
  "needs-attention": {
    label: "Needs Attention",
    className:
      "bg-amber-500/15 text-amber-400 border-amber-500/30",
    icon: AlertTriangle,
  },
  "at-risk": {
    label: "At Risk",
    className:
      "bg-red-500/15 text-red-400 border-red-500/30",
    icon: XCircle,
  },
};

const STATUS_CARD_ACCENT: Record<ProjectStatus, string> = {
  "going-well": "border-l-emerald-500/60",
  "needs-attention": "border-l-amber-500/60",
  "at-risk": "border-l-red-500/60",
};

function StatusBadge({ status }: { status: ProjectStatus }) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${cfg.className}`}
    >
      <Icon className="size-3" />
      {cfg.label}
    </span>
  );
}

export default function ProjectsPage() {
  const { data, setData } = useStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("going-well");
  const [submitting, setSubmitting] = useState(false);

  const projects = data.projects;

  const handleCreate = () => {
    if (!name.trim()) return;
    setSubmitting(true);
    const newData = store.createProject(data, {
      name: name.trim(),
      description: description.trim(),
      status,
      goingWell: [],
      goingBad: [],
      whoToPoke: [],
      actionItems: [],
      linkedPeople: [],
    });
    setData(newData);
    setName("");
    setDescription("");
    setStatus("going-well");
    setSubmitting(false);
    setOpen(false);
    const created = newData.projects[newData.projects.length - 1];
    if (created) router.push(`/projects/${created.id}`);
  };

  const statusCounts = {
    "going-well": projects.filter((p) => p.status === "going-well").length,
    "needs-attention": projects.filter((p) => p.status === "needs-attention").length,
    "at-risk": projects.filter((p) => p.status === "at-risk").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
            <FolderKanban className="size-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Projects</h1>
            <p className="text-xs text-muted-foreground">
              {projects.length} project{projects.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button>
                <Plus className="size-4" />
                New Project
              </Button>
            }
          />
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>New Project</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-3 py-1">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Name
                </label>
                <Input
                  placeholder="Project name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Description
                </label>
                <Textarea
                  placeholder="What is this project about?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[80px] resize-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Status
                </label>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus(v as ProjectStatus)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="going-well">Going Well</SelectItem>
                    <SelectItem value="needs-attention">Needs Attention</SelectItem>
                    <SelectItem value="at-risk">At Risk</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={!name.trim() || submitting}>
                Create Project
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-3 gap-3">
        {(["going-well", "needs-attention", "at-risk"] as ProjectStatus[]).map(
          (s) => {
            const cfg = STATUS_CONFIG[s];
            const Icon = cfg.icon;
            return (
              <div
                key={s}
                className={`flex items-center gap-2.5 rounded-lg border bg-card px-3 py-2.5 ring-1 ring-foreground/10`}
              >
                <div className={`flex size-7 items-center justify-center rounded-md ${cfg.className} border`}>
                  <Icon className="size-3.5" />
                </div>
                <div>
                  <p className="text-sm font-semibold leading-none">
                    {statusCounts[s]}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {cfg.label}
                  </p>
                </div>
              </div>
            );
          }
        )}
      </div>

      {/* Project grid */}
      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
          <FolderKanban className="mb-3 size-10 text-muted-foreground/40" />
          <p className="text-sm font-medium text-muted-foreground">
            No projects yet
          </p>
          <p className="mt-1 text-xs text-muted-foreground/60">
            Create your first project to get started
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const linkedPeopleNames = project.linkedPeople
              .slice(0, 3)
              .map((id) => data.people.find((p) => p.id === id)?.name)
              .filter(Boolean);

            return (
              <Card
                key={project.id}
                className={`cursor-pointer border-l-4 transition-all hover:ring-primary/30 hover:shadow-md ${STATUS_CARD_ACCENT[project.status]}`}
                onClick={() => router.push(`/projects/${project.id}`)}
              >
                <CardHeader className="pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="line-clamp-1 text-sm font-semibold">
                      {project.name}
                    </CardTitle>
                    <StatusBadge status={project.status} />
                  </div>
                </CardHeader>
                <CardContent className="pt-2">
                  {project.description && (
                    <p className="mb-3 line-clamp-2 text-xs text-muted-foreground">
                      {project.description}
                    </p>
                  )}

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="size-3" />
                      {project.linkedPeople.length}
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckSquare className="size-3" />
                      {project.actionItems.length}
                    </span>
                    {project.goingBad.length > 0 && (
                      <span className="flex items-center gap-1 text-red-400">
                        <AlertTriangle className="size-3" />
                        {project.goingBad.length} issue
                        {project.goingBad.length !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>

                  {linkedPeopleNames.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {linkedPeopleNames.map((name) => (
                        <Badge
                          key={name}
                          variant="secondary"
                          className="text-[10px]"
                        >
                          {name}
                        </Badge>
                      ))}
                      {project.linkedPeople.length > 3 && (
                        <Badge variant="secondary" className="text-[10px]">
                          +{project.linkedPeople.length - 3} more
                        </Badge>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
