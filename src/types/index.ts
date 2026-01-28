// User types
export interface User {
  id: string;
  name: string;
  avatar: string;
  role: 'host' | 'guest' | 'ai';
  isOnline?: boolean;
}

// Topic types
export interface Topic {
  id: string;
  title: string;
  summary: string;
  source: string;
  sourceUrl?: string;
  angles: string[];
  votes: number;
  comments: number;
  hasVoted?: boolean;
  createdAt: Date;
  tags: string[];
}

// Discussion types
export interface Message {
  id: string;
  content: string;
  author: User;
  timestamp: Date;
  replies?: Message[];
  attachments?: Attachment[];
  mentions?: string[];
}

export interface Discussion {
  id: string;
  title: string;
  topic?: string;
  messages: Message[];
  participants: User[];
  lastActivity: Date;
}

export interface Attachment {
  id: string;
  type: 'link' | 'image' | 'file';
  url: string;
  title?: string;
  description?: string;
}

// Framework types
export interface FrameworkSection {
  id: string;
  title: string;
  startTime: number;
  endTime: number;
  duration: number;
  description: string;
  talkingPoints: string[];
  order: number;
}

export interface PodcastFramework {
  id: string;
  title: string;
  totalDuration: number;
  sections: FrameworkSection[];
  createdAt: Date;
  updatedAt: Date;
}

// Material types
export interface Material {
  id: string;
  title: string;
  url: string;
  description?: string;
  type: 'article' | 'video' | 'paper' | 'tool' | 'other';
  tags: string[];
  addedBy: User;
  addedAt: Date;
  favicon?: string;
}

// Script types
export interface ScriptLine {
  id: string;
  timestamp: number;
  speaker: User;
  content: string;
  notes?: string;
}

export interface PodcastScript {
  id: string;
  title: string;
  lines: ScriptLine[];
  speakers: User[];
  totalDuration: number;
  wordCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// AI Assistant types
export interface AISuggestion {
  id: string;
  type: 'topic' | 'framework' | 'material' | 'script';
  content: string;
  context?: string;
  applied: boolean;
  createdAt: Date;
}

// App state
export type ViewType = 'topics' | 'discussions' | 'framework' | 'materials' | 'script';

export interface AppState {
  currentView: ViewType;
  selectedTopicId?: string;
  selectedDiscussionId?: string;
  aiPanelOpen: boolean;
}
