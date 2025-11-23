'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import TaskItem from './task-item';
import { useUser } from '@/hooks/use-user';
import { isToday } from 'date-fns';

export default function TodaysFocus() {
  const { tasks, loading } = useUser();

  const todaysTasks = useMemo(() => {
    return tasks.filter(task => isToday(new Date(task.dueDate)));
  }, [tasks]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-headline">Today's Focus</CardTitle>
        <CardDescription>Tasks due today.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            <TaskItem.Skeleton />
            <TaskItem.Skeleton />
            <TaskItem.Skeleton />
          </div>
        ) : todaysTasks.length > 0 ? (
          <div className="space-y-4">
            {todaysTasks.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <p>No tasks due today. Enjoy your day!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
