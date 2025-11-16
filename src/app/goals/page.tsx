"use client";
import { useEffect, useState } from 'react';
import { addGoal, addMilestone, getGoalsWithMilestones, toggleMilestone } from '@/lib/db';
import { motion, AnimatePresence } from 'framer-motion';

export default function GoalsPage() {
  const [items, setItems] = useState<{ goal: any; milestones: any[] }[]>([]);
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [milestoneTitle, setMilestoneTitle] = useState<Record<string,string>>({});

  const load = async () => setItems(await getGoalsWithMilestones());
  useEffect(()=>{ load(); },[]);

  async function onAddGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await addGoal({ title, targetAt: target ? new Date(target) : undefined });
    setTitle(''); setTarget('');
    await load();
  }

  async function onAddMs(goalId: string) {
    const t = milestoneTitle[goalId];
    if (!t?.trim()) return;
    await addMilestone({ goalId, title: t });
    setMilestoneTitle(s => ({...s, [goalId]: ''}));
    await load();
  }

  async function onToggleMs(id: string, done: boolean) {
    await toggleMilestone(id, done);
    await load();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onAddGoal} className="card p-4 space-y-3">
        <input className="input" placeholder="Goal title" value={title} onChange={e=>setTitle(e.target.value)} />
        <input className="input" type="date" value={target} onChange={e=>setTarget(e.target.value)} />
        <button className="btn btn-primary w-full" type="submit">Add Goal</button>
      </form>

      <div className="space-y-3">
        <AnimatePresence>
          {items.map(({goal, milestones}) => (
            <motion.div key={goal.id} layout initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="font-semibold">{goal.title}</div>
                  {goal.targetAt && <div className="text-xs text-gray-500">Target: {new Date(goal.targetAt).toLocaleDateString()}</div>}
                </div>
                <div className="text-sm text-gray-500">{milestones.filter(m=>m.done).length}/{milestones.length} done</div>
              </div>
              <div className="space-y-2">
                {milestones.map(m => (
                  <label key={m.id} className="flex items-center gap-3">
                    <input type="checkbox" checked={m.done} onChange={e=>onToggleMs(m.id, e.target.checked)} />
                    <span>{m.title}</span>
                  </label>
                ))}
                <div className="flex gap-2 mt-2">
                  <input className="input" placeholder="New milestone" value={milestoneTitle[goal.id]||''} onChange={e=>setMilestoneTitle(s=>({...s,[goal.id]:e.target.value}))} />
                  <button className="btn btn-primary" onClick={()=>onAddMs(goal.id)} type="button">Add</button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {items.length===0 && <div className="text-sm text-gray-500">No goals yet. Create one above.</div>}
      </div>
    </div>
  );
}
