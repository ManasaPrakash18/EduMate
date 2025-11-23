import type { Metadata } from 'next';
import CalendarView from '@/components/calendar/calendar-view';

export const metadata: Metadata = {
  title: 'Calendar & Tasks | EduMateAI',
};

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <CalendarView />
    </div>
  );
}
