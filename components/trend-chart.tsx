'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const data = [
  { date: 'Jan 1', orders: 24 },
  { date: 'Jan 5', orders: 36 },
  { date: 'Jan 10', orders: 28 },
  { date: 'Jan 15', orders: 45 },
  { date: 'Jan 20', orders: 38 },
  { date: 'Jan 25', orders: 52 },
  { date: 'Jan 30', orders: 48 },
];

export function TrendChart() {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgb(48, 48, 48)"
            vertical={false}
          />
          <XAxis
            dataKey="date"
            tick={{ fill: 'rgb(165, 165, 165)', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: 'rgb(48, 48, 48)' }}
          />
          <YAxis
            tick={{ fill: 'rgb(165, 165, 165)', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: 'rgb(48, 48, 48)' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgb(23, 23, 23)',
              border: '1px solid rgb(77, 77, 77)',
              borderRadius: '8px',
            }}
            labelStyle={{ color: 'rgb(235, 235, 235)' }}
          />
          <Line
            type="monotone"
            dataKey="orders"
            stroke="rgb(115, 167, 255)"
            strokeWidth={2}
            dot={{ fill: 'rgb(115, 167, 255)', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-muted-foreground">Average Orders</p>
          <p className="text-xl font-bold text-foreground">38.7</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Peak Orders</p>
          <p className="text-xl font-bold text-accent">52</p>
        </div>
      </div>
    </div>
  );
}
