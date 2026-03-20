# 🚀 CodeTrack — 150 Days of LeetCode

A full Angular 17 SPA for tracking your coding practice journey.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Dashboard** | Stats cards, progress bar, weekly bar chart, difficulty donut, activity heatmap, today's goal ring |
| **Problems** | Add / delete problems, filter by difficulty, search by name or topic |
| **Statistics** | Cumulative line chart, topic breakdown bar chart, topic tag cloud |
| **Goals** | Set daily target, weekly ring progress per day, weekly summary |
| **Persistence** | All data saved to `localStorage` — survives page refreshes |
| **Signals** | State managed with Angular 17 `signal()` + `computed()` — zero RxJS needed |

---

## 🗂 Project Structure

```
codetrack/
├── src/
│   ├── main.ts                        # Bootstrap
│   ├── index.html
│   ├── styles/
│   │   └── global.scss                # CSS variables, reset, scrollbar
│   └── app/
│       ├── app.component.ts           # Shell (sidebar + router-outlet)
│       ├── app.config.ts              # provideRouter
│       ├── app.routes.ts              # Route definitions
│       ├── models/
│       │   └── problem.model.ts       # Problem interface + AppState
│       ├── services/
│       │   └── problem.service.ts     # All state (signals), localStorage
│       └── components/
│           ├── sidebar/               # Nav links, streak pill
│           ├── dashboard/             # Home page + Chart.js charts
│           ├── problems/              # Filterable problem table
│           ├── stats/                 # Statistics + charts
│           ├── goals/                 # Daily goal setter + weekly rings
│           └── add-problem-modal/     # Reactive form modal
├── angular.json
├── package.json
├── tsconfig.json
└── tsconfig.app.json
```

---

## ⚡ Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Install & Run

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm start
# → opens http://localhost:4200
```

### Build for Production

```bash
npm run build
# Output in dist/codetrack/
```

---

## 🧠 Angular Concepts Used

| Concept | Where |
|---|---|
| `signal()` + `computed()` | `problem.service.ts` — all reactive state |
| Standalone components | Every component (`standalone: true`) |
| `@for` + `@if` control flow | All templates (Angular 17 syntax) |
| `RouterLink` + `RouterLinkActive` | Sidebar navigation |
| `FormsModule` + `[(ngModel)]` | Add Problem modal form |
| `output()` | Modal emits `closed` and `saved` events |
| `AfterViewInit` + `ViewChild` | Chart.js canvas refs in Dashboard & Stats |
| `OnDestroy` | Chart cleanup to prevent memory leaks |
| `inject()` | Service injection in all components |
| `localStorage` | Manual persistence in service |

---

## 📦 Dependencies

```json
{
  "@angular/core": "^17.3.0",
  "@angular/router": "^17.3.0",
  "@angular/forms": "^17.3.0",
  "chart.js": "^4.4.1",
  "zone.js": "~0.14.0"
}
```

---

## 🎨 Design Tokens (CSS Variables)

```scss
--bg      : #0d0f14   // App background
--bg2     : #12151c   // Card background  
--accent  : #7c6aff   // Primary purple
--accent2 : #a78bfa   // Light purple
--green   : #22c55e   // Easy / success
--yellow  : #f59e0b   // Medium / warning
--red     : #ef4444   // Hard / danger
--teal    : #06b6d4   // Info / days left
--mono    : 'JetBrains Mono'
--font    : 'Space Grotesk'
```

---

## 🔮 Extending the App

- **NgRx Store** — replace `ProblemService` signals with `@ngrx/signals` store
- **Backend sync** — swap `localStorage` with an `HttpClient` call to your API
- **Auth** — add a `AuthGuard` and user profiles
- **LeetCode API** — auto-fetch problem metadata by number
- **Animations** — add `@angular/animations` for route transitions
