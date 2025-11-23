import {
  LayoutDashboard,
  Calendar,
  Wand2,
  BrainCircuit,
  BarChart2,
  Settings,
  Bot
} from 'lucide-react';

export const NAV_LINKS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/routine', label: 'AI Routine', icon: Wand2 },
  { href: '/skill-builder', label: 'Skill Builder', icon: BrainCircuit },
  { href: '/assistant', label: 'AI Assistant', icon: Bot },
  { href: '/calendar', label: 'Calendar & Tasks', icon: Calendar },
  { href: '/progress', label: 'Progress', icon: BarChart2 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export type Task = {
    id: number;
    title: string;
    subject: string;
    priority: 'High' | 'Medium' | 'Low';
    status: 'Pending' | 'Completed';
    dueDate: string; // For tasks, this is the deadline. For events, this is the start time.
    endDate?: string; // For events, this is the end time.
    type: 'Task' | 'Event';
    category: 'Academic' | 'Skill Development' | 'Personal';
    reminderMinutes: number; // 0 for no reminder
}

export type RoadmapStep = {
    step: number;
    title: string;
    description: string;
}

export type RoadmapSkill = {
    skill: string;
    roadmap: RoadmapStep[];
    courses: Array<{
        title: string;
        platform: string;
        url: string;
    }>;
}

export type SavedRoadmap = {
    id: string;
    careerGoal: string;
    roadmap: RoadmapSkill[];
    savedAt: string;
}

export const DEFAULT_TASKS: Task[] = [
    { id: 1, title: 'Complete calculus homework', subject: 'Mathematics', priority: 'High', status: 'Pending', dueDate: new Date().toISOString(), type: 'Task', category: 'Academic', reminderMinutes: 15 },
    { id: 2, title: 'Study for physics exam', subject: 'Physics', priority: 'High', status: 'Pending', dueDate: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString(), type: 'Task', category: 'Academic', reminderMinutes: 60 },
    { id: 3, title: 'AI Project Team Meeting', subject: 'AI', priority: 'Medium', status: 'Pending', dueDate: new Date().toISOString(), endDate: new Date(new Date().getTime() + 60 * 60 * 1000).toISOString(), type: 'Event', category: 'Skill Development', reminderMinutes: 0 },
    { id: 4, title: 'Read chapter 5 of history book', subject: 'History', priority: 'Low', status: 'Completed', dueDate: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(), type: 'Task', category: 'Academic', reminderMinutes: 0 },
    { id: 5, title: 'Prepare presentation for literature class', subject: 'Literature', priority: 'Medium', status: 'Pending', dueDate: new Date(new Date().setDate(new Date().getDate() + 3)).toISOString(), type: 'Task', category: 'Academic', reminderMinutes: 120},
    { id: 6, title: 'Practice Python coding challenges', subject: 'Programming', priority: 'Medium', status: 'Pending', dueDate: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString(), type: 'Task', category: 'Skill Development', reminderMinutes: 30 },
    { id: 7, title: 'Doctor Appointment', subject: 'Health', priority: 'Low', status: 'Completed', dueDate: new Date().toISOString(), endDate: new Date(new Date().getTime() + 30 * 60 * 1000).toISOString(), type: 'Event', category: 'Personal', reminderMinutes: 0 },
];
