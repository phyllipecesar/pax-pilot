"use client";

import { createContext, useContext } from "react";
import { AppData, Project, Person, Task, CalendarEvent, Skill, AgentMessage } from "./types";
import { seedData } from "./seed-data";

const STORAGE_KEY = "pax-pilot-data";

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function now(): string {
  return new Date().toISOString();
}

export function loadData(): AppData {
  if (typeof window === "undefined") return seedData;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore parse errors
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
  return seedData;
}

export function saveData(data: AppData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// CRUD helpers — each returns a new AppData object
export const store = {
  // Projects
  createProject(data: AppData, project: Omit<Project, "id" | "createdAt" | "updatedAt">): AppData {
    const newProject: Project = { ...project, id: generateId("proj"), createdAt: now(), updatedAt: now() };
    return { ...data, projects: [...data.projects, newProject] };
  },
  updateProject(data: AppData, id: string, updates: Partial<Project>): AppData {
    return {
      ...data,
      projects: data.projects.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: now() } : p)),
    };
  },
  deleteProject(data: AppData, id: string): AppData {
    return { ...data, projects: data.projects.filter((p) => p.id !== id) };
  },

  // People
  createPerson(data: AppData, person: Omit<Person, "id" | "createdAt" | "updatedAt">): AppData {
    const newPerson: Person = { ...person, id: generateId("person"), createdAt: now(), updatedAt: now() };
    return { ...data, people: [...data.people, newPerson] };
  },
  updatePerson(data: AppData, id: string, updates: Partial<Person>): AppData {
    return {
      ...data,
      people: data.people.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: now() } : p)),
    };
  },
  deletePerson(data: AppData, id: string): AppData {
    return { ...data, people: data.people.filter((p) => p.id !== id) };
  },

  // Tasks
  createTask(data: AppData, task: Omit<Task, "id" | "createdAt" | "updatedAt">): AppData {
    const newTask: Task = { ...task, id: generateId("task"), createdAt: now(), updatedAt: now() };
    return { ...data, tasks: [...data.tasks, newTask] };
  },
  updateTask(data: AppData, id: string, updates: Partial<Task>): AppData {
    return {
      ...data,
      tasks: data.tasks.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: now() } : t)),
    };
  },
  deleteTask(data: AppData, id: string): AppData {
    return { ...data, tasks: data.tasks.filter((t) => t.id !== id) };
  },

  // Events
  createEvent(data: AppData, event: Omit<CalendarEvent, "id">): AppData {
    const newEvent: CalendarEvent = { ...event, id: generateId("event") };
    return { ...data, events: [...data.events, newEvent] };
  },
  updateEvent(data: AppData, id: string, updates: Partial<CalendarEvent>): AppData {
    return {
      ...data,
      events: data.events.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    };
  },
  deleteEvent(data: AppData, id: string): AppData {
    return { ...data, events: data.events.filter((e) => e.id !== id) };
  },

  // Skills
  createSkill(data: AppData, skill: Omit<Skill, "id">): AppData {
    const newSkill: Skill = { ...skill, id: generateId("skill") };
    return { ...data, skills: [...data.skills, newSkill] };
  },
  updateSkill(data: AppData, id: string, updates: Partial<Skill>): AppData {
    return {
      ...data,
      skills: data.skills.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    };
  },
  deleteSkill(data: AppData, id: string): AppData {
    return { ...data, skills: data.skills.filter((s) => s.id !== id) };
  },

  // Agent Messages
  addMessage(data: AppData, role: "user" | "assistant", content: string): AppData {
    const msg: AgentMessage = { id: generateId("msg"), role, content, timestamp: now() };
    return { ...data, agentMessages: [...data.agentMessages, msg] };
  },
};

// Context
export interface StoreContextType {
  data: AppData;
  setData: (data: AppData | ((prev: AppData) => AppData)) => void;
}

export const StoreContext = createContext<StoreContextType | null>(null);

export function useStore(): StoreContextType {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
