import { Component, inject, signal, OnInit, AfterViewInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProblemService } from '../../services/problem.service';
import { AddProblemModalComponent } from '../add-problem-modal/add-problem-modal.component';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, AddProblemModalComponent],
  template: `
    <div class="page-header">
      <div class="page-title">Dashboard <span>{{ greeting }}</span></div>
      <button class="btn-add" (click)="showModal.set(true)">+ Add Problem</button>
    </div>

    <!-- Stat cards -->
    <div class="stats-grid">
      <div class="stat-card purple">
        <div class="stat-label">Total Solved</div>
        <div class="stat-val purple">{{ svc.total() }}</div>
        <div class="stat-sub">problems solved</div>
      </div>
      <div class="stat-card green">
        <div class="stat-label">This Week</div>
        <div class="stat-val green">{{ svc.weekCount() }}</div>
        <div class="stat-sub">last 7 days</div>
      </div>
      <div class="stat-card yellow">
        <div class="stat-label">Best Streak</div>
        <div class="stat-val yellow">{{ svc.bestStreak() }}</div>
        <div class="stat-sub">consecutive days</div>
      </div>
      <div class="stat-card teal">
        <div class="stat-label">Days Left</div>
        <div class="stat-val teal">{{ svc.daysLeft() }}</div>
        <div class="stat-sub">in challenge</div>
      </div>
    </div>

    <!-- Progress bar -->
    <div class="progress-section">
      <div class="progress-header">
        <span class="prog-title">150-Day Challenge Progress</span>
        <span class="prog-count">{{ svc.total() }} / 150</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" [style.width.%]="svc.progressPct()"></div>
      </div>
      <div class="progress-meta">
        <span>Day {{ svc.challengeDayNum() }}</span>
        <span>{{ svc.progressPct() }}%</span>
        <span>Day 150</span>
      </div>
    </div>

    <!-- Charts row -->
    <div class="charts-row">
      <div class="chart-card">
        <div class="chart-title">Problems this week</div>
        <div style="position:relative;height:180px">
          <canvas #weekCanvas></canvas>
        </div>
      </div>
      <div class="chart-card">
        <div class="chart-title">Difficulty breakdown</div>
        <div class="diff-wrap">
          <div class="donut-container">
            <canvas #diffCanvas width="140" height="140"></canvas>
            <div class="donut-center">
              <div class="donut-num">{{ svc.total() }}</div>
              <div class="donut-lbl">total</div>
            </div>
          </div>
          <div class="diff-legend">
            <div class="legend-row">
              <span class="dot" style="background:#22c55e"></span>
              <span class="legend-lbl">Easy</span>
              <span class="legend-val">{{ svc.easyCount() }}</span>
            </div>
            <div class="legend-row">
              <span class="dot" style="background:#f59e0b"></span>
              <span class="legend-lbl">Medium</span>
              <span class="legend-val">{{ svc.mediumCount() }}</span>
            </div>
            <div class="legend-row">
              <span class="dot" style="background:#ef4444"></span>
              <span class="legend-lbl">Hard</span>
              <span class="legend-val">{{ svc.hardCount() }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Today goal + Heatmap -->
    <div class="daily-row">
      <div class="daily-card">
        <div class="chart-title">Today's Goal</div>
        <div class="goal-row">
          <div class="goal-ring-wrap">
            <svg width="90" height="90" style="transform:rotate(-90deg)">
              <circle cx="45" cy="45" r="38" fill="none" stroke="var(--bg4)" stroke-width="7"/>
              <circle cx="45" cy="45" r="38" fill="none" stroke="var(--accent2)" stroke-width="7"
                stroke-dasharray="238.76"
                [attr.stroke-dashoffset]="238.76 * (1 - goalFrac)"
                stroke-linecap="round"
                style="transition:stroke-dashoffset 0.5s ease"/>
            </svg>
            <div class="ring-center">
              <div class="ring-num">{{ svc.todayCount() }}</div>
              <div class="ring-sub">today</div>
            </div>
          </div>
          <div class="goal-controls">
            <div class="goal-big">{{ svc.dailyGoal() }}</div>
            <div class="goal-unit">problems / day goal</div>
            <div class="goal-btns">
              <button class="adj-btn" (click)="svc.setDailyGoal(svc.dailyGoal() - 1)">−</button>
              <button class="adj-btn" (click)="svc.setDailyGoal(svc.dailyGoal() + 1)">+</button>
            </div>
          </div>
        </div>
      </div>

      <div class="daily-card">
        <div class="chart-title">Activity Calendar</div>
        <div class="heatmap">
          @for (cell of svc.heatmapCells(); track cell.date) {
            <div class="hm-cell"
              [class.d1]="cell.count === 1"
              [class.d2]="cell.count === 2"
              [class.d3]="cell.count === 3"
              [class.d4]="cell.count >= 4"
              [class.today]="cell.isToday"
              [title]="cell.date + ': ' + cell.count + ' problems'">
            </div>
          }
        </div>
      </div>
    </div>

    <!-- Recent problems -->
    <div class="section-block">
      <div class="section-header">
        <span class="section-title">Recent Problems</span>
        <a routerLink="/problems" class="view-all">View all →</a>
      </div>
      <div class="problem-list">
        <div class="prob-row header">
          <span>#</span><span>Name</span><span>Difficulty</span>
          <span>Topic</span><span>Time</span><span>Added</span>
        </div>
        @for (p of svc.recentProblems(); track p.id) {
          <div class="prob-row">
            <span class="mono muted">{{ p.num || '—' }}</span>
            <span class="prob-name">{{ p.name }}</span>
            <span><span class="diff-badge" [class]="'diff-' + p.diff.toLowerCase()">{{ p.diff }}</span></span>
            <span><span class="topic-tag">{{ p.topic || '—' }}</span></span>
            <span class="mono muted">{{ p.time ? p.time + 'm' : '—' }}</span>
            <span class="mono muted">{{ svc.timeAgo(p.date) }}</span>
          </div>
        }
        @empty {
          <div class="empty">
            <div class="empty-icon">◎</div>
            <div>No problems yet. Add your first one!</div>
          </div>
        }
      </div>
    </div>

    @if (showModal()) {
      <app-add-problem-modal (closed)="showModal.set(false)" (saved)="onSaved()" />
    }
  `,
  styles: [`
    :host { display: block; }
    .page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
    .page-title { font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }
    .page-title span { color: var(--accent2); font-size: 15px; font-weight: 400; }
    .btn-add {
      background: var(--accent); color: white; border: none;
      border-radius: var(--r); padding: 10px 20px;
      font-size: 13px; font-weight: 600; font-family: var(--font);
      cursor: pointer; transition: all 0.15s;
    }
    .btn-add:hover { background: #6b59e8; transform: translateY(-1px); }

    .stats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; margin-bottom: 20px; }
    .stat-card {
      background: var(--bg2); border: 1px solid var(--border);
      border-radius: var(--r2); padding: 18px;
      position: relative; overflow: hidden; transition: border-color 0.2s;
    }
    .stat-card:hover { border-color: rgba(255,255,255,0.12); }
    .stat-label { font-size: 11px; color: var(--muted); font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
    .stat-val { font-family: var(--mono); font-size: 30px; font-weight: 700; line-height: 1; }
    .stat-val.purple { color: var(--accent2); }
    .stat-val.green { color: var(--green); }
    .stat-val.yellow { color: var(--yellow); }
    .stat-val.teal { color: var(--teal); }
    .stat-sub { font-size: 11px; color: var(--muted); margin-top: 6px; }

    .progress-section {
      background: var(--bg2); border: 1px solid var(--border);
      border-radius: var(--r2); padding: 20px; margin-bottom: 20px;
    }
    .progress-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .prog-title { font-size: 14px; font-weight: 600; }
    .prog-count { font-family: var(--mono); font-size: 13px; color: var(--accent2); }
    .progress-track { background: var(--bg4); border-radius: 999px; height: 8px; overflow: hidden; }
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--accent), var(--teal));
      border-radius: 999px;
      transition: width 0.6s cubic-bezier(0.34,1.56,0.64,1);
    }
    .progress-meta { display: flex; justify-content: space-between; margin-top: 8px; font-size: 12px; color: var(--muted); font-family: var(--mono); }

    .charts-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 20px; }
    .chart-card {
      background: var(--bg2); border: 1px solid var(--border);
      border-radius: var(--r2); padding: 20px;
    }
    .chart-title { font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 16px; }

    .diff-wrap { display: flex; align-items: center; gap: 20px; }
    .donut-container { position: relative; width: 140px; height: 140px; flex-shrink: 0; }
    .donut-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .donut-num { font-family: var(--mono); font-size: 24px; font-weight: 700; }
    .donut-lbl { font-size: 11px; color: var(--muted); }
    .diff-legend { flex: 1; }
    .legend-row { display: flex; align-items: center; gap: 8px; margin: 7px 0; font-size: 13px; }
    .dot { width: 10px; height: 10px; border-radius: 2px; flex-shrink: 0; }
    .legend-lbl { flex: 1; color: var(--muted); }
    .legend-val { font-family: var(--mono); font-weight: 700; }

    .daily-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 20px; }
    .daily-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); padding: 20px; }
    .goal-row { display: flex; align-items: center; gap: 20px; margin-top: 8px; }
    .goal-ring-wrap { position: relative; width: 90px; height: 90px; flex-shrink: 0; }
    .ring-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .ring-num { font-family: var(--mono); font-size: 20px; font-weight: 700; color: var(--accent2); line-height: 1; }
    .ring-sub { font-size: 10px; color: var(--muted); }
    .goal-big { font-family: var(--mono); font-size: 30px; font-weight: 700; color: var(--text); }
    .goal-unit { font-size: 12px; color: var(--muted); margin-top: 2px; }
    .goal-btns { display: flex; gap: 8px; margin-top: 10px; }
    .adj-btn {
      background: var(--bg4); border: 1px solid var(--border);
      color: var(--text); border-radius: var(--r);
      width: 32px; height: 32px; cursor: pointer;
      font-size: 16px; font-weight: 700; transition: all 0.1s;
    }
    .adj-btn:hover { background: var(--bg3); border-color: var(--accent); color: var(--accent2); }

    .heatmap { display: flex; flex-wrap: wrap; gap: 3px; margin-top: 8px; }
    .hm-cell { width: 12px; height: 12px; border-radius: 2px; background: var(--bg4); }
    .hm-cell.d1 { background: rgba(124,106,255,0.25); }
    .hm-cell.d2 { background: rgba(124,106,255,0.45); }
    .hm-cell.d3 { background: rgba(124,106,255,0.65); }
    .hm-cell.d4 { background: rgba(124,106,255,0.9); }
    .hm-cell.today { outline: 1.5px solid var(--accent2); outline-offset: 1px; }

    .section-block { margin-top: 4px; }
    .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
    .section-title { font-size: 15px; font-weight: 600; }
    .view-all { font-size: 13px; color: var(--accent2); text-decoration: none; }
    .view-all:hover { text-decoration: underline; }

    .problem-list { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); overflow: hidden; }
    .prob-row {
      display: grid; grid-template-columns: 50px 1fr 100px 110px 60px 90px;
      align-items: center; padding: 12px 16px;
      border-bottom: 1px solid var(--border); transition: background 0.1s;
      font-size: 13px;
    }
    .prob-row:last-child { border-bottom: none; }
    .prob-row:hover:not(.header) { background: var(--bg3); }
    .prob-row.header { background: var(--bg3); font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; }
    .prob-name { font-size: 14px; font-weight: 500; }
    .mono { font-family: var(--mono); font-size: 12px; }
    .muted { color: var(--muted); }
    .diff-badge { padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; font-family: var(--mono); }
    .diff-easy { background: rgba(34,197,94,0.12); color: var(--green); border: 1px solid rgba(34,197,94,0.2); }
    .diff-medium { background: rgba(245,158,11,0.12); color: var(--yellow); border: 1px solid rgba(245,158,11,0.2); }
    .diff-hard { background: rgba(239,68,68,0.12); color: var(--red); border: 1px solid rgba(239,68,68,0.2); }
    .topic-tag { background: var(--bg4); color: var(--muted); font-size: 11px; padding: 2px 8px; border-radius: 4px; font-family: var(--mono); }
    .empty { text-align: center; padding: 40px; color: var(--muted); font-size: 14px; }
    .empty-icon { font-size: 28px; margin-bottom: 8px; }

    @media (max-width: 900px) {
      .stats-grid { grid-template-columns: 1fr 1fr; }
      .charts-row, .daily-row { grid-template-columns: 1fr; }
    }
  `]
})
export class DashboardComponent implements AfterViewInit, OnDestroy {
  @ViewChild('weekCanvas') weekCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('diffCanvas') diffCanvas!: ElementRef<HTMLCanvasElement>;

