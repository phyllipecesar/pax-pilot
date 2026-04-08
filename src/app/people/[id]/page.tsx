"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { store } from "@/lib/store";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Bell,
  BellOff,
  Mail,
  Building2,
  Pencil,
  Trash2,
  CheckCheck,
  FolderKanban,
  Clock,
  CalendarCheck,
  User,
} from "lucide-react";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function daysSince(dateStr: string): number {
  if (!dateStr) return 999;
  const last = new Date(dateStr);
  const now = new Date();
  return Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
}

function formatLastContact(dateStr: string): string {
  if (!dateStr) return "Never contacted";
  const days = daysSince(dateStr);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? "s" : ""} ago`;
  return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? "s" : ""} ago`;
}

function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

export default function PersonDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { data, setData } = useStore();

  const person = data.people.find((p) => p.id === id);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [notes, setNotes] = useState(person?.notes ?? "");
  const [notesDirty, setNotesDirty] = useState(false);
  const [editForm, setEditForm] = useState({
    name: person?.name ?? "",
    role: person?.role ?? "",
    company: person?.company ?? "",
    email: person?.email ?? "",
    notes: person?.notes ?? "",
    lastContactDate: person?.lastContactDate ?? "",
    shouldPoke: person?.shouldPoke ?? false,
  });

  if (!person) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <User className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Person not found.</p>
        <Button variant="outline" onClick={() => router.push("/people")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to People
        </Button>
      </div>
    );
  }

  const days = daysSince(person.lastContactDate);
  const needsPoke = person.shouldPoke || days > 7;
  const isUrgent = person.shouldPoke || days > 14;

  const linkedProjects = data.projects.filter((p) =>
    person.linkedProjects.includes(p.id)
  );

  // --- Actions ---

  const handleMarkPoked = () => {
    const today = todayISO();
    const newData = store.updatePerson(data, id, {
      lastContactDate: today,
      shouldPoke: false,
    });
    setData(newData);
  };

  const handleToggleShouldPoke = () => {
    const newData = store.updatePerson(data, id, {
      shouldPoke: !person.shouldPoke,
    });
    setData(newData);
  };

  const handleSaveNotes = () => {
    const newData = store.updatePerson(data, id, { notes });
    setData(newData);
    setNotesDirty(false);
  };

  const handleEdit = () => {
    if (!editForm.name.trim()) return;
    const newData = store.updatePerson(data, id, {
      name: editForm.name.trim(),
      role: editForm.role.trim(),
      company: editForm.company.trim(),
      email: editForm.email.trim(),
      notes: editForm.notes.trim(),
      lastContactDate: editForm.lastContactDate,
      shouldPoke: editForm.shouldPoke,
    });
    // sync local notes state
    setNotes(editForm.notes.trim());
    setNotesDirty(false);
    setData(newData);
    setEditOpen(false);
  };

  const handleDelete = () => {
    const newData = store.deletePerson(data, id);
    setData(newData);
    router.push("/people");
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back nav */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.push("/people")}
        className="gap-2 text-muted-foreground hover:text-foreground -ml-2"
      >
        <ArrowLeft className="h-4 w-4" />
        People
      </Button>

      {/* Header card */}
      <Card className="relative overflow-hidden">
        {needsPoke && (
          <div
            className={`absolute top-0 left-0 right-0 h-1 ${
              isUrgent ? "bg-red-500" : "bg-orange-500"
            }`}
          />
        )}
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            {/* Avatar */}
            <Avatar size="lg" className="size-16 shrink-0">
              <AvatarFallback className="bg-primary/10 text-primary font-bold text-xl size-16">
                {getInitials(person.name)}
              </AvatarFallback>
            </Avatar>

            {/* Identity */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start gap-2">
                <h1 className="text-2xl font-bold tracking-tight">
                  {person.name}
                </h1>
                {needsPoke && (
                  <Badge
                    variant="outline"
                    className={`border-0 font-medium ${
                      isUrgent
                        ? "bg-red-500/15 text-red-400"
                        : "bg-orange-500/15 text-orange-400"
                    }`}
                  >
                    <Bell className="h-3 w-3 mr-1" />
                    Needs a poke
                  </Badge>
                )}
              </div>

              {(person.role || person.company) && (
                <p className="text-muted-foreground mt-1">
                  {person.role}
                  {person.role && person.company && (
                    <span className="text-muted-foreground/50"> @ </span>
                  )}
                  {person.company && (
                    <span className="font-medium text-foreground/80">
                      {person.company}
                    </span>
                  )}
                </p>
              )}

              {person.email && (
                <a
                  href={`mailto:${person.email}`}
                  className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline mt-1"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {person.email}
                </a>
              )}
            </div>

            {/* Quick actions */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Edit */}
              <Dialog
                open={editOpen}
                onOpenChange={(open) => {
                  if (open) {
                    setEditForm({
                      name: person.name,
                      role: person.role,
                      company: person.company,
                      email: person.email,
                      notes: person.notes,
                      lastContactDate: person.lastContactDate,
                      shouldPoke: person.shouldPoke,
                    });
                  }
                  setEditOpen(open);
                }}
              >
                <DialogTrigger
                  render={
                    <Button variant="outline" size="sm" className="gap-1.5">
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                  }
                />
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Edit Person</DialogTitle>
                  </DialogHeader>

                  <div className="space-y-3 py-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Name *
                      </label>
                      <Input
                        value={editForm.name}
                        onChange={(e) =>
                          setEditForm({ ...editForm, name: e.target.value })
                        }
                        autoFocus
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Role
                        </label>
                        <Input
                          placeholder="e.g. CTO"
                          value={editForm.role}
                          onChange={(e) =>
                            setEditForm({ ...editForm, role: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Company
                        </label>
                        <Input
                          placeholder="e.g. Acme Inc"
                          value={editForm.company}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              company: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Email
                      </label>
                      <Input
                        type="email"
                        placeholder="email@example.com"
                        value={editForm.email}
                        onChange={(e) =>
                          setEditForm({ ...editForm, email: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Last Contact Date
                      </label>
                      <Input
                        type="date"
                        value={editForm.lastContactDate}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            lastContactDate: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="flex items-center gap-3 py-1">
                      <button
                        type="button"
                        onClick={() =>
                          setEditForm({
                            ...editForm,
                            shouldPoke: !editForm.shouldPoke,
                          })
                        }
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          editForm.shouldPoke ? "bg-primary" : "bg-input"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                            editForm.shouldPoke
                              ? "translate-x-4"
                              : "translate-x-0"
                          }`}
                        />
                      </button>
                      <label className="text-sm font-medium cursor-pointer">
                        Mark as needs poke
                      </label>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Notes
                      </label>
                      <Textarea
                        rows={3}
                        value={editForm.notes}
                        onChange={(e) =>
                          setEditForm({ ...editForm, notes: e.target.value })
                        }
                      />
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
                      disabled={!editForm.name.trim()}
                    >
                      Save Changes
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Delete */}
              <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <DialogTrigger
                  render={
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  }
                />
                <DialogContent className="sm:max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Delete Person</DialogTitle>
                  </DialogHeader>
                  <p className="text-sm text-muted-foreground py-2">
                    Are you sure you want to delete{" "}
                    <span className="font-semibold text-foreground">
                      {person.name}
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
        </CardContent>
      </Card>

      {/* Poke status + actions row */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`rounded-full p-2 ${
                  needsPoke ? "bg-orange-500/10" : "bg-green-500/10"
                }`}
              >
                {needsPoke ? (
                  <Bell
                    className={`h-4 w-4 ${
                      isUrgent ? "text-red-400" : "text-orange-400"
                    }`}
                  />
                ) : (
                  <BellOff className="h-4 w-4 text-green-400" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium">
                  {needsPoke ? "Needs attention" : "All good"}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                  <Clock className="h-3 w-3" />
                  Last contacted: {formatLastContact(person.lastContactDate)}
                  {person.lastContactDate && (
                    <span className="text-muted-foreground/50">
                      ({person.lastContactDate})
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={handleMarkPoked}
                className="gap-1.5 bg-primary/90 hover:bg-primary"
              >
                <CalendarCheck className="h-3.5 w-3.5" />
                Mark as contacted today
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleToggleShouldPoke}
                className={`gap-1.5 ${
                  person.shouldPoke
                    ? "text-orange-400 border-orange-500/30 hover:bg-orange-500/10"
                    : ""
                }`}
              >
                {person.shouldPoke ? (
                  <>
                    <BellOff className="h-3.5 w-3.5" />
                    Clear poke flag
                  </>
                ) : (
                  <>
                    <Bell className="h-3.5 w-3.5" />
                    Flag to poke
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Notes
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <Textarea
            rows={5}
            placeholder="Add notes about this person..."
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setNotesDirty(true);
            }}
            className="resize-none text-sm"
          />
          {notesDirty && (
            <Button size="sm" onClick={handleSaveNotes} className="gap-1.5">
              <CheckCheck className="h-3.5 w-3.5" />
              Save Notes
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Linked Projects */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Linked Projects
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {linkedProjects.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2">
              No linked projects.
            </p>
          ) : (
            <div className="space-y-2">
              {linkedProjects.map((project, idx) => (
                <div key={project.id}>
                  <button
                    onClick={() => router.push(`/projects/${project.id}`)}
                    className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-left hover:bg-accent transition-colors group"
                  >
                    <div className="rounded-md bg-primary/10 p-1.5 group-hover:bg-primary/20 transition-colors">
                      <FolderKanban className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <span className="font-medium group-hover:text-primary transition-colors">
                      {project.name}
                    </span>
                  </button>
                  {idx < linkedProjects.length - 1 && (
                    <Separator className="mt-1" />
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Meta info */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground px-1 pb-4">
        <div className="flex items-center gap-1">
          <Building2 className="h-3 w-3" />
          Added {new Date(person.createdAt).toLocaleDateString()}
        </div>
        <div className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Updated {new Date(person.updatedAt).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}
