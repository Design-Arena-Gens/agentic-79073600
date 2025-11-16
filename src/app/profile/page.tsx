"use client";
import { useEffect, useMemo, useState } from 'react';
import { db, getCurrentUserId } from '@/lib/db';
import { subDays, isSameDay } from 'date-fns';

export default function ProfilePage() {
  const [stats, setStats] = useState({ tasks: 0, tasksDone: 0, habits: 0, streakSum: 0, goals: 0, milestonesDone: 0 });
  const [week, setWeek] = useState<number[]>([]);

  useEffect(() => {
    (async () => {
      const userId = getCurrentUserId();
      const [tasks, habits, goals, milestones] = await Promise.all([
        db.tasks.where('userId').equals(userId).toArray(),
        db.habits.where('userId').equals(userId).toArray(),
        db.goals.where('userId').equals(userId).toArray(),
        db.milestones.where('userId').equals(userId).toArray()
      ]);
      const tasksDone = tasks.filter(t => t.done).length;
      const streakSum = habits.reduce((a,h) => a + h.streak, 0);
      const milestonesDone = milestones.filter(m => m.done).length;
      setStats({ tasks: tasks.length, tasksDone, habits: habits.length, streakSum, goals: goals.length, milestonesDone });

      const days: number[] = [];
      for (let i=6;i>=0;i--) {
        const day = subDays(new Date(), i);
        const tasksDoneDay = tasks.filter(t => t.done && t.dueAt && isSameDay(new Date(t.dueAt), day)).length;
        const habitsDoneDay = habits.filter(h => h.lastCompletedAt && isSameDay(new Date(h.lastCompletedAt), day)).length;
        days.push(tasksDoneDay + habitsDoneDay);
      }
      setWeek(days);
    })();
  }, []);

  const max = useMemo(()=> Math.max(1, ...week), [week]);

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-semibold mb-2">Total Progress</h2>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <Stat label="Tasks done" value={String(stats.tasksDone)} />
          <Stat label="Habits" value={String(stats.habits)} />
          <Stat label="Streaks" value={String(stats.streakSum)} />
          <Stat label="Goals" value={String(stats.goals)} />
          <Stat label="Milestones" value={String(stats.milestonesDone)} />
        </div>
      </div>

      <div className="card p-4">
        <h2 className="font-semibold mb-2">Weekly Performance</h2>
        <div className="flex items-end gap-2 h-24">
          {week.map((v,i)=> (
            <div key={i} className="flex-1">
              <div className="w-full bg-primary-200 rounded-t" style={{ height: `${(v/max)*100}%` }} />
              <div className="text-[10px] text-gray-500 text-center mt-1">{['S','M','T','W','T','F','S'][i]}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string; }) {
  return (
    <div className="p-3 rounded-2xl bg-gray-50">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}
