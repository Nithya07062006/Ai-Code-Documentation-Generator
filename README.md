
# CodeDocs AI – AI-Powered Code Documentation Generator
**"Transform Your Code into Clear Documentation."**
CodeDocs AI is an intelligent platform designed for developers, engineering teams, and academic students to automatically generate technical documentation, code explanations, docstrings, API descriptions, and usage examples from source code.
## 🚀 MVP: AI Documentation Workflow
The application includes a React frontend and an Express API. The MVP workflow supports account registration and login, authenticated code documentation with Ollama, MongoDB persistence, document history, and saved-document bookmarks. The protected admin console includes live account/usage management and platform-wide generated-document review. Some collaboration and secondary analytics screens still use sample d
## 🛠️ Technology Stack
- **Framework**: React 18 + Vite + TypeScript
- **Styling**: Tailwind CSS + Custom dark/light design system
- **Routing**: React Router DOM v6
- **Icons**: Lucide React
- **Data Visualization**: Recharts (PieChart, AreaChart, BarChart)
- **Transitions & Animations**: Framer Motion
- **Utilities**: `clsx`, `tailwind-merge`

## 📂 Project Structure

src/
├── assets/
│   └── logo.svg                 # Application vector mark
├── components/
│   ├── common/                  # Core design system primitives
│   │   ├── Badge.tsx            # Multi-colored status & language chips
│   │   ├── Button.tsx           # Primary, secondary, ghost, violet variants
│   │   ├── Dropdown.tsx         # Accessible popover menus with click-outside detection
│   │   ├── EmptyState.tsx       # Placeholder cards for empty feeds
│   │   ├── Input.tsx            # Form field with icons and validation error states
│   │   ├── LoadingSpinner.tsx   # Async loading state indicators
│   │   ├── Modal.tsx            # Accessible dialogs with Framer Motion backdrops
│   │   └── PasswordInput.tsx    # Password input with show/hide toggle
│   ├── layout/
│   │   ├── Footer.tsx           # SaaS multi-column footer with academic attribution
│   │   ├── Navbar.tsx           # Sticky glassmorphic navbar with mobile drawer
│   │   ├── NotificationBell.tsx # Interactive notifications popover with unread counter
│   │   ├── Sidebar.tsx          # Collapsible desktop & mobile drawer navigation
│   │   └── ThemeToggle.tsx      # Dark / light mode toggle
│   └── ui/
│       ├── CodePreviewEditor.tsx # Interactive dual-tab syntax & markdown previewer
│       ├── FeatureCard.tsx       # Standardized developer feature card
│       └── StatCard.tsx          # Metric cards with trends and icons
├── contexts/
│   └── ThemeContext.tsx         # Dark/light theme context with localStorage sync
├── data/
│   └── mockData.ts              # Realistic developer and admin mock telemetry
├── hooks/
│   └── useTheme.ts              # Custom hook for theme consumption
├── layouts/
│   ├── AdminLayout.tsx          # System administrator control center layout
│   ├── PublicLayout.tsx         # Marketing & landing page layout
│   └── UserLayout.tsx           # Developer workspace layout (aliased as DashboardLayout)
├── pages/
│   ├── admin/                   # Administrator operations pages
│   │   ├── ActivityLogsPage.tsx
│   │   ├── AdminDashboardPage.tsx
│   │   ├── AdminSettingsPage.tsx
│   │   ├── AnalyticsPage.tsx
│   │   ├── ChatModerationPage.tsx
│   │   ├── DocMonitoringPage.tsx
│   │   ├── GroupManagementPage.tsx
│   │   └── UserManagementPage.tsx
│   ├── auth/                    # Dedicated authentication views
│   │   ├── AdminLoginPage.tsx   # High-security administrative access portal
│   │   ├── LoginPage.tsx        # Developer sign in through the API
│   │   └── RegisterPage.tsx     # Developer sign up with input validation
│   ├── public/                  # Public presentation pages
│   │   ├── AboutPage.tsx        # Academic mission & background
│   │   ├── FeaturesPage.tsx     # Comprehensive capability overview
│   │   └── LandingPage.tsx      # Hero, Code editor, Features, How It Works, Languages, CTA
│   └── user/                    # Developer suite views
│       ├── DocumentationPage.tsx # Dual-pane AST documentation studio
│       ├── GroupChatPage.tsx    # Collaborative team discussions UI
│       ├── HistoryPage.tsx      # Searchable documentation catalog
│       ├── NotificationsPage.tsx# Notification center
│       ├── ProfilePage.tsx      # Developer academic profile
│       ├── SavedDocsPage.tsx    # Bookmarked specifications vault
│       ├── SettingsPage.tsx     # Workspace preferences
│       └── UserDashboardPage.tsx # Analytics, quick actions, recent activity
├── routes/
│   └── AppRoutes.tsx            # React Router DOM centralized route definitions
├── services/
│   └── api.ts                   # Frontend API client for the Express backend
├── types/
│   └── index.ts                 # TypeScript interfaces for models & UI states
├── utils/
│   ├── cn.ts                    # Class name merger
│   └── helpers.ts               # Formatting and language badge helper functions
├── App.tsx                      # Root application component
├── main.tsx                     # DOM entry point
└── index.css                    # Tailwind CSS directives & custom scrollbars
```

---

## 🌐 Routes Overview

| Path | Layout | Description |
| :--- | :--- | :--- |
| `/` | `PublicLayout` | Modern developer SaaS landing page |
| `/features` | `PublicLayout` | Detailed feature showcase |
| `/about` | `PublicLayout` | Academic project overview and objectives |
| `/login` | Standalone | Developer login backed by the API |
| `/register` | Standalone | Developer registration with validation |
| `/admin/login` | Standalone | Visually distinct administrative security portal |
| `/user/dashboard` | `UserLayout` | Developer dashboard with Recharts & recent docs |
| `/user/documentation` | `UserLayout` | Interactive documentation generator studio |
| `/user/history` | `UserLayout` | History table with search & deletion actions |
| `/user/saved` | `UserLayout` | Bookmarked documentation cards |
| `/user/chat` | `UserLayout` | Group discussion UI with real-time mockup |
| `/user/notifications` | `UserLayout` | Notifications center |
| `/user/profile` | `UserLayout` | User profile management |
| `/user/settings` | `UserLayout` | Workspace & editor preferences |
| `/admin/dashboard` | `AdminLayout` | Control center with telemetry & moderation |
| `/admin/users` | `AdminLayout` | User directory and status toggles |
| `/admin/groups` | `AdminLayout` | Collaborative group management |
| `/admin/moderation` | `AdminLayout` | Community chat moderation |
| `/admin/documentation` | `AdminLayout` | AST pipeline throughput monitoring |
| `/admin/analytics` | `AdminLayout` | Cross-platform language & generation charts |
| `/admin/activities` | `AdminLayout` | Audit & security activity logs |
| `/admin/settings` | `AdminLayout` | 2FA and quarantine policy configurations |

---

## 🏃 Running the Application

### 1. Configure the backend

Copy `server/.env.example` to `server/.env` and set a MongoDB URI, a long random `JWT_SECRET`, and administrator credentials. Keep `.env` files private and never commit real credentials.

Install and start Ollama, pull the model configured in `OLLAMA_MODEL`, and make sure its API is reachable at `OLLAMA_BASE_URL`.

### 2. Install dependencies

Run from the project root:
```bash
npm install
npm --prefix server install
```

### 3. Start the backend

In a terminal from the project root:
```bash
npm --prefix server run dev
```
The API listens on `http://localhost:5000`. Check `http://localhost:5000/api/health`.

### 4. Start the frontend

In a second terminal from the project root:
```bash
npm run dev
```
Access the application at `http://localhost:5173`.

### 5. Register and use the MVP
Create an account at `/register`, sign in, then visit the documentation studio to generate and save documents. History and saved documents are loaded from MongoDB.

### 6. Production builds & type checks

Run the frontend command at the project root and the backend command from the `server` directory:
```bash
npm run build
```
```bash
cd server
npm run build
```

### 7. Production preview
```bash
npm run preview
```
# Ai-Code-Documentation-Generator
>>>>>>> 04327d438b501166b3c0ebcc4b124706c22e1a65