  svc = inject(ProblemService);
  showModal = signal(false);
  greeting = '';

  private weekChart?: Chart;
  private diffChart?: Chart;

  get goalFrac() {
    return Math.min(1, this.svc.todayCount() / this.svc.dailyGoal());
  }

  constructor() {
    const h = new Date().getHours();
    this.greeting = h < 12 ? '🌅 Good morning!' : h < 17 ? '☀️ Good afternoon!' : '🌙 Good evening!';
  }

  ngAfterViewInit() {
    this.buildWeekChart();
    this.buildDiffChart();
  }

  ngOnDestroy() {
    this.weekChart?.destroy();
    this.diffChart?.destroy();
  }

  private buildWeekChart() {
    const data = this.svc.weeklyData();
    this.weekChart = new Chart(this.weekCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: data.map(d => d.day),
        datasets: [{
          data: data.map(d => d.count),
          backgroundColor: 'rgba(124,106,255,0.6)',
          borderColor: 'rgba(124,106,255,1)',
          borderWidth: 1.5,
          borderRadius: 4,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#6b7280', font: { family: 'JetBrains Mono', size: 11 } } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#6b7280', stepSize: 1, font: { family: 'JetBrains Mono', size: 11 } }, beginAtZero: true }
        }
      }
    });
  }

  private buildDiffChart() {
    this.diffChart = new Chart(this.diffCanvas.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Easy', 'Medium', 'Hard'],
        datasets: [{
          data: [this.svc.easyCount(), this.svc.mediumCount(), this.svc.hardCount()],
          backgroundColor: ['#22c55e', '#f59e0b', '#ef4444'],
          borderWidth: 0,
          hoverOffset: 4,
        }]
      },
      options: {
        responsive: false,
        cutout: '72%',
        plugins: { legend: { display: false } }
      }
    });
  }

  onSaved() {
    // Refresh charts with latest data
    if (this.weekChart) {
      const data = this.svc.weeklyData();
      this.weekChart.data.datasets[0].data = data.map(d => d.count);
      this.weekChart.update();
    }
    if (this.diffChart) {
      this.diffChart.data.datasets[0].data = [this.svc.easyCount(), this.svc.mediumCount(), this.svc.hardCount()];
      this.diffChart.update();
    }
  }
}
