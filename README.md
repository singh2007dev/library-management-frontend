# BookSphere Frontend

BookSphere is a library management application for organizing a book collection, maintaining member records, and tracking book issues and returns. The frontend gives library users a role-aware workspace for finding records and gives administrators the forms and controls needed to manage circulation.

## Demo

[BookSphere Live Demo](https://library-management-frontend-teh2.onrender.com/)

*Hosted application availability has not been confirmed. The application requires a reachable API and database to show live records.*

## Screenshots

### Admin Interface

**Admin Dashboard**

![Admin Dashboard](public/screenshots/admin-dashboard.png)

**Books Management**

![Admin Books Management](public/screenshots/admin-books.png)

### User Interface

**User Dashboard**

![User Dashboard](public/screenshots/user-dashboard.png)

**Book Catalogue**

![User Books Catalogue](public/screenshots/user-books.png)

## Features

- Register and log in with JWT authentication.
- Browse, search, and paginate books and members.
- View library totals and recent circulation records on the dashboard.
- Administrators can add, edit, and delete books and members, and issue or return books.
- Search for a book and member by name when recording an issue; books without available copies are not selectable.
- Separate loading, empty, and error states, with retry actions where appropriate.
- Confirm book and member deletions before submitting them.
- Responsive sidebar navigation, including a keyboard-accessible mobile menu.
- Profile and logout page, plus a not-found page.

### Roles

| Role | Access |
|---|---|
| User | View the dashboard, books, members, and issued-book records; search and paginate lists; view their profile and log out. |
| Admin | User access plus book and member management and issue/return actions. |

The frontend hides administrative controls for regular users. The backend also enforces roles; frontend visibility is not the security boundary.

## Technology

- React and Vite
- React Router
- Axios
- Tailwind CSS and project CSS
- Lucide React icons
- React Toastify notifications

## Architecture

```text
React pages and layouts
       ↓
Route and authentication context
       ↓
Frontend services and Axios client
       ↓  JSON requests with a Bearer token when signed in
Express API (/api/v1)
       ↓
Routes, authentication/authorization middleware, controllers, and models
       ↓
MySQL-compatible database (TiDB Cloud in this project setup)
```

### Frontend structure

```text
src/
├── components/   # Shared forms, navigation, cards, and dialogs
├── context/      # Shared authentication context and provider
├── layouts/      # Authenticated application layout
├── pages/        # Login, registration, dashboard, and library pages
├── routes/       # Public, protected, and not-found routes
├── services/     # Axios client and API request functions
├── App.jsx
├── index.css
└── main.jsx
```

## Run locally

### Prerequisites

- Node.js and npm
- A running BookSphere backend and an existing compatible database. See the [backend setup](https://github.com/singh2007dev/library-management-system#run-locally).

### Install and configure

Clone this repository and install its dependencies:

```bash
git clone https://github.com/singh2007dev/library-management-frontend.git
cd library-management-frontend
npm install
```

Create a `.env.local` file in the frontend repository root:

```env
VITE_API_BASE_URL=http://localhost:5001/api/v1
```

`VITE_API_BASE_URL` is the public API base URL used by the browser. It is not a secret; never put database credentials, tokens, or private keys in a `VITE_` variable. The value includes `/api/v1`. The Axios client also has a local development default and a hosted production fallback; set this variable when using a different API host.

Start the Vite development server. It uses port `5173` and requires that port to be free:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Build the production frontend in `dist/`. |
| `npm run lint` | Run ESLint. |
| `npm run preview` | Preview a previously built production bundle locally. |

## Related project

- [BookSphere backend repository](https://github.com/singh2007dev/library-management-system)
- [Author GitHub profile](https://github.com/singh2007dev)