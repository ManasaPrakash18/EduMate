'use client';
import { useState, useMemo } from 'react';
import { type Task } from '@/lib/constants';
import TaskItem from '../dashboard/task-item';
import { Button } from '../ui/button';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '../ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { format, isSameDay, isThisWeek } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';


type FilterType = 'all' | 'today' | 'this-week' | 'completed' | 'pending';
type CategoryFilterType = 'all' | Task['category'];


export default function TaskList() {
  const [open, setOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [currentType, setCurrentType] = useState<'Task' | 'Event'>('Task');

  const { toast } = useToast();
  const { tasks, addTask, updateTask, deleteTask } = useUser();
  const [dateFilter, setDateFilter] = useState<FilterType>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilterType>('all');

  const handleTaskCompletion = (taskId: number, completed: boolean) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        updateTask({ ...task, status: completed ? 'Completed' : 'Pending' });
    }
  };

  const handleDeleteTask = (taskId: number) => {
    deleteTask(taskId);
    toast({
        title: 'Task deleted',
        description: 'The task has been removed from your list.',
    });
  }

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

    const taskData = {
        title,
        subject,
        priority,
        category,
        type,
        dueDate,
        endDate,
        reminderMinutes: reminderMinutes >= 0 ? reminderMinutes : 0,
    };

    if (editingTask) {
        // Edit existing task
        updateTask({ ...editingTask, ...taskData });
        toast({
            title: 'Item updated',
            description: `Your ${editingTask.type.toLowerCase()} has been updated successfully.`,
        });
    } else {
        // Add new task
        addTask(taskData);
        toast({
            title: 'Item Added',
            description: `${title} has been added to your list.`,
        });
    }

    setEditingTask(null);
    setOpen(false);
  };
  
  const openDialog = (task: Task | null = null) => {
      setEditingTask(task);
      setCurrentType(task?.type || 'Task');
      setOpen(true);
  }

  const filteredTasks = useMemo(() => {
    const now = new Date();
    return tasks
      .filter(task => {
        if (dateFilter === 'all') return true;
        if (dateFilter === 'today') return isSameDay(new Date(task.dueDate), now);
        if (dateFilter === 'this-week') return isThisWeek(new Date(task.dueDate), { weekStartsOn: 1 });
        if (dateFilter === 'completed') return task.status === 'Completed';
        if (dateFilter === 'pending') return task.status === 'Pending';
        return true;
      })
      .filter(task => {
          if (categoryFilter === 'all') return true;
          return task.category === categoryFilter;
      });
  }, [tasks, dateFilter, categoryFilter]);
  
  const taskCategories = useMemo(() => ['all', ...Array.from(new Set(tasks.map(t => t.category)))], [tasks]);


  return (
    <div className="space-y-4">
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h3 className="font-bold text-lg">All Items</h3>
            <div className="flex items-center gap-2 w-full sm:w-auto">
                <Select value={categoryFilter} onValueChange={(value) => setCategoryFilter(value as CategoryFilterType)}>
                    <SelectTrigger className="w-full sm:w-[150px]">
                        <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                        {taskCategories.map(cat => (
                             <SelectItem key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select value={dateFilter} onValueChange={(value) => setDateFilter(value as FilterType)}>
                    <SelectTrigger className="w-full sm:w-[150px]">
                        <SelectValue placeholder="Filter by date" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="today">Today</SelectItem>
                        <SelectItem value="this-week">This Week</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                </Select>
                <Button size="sm" onClick={() => openDialog()}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Item
                </Button>
            </div>
       </div>
      {filteredTasks.length > 0 ? (
        <div className="space-y-2">
          {filteredTasks.map(task => (
             <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-secondary/50">
                <Checkbox
                    id={`task-${task.id}`}
                    checked={task.status === 'Completed'}
                    onCheckedChange={(checked) => handleTaskCompletion(task.id, !!checked)}
                    aria-label={`Mark task "${task.title}" as ${task.status === 'Completed' ? 'incomplete' : 'complete'}`}
                />
                <TaskItem task={task} />
                 <div className="flex items-center ml-auto shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDialog(task)}>
                        <Edit className="h-4 w-4" />
                    </Button>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                This will permanently delete the item "{task.title}". This action cannot be undone.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteTask(task.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-muted-foreground py-8 border-2 border-dashed rounded-lg">
          <p>No items found for the current filter.</p>
        </div>
      )}

       <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) setEditingTask(null); setOpen(isOpen); }}>
            <DialogContent>
                 <form onSubmit={handleSaveTask}>
                    <DialogHeader>
                        <DialogTitle>{editingTask ? 'Edit Item' : 'Add New Item'}</DialogTitle>
                        <DialogDescription>
                            {editingTask ? 'Update the details for your item.' : 'Fill in the details to add a new item.'}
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
                            <Input id="title" name="title" defaultValue={editingTask?.title} className="col-span-3" required/>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="subject" className="text-right">Subject</Label>
                            <Input id="subject" name="subject" defaultValue={editingTask?.subject} className="col-span-3" required/>
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="category" className="text-right">Category</Label>
                             <Select name="category" defaultValue={editingTask?.category || 'Academic'}>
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
                             <Select name="priority" defaultValue={editingTask?.priority || 'Medium'}>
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
                                    <Input id="dueDate" name="dueDate" type="date" defaultValue={editingTask ? format(new Date(editingTask.dueDate), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')} required/>
                                    <Input id="dueTime" name="dueTime" type="time" defaultValue={editingTask ? format(new Date(editingTask.dueDate), 'HH:mm') : '17:00'} required/>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="startDate" className="text-right">Start</Label>
                                    <div className="col-span-3 grid grid-cols-2 gap-2">
                                        <Input id="startDate" name="startDate" type="date" defaultValue={editingTask ? format(new Date(editingTask.dueDate), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')} required/>
                                        <Input id="startTime" name="startTime" type="time" defaultValue={editingTask ? format(new Date(editingTask.dueDate), 'HH:mm') : '17:00'} required/>
                                    </div>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="endDate" className="text-right">End</Label>
                                    <div className="col-span-3 grid grid-cols-2 gap-2">
                                        <Input id="endDate" name="endDate" type="date" defaultValue={editingTask?.endDate ? format(new Date(editingTask.endDate), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')} required/>
                                        <Input id="endTime" name="endTime" type="time" defaultValue={editingTask?.endDate ? format(new Date(editingTask.endDate), 'HH:mm') : '18:00'} required/>
                                    </div>
                                </div>
                            </>
                        )}


                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="reminderMinutes" className="text-right">Reminder (mins)</Label>
                             <Input id="reminderMinutes" name="reminderMinutes" type="number" defaultValue={editingTask?.reminderMinutes || 15} className="col-span-3" min="0" required/>
                        </div>
                    </div>
                     <DialogFooter>
                        <Button type="submit">
                            {editingTask ? 'Save Changes' : <><PlusCircle className="mr-2 h-4 w-4" /> Add Item</>}
                        </Button>
                    </DialogFooter>
                 </form>
            </DialogContent>
        </Dialog>
    </div>
  );
}
