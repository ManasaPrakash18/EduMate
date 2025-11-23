'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { GenerateRoutineOutput } from '@/ai/flows/generate-weekly-routine';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import type { RoutineWithId } from './routine-manager';

type SavedRoutinesProps = {
  routines: RoutineWithId[];
  onDeleteRoutine: (id: number) => void;
};

const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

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


export default function SavedRoutines({ routines, onDeleteRoutine }: SavedRoutinesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Saved Routines</CardTitle>
        <CardDescription>Review your previously generated and saved routines.</CardDescription>
      </CardHeader>
      <CardContent>
        {routines.length === 0 ? (
          <div className="text-center text-muted-foreground py-8 border-2 border-dashed rounded-lg">
            <p>You haven't saved any routines yet.</p>
          </div>
        ) : (
          <Accordion type="single" collapsible className="w-full">
            {routines.map((routine, index) => {
               const groupedSchedule = dayOrder.reduce((acc, day) => {
                    const events = routine.schedule.filter(e => e.day === day).sort((a,b) => a.timeSlot.localeCompare(b.timeSlot));
                    if (events.length > 0) {
                        acc[day] = events;
                    }
                    return acc;
                }, {} as Record<string, GenerateRoutineOutput['schedule']>);


              return (
                <AccordionItem value={`item-${index}`} key={routine.id}>
                    <div className="flex items-center justify-between w-full">
                        <AccordionTrigger className="flex-1">
                            Routine from {new Date(routine.id).toLocaleString()}
                        </AccordionTrigger>
                         <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="mr-2 h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10">
                                    <Trash2 className="w-4 h-4"/>
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This action cannot be undone. This will permanently delete this routine.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => onDeleteRoutine(routine.id)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                  <AccordionContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4 p-4">
                       {Object.entries(groupedSchedule).map(([day, events]) => (
                            <div key={day} className="space-y-2">
                                <h3 className="font-bold text-center">{day}</h3>
                                <div className="space-y-2">
                                {events.map((event, index) => (
                                    <div key={index} className={`p-3 rounded-lg border text-left ${getEventTypeColor(event.type)}`}>
                                        <p className="font-semibold text-sm">{event.task}</p>
                                        <p className="text-xs text-muted-foreground font-mono">{event.timeSlot}</p>
                                        <p className="text-xs font-bold mt-1 opacity-80">{event.type}</p>
                                    </div>
                                ))}
                                </div>
                            </div>
                        ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
}
