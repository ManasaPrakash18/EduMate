'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import type { GenerateRoutineOutput } from '@/ai/flows/generate-weekly-routine';
import { ScrollArea } from '../ui/scroll-area';
import type { RoutineWithId } from './routine-manager';

type RoutineTrackerProps = {
  routines: RoutineWithId[];
};

const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function RoutineTracker({ routines }: RoutineTrackerProps) {
  const [selectedRoutineId, setSelectedRoutineId] = useState<string | undefined>();
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // If the selected routine is deleted, reset the selection
    if (selectedRoutineId && !routines.find(r => String(r.id) === selectedRoutineId)) {
      setSelectedRoutineId(undefined);
    }
    // If there's no selection but there are routines, select the first one
    else if (!selectedRoutineId && routines.length > 0) {
      setSelectedRoutineId(String(routines[0].id));
    }
  }, [routines, selectedRoutineId]);


  const selectedRoutine = routines.find(r => String(r.id) === selectedRoutineId);

  const handleTaskToggle = (day: string, task: string, timeSlot: string) => {
    const taskId = `${selectedRoutineId}-${day}-${timeSlot}-${task}`;
    setCompletedTasks(prev => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const calculateProgress = () => {
    if (!selectedRoutine) return 0;
    const totalTasks = selectedRoutine.schedule.length;
    if (totalTasks === 0) return 0;

    const completedCount = selectedRoutine.schedule.filter(event => {
      const taskId = `${selectedRoutineId}-${event.day}-${event.timeSlot}-${event.task}`;
      return !!completedTasks[taskId];
    }).length;

    return (completedCount / totalTasks) * 100;
  };

  const progress = calculateProgress();
  
  const groupedSchedule = selectedRoutine ? 
    dayOrder.reduce((acc, day) => {
      const events = selectedRoutine.schedule.filter(e => e.day === day).sort((a,b) => a.timeSlot.localeCompare(b.timeSlot));
      if (events.length > 0) {
        acc[day] = events;
      }
      return acc;
    }, {} as Record<string, GenerateRoutineOutput['schedule']>) 
    : {};


  return (
    <Card>
      <CardHeader>
        <CardTitle>Routine Tracker</CardTitle>
        <CardDescription>Track your progress against your saved routines.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {routines.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <p>No saved routines to track.</p>
            <p className="text-sm">Generate and save a routine first.</p>
          </div>
        ) : (
          <>
            <Select onValueChange={setSelectedRoutineId} value={selectedRoutineId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a routine to track" />
              </SelectTrigger>
              <SelectContent>
                {routines.map(routine => (
                  <SelectItem key={routine.id} value={String(routine.id)}>
                    Routine from {new Date(routine.id).toLocaleString()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedRoutine && (
              <div className="space-y-4">
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Overall Progress</span>
                        <span className="text-sm font-bold">{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} />
                </div>
                <ScrollArea className="h-96 border rounded-md p-4">
                  <div className="space-y-4">
                    {Object.keys(groupedSchedule).length > 0 ? (
                      Object.entries(groupedSchedule).map(([day, events]) => (
                        <div key={day}>
                          <h4 className="font-semibold mb-2">{day}</h4>
                          <div className="space-y-3">
                            {events.map((event, index) => {
                              const taskId = `${selectedRoutineId}-${day}-${event.timeSlot}-${event.task}`;
                              const isCompleted = !!completedTasks[taskId];
                              return (
                                  <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                                      <Checkbox
                                          id={taskId}
                                          checked={isCompleted}
                                          onCheckedChange={() => handleTaskToggle(day, event.task, event.timeSlot)}
                                      />
                                      <label htmlFor={taskId} className="flex-1 text-sm cursor-pointer">
                                          <span className={`font-medium ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>{event.task}</span>
                                          <p className="text-xs text-muted-foreground font-mono">{event.timeSlot} - <span className='font-sans font-bold'>{event.type}</span></p>
                                      </label>
                                  </div>
                              );
                            })}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-muted-foreground py-8">
                        <p>This routine has no events to track.</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
