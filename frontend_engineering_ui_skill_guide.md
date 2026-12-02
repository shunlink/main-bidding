---
name: shunlink-frontend-engineering
description: Strict architectural rules, ShunLink design system specifications, Next.js/React standards, and mandatory pre-commit/PR check-in protocols for the ShunLink Shipper Console frontend.
---

# ShunLink Frontend Engineering & UI Skill Guide

This document defines the non-negotiable standards, design system tokens, component patterns, and engineering check-in workflows for the **ShunLink** web application (Next.js + TypeScript + Tailwind CSS).

---

## 1. Core Architectural & Code Rules

### 1.1 Framework & Language Standards
- **Strict TypeScript:** `strict: true` must be enabled. Zero `any` types, zero `@ts-ignore` comments, and explicit return types/interfaces for all component props and API responses.
- **Next.js App Router Conventions:**
  - Default to **React Server Components (RSC)** for layouts, static shells, and initial data fetching.
  - Add `'use client'` **only** at the lowest possible leaf component that requires interactivity (`useState`, `useEffect`, event listeners, browser APIs).
  - Always use `next/image` with explicit `width`, `height`, and descriptive `alt` attributes for `.webp` illustrations and banners.
- **Iconography:**
  - Use `lucide-react` exclusively for standard UI line icons (`strokeWidth={2}` or `1.75` for consistency).
  - Never mix icon libraries (e.g., do not mix FontAwesome, Heroicons, and Lucide).
  - Use custom `.webp` assets in `/public/images/` strictly for 3D KPI illustrations and hero banners.

### 1.2 CSS & Tailwind Discipline
- **No Arbitrary Spaghetti:** Rely on design tokens and standardized Tailwind utility classes. Avoid arbitrary pixel values unless matching an exact layout anchor (e.g., `w-[230px]` sidebar, `rounded-tl-[28px]` shell overlap).
- **Zero Layout Shift & Overflow:**
  - Root containers must prevent unintended horizontal scrolling (`overflow-x-hidden`).
  - Data tables must be wrapped in `overflow-x-auto` containers so viewports `< 1280px` scroll gracefully without breaking the sidebar or hero header.
  - Always apply `tabular-nums` (`font-variant-numeric: tabular-nums`) to all metrics, currency amounts (`₹ 8,72,000`), IDs (`REQ-10450`), and dates (`15 Dec 2026`).

---

## 2. ShunLink Design System & Visual Tokens

All UI transformations and new pages must adhere strictly to the **ShunLink Shipper Console** visual language:

### 2.1 Color Palette
| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| **Brand Navy (Primary Shell)** | `#0B132B` → `#111D3B` | Left sidebar & top hero banner background gradient |
| **Brand Gold (Primary Accent)** | `#FACC15` (Hover: `#EAB308`) | Active sidebar pill, active filter tab, primary CTAs (`+ New Requirement`, `Compare & Award`), active pagination |
| **Canvas Background** | `#F4F7FB` | Main workspace surface (`rounded-tl-[28px]` overlapping the navy shell) |
| **Surface Card / Table** | `#FFFFFF` | KPI cards, data tables, dropdown menus, filter inputs |
| **Subtle Border** | `#E2E8F0` (`border-slate-200/80`) | Card outlines, inactive filter pills, table dividers |
| **Text Primary** | `#0F172A` | Page headings (on light), KPI values, route names, text on `#FACC15` gold buttons |
| **Text Secondary** | `#475569` | Table secondary details, inactive tab labels |
| **Text Muted** | `#94A3B8` | Record IDs (`REQ-10450`), timestamps, placeholders |

### 2.2 Semantic Status & Badge Tokens
Every status pill must use `rounded-full px-3 py-1 text-[11px] font-semibold inline-flex items-center gap-1.5 border`:
- **Success / Paid / Awarded / Active Bids:** `bg-emerald-50 text-emerald-700 border-emerald-200/70`
- **Warning / Rates Ready / Pending:** `bg-amber-50 text-amber-700 border-amber-200/70`
- **Info / Live Collecting:** `bg-blue-50 text-blue-600 border-blue-200/70`
- **In Transit / Currency Accent:** `bg-indigo-50 text-indigo-700 border-indigo-200/70`
- **Draft / Neutral:** `bg-slate-100 text-slate-600 border-slate-200/80`
- **Overdue / Outstanding Alert:** `bg-rose-50 text-rose-600 border-rose-200/70`

