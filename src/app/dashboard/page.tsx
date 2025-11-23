'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import MotivationalNudge from '@/components/dashboard/motivational-nudge';
import ProgressRings from '@/components/dashboard/progress-rings';
import TodaysFocus from '@/components/dashboard/todays-focus';
import AddTaskButton from '@/components/dashboard/add-task-button';
import { useUser } from '@/hooks/use-user';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
    const { user, loading } = useUser();
    
    if (loading) {
      return (
         <div className="space-y-6">
            <div className="flex justify-between items-center">
                <Skeleton className="h-9 w-1/3" />
                <Skeleton className="h-10 w-32" />
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-60 w-full" />
                </div>
                <div className="lg:col-span-1">
                    <Skeleton className="h-80 w-full" />
                </div>
            </div>
         </div>
      );
    }
    
  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
         <h1 className="text-3xl font-bold font-headline">
          Welcome back, {user.name.split(' ')[0]}!
        </h1>
        <AddTaskButton />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <MotivationalNudge />
          <ProgressRings />
        </div>
        <div className="lg:col-span-1">
          <TodaysFocus />
        </div>
      </div>
    </div>
  );
}
