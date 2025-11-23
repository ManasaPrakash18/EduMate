
'use client';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import AppWrapper from './AppWrapper';
import { usePathname } from 'next/navigation';
import { UserContext, defaultUser, type UserProfile, type UserContextType } from '@/hooks/use-user';
import { useState, useEffect } from 'react';
import type { Task, SavedRoadmap } from '@/lib/constants';
import { DEFAULT_TASKS } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

const nonAppRoutes = ['/', '/login', '/signup', '/onboarding'];

function UserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<UserProfile>(defaultUser);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
      // Request notification permission on component mount
      if ('Notification' in window && Notification.permission === 'default') {
        toast({
          title: 'Enable Reminders?',
          description: 'Allow notifications to get reminders for your tasks.',
          action: <Button onClick={() => Notification.requestPermission()}>Allow</Button>,
        });
      }
    }, [toast]);
  
    useEffect(() => {
      // Schedule notifications whenever tasks change
      if ('Notification' in window && Notification.permission === 'granted') {
        tasks.forEach(task => {
          if (task.reminderMinutes > 0 && task.status === 'Pending') {
            const dueDate = new Date(task.dueDate);
            const reminderTime = new Date(dueDate.getTime() - task.reminderMinutes * 60000);
            const now = new Date();
  
            if (reminderTime > now) {
              const timeout = reminderTime.getTime() - now.getTime();
              setTimeout(() => {
                new Notification('Task Reminder', {
                  body: `Your task "${task.title}" is due in ${task.reminderMinutes} minutes.`,
                  icon: '/logo.png' // Assuming you have a logo in public
                });
              }, timeout);
            }
          }
        });
      }
    }, [tasks]);


    useEffect(() => {
        try {
            const storedUser = localStorage.getItem('userProfile');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
            const storedTasks = localStorage.getItem('userTasks');
            if (storedTasks) {
                setTasks(JSON.parse(storedTasks));
            } else {
                setTasks(DEFAULT_TASKS);
            }
        } catch (error) {
            console.error("Failed to parse from localStorage", error);
        } finally {
            setLoading(false);
        }
    }, []);

    const updateUser = (newProfile: Partial<UserProfile>) => {
        const updatedUser = { ...user, ...newProfile };
        setUser(updatedUser);
        localStorage.setItem('userProfile', JSON.stringify(updatedUser));
    };

    const updateTasksInStorage = (newTasks: Task[]) => {
        setTasks(newTasks);
        localStorage.setItem('userTasks', JSON.stringify(newTasks));
    };

    const addTask = (newTaskData: Omit<Task, 'id' | 'status'>) => {
        const newTask: Task = {
            ...newTaskData,
            id: Math.max(0, ...tasks.map(t => t.id)) + 1,
            status: 'Pending',
        };
        updateTasksInStorage([newTask, ...tasks]);
    };
    
    const updateTask = (updatedTask: Task) => {
        const newTasks = tasks.map(task => task.id === updatedTask.id ? updatedTask : task);
        updateTasksInStorage(newTasks);
    };

    const deleteTask = (taskId: number) => {
        const newTasks = tasks.filter(task => task.id !== taskId);
        updateTasksInStorage(newTasks);
    };

    const saveRoadmap = (roadmap: SavedRoadmap) => {
        const updatedUser = {
            ...user,
            savedRoadmaps: [...(user.savedRoadmaps || []), roadmap],
        };
        setUser(updatedUser);
        localStorage.setItem('userProfile', JSON.stringify(updatedUser));
    };

    const removeRoadmap = (roadmapId: string) => {
        const updatedUser = {
            ...user,
            savedRoadmaps: (user.savedRoadmaps || []).filter(r => r.id !== roadmapId),
        };
        setUser(updatedUser);
        localStorage.setItem('userProfile', JSON.stringify(updatedUser));
    };

    const logout = () => {
        localStorage.removeItem('userProfile');
        localStorage.removeItem('userTasks');
        setUser(defaultUser);
        setTasks(DEFAULT_TASKS);
    };
    
    const value: UserContextType = { user, loading, updateUser, logout, tasks, addTask, updateTask, deleteTask, saveRoadmap, removeRoadmap };

    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    );
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isAppPage = !nonAppRoutes.includes(pathname);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <title>EduMateAI - Your AI-Powered Student Companion</title>
      </head>
      <body className={cn('font-body antialiased min-h-screen bg-background')}>
        <UserProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {isAppPage ? <AppWrapper>{children}</AppWrapper> : children}
            <Toaster />
          </ThemeProvider>
        </UserProvider>
      </body>
    </html>
  );
}
