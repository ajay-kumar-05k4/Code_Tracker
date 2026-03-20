import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ProblemService } from '../../services/problem.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="logo">
        <div class="logo-mark">&#123;'/&gt; CodeTrack&#125;</div>
        <div class="logo-sub">#150DaysOfLeetCode</div>
      </div>

      <nav class="nav">
        <a class="nav-item" routerLink="/dashboard" routerLinkActive="active">
          <span class="nav-icon">⬡</span>
          <span class="nav-label">Dashboard</span>
        </a>
        <a class="nav-item" routerLink="/problems" routerLinkActive="active">
          <span class="nav-icon">◈</span>
          <span class="nav-label">Problems</span>
          <span class="nav-badge">{{ svc.total() }}</span>
        </a>
        <a class="nav-item" routerLink="/stats" routerLinkActive="active">
          <span class="nav-icon">◎</span>
          <span class="nav-label">Statistics</span>
        </a>
        <a class="nav-item" routerLink="/goals" routerLinkActive="active">
          <span class="nav-icon">◇</span>
          <span class="nav-label">Goals</span>
        </a>
      </nav>

      <div class="streak-pill">
        <div class="streak-num">{{ svc.streak() }}</div>
        <div class="streak-label">🔥 day streak</div>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 220px;
      min-height: 100vh;
      background: var(--bg2);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
      flex-shrink: 0;
      z-index: 10;
    }
    .logo {
      padding: 24px 20px 20px;
      border-bottom: 1px solid var(--border);
    }
    .logo-mark {
      font-family: var(--mono);
      font-size: 17px;
      font-weight: 700;
      color: var(--accent2);
      letter-spacing: -0.5px;
    }
    .logo-sub {
      font-size: 11px;
      color: var(--muted);
      margin-top: 3px;
      font-family: var(--mono);
    }
    .nav {
      padding: 16px 12px;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 12px;
      border-radius: var(--r);
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      color: var(--muted);
      text-decoration: none;
      transition: all 0.15s;
      border: 1px solid transparent;
    }
    .nav-item:hover { background: var(--bg3); color: var(--text); }
    .nav-item.active {
      background: var(--accent3);
      color: var(--accent2);
      border-color: rgba(124,106,255,0.2);
    }
    .nav-icon { font-size: 15px; width: 20px; text-align: center; }
    .nav-label { flex: 1; }
    .nav-badge {
      background: var(--accent);
      color: white;
      font-size: 10px;
      font-weight: 700;
      font-family: var(--mono);
      padding: 2px 6px;
      border-radius: 999px;
      min-width: 20px;
      text-align: center;
    }
    .streak-pill {
      margin: 0 12px 20px;
      padding: 14px;
      background: linear-gradient(135deg, rgba(245,158,11,0.15), rgba(239,68,68,0.1));
      border: 1px solid rgba(245,158,11,0.2);
      border-radius: var(--r);
      text-align: center;
    }
    .streak-num {
      font-family: var(--mono);
      font-size: 30px;
      font-weight: 700;
      color: var(--yellow);
      line-height: 1;
    }
    .streak-label { font-size: 11px; color: var(--muted); margin-top: 3px; }
  `]
})
export class SidebarComponent {
  svc = inject(ProblemService);
}
