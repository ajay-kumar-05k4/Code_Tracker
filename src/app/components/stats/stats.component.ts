import { Component, inject, AfterViewInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ProblemService } from '../../services/problem.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [],
  template: `
    <div class="page-header">
      <div class="page-title">Your <span>Statistics</span></div>
    </div>

    <div class="stats-grid">
      <div class="stat-card purple">
        <div class="stat-label">Total Solved</div>
        <div class="stat-val purple">{{ svc.total() }}</div>
        <div class="stat-sub">all time</div>
      </div>
      <div class="stat-card green">
        <div class="stat-label">Avg / Active Day</div>
        <div class="stat-val green">{{ svc.avgPerDay() }}</div>
        <div class="stat-sub">problems per day</div>
      </div>
      <div class="stat-card teal">
        <div class="stat-label">Topics Covered</div>
        <div class="stat-val teal">{{ svc.uniqueTopics().length }}</div>
        <div class="stat-sub">unique categories</div>
      </div>
      <div class="stat-card yellow">
        <div class="stat-label">Active Days</div>
        <div class="stat-val yellow">{{ svc.activeDays() }}</div>
        <div class="stat-sub">days with activity</div>
      </div>
    </div>

    <!-- Diff breakdown big cards -->
    <div class="diff-grid">
      <div class="diff-big easy">
        <div class="diff-big-num">{{ svc.easyCount() }}</div>
        <div class="diff-big-lbl">Easy</div>
        <div class="diff-big-pct">{{ pct(svc.easyCount()) }}%</div>
      </div>
      <div class="diff-big medium">
        <div class="diff-big-num">{{ svc.mediumCount() }}</div>
        <div class="diff-big-lbl">Medium</div>
        <div class="diff-big-pct">{{ pct(svc.mediumCount()) }}%</div>
      </div>
      <div class="diff-big hard">
        <div class="diff-big-num">{{ svc.hardCount() }}</div>
        <div class="diff-big-lbl">Hard</div>
        <div class="diff-big-pct">{{ pct(svc.hardCount()) }}%</div>
      </div>
    </div>

    <div class="charts-row">
      <div class="chart-card">
        <div class="chart-title">Cumulative progress (30 days)</div>
        <div style="position:relative;height:210px"><canvas #cumulCanvas></canvas></div>
      </div>
      <div class="chart-card">
        <div class="chart-title">Problems by topic</div>
        <div style="position:relative;height:210px"><canvas #topicCanvas></canvas></div>
      </div>
    </div>

    <!-- Topic tags -->
    <div class="card">
      <div class="chart-title">Topics Solved</div>
      <div class="tag-cloud">
        @for (entry of topicEntries; track entry[0]) {
          <div class="tag-item">{{ entry[0] }} <span class="tag-cnt">{{ entry[1] }}</span></div>
        }
        @empty {
          <span class="muted">No topics yet.</span>
        }
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
    .page-title { font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }
    .page-title span { color: var(--accent2); }

    .stats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; margin-bottom: 16px; }
    .stat-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); padding: 18px; }
    .stat-label { font-size: 11px; color: var(--muted); font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
    .stat-val { font-family: var(--mono); font-size: 30px; font-weight: 700; line-height: 1; }
    .stat-val.purple { color: var(--accent2); }
    .stat-val.green { color: var(--green); }
    .stat-val.yellow { color: var(--yellow); }
    .stat-val.teal { color: var(--teal); }
    .stat-sub { font-size: 11px; color: var(--muted); margin-top: 6px; }

    .diff-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; margin-bottom: 20px; }
    .diff-big {
      border-radius: var(--r2); padding: 22px;
      text-align: center; border: 1px solid;
    }
    .diff-big.easy { background: rgba(34,197,94,0.06); border-color: rgba(34,197,94,0.2); }
    .diff-big.medium { background: rgba(245,158,11,0.06); border-color: rgba(245,158,11,0.2); }
    .diff-big.hard { background: rgba(239,68,68,0.06); border-color: rgba(239,68,68,0.2); }
    .diff-big-num { font-family: var(--mono); font-size: 36px; font-weight: 700; line-height: 1; }
    .diff-big.easy .diff-big-num { color: var(--green); }
    .diff-big.medium .diff-big-num { color: var(--yellow); }
    .diff-big.hard .diff-big-num { color: var(--red); }
    .diff-big-lbl { font-size: 12px; color: var(--muted); margin-top: 4px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 700; }
    .diff-big-pct { font-family: var(--mono); font-size: 13px; margin-top: 6px; color: var(--muted); }

    .charts-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 20px; }
    .chart-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); padding: 20px; }
    .chart-title { font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 16px; }

    .card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); padding: 20px; }
    .tag-cloud { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .tag-item {
      background: var(--bg4); border: 1px solid var(--border);
      border-radius: 6px; padding: 5px 12px;
      font-size: 12px; font-family: var(--mono); color: var(--muted);
      display: flex; align-items: center; gap: 6px;
      transition: all 0.1s; cursor: default;
    }
    .tag-item:hover { border-color: var(--accent); color: var(--accent2); }
    .tag-cnt { background: var(--accent3); color: var(--accent2); padding: 1px 6px; border-radius: 4px; font-size: 11px; font-weight: 700; }
    .muted { color: var(--muted); font-size: 13px; }
  `]
})
export class StatsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('cumulCanvas') cumulCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('topicCanvas') topicCanvas!: ElementRef<HTMLCanvasElement>;

  svc = inject(ProblemService);
  private cumulChart?: Chart;
  private topicChart?: Chart;

  get topicEntries() {
    return Object.entries(this.svc.topicMap()).sort((a, b) => b[1] - a[1]);
  }

  pct(n: number) {
    const t = this.svc.total();
    return t ? Math.round((n / t) * 100) : 0;
  }

  ngAfterViewInit() {
    const data = this.svc.cumulativeData();
    this.cumulChart = new Chart(this.cumulCanvas.nativeElement, {
      type: 'line',
      data: {
        labels: data.map(d => d.day),
        datasets: [{
          data: data.map(d => d.count),
          borderColor: '#7c6aff',
          backgroundColor: 'rgba(124,106,255,0.08)',
          fill: true, tension: 0.4, borderWidth: 2,
          pointRadius: 0, pointHoverRadius: 4,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#6b7280', maxTicksLimit: 8, font: { size: 11 } } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#6b7280', stepSize: 1, font: { size: 11 } }, beginAtZero: true }
        }
      }
    });

    const topics = this.topicEntries.slice(0, 8);
    const colors = ['#7c6aff','#22c55e','#f59e0b','#ef4444','#06b6d4','#a78bfa','#34d399','#fbbf24'];
    this.topicChart = new Chart(this.topicCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: topics.map(e => e[0]),
        datasets: [{ data: topics.map(e => e[1]), backgroundColor: colors, borderRadius: 4 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false, indexAxis: 'y',
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#6b7280', stepSize: 1, font: { size: 11 } }, beginAtZero: true },
          y: { grid: { display: false }, ticks: { color: '#9ca3af', font: { size: 11 } } }
        }
      }
    });
  }

  ngOnDestroy() {
    this.cumulChart?.destroy();
    this.topicChart?.destroy();
  }
}
