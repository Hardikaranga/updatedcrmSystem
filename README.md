# Hirely — Recruitment CRM (Frontend)

A modern SaaS-style Recruitment CRM frontend built with React + Vite, Tailwind CSS,
Redux Toolkit, React Router, React Hook Form, Axios, TanStack Table, Recharts,
FullCalendar, @dnd-kit, Lucide, and React Hot Toast.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Demo accounts (dummy JWT backend, no real server)

| Role      | Email                | Password       |
|-----------|-----------------------|----------------|
| Admin     | admin@hirely.com      | Admin@123      |
| Recruiter | recruiter@hirely.com  | Recruiter@123  |
| HR        | hr@hirely.com         | Hr@12345       |

## What's implemented in this pass

- **Auth**: Login, Forgot Password, Reset Password, JWT access + refresh tokens,
  auto-refresh on 401 via axios interceptor, auto-login on reload (session
  bootstrap), logout, Protected Routes, Role-Based Access Control (Admin / Recruiter / HR).
- **App shell**: collapsible sidebar (role-filtered nav), topbar with notifications
  and user menu, responsive layout.
- **Dashboard**: stat cards, hiring trend area chart, pipeline distribution pie
  chart, recent candidates, upcoming interviews — all from Recharts + dummy data.
- **Notifications**: full read/unread/delete flow wired to Redux.
- **Profile & Settings**: editable profile form, notification preference toggles.
- **Reusable UI kit**: Button, Input, Select, Textarea, Modal, ConfirmDialog,
  Badge, Avatar, Card, DataTable (TanStack Table w/ sorting + pagination),
  SearchInput, EmptyState, ErrorState, Skeleton loaders, PageHeader.
- Remaining modules (Jobs, Candidates, Resumes, Applications, Interviews,
  Pipeline/Kanban, Recruiters, Offers, Onboarding, Calendar, Reports) are
  routed and role-protected with placeholder screens, ready to be filled in
  next using the same DataTable / Modal / form patterns already in place.

## Architecture

```
src/
  api/            axios client (mock adapter + interceptors), mock backend, auth API
  app/            Redux store
  components/
    ui/           Button, Input, Select, Modal, Card, Badge, Avatar...
    layout/       Sidebar, Topbar, DashboardLayout
    common/       DataTable, PageHeader, SearchInput, EmptyState, ErrorState, Skeleton
  data/           dummy JSON "database" (candidates, jobs, applications, etc.)
  features/       one folder per module (auth, dashboard, notifications, profile...)
  hooks/          useAuth
  lib/            fakeJwt, tokenStorage
  routes/         ProtectedRoute, navConfig, NotFoundPage
```

### Swapping in a real backend

- `src/data/*.json` → replace with real API calls (the shape is already
  API-response-like).
- `src/api/mockBackend.js` + the mock adapter in `src/api/axiosClient.js` →
  delete both, set `axiosClient`'s `baseURL` to your real API, and remove the
  `defaults.adapter` override. All auth thunks in `authSlice.js` already call
  through `authApi`, so no call-site changes are needed.
