# Folio — Minimalist Book Tracker

A web application for discovering books, exploring authors, and managing a personal reading library with custom shelves and progress logs.

- **Subject Area:** Book Tracker (Variant 13)
- **Live Demo:** https://folio-book-tracker-xd2i.vercel.app

## Tech Stack

- React 19, TypeScript, Vite
- React Router (dynamic routes and URL query parameters)
- TanStack Query (server data caching, prefetching, dependent queries, mutations)
- Zustand (client state with `localStorage` persistence)
- React Hook Form + Zod (form handling and validation)
- Tailwind CSS & Lucide Icons
- [Open Library API](https://openlibrary.org/developers/api)

## Project Structure

The project uses a **feature-first** architecture to separate UI, state management, and API communication:

```text
src/
├── app/        # App layout, router, and query client configuration
├── shared/     # Base HTTP client and reusable UI components
├── entities/   # Book domain models, Open Library repository, and query hooks
├── features/   # Search/filters, personal library management, and custom shelves
├── widgets/    # Top navigation header
└── pages/      # Application routes (Explore, Book Details, My Library, Shelves, 404)
```

### Architecture & State Management

- **Repository Pattern:** All HTTP requests and external Open Library API mappings are isolated inside `src/entities/book/api/bookRepository.ts`, keeping UI components decoupled from raw API formats.
- **Server State:** Catalog search, pagination, book details, and author profiles are cached and synchronized via **TanStack Query**.
- **Client State:** User reading statuses, ratings, page progress, personal notes, and custom shelves are managed via **Zustand** and persisted in `localStorage`.

## How to Run Locally

```bash
npm install
npm run dev
```
