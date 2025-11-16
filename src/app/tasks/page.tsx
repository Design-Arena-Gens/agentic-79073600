"use client";
import { useEffect, useState } from 'react';
import { addTask, getTasksForToday, toggleTaskDone, Task } from '@/lib/db';
import { scheduleNotification } from '@/lib/notifications';
import { motion, AnimatePresence } from 'framer-motion';

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [due, setDue] = useState<string>('');
  const [reminder, setReminder] = useState<string>('');

  const load = async () => setTasks(await getTasksForToday());
  useEffect(() => { load(); }, []);

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const dueAt = due ? new Date(due) : undefined;
    const reminderAt = reminder ? new Date(reminder) : undefined;
    const t = await addTask({ title, category: category || undefined, dueAt, reminderAt });
    if (reminderAt) {
      scheduleNotification('Task Reminder', { body: t.title, at: reminderAt, badge: '/icon-192.png' });
    }
    setTitle(''); setCategory(''); setDue(''); setReminder('');
    await load();
  }

  async function toggle(t: Task) {
    await toggleTaskDone(t.id, !t.done);
    await load();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onAdd} className="card p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3">
          <input className="input" placeholder="Task title" value={title} onChange={e=>setTitle(e.target.value)} />
          <input className="input" placeholder="Category (optional)" value={category} onChange={e=>setCategory(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <input className="input" type="datetime-local" value={due} onChange={e=>setDue(e.target.value)} />
            <input className="input" type="datetime-local" value={reminder} onChange={e=>setReminder(e.target.value)} />
          </div>
        </div>
        <button className="btn btn-primary w-full" type="submit">Add Task</button>
      </form>

      <div className="space-y-2">
        <h2 className="font-semibold">Today</h2>
        <AnimatePresence>
          {tasks.map(t => (
            <motion.button
              key={t.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              onClick={() => toggle(t)}
              className={`card w-full p-4 flex items-center justify-between ${t.done ? 'opacity-60' : ''}`}
            >
              <div>
                <div className="font-medium">{t.title}</div>
                <div className="text-xs text-gray-500">{t.category || 'General'}</div>
              </div>
              <div className={`w-6 h-6 rounded-full border-2 ${t.done ? 'bg-primary-500 border-primary-500' : 'border-gray-300'}`} />
            </motion.button>
          ))}
        </AnimatePresence>
        {tasks.length === 0 && <div className="text-sm text-gray-500">No tasks yet. Add one above.</div>}
      </div>
    </div>
  );
}
