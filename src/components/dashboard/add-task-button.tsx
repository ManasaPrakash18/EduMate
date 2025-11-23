'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { format } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { type Task } from '@/lib/constants';

export default function AddTaskButton() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { addTask } = useUser();
  const [currentType, setCurrentType] = useState<'Task' | 'Event'>('Task');


  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();

    const form = e.target as HTMLFormElement;
    const title = (form.elements.namedItem('title') as HTMLInputElement).value;
    const subject = (form.elements.namedItem('subject') as HTMLInputElement).value;
    const priority = (form.elements.namedItem('priority') as HTMLSelectElement).value as Task['priority'];
    const category = (form.elements.namedItem('category') as HTMLSelectElement).value as Task['category'];
    const type = (form.elements.namedItem('type') as HTMLSelectElement).value as Task['type'];
    const reminderMinutes = parseInt((form.elements.namedItem('reminderMinutes') as HTMLInputElement).value, 10);
    
    let dueDate: string;
    let endDate: string | undefined;

    if (type === 'Event') {
        const startDate = (form.elements.namedItem('startDate') as HTMLInputElement).value;
        const startTime = (form.elements.namedItem('startTime') as HTMLInputElement).value;
        const endDateVal = (form.elements.namedItem('endDate') as HTMLInputElement).value;
        const endTime = (form.elements.namedItem('endTime') as HTMLInputElement).value;
        dueDate = new Date(`${startDate}T${startTime}`).toISOString();
        endDate = new Date(`${endDateVal}T${endTime}`).toISOString();
    } else {
        const dueDateVal = (form.elements.namedItem('dueDate') as HTMLInputElement).value;
        const dueTime = (form.elements.namedItem('dueTime') as HTMLInputElement).value;
        dueDate = new Date(`${dueDateVal}T${dueTime}`).toISOString();
    }


    const newTaskData = {
        title,
        subject,
        priority,
        category,
        type,
        dueDate,
        endDate,
        reminderMinutes: reminderMinutes >= 0 ? reminderMinutes : 0,
    };

    addTask(newTaskData);
    toast({
        title: 'Item Added!',
        description: `${title} has been added to your list.`,
    });
    setOpen(false);
  };

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PlusCircle className="mr-2 h-4 w-4" /> Add Task/Event
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <form onSubmit={handleSaveTask}>
            <DialogHeader>
              <DialogTitle>Add New Task/Event</DialogTitle>
              <DialogDescription>
                Fill in the details to add a new task or event.
              </DialogDescription>
            </DialogHeader>
             <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">Type</Label>
                     <Select name="type" value={currentType} onValueChange={(val) => setCurrentType(val as 'Task' | 'Event')}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Task">Task</SelectItem>
                            <SelectItem value="Event">Event</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="title" className="text-right">Title</Label>
                    <Input id="title" name="title" className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="subject" className="text-right">Subject</Label>
                    <Input id="subject" name="subject" className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category" className="text-right">Category</Label>
                    <Select name="category" defaultValue="Academic">
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Academic">Academic</SelectItem>
                        <SelectItem value="Skill Development">Skill Development</SelectItem>
                        <SelectItem value="Personal">Personal</SelectItem>
                    </SelectContent>
                    </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="priority" className="text-right">Priority</Label>
                    <Select name="priority" defaultValue="Medium">
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                    </Select>
                </div>
                
                {currentType === 'Task' ? (
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="dueDate" className="text-right">Due Date & Time</Label>
                        <div className="col-span-3 grid grid-cols-2 gap-2">
                            <Input id="dueDate" name="dueDate" type="date" defaultValue={format(new Date(), 'yyyy-MM-dd')} required />
                            <Input id="dueTime" name="dueTime" type="time" defaultValue='17:00' required />
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="startDate" className="text-right">Start</Label>
                            <div className="col-span-3 grid grid-cols-2 gap-2">
                                <Input id="startDate" name="startDate" type="date" defaultValue={format(new Date(), 'yyyy-MM-dd')} required />
                                <Input id="startTime" name="startTime" type="time" defaultValue='17:00' required />
                            </div>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="endDate" className="text-right">End</Label>
                            <div className="col-span-3 grid grid-cols-2 gap-2">
                                <Input id="endDate" name="endDate" type="date" defaultValue={format(new Date(), 'yyyy-MM-dd')} required />
                                <Input id="endTime" name="endTime" type="time" defaultValue='18:00' required />
                            </div>
                        </div>
                    </>
                )}


                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="reminderMinutes" className="text-right">Reminder (mins)</Label>
                    <Input id="reminderMinutes" name="reminderMinutes" type="number" defaultValue="15" className="col-span-3" min="0" required />
                </div>
            </div>
            <DialogFooter>
                <Button type="submit">
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Task/Event
                </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
