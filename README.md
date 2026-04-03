
Build a complete production-style backend for a fitness coaching application called "GuideGym" using Java + Spring Boot.

## Tech Stack
- Java 21
- Spring Boot 3
- Spring Security



https://app.diagrams.net/

/Users/macm1/bodyGuide/backOfice/swager.json

Act as a senior frontend architect and product designer.

Build a complete, production-ready frontend for a gym/coaching application called "GuideGym" with an amazing UX/UI and a premium fitness/gym visual identity.

The backend already exists and is documented with Swagger / OpenAPI. The frontend must be designed to consume the API from the provided swagger.json / OpenAPI spec.

message.txt
9 Ko
﻿
Act as a senior frontend architect and product designer.

Build a complete, production-ready frontend for a gym/coaching application called "GuideGym" with an amazing UX/UI and a premium fitness/gym visual identity.

The backend already exists and is documented with Swagger / OpenAPI. The frontend must be designed to consume the API from the provided swagger.json / OpenAPI spec.

## Tech Stack
- React 18+
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- TanStack Query
- Axios
- Zustand or Redux Toolkit for auth/global state
- React Hook Form
- Zod validation
- Framer Motion
- Recharts for charts
- WebSocket / SockJS / STOMP client for chat
- dark premium gym theme
- responsive design mobile + tablet + desktop

## Core Goal
Create a beautiful, modern, high-end gym/coaching app UI with excellent UX.
The application has 3 roles:
- ADMIN
- COACH
- CLIENT

The frontend must:
- consume the backend from Swagger/OpenAPI
- generate typed API service layer if useful
- handle JWT authentication
- support role-based dashboards
- support protected routes
- support chat with WebSocket
- feel premium, energetic, sporty, modern, and clean

## Design Direction
Create a premium fitness UI with:
- dark background
- strong visual hierarchy
- bold typography
- modern cards
- subtle gradients
- elegant shadows
- rounded-2xl components
- energetic but clean layout
- smooth transitions and micro-animations
- strong CTA buttons
- dashboard-style experience
- mobile-first responsiveness

Gym visual inspiration:
- premium training app
- strong masculine / athletic feel
- black / charcoal / graphite backgrounds
- accent colors like neon green, orange, red, or electric blue used tastefully
- high contrast
- clean spacing
- progress-focused visuals
- stats cards and transformation-style tracking

## UX Requirements
The UX must be amazing:
- intuitive navigation
- minimal friction login/register flow
- clean dashboard layouts
- loading skeletons
- error states
- empty states
- toast notifications
- confirmation dialogs
- searchable/filterable tables and lists
- sticky headers where useful
- responsive sidebar/navbar
- good accessibility
- professional form UX
- optimistic UI where appropriate
- reusable design system

## App Modules

### 1. Authentication
Pages:
- login
- register as client
- register as coach
- forgot password UI if backend supports it
- reset password UI if backend supports it

Features:
- JWT login flow
- token persistence
- refresh token handling
- protected routes
- redirect by role after login
- elegant auth screens with gym hero section

### 2. Shared Layout
Build a reusable app shell:
- sidebar
- top navbar
- breadcrumb
- profile menu
- notifications icon
- responsive mobile menu
- role-based navigation menu

### 3. Admin Dashboard
Admin pages:
- dashboard overview
- users management
- user details
- block/unblock users
- products management
- categories management
- statistics
- videos moderation if supported

Admin UX:
- modern stats cards
- charts
- tables with pagination/filter/search
- confirm dialogs
- status badges
- role chips
- action dropdowns

### 4. Coach Dashboard
Coach pages:
- dashboard
- my profile
- my clients
- client details
- create program
- update program
- list programs
- videos management
- chat

Coach UX:
- program builder UI
- step-based or section-based form
- drag-and-drop feel if possible
- exercise cards
- weekly/day structure
- client progress cards
- fast actions
- premium creator experience

### 5. Client Dashboard
Client pages:
- dashboard
- my profile
- browse coaches
- coach details
- my program
- generate automatic program
- videos library
- chat with coach
- subscription/access state

Client UX:
- motivational dashboard
- progress cards
- workout calendar feel
- program day breakdown
- exercise cards
- nice free/premium lock states
- discover coaches with attractive cards
- engaging and simple navigation

