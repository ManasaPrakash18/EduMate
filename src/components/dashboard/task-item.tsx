import { Badge } from '@/components/ui/badge';
import type { Task } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Skeleton } from '../ui/skeleton';
import { format, isPast, isToday } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

type TaskItemProps = {
  task: Task;
};

export default function TaskItem({ task }: TaskItemProps) {
  const priorityColors = {
    High: 'bg-red-500/20 text-red-700 dark:text-red-400 border-red-500/30',
    Medium: 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border-yellow-500/30',
    Low: 'bg-green-500/20 text-green-700 dark:text-green-400 border-green-500/30',
  };
  
  const dueDate = new Date(task.dueDate);
  const isOverdue = isPast(dueDate) && !isToday(dueDate);

  return (
    <>
      <div className="flex-1">
        <label
          htmlFor={`task-${task.id}`}
          className={cn(
            'font-medium cursor-pointer',
            task.status === 'Completed' && 'line-through text-muted-foreground'
          )}
        >
          {task.title}
        </label>
        <div className="text-sm text-muted-foreground flex items-center gap-4">
            <span>{task.subject}</span>
             <div className={cn("flex items-center gap-1 text-xs", { "text-red-500": isOverdue && task.status !== 'Completed'})}>
                <CalendarIcon className="w-3 h-3"/>
                {format(dueDate, 'MMM d, yyyy, p')}
            </div>
        </div>
      </div>
      <Badge
        variant="outline"
        className={cn('hidden sm:inline-flex', priorityColors[task.priority])}
      >
        {task.priority}
      </Badge>
    </>
  );
}

TaskItem.Skeleton = function TaskItemSkeleton() {
    return (
        <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-5 rounded-sm" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
        </div>
    );
}
