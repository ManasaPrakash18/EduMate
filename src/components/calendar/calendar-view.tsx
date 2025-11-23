
'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TaskList from './task-list';
import { Calendar as CalendarIcon, ListTodo, ChevronLeft, ChevronRight, Book, BrainCircuit, User } from 'lucide-react';
import { Calendar, dateFnsLocalizer, Views, type View, type ToolbarProps } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { enUS } from 'date-fns/locale/en-US';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import './calendar-styles.css';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales,
});

const getCategoryIcon = (category: string) => {
    switch (category) {
        case 'Academic': return <Book className="w-3 h-3 mr-1.5 flex-shrink-0" />;
        case 'Skill Development': return <BrainCircuit className="w-3 h-3 mr-1.5 flex-shrink-0" />;
        case 'Personal': return <User className="w-3 h-3 mr-1.5 flex-shrink-0" />;
        default: return null;
    }
}

const CustomToolbar = ({ label, onNavigate, onView, view, views }: ToolbarProps) => {
    return (
        <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-4">
            <div className="flex items-center gap-2">
                <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => onNavigate('PREV')}><ChevronLeft className="w-4 h-4"/></Button>
                <Button variant="outline" onClick={() => onNavigate('TODAY')}>Today</Button>
                <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => onNavigate('NEXT')}><ChevronRight className="w-4 h-4"/></Button>
            </div>
            <h2 className="text-xl font-headline font-bold">
                {label}
            </h2>
            <Tabs value={view} onValueChange={(value) => onView(value as View)} className="w-full sm:w-auto">
                 <TabsList className="grid w-full grid-cols-3">
                    {(views as string[]).map((viewName) => (
                        <TabsTrigger key={viewName} value={viewName} className="capitalize text-xs px-2 h-8">
                            {viewName}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>
        </div>
    );
};

export default function CalendarView() {
  const { tasks } = useUser();
  const [currentView, setCurrentView] = useState<View>(Views.MONTH);
  const [currentTab, setCurrentTab] = useState('calendar');

  const calendarEvents = tasks.map(task => ({
    title: task.title,
    start: new Date(task.dueDate),
    end: task.endDate ? new Date(task.endDate) : new Date(new Date(task.dueDate).getTime() + 60 * 60 * 1000), // Default to 1 hour if no end date
    allDay: task.type === 'Task' && !task.endDate,
    resource: task,
  }));

  const eventStyleGetter = (event: any) => {
    const category = event.resource.category;
    let className = '';
    switch (category) {
        case 'Academic':
            className = 'bg-blue-100 dark:bg-blue-900/50 border-blue-500 text-blue-800 dark:text-blue-200';
            break;
        case 'Skill Development':
            className = 'bg-green-100 dark:bg-green-900/50 border-green-500 text-green-800 dark:text-green-200';
            break;
        case 'Personal':
            className = 'bg-pink-100 dark:bg-pink-900/50 border-pink-500 text-pink-800 dark:text-pink-200';
            break;
        default:
            className = 'bg-gray-100 dark:bg-gray-900/50 border-gray-500 text-gray-800 dark:text-gray-200';
    }
    return {
        className: cn('rbc-event-custom', className),
    };
  };
  
  return (
    <Card>
      <CardContent className="p-0 sm:p-0">
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
          <div className="p-4 sm:p-6 border-b">
            <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2">
              <TabsTrigger value="calendar"><CalendarIcon className="w-4 h-4 mr-2"/>Calendar</TabsTrigger>
              <TabsTrigger value="tasks"><ListTodo className="w-4 h-4 mr-2"/>Task Manager</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="calendar" className="p-4 sm:p-6">
            <div className='h-[85vh]'>
              <Calendar
                localizer={localizer}
                events={calendarEvents}
                startAccessor="start"
                endAccessor="end"
                style={{ height: '100%' }}
                eventPropGetter={eventStyleGetter}
                views={['month', 'week', 'day']}
                view={currentView}
                onView={(view) => setCurrentView(view)}
                components={{
                    toolbar: CustomToolbar,
                    event: ({ event }) => (
                         <div className="flex items-center text-xs h-full">
                            {getCategoryIcon(event.resource.category)}
                            <div className="flex-1 truncate">
                                <span className="font-medium">{event.title}</span>
                                {event.start && !event.allDay && <div className="text-xs opacity-80">{format(event.start, 'p')}</div>}
                            </div>
                        </div>
                    ),
                }}
              />
            </div>
          </TabsContent>
          <TabsContent value="tasks" className="p-4 sm:p-6">
            <TaskList />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