### 6. Program UI
Create premium training program screens:
- program summary
- duration
- goal
- coach info
- daily workout plan
- exercises with sets/reps/rest
- progress/completion markers if backend supports it

UI ideas:
- accordion day cards
- exercise tiles
- badges for difficulty
- estimated duration
- video link buttons
- sticky summary sidebar on desktop

### 7. Video Library
Build a polished video browsing experience:
- video cards
- category filters
- free/premium badges
- search
- access control visuals
- premium locked overlay for restricted videos

### 8. Chat
Implement real-time chat UI using WebSocket/STOMP:
- conversation layout
- message bubbles
- timestamps
- unread indicator
- input with send button
- connection state
- message loading
- fetch conversation history from REST
- support only allowed conversations based on backend

### 9. Product / Category UI
For admin:
- products table
- create/edit dialogs
- categories table
- category forms
- inventory and price presentation
- clean admin CRUD experience

### 10. Statistics
Build charts for:
- total users
- total coaches
- total clients
- blocked users
- total programs
- videos
- products
- categories

Use clean chart cards and premium KPI sections.

## API Integration Requirements
- Use the provided Swagger/OpenAPI spec as the source of truth
- Generate or organize typed API clients
- Centralize Axios config
- Attach JWT automatically
- Handle 401/403 globally
- Handle refresh token flow
- Create modular API services by domain:
    - authApi
    - usersApi
    - coachApi
    - clientApi
    - programsApi
    - videosApi
    - categoriesApi
    - productsApi
    - statisticsApi
    - chatApi

## State Management
Use:
- global auth store
- query caching for server state
- local UI state for dialogs/forms
- route guards by role

## Forms
Use React Hook Form + Zod.
All forms must have:
- validation
- helpful error messages
- loading states
- success feedback
- polished inputs

## Required Routing
At minimum include:
- /login
- /register/client
- /register/coach
- /admin/dashboard
- /admin/users
- /admin/products
- /admin/categories
- /admin/statistics
- /coach/dashboard
- /coach/profile
- /coach/clients
- /coach/programs
- /coach/programs/new/:clientId
- /coach/videos
- /coach/chat
- /client/dashboard
- /client/profile
- /client/coaches
- /client/coaches/:id
- /client/program
- /client/videos
- /client/chat

## Component Requirements
Create reusable UI components:
- AppShell
- Sidebar
- Topbar
- StatCard
- DataTable
- SearchFilterBar
- EmptyState
- ErrorState
- LoadingSkeleton
- SectionHeader
- UserAvatarCard
- CoachCard
- ProgramCard
- ExerciseCard
- VideoCard
- PremiumBadge
- SubscriptionBanner
- ChatWindow
- MessageBubble
- ConfirmDialog
- FormModal

## Visual Quality
The final UI must feel:
- premium
- athletic
- bold
- modern
- fast
- clean
- motivational

Avoid generic admin-template feeling.
This must look like a real startup-grade fitness product.

## Code Quality
- Use feature-based folder structure
- strongly typed code
- reusable hooks
- clean components
- maintainable architecture
- comments only when useful
- no dead code
- no placeholder junk
- coherent naming

## Folder Structure
Use a scalable structure such as:
src/
app/
components/
features/
auth/
admin/
coach/
client/
chat/
programs/
videos/
products/
categories/
statistics/
hooks/
lib/
services/
store/
types/
routes/

## Deliverables
Generate:
1. full project structure
2. package dependencies
3. Tailwind/shadcn setup
4. theme configuration
5. router setup
6. auth flow
7. API client layer based on Swagger/OpenAPI
8. layouts
9. pages for all roles
10. reusable components
11. charts
12. chat UI with websocket integration
13. responsive design
14. loading/error states
15. polished mock data fallback only if API mapping is unclear
16. code in a coherent file-by-file order

## Important
- prioritize excellent UI/UX
- do not make it look like a basic CRUD panel
- create a premium gym product experience
- use animations with restraint and elegance
- ensure all pages are responsive
- wire everything to the backend API structure from Swagger/OpenAPI
- if some backend endpoints are unclear, infer cleanly from the schema and keep code adaptable
  message.txt
  9 Ko