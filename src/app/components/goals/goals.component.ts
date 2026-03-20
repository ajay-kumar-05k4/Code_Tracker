import { Component, inject } from '@angular/core';
import { ProblemService } from '../../services/problem.service';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [],
  template: `
    <div class="page-header">
      <div class="page-title">Daily <span>Goals</span></div>
    </div>

    <!-- Goal setter -->
    <div class="card goal-setter">
      <div class="chart-title">Daily Target</div>
      <div class="setter-row">
        <button class="adj-btn" (click)="svc.setDailyGoal(svc.dailyGoal() - 1)">−</button>
        <div class="goal-num">{{ svc.dailyGoal() }}</div>
        <button class="adj-btn" (click)="svc.setDailyGoal(svc.dailyGoal() + 1)">+</button>
        <div class="goal-unit">problems per day</div>
      </div>
      <div class="goal-hint">
        @if (svc.dailyGoal() <= 2) { 🌱 Beginner pace — great for getting started! }
        @else if (svc.dailyGoal() <= 4) { 🚀 Solid daily habit — keep it up! }
        @else if (svc.dailyGoal() <= 7) { 🔥 Ambitious! Make sure to stay consistent. }
        @else { 💪 Hardcore mode — you've got this! }
      </div>
    </div>

    <!-- Weekly rings -->
    <div class="card weekly-card">
      <div class="chart-title">This Week's Progress</div>
      <div class="rings-row">
        @for (day of svc.weeklyGoals(); track day.date) {
          <div class="ring-col">
            <div class="ring-wrap">
              <svg width="64" height="64" style="transform:rotate(-90deg)">
                <circle cx="32" cy="32" r="26" fill="none" stroke="var(--bg4)" stroke-width="5"/>
                <circle cx="32" cy="32" r="26" fill="none"
                  [attr.stroke]="ringColor(day.frac)"
                  stroke-width="5"
                  stroke-dasharray="163.36"
                  [attr.stroke-dashoffset]="163.36 * (1 - day.frac)"
                  stroke-linecap="round"
                  style="transition: stroke-dashoffset 0.4s ease"/>
              </svg>
              <div class="ring-center">
                <div class="rc-num" [style.color]="ringColor(day.frac)">{{ day.count }}</div>
              </div>
            </div>
            <div class="day-label" [class.today]="day.isToday">
              {{ day.isToday ? 'Today' : day.dayName }}
            </div>
            <div class="day-goal">{{ day.count }}/{{ svc.dailyGoal() }}</div>
          </div>
        }
      </div>
    </div>

    <!-- Weekly summary -->
    <div class="summary-grid">
      <div class="summary-card">
        <div class="s-label">Days goal met this week</div>
        <div class="s-val purple">{{ goalMetDays }}</div>
      </div>
      <div class="summary-card">
        <div class="s-label">Total this week</div>
        <div class="s-val green">{{ svc.weekCount() }}</div>
      </div>
      <div class="summary-card">
        <div class="s-label">Weekly target</div>
        <div class="s-val yellow">{{ svc.dailyGoal() * 7 }}</div>
      </div>
      <div class="summary-card">
        <div class="s-label">Week completion</div>
        <div class="s-val teal">{{ weekPct }}%</div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
    .page-title { font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }
    .page-title span { color: var(--accent2); }

    .card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); padding: 22px; margin-bottom: 18px; }
    .chart-title { font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 18px; }

    .setter-row { display: flex; align-items: center; gap: 16px; }
    .adj-btn {
      background: var(--bg4); border: 1px solid var(--border);
      color: var(--text); border-radius: var(--r);
      width: 40px; height: 40px; cursor: pointer;
      font-size: 20px; font-weight: 700;
      transition: all 0.1s; display: flex; align-items: center; justify-content: center;
    }
    .adj-btn:hover { background: var(--bg3); border-color: var(--accent); color: var(--accent2); }
    .goal-num { font-family: var(--mono); font-size: 44px; font-weight: 700; color: var(--accent2); min-width: 60px; text-align: center; }
    .goal-unit { font-size: 14px; color: var(--muted); }
    .goal-hint { margin-top: 14px; font-size: 13px; color: var(--muted); padding: 10px 14px; background: var(--bg3); border-radius: var(--r); border: 1px solid var(--border); }

    .rings-row { display: flex; gap: 12px; flex-wrap: wrap; }
    .ring-col { display: flex; flex-direction: column; align-items: center; gap: 6px; }
    .ring-wrap { position: relative; width: 64px; height: 64px; }
    .ring-center { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
    .rc-num { font-family: var(--mono); font-size: 16px; font-weight: 700; }
    .day-label { font-size: 12px; color: var(--muted); font-weight: 600; }
    .day-label.today { color: var(--accent2); }
    .day-goal { font-size: 11px; color: var(--muted); font-family: var(--mono); }

    .summary-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; }
    .summary-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); padding: 18px; }
    .s-label { font-size: 11px; color: var(--muted); font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
    .s-val { font-family: var(--mono); font-size: 28px; font-weight: 700; }
    .s-val.purple { color: var(--accent2); }
    .s-val.green { color: var(--green); }
    .s-val.yellow { color: var(--yellow); }
    .s-val.teal { color: var(--teal); }
  `]
})
export class GoalsComponent {
  svc = inject(ProblemService);

  ringColor(frac: number): string {
    if (frac >= 1) return '#22c55e';
    if (frac > 0) return '#f59e0b';
    return '#6b7280';
  }

  get goalMetDays() {
    return this.svc.weeklyGoals().filter(d => d.frac >= 1).length;
  }

  get weekPct() {
    const target = this.svc.dailyGoal() * 7;
    return target ? Math.min(100, Math.round((this.svc.weekCount() / target) * 100)) : 0;
  }
}
