"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { UserPlus, Bell, Clock, Mail, Building2 } from "lucide-react";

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
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

const defaultForm = {
  name: "",
  role: "",
  company: "",
  email: "",
  notes: "",
};

export default function PeoplePage() {
  const router = useRouter();
  const { data, setData } = useStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const handleCreate = () => {
    if (!form.name.trim()) return;
    const newData = store.createPerson(data, {
      name: form.name.trim(),
      role: form.role.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      notes: form.notes.trim(),
      lastContactDate: "",
      shouldPoke: false,
      linkedProjects: [],
    });
    setData(newData);
    setForm(defaultForm);
    setDialogOpen(false);
  };

  const people = data.people;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">People</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {people.length} contact{people.length !== 1 ? "s" : ""}
          </p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger
            render={
              <Button className="gap-2">
                <UserPlus className="h-4 w-4" />
                New Person
              </Button>
            }
          />
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Person</DialogTitle>
            </DialogHeader>

            <div className="space-y-3 py-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Name *
                </label>
                <Input
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Company
                  </label>
                  <Input
                    placeholder="e.g. Acme Inc"
                    value={form.company}
                    onChange={(e) =>
                      setForm({ ...form, company: e.target.value })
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
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Notes
                </label>
                <Textarea
                  placeholder="Any context or notes..."
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setForm(defaultForm);
                  setDialogOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={!form.name.trim()}>
                Add Person
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Grid */}
      {people.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="rounded-full bg-muted p-4 mb-4">
            <UserPlus className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-sm">No people yet.</p>
          <p className="text-muted-foreground text-xs mt-1">
            Add your first contact to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {people.map((person) => {
            const days = daysSince(person.lastContactDate);
            const needsPoke = person.shouldPoke || days > 7;
            const isUrgent = person.shouldPoke || days > 14;

            return (
              <Card
                key={person.id}
                onClick={() => router.push(`/people/${person.id}`)}
                className="cursor-pointer transition-all duration-200 hover:border-primary/50 hover:shadow-md hover:shadow-primary/5 group relative overflow-hidden"
              >
                {/* Poke indicator strip */}
                {needsPoke && (
                  <div
                    className={`absolute top-0 left-0 right-0 h-0.5 ${
                      isUrgent ? "bg-red-500" : "bg-orange-500"
                    }`}
                  />
                )}

                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar size="lg">
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                          {getInitials(person.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <CardTitle className="text-sm font-semibold leading-tight truncate group-hover:text-primary transition-colors">
                          {person.name}
                        </CardTitle>
                        {person.role && (
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {person.role}
                          </p>
                        )}
                      </div>
                    </div>

                    {needsPoke && (
                      <Badge
                        variant="outline"
                        className={`shrink-0 text-xs border-0 font-medium ${
                          isUrgent
                            ? "bg-red-500/15 text-red-400"
                            : "bg-orange-500/15 text-orange-400"
                        }`}
                      >
                        <Bell className="h-2.5 w-2.5 mr-1" />
                        Poke
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="pt-0 space-y-2">
                  {person.company && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Building2 className="h-3 w-3 shrink-0" />
                      <span className="truncate">{person.company}</span>
                    </div>
                  )}

                  {person.email && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Mail className="h-3 w-3 shrink-0" />
                      <span className="truncate">{person.email}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-1 border-t border-border/50">
                    <Clock className="h-3 w-3 shrink-0" />
                    <span>{formatLastContact(person.lastContactDate)}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