### 2.3 Geometry & Elevation
- **Navigation Sidebar Items:** `rounded-xl px-4 py-2.5 text-sm`
- **Filter Tabs, Search Inputs & Buttons:** Always fully rounded (`rounded-full`)
- **Cards, Tables & Dropdown Popovers:** `rounded-2xl` with `shadow-[0_2px_12px_rgba(15,23,42,0.04)]`
- **KPI Summary Cards:** 4-column responsive grid (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5`) overlapping the hero header (`-mt-12 relative z-20`) with soft pastel gradients (Ice Blue, Mint Green, Warm Amber, Soft Lavender) and right-aligned 3D renders.

---

## 3. Component & State Regulations

### 3.1 Interactive UI States (Mandatory)
Every interactive element must explicitly handle **all five UI states**:
1. **Default:** Clean resting state matching design tokens.
2. **Hover & Focus-Visible:** Smooth transition (`transition-colors duration-150`) and keyboard accessibility ring (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] focus-visible:ring-offset-2`).
3. **Loading (Skeleton):** Use structural skeleton placeholders matching exact card/row heights—never show blank white screens or unstyled spinners.
4. **Empty State:** Provide a clear icon, concise explanation (e.g., *"No requirements match your current filters"*), and a reset/primary action button.
5. **Error State:** Graceful inline error boundary or alert banner with a functional **Retry** action.

### 3.2 Data Tables & Filtering
- **URL-Synced State:** Search queries, active status tabs, dropdown filters (`Vehicle Type`, `Cargo Type`, `Pickup Date`), sort order, and pagination page numbers should sync with URL search params or clean state hooks so back/forward navigation works predictably.
- **Debounced Search:** Search inputs (`Search by lane, cargo, requirement ID...`) must debounce API calls by `300ms` while keeping input typing instantaneous.
- **Keyboard Shortcuts:** Global header search (`Ctrl + K` / `⌘ + K`) must open/focus the search command bar and close cleanly on `Escape`.

---

## 4. Accessibility (a11y) & Performance Standards

- **Contrast Compliance:** Dark text `#0F172A` must always be used on `#FACC15` gold surfaces (never white text on yellow). White text `#FFFFFF` is reserved for `#0B132B` dark navy surfaces.
- **Semantic HTML:** Use `<aside>` for the sidebar, `<header>` for the top utility bar, `<main>` for the primary workspace, `<table>`/`<thead>`/`<tbody>` for tabular records, and `<button>` (never `<div onClick>`) for clickable actions.
- **Icon-Only Buttons:** Notification bells, pagination arrows (`<`, `>`), and row overflow menus (`⋮`) **must** include `aria-label` attributes.
- **Asset Optimization:** All static raster graphics must be `.webp` under `100KB` (except hero banners `< 150KB`), with `priority` set on above-the-fold hero images.

---

## 5. Mandatory Check-In & Git Workflow Regulations

Before committing code or opening a Pull Request, every engineer/AI agent **must** pass the following check-in gates:

### 5.1 Pre-Commit Check-In Checklist
- [ ] **Typecheck:** `npm run typecheck` (or `npx tsc --noEmit`) passes with **0 errors**.
- [ ] **Lint & Format:** `npm run lint` passes with **0 warnings/errors**; no unused imports or `console.log` statements remain.
- [ ] **Build Verification:** `npm run build` completes cleanly without hydration mismatches or missing asset warnings.
- [ ] **Visual & Responsive Audit:** Verified at `1280px`, `1440px`, and `1920px` widths—no clipped text, misaligned badges, or broken card overlaps.
- [ ] **Interaction Audit:** Verified all filter tabs, dropdowns, date pickers, row action menus, pagination controls, and `Ctrl+K` shortcut work end-to-end.

### 5.2 Commit Message Convention (Conventional Commits)
Format: `<type>(<scope>): <concise imperative summary>`
- `feat(requirements): implement KPI summary cards and status filter pills`
- `fix(table): prevent horizontal overflow on 1280px viewports`
- `style(sidebar): align active gold pill padding and light-trail background`
- `refactor(invoices): extract reusable StatusBadge and PaginationFooter components`

### 5.3 Pull Request (PR) Check-In Rules
1. **Atomic PRs:** Keep PRs focused on a single feature, page, or bug fix (`< 400` lines changed where possible).
2. **Visual Proof:** Any PR modifying UI components **must** include before/after screenshots (or screen recordings for interactive dropdowns/modals) in the PR description.
3. **Zero Regression Guarantee:** Existing API contracts, route paths, and form validation schemas must remain intact unless explicitly scoped in the ticket.