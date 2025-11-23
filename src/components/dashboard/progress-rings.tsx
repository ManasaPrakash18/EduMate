'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  ResponsiveContainer,
} from 'recharts';

const data = [
  { name: 'Academic', value: 75, fill: 'hsl(var(--chart-1))' },
  { name: 'Skills', value: 60, fill: 'hsl(var(--chart-2))' },
];

export default function ProgressRings() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Your Progress</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          {data.map((item) => (
            <div key={item.name} className="flex flex-col items-center">
              <div className="w-40 h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart
                    innerRadius="70%"
                    outerRadius="90%"
                    barSize={12}
                    data={[item]}
                    startAngle={90}
                    endAngle={-270}
                  >
                    <PolarAngleAxis
                      type="number"
                      domain={[0, 100]}
                      angleAxisId={0}
                      tick={false}
                    />
                    <RadialBar
                      background
                      dataKey="value"
                      cornerRadius={6}
                      angleAxisId={0}
                    />
                    <text
                      x="50%"
                      y="50%"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-foreground text-2xl font-bold"
                    >
                      {`${item.value}%`}
                    </text>
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-2 text-sm font-medium text-muted-foreground">
                {item.name} Progress
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
