'use client';

import { createContext, useContext } from 'react';
import type { Task, SavedRoadmap } from '@/lib/constants';

export interface UserProfile {
  name: string;
  email: string;
  image?: string;
  course?: string;
  year?: string;
  semester?: string;
  major?: string;
  careerGoal?: string;
  collegeStart?: string;
  collegeEnd?: string;
  focusWindows?: string[];
  savedRoadmaps?: SavedRoadmap[];
}

export interface UserContextType {
    user: UserProfile;
    tasks: Task[];
    loading: boolean;
    updateUser: (newProfile: Partial<UserProfile>) => void;
    logout: () => void;
    addTask: (newTask: Omit<Task, 'id' | 'status'>) => void;
    updateTask: (updatedTask: Task) => void;
    deleteTask: (taskId: number) => void;
    saveRoadmap: (roadmap: SavedRoadmap) => void;
    removeRoadmap: (roadmapId: string) => void;
}

export const defaultUser: UserProfile = {
    name: 'Guest',
    email: '',
};

export const UserContext = createContext<UserContextType | undefined>(undefined);

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
