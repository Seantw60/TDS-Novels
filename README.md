
# Novel Website (TDS)

This repository is a small React + Vite prototype for a "Novel Website" designed to host a collection of short stories (10 books). The app demonstrates a lightweight reader experience where users can:

- Choose a story from a list of books
- View book details (synopsis, available chapters)
- Read chapters with Next / Previous navigation
- Save books to a personal library (local-only stub)

This project is a scaffold for development and learning. It contains minimal styling and components so you can iterate quickly.

## Features (current)

- Book list and book details pages
- Chapter reader with next/previous navigation
- Local in-memory or localStorage-based library saving (stub)
- Built with React + Vite

## How navigation works (design note)

The app uses React's useState to manage the current screen (view). That keeps routing and navigation intentionally simple for this prototype. The main views are:

- Stories list (default)
- Book details
- Reader (chapter view)
- Library (saved books)
- Admin (writer tools — behind a stubbed admin access)

Using useState for screen swapping means the UI changes are immediate, easy to reason about, and don't require additional packages like `react-router` for this stage.

## Admin / Writer functionality (design)

Goal: allow writers to create books, add chapters, and add them to the book list. For this prototype we'll keep the implementation intentionally simple and avoid advanced JS patterns.

Planned behavior (no advanced logic yet):

- An "Admin" page (reachable from the app header) will contain simple HTML forms where a writer can:
  - Create a new book (title, author, synopsis)
  - Add chapters to a selected book (multi-line text inputs)
  - Submit the form to append the new book to the in-memory book list
- Admin access is stubbed: the Admin page will be behind a simple toggle or button labeled "Admin". No authentication or backend is implemented yet — this is deliberately basic so we can focus on UX and flow. (We will replace this with a real auth flow later.)
- Persisting created books will use localStorage for now (so new books survive reloads on the same browser). No server-side storage.

Notes on complexity: the initial admin forms will be plain React components using useState to track form fields. No advanced state management, no form libraries, and no server calls are planned at this stage.

## Project folder structure

Top-level project layout (important files & folders):

```
/
├─ public/                 # static assets served by Vite
├─ src/
│  ├─ assets/              # images and static source assets
│  ├─ components/          # UI components (BookList, BookDetails, Reader, Library, Admin)
│  ├─ data/                # seed/sample book data (e.g. src/data/books.js)
│  ├─ App.jsx              # app entry (useState-based view switching)
│  └─ main.jsx             # ReactDOM render
├─ index.html
├─ package.json
├─ vite.config.js
└─ README.md
```

## Local development

1. Install dependencies:

```bash
npm install
```

2. Run the dev server:

```bash
npm run dev
```

3. Open http://localhost:5173 (or the port Vite shows) in your browser.

## Next steps I will take (implementation plan)

1. Add a simple `Admin` component with forms for creating books and adding chapters. Forms will use basic `useState` to manage input values.
2. Wire the Admin actions to append new books to the app's in-memory book array and also save to localStorage so new books persist in the browser.
3. Provide a small UI affordance for toggling Admin access (stub) and document how to protect it in the future.

If you'd prefer I implement true routing (`react-router`) or authentication now, tell me and I'll adapt the plan.

## Notes

- This README was created/updated to match the project goal described in `instuctions.md`.
