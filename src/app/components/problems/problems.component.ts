import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProblemService } from '../../services/problem.service';
import { AddProblemModalComponent } from '../add-problem-modal/add-problem-modal.component';

@Component({
  selector: 'app-problems',
  standalone: true,
  imports: [FormsModule, AddProblemModalComponent],
  template: `
    <div class="page-header">
      <div class="page-title">All <span>Problems</span></div>
      <button class="btn-add" (click)="showModal.set(true)">+ Add Problem</button>
    </div>

    <div class="filters">
      @for (f of filterOptions; track f) {
        <button class="filter-btn" [class.active]="activeFilter() === f" (click)="activeFilter.set(f)">
          {{ f }}
        </button>
      }
      <input class="search-input" [(ngModel)]="searchQuery" placeholder="🔍 Search problems..." (ngModelChange)="onSearch()">
    </div>

    <div class="problem-list">
      <div class="prob-row header">
        <span>#</span><span>Name</span><span>Difficulty</span>
        <span>Topic</span><span>Time</span><span>Action</span>
      </div>
      @for (p of filtered(); track p.id) {
        <div class="prob-row" [@rowAnim]>
          <span class="mono muted">{{ p.num || '—' }}</span>
          <div>
            <div class="prob-name">{{ p.name }}</div>
            @if (p.notes) {
              <div class="prob-notes">{{ p.notes }}</div>
            }
          </div>
          <span><span class="diff-badge" [class]="'diff-' + p.diff.toLowerCase()">{{ p.diff }}</span></span>
          <span><span class="topic-tag">{{ p.topic || '—' }}</span></span>
          <span class="mono muted">{{ p.time ? p.time + 'm' : '—' }}</span>
          <span>
            <button class="btn-delete" (click)="delete(p.id)">Delete</button>
          </span>
        </div>
      }
      @empty {
        <div class="empty">
          <div class="empty-icon">◎</div>
          <div>{{ emptyMsg }}</div>
        </div>
      }
    </div>

    @if (showModal()) {
      <app-add-problem-modal (closed)="showModal.set(false)" />
    }
  `,
  styles: [`
    :host { display: block; }
    .page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
    .page-title { font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }
    .page-title span { color: var(--accent2); }
    .btn-add {
      background: var(--accent); color: white; border: none;
      border-radius: var(--r); padding: 10px 20px;
      font-size: 13px; font-weight: 600; font-family: var(--font); cursor: pointer; transition: all 0.15s;
    }
    .btn-add:hover { background: #6b59e8; transform: translateY(-1px); }

    .filters { display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; align-items: center; }
    .filter-btn {
      padding: 5px 16px; border-radius: 999px;
      border: 1px solid var(--border); background: transparent;
      color: var(--muted); font-size: 12px; font-weight: 700;
      font-family: var(--font); cursor: pointer; transition: all 0.15s;
    }
    .filter-btn:hover, .filter-btn.active { background: rgba(124,106,255,0.12); border-color: rgba(124,106,255,0.3); color: var(--accent2); }
    .search-input {
      background: var(--bg2); border: 1px solid var(--border);
      border-radius: 999px; padding: 5px 16px;
      font-size: 13px; font-family: var(--font); color: var(--text);
      outline: none; width: 210px; transition: border-color 0.15s;
    }
    .search-input:focus { border-color: var(--accent); }
    .search-input::placeholder { color: var(--muted); }

    .problem-list { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); overflow: hidden; }
    .prob-row {
      display: grid; grid-template-columns: 50px 1fr 110px 120px 65px 90px;
      align-items: center; padding: 13px 16px;
      border-bottom: 1px solid var(--border); transition: background 0.1s; font-size: 13px;
    }
    .prob-row:last-child { border-bottom: none; }
    .prob-row:hover:not(.header) { background: var(--bg3); }
    .prob-row.header { background: var(--bg3); font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; }
    .prob-name { font-size: 14px; font-weight: 500; }
    .prob-notes { font-size: 11px; color: var(--muted); margin-top: 2px; font-family: var(--mono); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 280px; }
    .mono { font-family: var(--mono); font-size: 12px; }
    .muted { color: var(--muted); }
    .diff-badge { padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; font-family: var(--mono); }
    .diff-easy { background: rgba(34,197,94,0.12); color: var(--green); border: 1px solid rgba(34,197,94,0.2); }
    .diff-medium { background: rgba(245,158,11,0.12); color: var(--yellow); border: 1px solid rgba(245,158,11,0.2); }
    .diff-hard { background: rgba(239,68,68,0.12); color: var(--red); border: 1px solid rgba(239,68,68,0.2); }
    .topic-tag { background: var(--bg4); color: var(--muted); font-size: 11px; padding: 2px 8px; border-radius: 4px; font-family: var(--mono); }
    .btn-delete {
      background: rgba(239,68,68,0.12); color: var(--red);
      border: 1px solid rgba(239,68,68,0.2); border-radius: 6px;
      padding: 4px 12px; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.1s;
    }
    .btn-delete:hover { background: var(--red); color: white; }
    .empty { text-align: center; padding: 52px; color: var(--muted); font-size: 14px; }
    .empty-icon { font-size: 30px; margin-bottom: 10px; }
  `]
})
export class ProblemsComponent {
  svc = inject(ProblemService);
  showModal = signal(false);
  activeFilter = signal<string>('All');
  searchQuery = '';

  filterOptions = ['All', 'Easy', 'Medium', 'Hard'];

  filtered = computed(() => {
    let list = [...this.svc.problems()].reverse();
    if (this.activeFilter() !== 'All') list = list.filter(p => p.diff === this.activeFilter());
    const q = this.searchQuery.toLowerCase();
    if (q) list = list.filter(p => p.name.toLowerCase().includes(q) || (p.topic || '').toLowerCase().includes(q));
    return list;
  });

  get emptyMsg() {
    return this.searchQuery || this.activeFilter() !== 'All'
      ? 'No problems match your filters.'
      : 'No problems yet. Add your first one!';
  }

  onSearch() {}

  delete(id: string) {
    this.svc.deleteProblem(id);
  }
}
