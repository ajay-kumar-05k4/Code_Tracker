import { Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProblemService } from '../../services/problem.service';
import { Difficulty } from '../../models/problem.model';

const TOPICS = [
  'Arrays','Hash Map','Two Pointers','Sliding Window','Binary Search',
  'Linked List','Trees','Graphs','Dynamic Programming','Backtracking',
  'Greedy','Stack/Queue','Heap','Trie','Math','Bit Manipulation'
];

@Component({
  selector: 'app-add-problem-modal',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="backdrop" (click)="onBackdropClick($event)">
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-title">
          <span>Add Problem</span>
          <button class="close-btn" (click)="closed.emit()">×</button>
        </div>

        <form (ngSubmit)="submit()">
          <div class="form-group">
            <label class="form-label">Problem Name *</label>
            <input class="form-input" [(ngModel)]="form.name" name="name"
              placeholder="e.g. Two Sum" [class.error]="nameError" (input)="nameError=false">
            @if (nameError) {
              <span class="err-msg">Name is required</span>
            }
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">LeetCode # (optional)</label>
              <input class="form-input" [(ngModel)]="form.num" name="num" placeholder="e.g. 1" type="number">
            </div>
            <div class="form-group">
              <label class="form-label">Time (minutes)</label>
              <input class="form-input" [(ngModel)]="form.time" name="time" placeholder="e.g. 25" type="number">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Difficulty</label>
            <div class="diff-selector">
              @for (d of difficulties; track d) {
                <div class="diff-opt" [class]="d.toLowerCase()"
                  [class.sel]="form.diff === d"
                  (click)="form.diff = d">
                  {{ d }}
                </div>
              }
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Topic / Category</label>
            <input class="form-input" [(ngModel)]="form.topic" name="topic"
              placeholder="e.g. Arrays, DP, Graphs..." list="topic-list">
            <datalist id="topic-list">
              @for (t of topicSuggestions; track t) {
                <option [value]="t">
              }
            </datalist>
          </div>

          <div class="form-group">
            <label class="form-label">Notes (optional)</label>
            <textarea class="form-textarea" [(ngModel)]="form.notes" name="notes"
              placeholder="Key insight, approach, edge cases..."></textarea>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" (click)="closed.emit()">Cancel</button>
            <button type="submit" class="btn btn-primary">Save Problem</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .backdrop {
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.72);
      backdrop-filter: blur(4px);
      z-index: 100;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .modal {
      background: var(--bg2);
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: 16px;
      padding: 28px;
      width: 480px;
      max-height: 90vh;
      overflow-y: auto;
      animation: modalIn 0.2s cubic-bezier(0.34,1.56,0.64,1);
    }
    @keyframes modalIn {
      from { opacity: 0; transform: scale(0.94) translateY(8px); }
      to   { opacity: 1; transform: none; }
    }
    .modal-title {
      font-size: 18px; font-weight: 700;
      margin-bottom: 22px;
      display: flex; align-items: center; justify-content: space-between;
    }
    .close-btn {
      background: none; border: none;
      color: var(--muted); font-size: 22px;
      cursor: pointer; padding: 2px 7px;
      border-radius: 4px; line-height: 1;
      transition: all 0.1s;
    }
    .close-btn:hover { background: var(--bg4); color: var(--text); }
    .form-group { margin-bottom: 16px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .form-label {
      display: block; font-size: 11px; font-weight: 700;
      color: var(--muted); text-transform: uppercase;
      letter-spacing: 0.5px; margin-bottom: 6px;
    }
    .form-input, .form-textarea {
      width: 100%; background: var(--bg3);
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: var(--r); padding: 10px 14px;
      font-size: 14px; font-family: var(--font);
      color: var(--text); outline: none;
      transition: border-color 0.15s; box-sizing: border-box;
    }
    .form-input:focus, .form-textarea:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(124,106,255,0.12);
    }
    .form-input.error { border-color: var(--red); }
    .form-textarea { min-height: 80px; resize: vertical; }
    .err-msg { font-size: 12px; color: var(--red); margin-top: 4px; display: block; }
    .diff-selector { display: flex; gap: 8px; }
    .diff-opt {
      flex: 1; text-align: center; padding: 9px;
      border-radius: var(--r); border: 1.5px solid var(--border);
      cursor: pointer; font-size: 12px; font-weight: 700;
      font-family: var(--mono); transition: all 0.15s;
      color: var(--muted); user-select: none;
    }
    .diff-opt.easy.sel, .diff-opt.easy:hover  { background: rgba(34,197,94,0.12); border-color: var(--green); color: var(--green); }
    .diff-opt.medium.sel, .diff-opt.medium:hover { background: rgba(245,158,11,0.12); border-color: var(--yellow); color: var(--yellow); }
    .diff-opt.hard.sel, .diff-opt.hard:hover   { background: rgba(239,68,68,0.12); border-color: var(--red); color: var(--red); }
    .modal-footer { display: flex; gap: 10px; justify-content: flex-end; margin-top: 8px; }
    .btn { padding: 9px 20px; border-radius: var(--r); font-size: 13px; font-weight: 600; font-family: var(--font); cursor: pointer; transition: all 0.15s; border: none; }
    .btn-primary { background: var(--accent); color: white; }
    .btn-primary:hover { background: #6b59e8; transform: translateY(-1px); }
    .btn-ghost { background: transparent; border: 1px solid rgba(255,255,255,0.12); color: var(--muted); }
    .btn-ghost:hover { background: var(--bg3); color: var(--text); }
  `]
})
export class AddProblemModalComponent {
  closed = output<void>();
  saved = output<void>();

  svc = inject(ProblemService);

  difficulties: Difficulty[] = ['Easy', 'Medium', 'Hard'];
  topicSuggestions = TOPICS;
  nameError = false;

  form = {
    name: '',
    num: '',
    diff: 'Medium' as Difficulty,
    topic: '',
    time: '',
    notes: '',
  };

  onBackdropClick(e: MouseEvent) {
    if ((e.target as HTMLElement).classList.contains('backdrop')) {
      this.closed.emit();
    }
  }

  submit() {
    if (!this.form.name.trim()) { this.nameError = true; return; }
    this.svc.addProblem({
      name: this.form.name.trim(),
      num: this.form.num,
      diff: this.form.diff,
      topic: this.form.topic.trim(),
      time: this.form.time,
      notes: this.form.notes.trim(),
    });
    this.saved.emit();
    this.closed.emit();
  }
}
