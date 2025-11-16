import Dexie, { Table } from 'dexie';
import { isSameDay, startOfDay, endOfDay } from 'date-fns';

export type Task = {
  id: string;
  userId: string;
  title: string;
  category?: string;
  dueAt?: string; // ISO
  reminderAt?: string; // ISO
  done: boolean;
  createdAt: string; // ISO
};

export type Habit = {
  id: string;
  userId: string;
  title: string;
  category?: string;
  frequency: 'daily' | 'weekly';
  weekdays?: number[]; // 0-6 for weekly
  streak: number;
  lastCompletedAt?: string; // ISO
  createdAt: string;
};

export type Goal = {
  id: string;
  userId: string;
  title: string;
  targetAt?: string; // ISO
  createdAt: string;
};

export type Milestone = {
  id: string;
  userId: string;
  goalId: string;
  title: string;
  done: boolean;
  createdAt: string;
};

class TaskHeroDB extends Dexie {
  tasks!: Table<Task, string>;
  habits!: Table<Habit, string>;
  goals!: Table<Goal, string>;
  milestones!: Table<Milestone, string>;

  constructor() {
    super('task-hero');
    this.version(1).stores({
      tasks: 'id, userId, dueAt, reminderAt, done',
      habits: 'id, userId, frequency, lastCompletedAt',
      goals: 'id, userId',
      milestones: 'id, userId, goalId, done'
    });
  }
}

export const db = new TaskHeroDB();

const USER_KEY = 'task-hero:userId';
export function getCurrentUserId(): string {
  let id = localStorage.getItem(USER_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(USER_KEY, id);
  }
  return id;
}

export async function addTask(input: { title: string; category?: string; dueAt?: Date; reminderAt?: Date; }) {
  const now = new Date();
  const newTask: Task = {
    id: crypto.randomUUID(),
    userId: getCurrentUserId(),
    title: input.title,
    category: input.category,
    dueAt: input.dueAt?.toISOString(),
    reminderAt: input.reminderAt?.toISOString(),
    done: false,
    createdAt: now.toISOString()
  };
  await db.tasks.add(newTask);
  return newTask;
}

export async function toggleTaskDone(id: string, done: boolean) {
  await db.tasks.update(id, { done });
}

export async function getTasksForToday() {
  const userId = getCurrentUserId();
  const all = await db.tasks.where('userId').equals(userId).toArray();
  const today = new Date();
  return all.filter(t => t.dueAt ? isSameDay(new Date(t.dueAt), today) : true)
            .sort((a,b) => (a.done === b.done ? 0 : a.done ? 1 : -1));
}

export async function addHabit(input: { title: string; category?: string; frequency: 'daily' | 'weekly'; weekdays?: number[]; }) {
  const now = new Date();
  const habit: Habit = {
    id: crypto.randomUUID(),
    userId: getCurrentUserId(),
    title: input.title,
    category: input.category,
    frequency: input.frequency,
    weekdays: input.weekdays,
    streak: 0,
    createdAt: now.toISOString()
  };
  await db.habits.add(habit);
  return habit;
}

export async function completeHabitToday(id: string) {
  const h = await db.habits.get(id);
  if (!h) return;
  const today = new Date();
  let newStreak = h.streak;
  if (h.lastCompletedAt) {
    const last = new Date(h.lastCompletedAt);
    const isConsecutive = isSameDay(new Date(last.getTime() + 24*60*60*1000), today);
    newStreak = isConsecutive ? h.streak + 1 : 1;
  } else {
    newStreak = 1;
  }
  await db.habits.update(id, { lastCompletedAt: today.toISOString(), streak: newStreak });
}

export async function getHabitsForToday() {
  const userId = getCurrentUserId();
  const all = await db.habits.where('userId').equals(userId).toArray();
  const today = new Date();
  const dow = today.getDay();
  return all.filter(h => h.frequency === 'daily' || h.weekdays?.includes(dow));
}

export async function addGoal(input: { title: string; targetAt?: Date; }) {
  const goal: Goal = {
    id: crypto.randomUUID(),
    userId: getCurrentUserId(),
    title: input.title,
    targetAt: input.targetAt?.toISOString(),
    createdAt: new Date().toISOString()
  };
  await db.goals.add(goal);
  return goal;
}

export async function addMilestone(input: { goalId: string; title: string; }) {
  const ms: Milestone = {
    id: crypto.randomUUID(),
    userId: getCurrentUserId(),
    goalId: input.goalId,
    title: input.title,
    done: false,
    createdAt: new Date().toISOString()
  };
  await db.milestones.add(ms);
  return ms;
}

export async function toggleMilestone(id: string, done: boolean) {
  await db.milestones.update(id, { done });
}

export async function getGoalsWithMilestones() {
  const userId = getCurrentUserId();
  const goals = await db.goals.where('userId').equals(userId).toArray();
  const milestones = await db.milestones.where('userId').equals(userId).toArray();
  return goals.map(g => ({
    goal: g,
    milestones: milestones.filter(m => m.goalId === g.id)
  }));
}

export async function getTodayOverview() {
  const userId = getCurrentUserId();
  const [tasks, habits, goals, milestones] = await Promise.all([
    db.tasks.where('userId').equals(userId).toArray(),
    db.habits.where('userId').equals(userId).toArray(),
    db.goals.where('userId').equals(userId).toArray(),
    db.milestones.where('userId').equals(userId).toArray(),
  ]);
  const today = new Date();
  const dueTasks = tasks.filter(t => t.dueAt ? isSameDay(new Date(t.dueAt), today) : true);
  const tasksDone = dueTasks.filter(t => t.done).length;
  const todaysHabits = habits.filter(h => h.frequency === 'daily' || h.weekdays?.includes(today.getDay()));
  const habitsDone = todaysHabits.filter(h => h.lastCompletedAt && isSameDay(new Date(h.lastCompletedAt), today)).length;
  const streakSum = habits.reduce((acc, h) => acc + h.streak, 0);
  const goalsCount = goals.length;
  const milestonesDone = milestones.filter(m => m.done).length;
  return {
    tasksDue: dueTasks.length,
    tasksDone,
    habits: todaysHabits.length,
    habitsDone,
    streak: streakSum,
    goals: goalsCount,
    milestonesDone,
  };
}
