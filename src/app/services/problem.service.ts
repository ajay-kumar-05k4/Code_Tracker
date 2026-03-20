import { Injectable, signal, computed } from '@angular/core';
import { Problem, AppState, Difficulty } from '../models/problem.model';

const STORAGE_KEY = 'ct_state';

const DEMO_PROBLEMS: Omit<Problem, 'id'>[] = [
  { name: 'Two Sum', num: '1', diff: 'Easy', topic: 'Hash Map', time: '8', notes: 'Classic. O(n) with hashmap.', date: daysAgo(0) },
  { name: 'Add Two Numbers', num: '2', diff: 'Medium', topic: 'Linked List', time: '22', notes: 'Carry handling.', date: daysAgo(0) },
  { name: 'Longest Substring Without Repeating', num: '3', diff: 'Medium', topic: 'Sliding Window', time: '30', notes: '', date: daysAgo(1) },
  { name: 'Median of Two Sorted Arrays', num: '4', diff: 'Hard', topic: 'Binary Search', time: '45', notes: '', date: daysAgo(2) },
  { name: 'Valid Parentheses', num: '20', diff: 'Easy', topic: 'Stack/Queue', time: '10', notes: '', date: daysAgo(3) },
  { name: 'Merge Intervals', num: '56', diff: 'Medium', topic: 'Arrays', time: '20', notes: '', date: daysAgo(4) },
  { name: 'Climbing Stairs', num: '70', diff: 'Easy', topic: 'Dynamic Programming', time: '12', notes: '', date: daysAgo(4) },
  { name: 'Word Break', num: '139', diff: 'Medium', topic: 'Dynamic Programming', time: '35', notes: '', date: daysAgo(5) },
];

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

function today(): string {
  return new Date().toISOString().split('T')[0];
}

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

@Injectable({ providedIn: 'root' })
export class ProblemService {
  // --- Signals ---
  private _state = signal<AppState>(this.loadState());

  readonly problems = computed(() => this._state().problems);
  readonly dailyGoal = computed(() => this._state().dailyGoal);
  readonly bestStreak = computed(() => this._state().bestStreak);
  readonly challengeStart = computed(() => this._state().challengeStart);

  // --- Derived stats ---
  readonly total = computed(() => this.problems().length);

  readonly todayCount = computed(() =>
    this.problems().filter(p => p.date === today()).length
  );

  readonly weekCount = computed(() => {
    const days = this.last7Days();
    return this.problems().filter(p => days.includes(p.date)).length;
  });

  readonly streak = computed(() => this.calcStreak());

  readonly easyCount = computed(() => this.problems().filter(p => p.diff === 'Easy').length);
  readonly mediumCount = computed(() => this.problems().filter(p => p.diff === 'Medium').length);
  readonly hardCount = computed(() => this.problems().filter(p => p.diff === 'Hard').length);

  readonly daysLeft = computed(() => Math.max(0, 150 - this.total()));

  readonly progressPct = computed(() => Math.min(100, Math.round((this.total() / 150) * 100)));

  readonly activeDays = computed(() => new Set(this.problems().map(p => p.date)).size);

  readonly avgPerDay = computed(() => {
    const days = this.activeDays();
    return days ? +(this.total() / days).toFixed(1) : 0;
  });

  readonly uniqueTopics = computed(() =>
    [...new Set(this.problems().map(p => p.topic).filter(Boolean))]
  );

  readonly topicMap = computed(() => {
    const map: Record<string, number> = {};
    this.problems().forEach(p => {
      if (p.topic) map[p.topic] = (map[p.topic] || 0) + 1;
    });
    return map;
  });

  readonly weeklyData = computed(() =>
    this.last7Days().map(d => ({
      day: d.slice(5),
      count: this.problems().filter(p => p.date === d).length,
    }))
  );

  readonly cumulativeData = computed(() =>
    this.last30Days().map(d => ({
      day: d.slice(5),
      count: this.problems().filter(p => p.date <= d).length,
    }))
  );

  readonly recentProblems = computed(() => [...this.problems()].reverse().slice(0, 8));

  readonly weeklyGoals = computed(() =>
    this.last7Days().map(d => {
      const count = this.problems().filter(p => p.date === d).length;
      const date = new Date(d);
      return {
        date: d,
        dayName: date.toLocaleDateString('en', { weekday: 'short' }),
        count,
        isToday: d === today(),
        frac: Math.min(1, count / this.dailyGoal()),
      };
    })
  );

  readonly heatmapCells = computed(() => {
    const cells = [];
    for (let i = 48; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      const count = this.problems().filter(p => p.date === ds).length;
      cells.push({ date: ds, count, isToday: ds === today() });
    }
    return cells;
  });

  readonly challengeDayNum = computed(() => {
    const start = new Date(this._state().challengeStart);
    return Math.min(150, Math.floor((new Date().getTime() - start.getTime()) / 86400000) + 1);
  });

  // --- Mutations ---
  addProblem(data: Omit<Problem, 'id' | 'date'>): void {
    const problem: Problem = { ...data, id: uid(), date: today() };
    this._state.update(s => {
      const problems = [...s.problems, problem];
      const streak = this.calcStreakFrom(problems);
      const bestStreak = Math.max(s.bestStreak, streak);
      return { ...s, problems, bestStreak };
    });
    this.persist();
  }

  deleteProblem(id: string): void {
    this._state.update(s => ({ ...s, problems: s.problems.filter(p => p.id !== id) }));
    this.persist();
  }

  setDailyGoal(goal: number): void {
    this._state.update(s => ({ ...s, dailyGoal: Math.max(1, Math.min(20, goal)) }));
    this.persist();
  }

  // --- Helpers ---
  last7Days(): string[] {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });
  }

  last30Days(): string[] {
    return Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      return d.toISOString().split('T')[0];
    });
  }

  timeAgo(dateStr: string): string {
    const diff = Math.floor((new Date().getTime() - new Date(dateStr).getTime()) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff < 7) return `${diff}d ago`;
    if (diff < 30) return `${Math.floor(diff / 7)}w ago`;
    return `${Math.floor(diff / 30)}mo ago`;
  }

  private calcStreak(): number {
    return this.calcStreakFrom(this.problems());
  }

  private calcStreakFrom(problems: Problem[]): number {
    if (!problems.length) return 0;
    const dates = [...new Set(problems.map(p => p.date))].sort().reverse();
    let streak = 0;
    let check = today();
    for (const d of dates) {
      if (d === check) {
        streak++;
        const prev = new Date(check);
        prev.setDate(prev.getDate() - 1);
        check = prev.toISOString().split('T')[0];
      } else if (d < check) break;
    }
    return streak;
  }

  private loadState(): AppState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    // Seed demo data
    const problems: Problem[] = DEMO_PROBLEMS.map((p, i) => ({ ...p, id: uid() }));
    return {
      problems,
      bestStreak: 0,
      dailyGoal: 3,
      challengeStart: today(),
    };
  }

  private persist(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this._state()));
  }
}
