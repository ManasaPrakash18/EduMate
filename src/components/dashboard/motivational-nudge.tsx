'use client';

import { useState, useEffect, useMemo } from 'react';
import type { GenerateMotivationalNudgeInput } from '@/ai/flows/generate-motivational-nudge';
import { generateMotivationalNudge } from '@/ai/flows/generate-motivational-nudge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Lightbulb, RefreshCw } from 'lucide-react';
import type { UserProfile } from '@/hooks/use-user';
import { useUser } from '@/hooks/use-user';

export default function MotivationalNudge() {
  const [nudge, setNudge] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const { user, tasks } = useUser();
  
  const upcomingTasks = useMemo(() => {
    return tasks.filter(t => t.status === 'Pending').slice(0, 5);
  }, [tasks]);

  const fetchNudge = async () => {
    if (!user || !user.name || !user.careerGoal) {
        setNudge('Complete your profile in settings to get personalized nudges!');
        setLoading(false);
        return;
    };
    setLoading(true);
    try {
      const result = await generateMotivationalNudge({ 
          userProfile: {
              name: user.name,
              careerGoal: user.careerGoal,
          }, 
          upcomingTasks: upcomingTasks.map(t => ({ title: t.title, dueDate: t.dueDate }))
        });
      setNudge(result.nudge);
    } catch (error) {
      console.error('Failed to generate motivational nudge:', error);
      setNudge('Keep up the great work! Every step forward is a step towards achieving your goals.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user.email) {
        fetchNudge();
    }
  }, [user, tasks]);

  return (
    <Card className="glassmorphic">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="bg-primary/10 p-2 rounded-full">
            <Lightbulb className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold mb-1">Your Daily Nudge</p>
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ) : (
              <p className="text-muted-foreground">{nudge}</p>
            )}
          </div>
          <Button variant="ghost" size="icon" onClick={fetchNudge} disabled={loading} aria-label="Refresh nudge">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
