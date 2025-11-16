"use client";
import { useEffect, useState } from 'react';
import { addHabit, completeHabitToday, getHabitsForToday, Habit } from '@/lib/db';
import { motion, AnimatePresence } from 'framer-motion';

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
  const [weekdays, setWeekdays] = useState<number[]>([1,2,3,4,5]);

  const load = async () => setHabits(await getHabitsForToday());
  useEffect(() => { load(); }, []);

  function toggleWeekday(d: number) {
    setWeekdays(prev => prev.includes(d) ? prev.filter(x=>x!==d) : [...prev, d]);
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await addHabit({ title, category: category || undefined, frequency, weekdays: frequency==='weekly' ? weekdays.sort() : undefined });
    setTitle(''); setCategory(''); setWeekdays([1,2,3,4,5]); setFrequency('daily');
    await load();
  }

  async function onComplete(h: Habit) {
    await completeHabitToday(h.id);
    await load();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onAdd} className="card p-4 space-y-3">
        <input className="input" placeholder="Habit name" value={title} onChange={e=>setTitle(e.target.value)} />
        <input className="input" placeholder="Category (optional)" value={category} onChange={e=>setCategory(e.target.value)} />
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" checked={frequency==='daily'} onChange={()=>setFrequency('daily')} /> Daily
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" checked={frequency==='weekly'} onChange={()=>setFrequency('weekly')} /> Weekly
          </label>
        </div>
        {frequency==='weekly' && (
          <div className="flex gap-2">
            {['S','M','T','W','T','F','S'].map((d,i)=> (
              <button type="button" key={i} onClick={()=>toggleWeekday(i)} className={`px-3 py-2 rounded-xl border ${weekdays.includes(i) ? 'bg-primary-500 text-white border-primary-500' : 'border-gray-300'}`}>{d}</button>
            ))}
          </div>
        )}
        <button className="btn btn-primary w-full" type="submit">Add Habit</button>
      </form>

      <div className="space-y-2">
        <h2 className="font-semibold">Today&apos;s habits</h2>
        <AnimatePresence>
          {habits.map(h => {
            const doneToday = h.lastCompletedAt && new Date(h.lastCompletedAt).toDateString() === new Date().toDateString();
            return (
              <motion.div key={h.id} layout initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} className="card p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium">{h.title}</div>
                  <div className="text-xs text-gray-500">Streak: {h.streak} ??</div>
                </div>
                <button onClick={()=>onComplete(h)} disabled={!!doneToday} className={`btn ${doneToday ? 'bg-gray-200 text-gray-500' : 'btn-primary'}`}>{doneToday ? 'Done' : 'Complete'}</button>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {habits.length===0 && <div className="text-sm text-gray-500">No habits yet. Create one above.</div>}
      </div>
    </div>
  );
}
