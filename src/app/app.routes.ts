import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ProblemsComponent } from './components/problems/problems.component';
import { StatsComponent } from './components/stats/stats.component';
import { GoalsComponent } from './components/goals/goals.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'problems', component: ProblemsComponent },
  { path: 'stats', component: StatsComponent },
  { path: 'goals', component: GoalsComponent },
];
