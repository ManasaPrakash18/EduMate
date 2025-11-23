'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { generateRoutine, type GenerateRoutineOutput } from '@/ai/flows/generate-weekly-routine';
import { useUser } from '@/hooks/use-user';
import { Wand2, Save } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';

type RoutineGeneratorProps = {
    onRoutineGenerated: (routine: GenerateRoutineOutput) => void;
};


const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const groupScheduleByDay = (schedule: GenerateRoutineOutput['schedule']) => {
  const grouped: Record<string, GenerateRoutineOutput['schedule']> = {};
  schedule.forEach(event => {
    const day = event.day;
    if (!grouped[day]) {
      grouped[day] = [];
    }
    grouped[day].push(event);
  });

  const orderedGroup: Record<string, GenerateRoutineOutput['schedule']> = {};
  dayOrder.forEach(day => {
    if (grouped[day]) {
      // Sort events within the day by start time
      orderedGroup[day] = grouped[day].sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));
    }
  });

  return orderedGroup;
};

const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'Study': return 'bg-blue-500/20 border-blue-500/50 text-blue-800 dark:text-blue-300';
      case 'College': return 'bg-purple-500/20 border-purple-500/50 text-purple-800 dark:text-purple-300';
      case 'Skill': return 'bg-green-500/20 border-green-500/50 text-green-800 dark:text-green-300';
      case 'Break': return 'bg-yellow-500/20 border-yellow-500/50 text-yellow-800 dark:text-yellow-300';
      case 'Personal': return 'bg-pink-500/20 border-pink-500/50 text-pink-800 dark:text-pink-300';
      case 'Task': return 'bg-orange-500/20 border-orange-500/50 text-orange-800 dark:text-orange-300';
      default: return 'bg-gray-500/20 border-gray-500/50 text-gray-800 dark:text-gray-300';
    }
}

export default function RoutineGenerator({ onRoutineGenerated }: RoutineGeneratorProps) {
  const [routine, setRoutine] = useState<GenerateRoutineOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [preferences, setPreferences] = useState('I prefer to have my evenings free for personal time.');
  const { toast } = useToast();
  const { user, tasks } = useUser();

  const handleGenerate = async () => {
    if (!user.course || !user.major || !user.careerGoal) {
        toast({
            title: "User Profile Needed",
            description: "Please complete your profile in settings before generating a routine.",
            variant: "destructive"
        });
        return;
    }

    setLoading(true);
    setRoutine(null);
    try {
      const pendingTasks = tasks.filter(t => t.status === 'Pending').map(t => ({ title: t.title, dueDate: t.dueDate }));
      const result = await generateRoutine({
        userProfile: {
          course: user.course!,
          year: user.year!,
          semester: user.semester!,
          major: user.major!,
          careerGoal: user.careerGoal!,
          collegeStart: user.collegeStart!,
          collegeEnd: user.collegeEnd!,
          focusWindows: user.focusWindows || [],
        },
        preferences: preferences,
        tasks: pendingTasks,
        skillsToDevelop: ['Python', 'Data Analysis', 'Machine Learning']
      });
      setRoutine(result);
    } catch (error) {
      console.error('Failed to generate routine:', error);
      toast({
        title: 'Error',
        description: 'Could not generate a routine. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleSave = () => {
    if (routine) {
      onRoutineGenerated(routine);
      toast({
          title: 'Routine Saved!',
          description: 'Your new schedule has been saved.',
      });
    }
  }

  const groupedSchedule = routine ? groupScheduleByDay(routine.schedule) : {};

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className='space-y-2'>
            <Label htmlFor='preferences-prompt'>Your Preferences</Label>
            <Textarea
              id="preferences-prompt"
              placeholder="e.g., I need more time for my AI project on weekends."
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
            />
             <p className="text-sm text-muted-foreground">
              Add any specific preferences or constraints for your schedule. The routine will also consider your pending tasks.
            </p>
          </div>
          <div className="flex items-center justify-end">
            <Button onClick={handleGenerate} disabled={loading || !user.email}>
              <Wand2 className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Generating...' : 'Generate Routine'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
                <Card key={i}>
                    <CardHeader>
                        <Skeleton className="h-6 w-3/4"/>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-16 w-full"/>
                        <Skeleton className="h-16 w-full"/>
                        <Skeleton className="h-16 w-full"/>
                    </CardContent>
                </Card>
            ))}
        </div>
      )}

      {routine && (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <CardTitle className="font-headline">Your New Routine</CardTitle>
                    <Button variant="secondary" onClick={handleSave}><Save className="mr-2 h-4 w-4"/> Save Routine</Button>
                </CardHeader>
                <CardContent>
                     <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
                        {dayOrder.map(day => (
                            <div key={day} className="space-y-2">
                                <h3 className="font-bold text-center">{day}</h3>
                                <div className="space-y-2">
                                {groupedSchedule[day] ? groupedSchedule[day].map((event, index) => (
                                    <div key={index} className={`p-3 rounded-lg border text-left ${getEventTypeColor(event.type)}`}>
                                        <p className="font-semibold text-sm">{event.task}</p>
                                        <p className="text-xs text-muted-foreground font-mono">{event.timeSlot}</p>
                                        <p className="text-xs font-bold mt-1 opacity-80">{event.type}</p>
                                    </div>
                                )) : (
                                  <div className="text-center text-sm text-muted-foreground pt-4">No events</div>
                                )}
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

           
             <Alert>
                <Wand2 className="h-4 w-4" />
                <AlertTitle className="font-headline">AI Reasoning</AlertTitle>
                <AlertDescription asChild>
                  <div className='space-y-2 text-sm'>
                      <p><strong>Overall Strategy:</strong> {routine.reasoning.overallStrategy}</p>
                      <p><strong>Focus Windows:</strong> {routine.reasoning.focusWindows}</p>
                      <p><strong>Evenings & Weekends:</strong> {routine.reasoning.eveningsAndWeekends}</p>
                      <p><strong>Balance:</strong> {routine.reasoning.balance}</p>
                  </div>
                </AlertDescription>
            </Alert>
        </div>
      )}
    </div>
  );
}
