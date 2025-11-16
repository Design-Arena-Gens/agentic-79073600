"use client";
import { useEffect, useMemo, useState } from 'react';
import { getTodayOverview } from '@/lib/db';
import Link from 'next/link';

export default function HomePage() {
  const [overview, setOverview] = useState({ tasksDue: 0, tasksDone: 0, habits: 0, habitsDone: 0, streak: 0, goals: 0, milestonesDone: 0 });

  useEffect(() => {
    getTodayOverview().then(setOverview);
  }, []);

  const taskProgress = useMemo(() => overview.tasksDue === 0 ? 0 : Math.round((overview.tasksDone / overview.tasksDue) * 100), [overview]);
  const habitProgress = useMemo(() => overview.habits === 0 ? 0 : Math.round((overview.habitsDone / overview.habits) * 100), [overview]);

  return (
    <div className="space-y-4">
      <div className="card p-4 bg-gradient-to-br from-primary-50 to-white">
        <h1 className="text-2xl font-bold">Today</h1>
        <p className="text-gray-600">Stay on track with your day</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Stat label="Tasks" value={`${overview.tasksDone}/${overview.tasksDue}`} />
          <Stat label="Habits" value={`${overview.habitsDone}/${overview.habits}`} />
          <Stat label="Streak" value={`${overview.streak}??`} />
          <Stat label="Goals" value={`${overview.milestonesDone}/${overview.goals}`} />
        </div>
      </div>

      <ProgressCard title="Tasks progress" value={taskProgress} href="/tasks" />
      <ProgressCard title="Habits progress" value={habitProgress} href="/habits" />

      <div className="grid grid-cols-2 gap-3">
        <Link href="/tasks" className="btn btn-primary">Add Task</Link>
        <Link href="/habits" className="btn bg-gray-900 text-white">Add Habit</Link>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string; }) {
  return (
    <div className="p-3 rounded-2xl bg-white border border-gray-100">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}

function ProgressCard({ title, value, href }: { title: string; value: number; href: any; }) {
  return (
    <Link href={href} className="card p-4 block">
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium">{title}</span>
        <span className="text-sm text-gray-600">{value}%</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-primary-500" style={{ width: `${value}%` }} />
      </div>
    </Link>
  );
}
