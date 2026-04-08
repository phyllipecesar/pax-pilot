export type ProjectStatus = "going-well" | "needs-attention" | "at-risk";
export type TaskPriority = "P0" | "P1" | "P2" | "P3";
export type TaskColumn = "today" | "this-week" | "later" | "done";
export type SkillProficiency = 1 | 2 | 3 | 4 | 5;

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  goingWell: string[];
  goingBad: string[];
  whoToPoke: { personId: string; reason: string }[];
  actionItems: string[];
  linkedPeople: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Person {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  notes: string;
  lastContactDate: string;
  shouldPoke: boolean;
  linkedProjects: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  column: TaskColumn;
  projectId?: string;
  personId?: string;
  createdAt: string;
  updatedAt: string;
}

export type CalendarEventSource = "local" | "google";

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  attendees: string[];
  gdocUrl?: string;
  notes: string;
  source?: CalendarEventSource;
  googleEventId?: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  proficiency: SkillProficiency;
  notes: string;
}

export interface AgentMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface AppData {
  projects: Project[];
  people: Person[];
  tasks: Task[];
  events: CalendarEvent[];
  skills: Skill[];
  agentMessages: AgentMessage[];
}
