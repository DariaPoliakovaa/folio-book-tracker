# Folio — Minimalist Book Tracker

A minimalist single-page application (SPA) for discovering books, inspecting author bibliographies, and curating a personal reading library with custom shelves and progress logs.

- **Subject Domain (Variant 13 → Theme #3):** Book Tracker — book catalog, search, filtering, sorting, book & author details, reading statuses, and personal library management.
- **Live Demo:** `[Pending deployment — will be updated right after Vercel deploy]`

---

## Tech Stack

- **Core:** React 19, TypeScript, Vite
- **Routing:** React Router v7 (dynamic route `/books/:workId`, URL query-param state sync, `React.lazy` route-level code splitting)
- **Server State:** TanStack Query v5 (caching, `keepPreviousData` pagination, hover prefetching, dependent queries, mutations with pending state)
- **Client / UI State:** Zustand v5 with `localStorage` persistence (`persist` middleware)
- **Forms & Validation:** React Hook Form + Zod
- **Styling:** Tailwind CSS v4 & Lucide Icons
- **External API:** [Open Library API](https://openlibrary.org/developers/api) (Works Search, Work Details, Author Profiles)

---

## Architecture (`feature-first`)

The codebase follows a **feature-first** modular structure with strict separation between UI presentation, state management, and external HTTP communication:

```text
src/
├── app/                # QueryClient setup, Layout shell, and lazy-loaded Router
├── shared/
│   ├── api/            # Generic fetch wrapper (httpGet) and typed ApiError
│   └── ui/             # Reusable UI primitives (Button, Input, Badge, EmptyState, ErrorState, Skeleton, Toaster)
├── entities/
│   └── book/
│       ├── api/        # bookRepository + Open Library DTOs + domain model mappers
│       ├── model/      # Domain types (Book, BookDetails, AuthorDetails) & TanStack Query hooks
│       └── ui/         # BookCard (with hover prefetch) & AuthorSection (dependent queries)
├── features/
│   ├── book-search/    # URL query-param sync, Zod-validated search bar, subject filters, sorting, pagination
│   ├── manage-library/ # Persisted Zustand store, async mutations, Zod-validated reading log form
│   └── manage-shelves/ # Zod-validated custom shelf creation form
├── widgets/
│   └── header/         # Sticky top navigation with live saved-books counter
└── pages/              # CatalogPage, BookDetailsPage, LibraryPage, CollectionsPage, NotFoundPage
```

### Data Access & Repository Boundary
- All HTTP requests and external Open Library response shapes (`OpenLibrarySearchDoc`, `OpenLibraryWorkResponse`, `OpenLibraryAuthorResponse`) are isolated inside `src/entities/book/api/bookRepository.ts`.
- UI components and query hooks interact exclusively with normalized domain models (`Book`, `BookDetails`, `AuthorDetails`).

### Server State vs. Client State
- **Server State (TanStack Query):** Catalog search results, pagination pages, book details, and dependent author queries (`useAuthorDetailsQuery`, `useAuthorBooksQuery`) are managed in `QueryClient` with automatic caching, request cancellation via `AbortSignal`, and retry recovery.
- **Client-Owned State (Zustand + `persist`):** Personal library entries (`want_to_read`, `reading`, `completed`, ratings, pages read, notes) and custom shelves are stored in `useLibraryStore` and persisted to `localStorage` (`folio-library-storage-v1`). Mutations go through `useMutation` wrappers to expose realistic `isPending` states and toast notifications.

---

## Getting Started

### Prerequisites
- Node.js `22.22+`
- npm `10+`

### Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Run linter and production build check
npm run lint && npm run build
```