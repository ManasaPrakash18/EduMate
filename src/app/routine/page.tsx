import type { Metadata } from 'next';
import RoutineManager from '@/components/routine/routine-manager';

export const metadata: Metadata = {
  title: 'AI Routine Management | EduMateAI',
};

export default function RoutinePage() {
  return (
    <div className="space-y-6">
      <RoutineManager />
    </div>
  );
}
