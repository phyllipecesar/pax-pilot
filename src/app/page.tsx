"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FolderKanban,
  Users,
  CheckSquare,
  Calendar,
  AlertTriangle,
  Clock,
  Bell,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

function formatTime(time: string): string {
  const [hourStr, minStr] = time.split(":");
  const hour = parseInt(hourStr, 10);
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 || 12;
  return `${h12}:${minStr} ${period}`;
}

const PRIORITY_ORDER: Record<string, number> = { P0: 0, P1: 1, P2: 2, P3: 3 };

export default function DashboardPage() {
  const { data } = useStore();
  const { projects, people, tasks, events } = data;

  const today = useMemo(() => {
    return new Date().toISOString().slice(0, 10);
  }, []);

  // --- Overview stats ---
  const activeProjectsCount = projects.length;

  const tasksDueToday = tasks.filter(
    (t) => t.column !== "done" && t.dueDate === today
  );

  const tasksDueThisWeek = useMemo(() => {
    const end = new Date(today);
    end.setDate(end.getDate() + 7);
    const endStr = end.toISOString().slice(0, 10);
    return tasks.filter(
      (t) =>
        t.column !== "done" &&
        t.dueDate > today &&
        t.dueDate <= endStr
    );
  }, [tasks, today]);

  const todayEvents = useMemo(
    () =>
      events
        .filter((e) => e.date === today)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [events, today]
  );

  const nextEvent = useMemo(() => {
    const upcoming = events
      .filter((e) => e.date >= today)
      .sort((a, b) =>
        a.date !== b.date
          ? a.date.localeCompare(b.date)
          : a.startTime.localeCompare(b.startTime)
      );
    return upcoming[0] ?? null;
  }, [events, today]);

  // --- Needs Attention ---
  const overdueTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.column !== "done" && t.dueDate < today)
        .sort(
          (a, b) =>
            (PRIORITY_ORDER[a.priority] ?? 9) -
            (PRIORITY_ORDER[b.priority] ?? 9)
        ),
    [tasks, today]
  );

  const atRiskProjects = useMemo(
    () =>
      projects.filter(
        (p) => p.status === "at-risk" || p.status === "needs-attention"
      ),
    [projects]
  );

  const peopleToContact = useMemo(
    () => people.filter((p) => p.shouldPoke),
    [people]
  );

  const hasAttentionItems =
    overdueTasks.length > 0 ||
    atRiskProjects.length > 0 ||
    peopleToContact.length > 0;

  const statusLabel: Record<string, string> = {
    "at-risk": "At Risk",
    "needs-attention": "Needs Attention",
    "going-well": "Going Well",
  };

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* ── Overview cards ───────────────────────────────────────── */}
      <section>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Active Projects */}
          <Card className="relative overflow-hidden border-border/60 bg-card">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-violet-500/70" />
            <CardHeader className="pb-2 pt-5">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Active Projects
                </CardTitle>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10">
                  <FolderKanban className="h-4 w-4 text-violet-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{activeProjectsCount}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {atRiskProjects.length > 0
                  ? `${atRiskProjects.length} need${atRiskProjects.length === 1 ? "s" : ""} attention`
                  : "All on track"}
              </p>
            </CardContent>
          </Card>

          {/* People */}
          <Card className="relative overflow-hidden border-border/60 bg-card">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-sky-500/70" />
            <CardHeader className="pb-2 pt-5">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  People
                </CardTitle>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10">
                  <Users className="h-4 w-4 text-sky-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{people.length}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {peopleToContact.length > 0
                  ? `${peopleToContact.length} to reach out to`
                  : "No follow-ups pending"}
              </p>
            </CardContent>
          </Card>

          {/* Tasks */}
          <Card className="relative overflow-hidden border-border/60 bg-card">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-emerald-500/70" />
            <CardHeader className="pb-2 pt-5">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Tasks
                </CardTitle>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10">
                  <CheckSquare className="h-4 w-4 text-emerald-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {tasksDueToday.length + tasksDueThisWeek.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {tasksDueToday.length} due today
                {tasksDueThisWeek.length > 0
                  ? ` · ${tasksDueThisWeek.length} this week`
                  : ""}
              </p>
            </CardContent>
          </Card>

          {/* Next meeting */}
          <Card className="relative overflow-hidden border-border/60 bg-card">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-amber-500/70" />
            <CardHeader className="pb-2 pt-5">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Next Meeting
                </CardTitle>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10">
                  <Calendar className="h-4 w-4 text-amber-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {nextEvent ? (
                <>
                  <p className="truncate text-base font-semibold leading-tight">
                    {nextEvent.title}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {nextEvent.date === today
                      ? `Today · ${formatTime(nextEvent.startTime)}`
                      : `${new Date(nextEvent.date + "T12:00:00").toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })} · ${formatTime(nextEvent.startTime)}`}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No upcoming meetings</p>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ── Needs Attention ──────────────────────────────────────── */}
      {hasAttentionItems && (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Needs Attention
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Overdue tasks */}
            {overdueTasks.length > 0 && (
              <Card className="border-destructive/30 bg-destructive/5">
                <CardHeader className="pb-2 pt-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-destructive" />
                    <CardTitle className="text-sm font-semibold text-destructive">
                      Overdue Tasks ({overdueTasks.length})
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {overdueTasks.slice(0, 5).map((task) => (
                    <div key={task.id} className="flex items-start gap-2">
                      <Badge
                        variant="destructive"
                        className="mt-0.5 shrink-0 px-1.5 py-0 text-[10px] font-semibold"
                      >
                        {task.priority}
                      </Badge>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium leading-tight">
                          {task.title}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          Due{" "}
                          {new Date(task.dueDate + "T12:00:00").toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric" }
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                  {overdueTasks.length > 5 && (
                    <p className="text-[11px] text-muted-foreground">
                      +{overdueTasks.length - 5} more
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* At-risk projects */}
            {atRiskProjects.length > 0 && (
              <Card className="border-amber-500/30 bg-amber-500/5">
                <CardHeader className="pb-2 pt-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                    <CardTitle className="text-sm font-semibold text-amber-400">
                      Projects at Risk ({atRiskProjects.length})
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {atRiskProjects.map((project) => (
                    <div
                      key={project.id}
                      className="flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium leading-tight">
                          {project.name}
                        </p>
                        {project.goingBad.length > 0 && (
                          <p className="truncate text-[10px] text-muted-foreground">
                            {project.goingBad[0]}
                          </p>
                        )}
                      </div>
                      <Badge
                        className={
                          project.status === "at-risk"
                            ? "shrink-0 border-0 bg-destructive/20 px-1.5 py-0 text-[10px] text-destructive"
                            : "shrink-0 border-0 bg-amber-500/20 px-1.5 py-0 text-[10px] text-amber-400"
                        }
                      >
                        {statusLabel[project.status]}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* People to poke */}
            {peopleToContact.length > 0 && (
              <Card className="border-violet-500/30 bg-violet-500/5">
                <CardHeader className="pb-2 pt-4">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-violet-400" />
                    <CardTitle className="text-sm font-semibold text-violet-400">
                      Follow Up ({peopleToContact.length})
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {peopleToContact.map((person) => (
                    <div key={person.id} className="flex items-start gap-2">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-[10px] font-semibold text-violet-300">
                        {person.name
                          .split(" ")
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium leading-tight">
                          {person.name}
                        </p>
                        <p className="truncate text-[10px] text-muted-foreground">
                          {person.role} · {person.company}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      )}

      {/* ── Today's Schedule ─────────────────────────────────────── */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Today&apos;s Schedule
          </h2>
        </div>

        {todayEvents.length === 0 ? (
          <Card className="border-border/60">
            <CardContent className="py-8 text-center">
              <p className="text-sm text-muted-foreground">
                No events scheduled for today.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="relative space-y-0">
            {/* Vertical timeline line */}
            <div className="absolute bottom-3 top-3 left-[5.25rem] w-px bg-border/60 sm:left-[6.25rem]" />

            {todayEvents.map((event, idx) => {
              const isLast = idx === todayEvents.length - 1;
              return (
                <div
                  key={event.id}
                  className={`relative flex items-start gap-4 ${isLast ? "pb-0" : "pb-5"}`}
                >
                  {/* Time column */}
                  <div className="w-20 shrink-0 pt-0.5 text-right sm:w-24">
                    <span className="text-xs font-medium tabular-nums text-muted-foreground">
                      {formatTime(event.startTime)}
                    </span>
                  </div>

                  {/* Timeline dot */}
                  <div className="relative z-10 mt-1.5 flex h-3 w-3 shrink-0 items-center justify-center">
                    <div className="h-2.5 w-2.5 rounded-full border-2 border-primary bg-background" />
                  </div>

                  {/* Event card */}
                  <div className="flex-1">
                    <div className="group flex cursor-default items-start justify-between gap-2 rounded-lg border border-border/50 bg-card px-4 py-3 transition-colors hover:border-border hover:bg-accent/40">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium leading-snug">
                          {event.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatTime(event.startTime)} –{" "}
                          {formatTime(event.endTime)}
                          {event.attendees.length > 0 && (
                            <>
                              {" · "}
                              {event.attendees.slice(0, 2).join(", ")}
                              {event.attendees.length > 2
                                ? ` +${event.attendees.length - 2} more`
                                : ""}
                            </>
                          )}
                        </p>
                        {event.notes && (
                          <p className="mt-1 line-clamp-1 text-xs italic text-muted-foreground/80">
                            {event.notes}
                          </p>
                        )}
                      </div>
                      {event.gdocUrl && (
                        <a
                          href={event.gdocUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100"
                          title="Open doc"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Quick Access ─────────────────────────────────────────── */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <ChevronRight className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Quick Access
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              {
                href: "/projects",
                label: "Projects",
                count: activeProjectsCount,
                sub: "total",
              },
              {
                href: "/people",
                label: "People",
                count: people.length,
                sub: "contacts",
              },
              {
                href: "/tasks",
                label: "Tasks",
                count: tasksDueToday.length,
                sub: "due today",
              },
              {
                href: "/calendar",
                label: "Calendar",
                count: todayEvents.length,
                sub: "today",
              },
            ] as const
          ).map((item) => (
            <Link key={item.href} href={item.href}>
              <div className="group flex cursor-pointer items-center justify-between rounded-lg border border-border/50 bg-card px-4 py-3 transition-colors hover:border-border hover:bg-accent/40">
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.count} {item.sub}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
