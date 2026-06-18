export type Language = 'en' | 'kh';

export interface Stakeholder {
  id: string;
  name: string;
  role: string;
}
export interface Topic {
  id: string;
  title: string;
  duration: number; // in minutes
  owner: string;    // Name of stakeholder
  description: string;
}

export interface MeetingAgenda {
  title: string;
  duration: number; // total in minutes
  stakeholders: Stakeholder[];
  topics: Topic[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}
