"use client";

import { useState, useCallback, useEffect } from "react";
import { useSession, signIn } from "next-auth/react";
import { useStore } from "@/lib/store";
import { store } from "@/lib/store";
import { CalendarEvent } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Plus,
  Clock,
  Users,
  FileText,
  ExternalLink,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CloudOff,
  Check,
} from "lucide-react";

// ─── helpers ────────────────────────────────────────────────────────────────

function getWeekDays(anchor: Date): Date[] {
  const day = anchor.getDay(); // 0=Sun
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() - ((day + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function formatDayHeader(d: Date): { dow: string; num: number; month: string } {
  return {
    dow: d.toLocaleDateString("en-US", { weekday: "short" }),
    num: d.getDate(),
    month: d.toLocaleDateString("en-US", { month: "short" }),
  };
}

function formatTime(t: string): string {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${ampm}`;
}

function isToday(d: Date): boolean {
  return toDateStr(d) === toDateStr(new Date());
}

function timeAgo(isoStr: string): string {
  const diff = Date.now() - new Date(isoStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

// ─── event card ─────────────────────────────────────────────────────────────

interface EventCardProps {
  event: CalendarEvent;
  onDelete: (id: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
}

function EventCard({ event, onDelete, onUpdateNotes }: EventCardProps) {
  const [notesOpen, setNotesOpen] = useState(false);
  const [notesValue, setNotesValue] = useState(event.notes);
  const isGoogle = event.source === "google";

  function handleSaveNotes() {
    onUpdateNotes(event.id, notesValue);
    setNotesOpen(false);
  }

  return (
    <Card className="group relative border-border/60 bg-card hover:border-primary/50 transition-colors">
      <CardContent className="p-3 space-y-1.5">
        {/* source badge */}
        <div className="flex items-center gap-1.5">
          {isGoogle ? (
            <Badge variant="outline" className="text-[9px] h-3.5 px-1 border-blue-500/40 text-blue-400">
              Google
            </Badge>
          ) : (
            <Badge variant="outline" className="text-[9px] h-3.5 px-1 border-emerald-500/40 text-emerald-400">
              Local
            </Badge>
          )}
        </div>

        {/* title + actions */}
        <div className="flex items-start justify-between gap-2">
          <span className="text-sm font-semibold text-foreground leading-tight line-clamp-2">
            {event.title}
          </span>
          {!isGoogle && (
            <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              <Dialog open={notesOpen} onOpenChange={setNotesOpen}>
                <DialogTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      title="Edit notes"
                      onClick={() => setNotesValue(event.notes)}
                    />
                  }
                >
                  <Pencil />
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Notes — {event.title}</DialogTitle>
                  </DialogHeader>
                  <Textarea
                    value={notesValue}
                    onChange={(e) => setNotesValue(e.target.value)}
                    rows={5}
                    placeholder="Add notes…"
                    className="mt-2"
                  />
                  <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" onClick={() => setNotesOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleSaveNotes}>Save</Button>
                  </div>
                </DialogContent>
              </Dialog>
              <Button
                variant="ghost"
                size="icon-xs"
                title="Delete event"
                onClick={() => onDelete(event.id)}
              >
                <Trash2 className="text-destructive" />
              </Button>
            </div>
          )}
        </div>

        {/* time */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="size-3 shrink-0" />
          <span>
            {formatTime(event.startTime)} – {formatTime(event.endTime)}
          </span>
        </div>

        {/* attendees */}
        {event.attendees.length > 0 && (
          <div className="flex items-start gap-1">
            <Users className="size-3 text-muted-foreground mt-0.5 shrink-0" />
            <div className="flex flex-wrap gap-1">
              {event.attendees.map((a) => (
                <Badge key={a} variant="secondary" className="text-[10px] h-4">
                  {a}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* gdoc link */}
        {event.gdocUrl && (
          <a
            href={event.gdocUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
          >
            <ExternalLink className="size-3 shrink-0" />
            <span className="truncate">GDoc</span>
          </a>
        )}

        {/* notes */}
        {event.notes && (
          <div className="flex items-start gap-1 pt-1">
            <FileText className="size-3 text-muted-foreground mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground line-clamp-2">{event.notes}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── add event form ──────────────────────────────────────────────────────────

interface AddEventForm {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  attendees: string;
  gdocUrl: string;
  notes: string;
}

const emptyForm = (): AddEventForm => ({
  title: "",
  date: toDateStr(new Date()),
  startTime: "09:00",
  endTime: "10:00",
  attendees: "",
  gdocUrl: "",
  notes: "",
});

// ─── google sync bar ────────────────────────────────────────────────────────

interface SyncBarProps {
  lastSynced: string | null;
  syncing: boolean;
  onSync: () => void;
  connected: boolean;
  onConnect: () => void;
}

function SyncBar({ lastSynced, syncing, onSync, connected, onConnect }: SyncBarProps) {
  if (!connected) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/20 px-4 py-2.5">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CloudOff className="size-4" />
          <span>Google Calendar not connected</span>
        </div>
        <Button size="sm" variant="outline" onClick={onConnect}>
          <svg className="size-4 mr-1.5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Connect Google Calendar
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/20 px-4 py-2.5">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Check className="size-4 text-emerald-400" />
        <span>Google Calendar connected</span>
        {lastSynced && (
          <span className="text-xs text-muted-foreground/60">
            · Last synced {timeAgo(lastSynced)}
          </span>
        )}
      </div>
      <Button size="sm" variant="outline" onClick={onSync} disabled={syncing}>
        <RefreshCw className={`size-3.5 mr-1.5 ${syncing ? "animate-spin" : ""}`} />
        {syncing ? "Syncing…" : "Sync Now"}
      </Button>
    </div>
  );
}

// ─── page ────────────────────────────────────────────────────────────────────

export default function CalendarPage() {
  const { data, setData } = useStore();
  const { data: session, status } = useSession();
  const [anchorDate, setAnchorDate] = useState(new Date());
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState<AddEventForm>(emptyForm());
  const [googleEvents, setGoogleEvents] = useState<CalendarEvent[]>([]);
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const isConnected = status === "authenticated" && !!session;
  const weekDays = getWeekDays(anchorDate);

  const syncGoogleCalendar = useCallback(async () => {
    if (!isConnected) return;

    setSyncing(true);
    try {
      const start = weekDays[0];
      const end = new Date(weekDays[6]);
      end.setDate(end.getDate() + 1);

      const res = await fetch(
        `/api/calendar/sync?timeMin=${start.toISOString()}&timeMax=${end.toISOString()}`
      );

      if (!res.ok) {
        console.error("Sync failed:", res.status);
        return;
      }

      const data = await res.json();
      const mapped: CalendarEvent[] = data.events.map(
        (e: { id: string; title: string; date: string; startTime: string; endTime: string; attendees: string[]; description: string }) => ({
          id: `gcal-${e.id}`,
          title: e.title,
          date: e.date,
          startTime: e.startTime,
          endTime: e.endTime,
          attendees: e.attendees,
          notes: e.description,
          source: "google" as const,
          googleEventId: e.id,
        })
      );

      setGoogleEvents(mapped);
      setLastSynced(data.syncedAt);
    } catch (err) {
      console.error("Sync error:", err);
    } finally {
      setSyncing(false);
    }
  }, [isConnected, weekDays]);

  // Auto-sync when connected and week changes
  useEffect(() => {
    if (isConnected) {
      syncGoogleCalendar();
    }
  }, [isConnected, anchorDate]); // eslint-disable-line react-hooks/exhaustive-deps

  function prevWeek() {
    const d = new Date(anchorDate);
    d.setDate(d.getDate() - 7);
    setAnchorDate(d);
  }

  function nextWeek() {
    const d = new Date(anchorDate);
    d.setDate(d.getDate() + 7);
    setAnchorDate(d);
  }

  function goToday() {
    setAnchorDate(new Date());
  }

  function eventsForDay(dateStr: string): CalendarEvent[] {
    const localEvents = (data.events ?? [])
      .filter((e) => e.date === dateStr)
      .map((e) => ({ ...e, source: e.source ?? ("local" as const) }));

    const gEvents = googleEvents.filter((e) => e.date === dateStr);

    return [...localEvents, ...gEvents].sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );
  }

  function handleDelete(id: string) {
    setData((prev) => store.deleteEvent(prev, id));
  }

  function handleUpdateNotes(id: string, notes: string) {
    setData((prev) => store.updateEvent(prev, id, { notes }));
  }

  function handleAddEvent() {
    if (!form.title.trim()) return;
    const attendees = form.attendees
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setData((prev) =>
      store.createEvent(prev, {
        title: form.title.trim(),
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        attendees,
        gdocUrl: form.gdocUrl.trim() || undefined,
        notes: form.notes.trim(),
        source: "local",
      })
    );
    setForm(emptyForm());
    setAddOpen(false);
  }

  function handleConnect() {
    signIn("google");
  }

  const weekLabel = (() => {
    const start = weekDays[0];
    const end = weekDays[6];
    const sMonth = start.toLocaleDateString("en-US", { month: "short" });
    const eMonth = end.toLocaleDateString("en-US", { month: "short" });
    const year = end.getFullYear();
    if (sMonth === eMonth) {
      return `${sMonth} ${start.getDate()} – ${end.getDate()}, ${year}`;
    }
    return `${sMonth} ${start.getDate()} – ${eMonth} ${end.getDate()}, ${year}`;
  })();

  return (
    <div className="space-y-4">
      {/* header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Calendar</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{weekLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToday}>
            Today
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={prevWeek}>
            <ChevronLeft />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={nextWeek}>
            <ChevronRight />
          </Button>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger
              render={
                <Button size="sm" onClick={() => setForm(emptyForm())} />
              }
            >
              <Plus />
              Add Event
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add Event</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 mt-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Title *
                  </label>
                  <Input
                    placeholder="Event title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Date
                  </label>
                  <Input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Start
                    </label>
                    <Input
                      type="time"
                      value={form.startTime}
                      onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      End
                    </label>
                    <Input
                      type="time"
                      value={form.endTime}
                      onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Attendees
                  </label>
                  <Input
                    placeholder="Alice, Bob, Carol"
                    value={form.attendees}
                    onChange={(e) => setForm({ ...form, attendees: e.target.value })}
                  />
                  <p className="text-[11px] text-muted-foreground">Comma-separated</p>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    GDoc URL
                  </label>
                  <Input
                    placeholder="https://docs.google.com/…"
                    value={form.gdocUrl}
                    onChange={(e) => setForm({ ...form, gdocUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Notes
                  </label>
                  <Textarea
                    placeholder="Any notes…"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    rows={3}
                  />
                </div>
                <Separator />
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setAddOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddEvent} disabled={!form.title.trim()}>
                    Create Event
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Google Calendar sync bar */}
      <SyncBar
        lastSynced={lastSynced}
        syncing={syncing}
        onSync={syncGoogleCalendar}
        connected={isConnected}
        onConnect={handleConnect}
      />

      {/* week grid */}
      <div className="grid grid-cols-7 gap-2 min-h-0">
        {weekDays.map((day) => {
          const dateStr = toDateStr(day);
          const { dow, num, month } = formatDayHeader(day);
          const today = isToday(day);
          const events = eventsForDay(dateStr);

          return (
            <div key={dateStr} className="flex flex-col gap-2">
              {/* day header */}
              <div
                className={`flex flex-col items-center py-2 rounded-lg ${
                  today
                    ? "bg-primary/10 border border-primary/40"
                    : "bg-muted/30 border border-border/40"
                }`}
              >
                <span
                  className={`text-[11px] font-semibold uppercase tracking-widest ${
                    today ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {dow}
                </span>
                <span
                  className={`text-xl font-bold leading-tight ${
                    today ? "text-primary" : "text-foreground"
                  }`}
                >
                  {num}
                </span>
                <span
                  className={`text-[10px] ${
                    today ? "text-primary/70" : "text-muted-foreground/60"
                  }`}
                >
                  {month}
                </span>
              </div>

              {/* events */}
              <div className="flex flex-col gap-2 min-h-[120px]">
                {events.length === 0 ? (
                  <div className="flex-1 rounded-lg border border-dashed border-border/30" />
                ) : (
                  events.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onDelete={handleDelete}
                      onUpdateNotes={handleUpdateNotes}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
