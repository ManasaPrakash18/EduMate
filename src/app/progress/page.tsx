import type { Metadata } from 'next';
import ProgressCharts from '@/components/progress/charts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Progress Tracking | EduMateAI',
};

export default function ProgressPage() {
  return (
    <div className="space-y-6">
      <ProgressCharts />
    </div>
  );
}
