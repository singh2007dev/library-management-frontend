# 📚 BookSphere – Smart Library Management System

BookSphere is a full-stack library management system designed to manage books, members, and book issuing and returning through a role-based interface.

## ✨ Features

- 🔐 User registration and login
- 🔑 JWT-based authentication
- 👤 Role-based access control
- 📚 Book management
- 🔎 Search books by title
- 📄 Pagination
- 👥 Member management
- 🔎 Search members by name
- 📖 Book issuing and returning
- 🛡️ Admin-only operations
- 📊 Dashboard statistics
- 📱 Responsive user interface

## 🛠️ Tech Stack

- **Frontend:** React.js, Vite
- **Routing:** React Router
- **HTTP Client:** Axios
- **Styling:** Tailwind CSS
- **Icons:** Lucide React

## 🏗️ Application Architecture

```text
User
  ↓
React Frontend
  ↓
Axios
  ↓
Express REST API
  ↓
Authentication & Authorization
  ↓
MySQL Database
```

## 📁 Project Structure

```text
src/
├── components/
├── pages/
├── services/
├── context/
├── layouts/
├── App.jsx
└── main.jsx
```

## ⚙️ Getting Started

### Prerequisites

- Node.js and npm
- Git
- A running BookSphere backend instance

### 1. Clone the repository

```bash
git clone https://github.com/singh2007dev/library-management-frontend.git
cd library-management-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the backend URL

Configure the Axios API client to point to your backend API.

For example:

```javascript
const api = axios.create({
  baseURL: "YOUR_BACKEND_URL/api/v1"
});
```

Replace `YOUR_BACKEND_URL` with your backend server URL.

### 4. Start the development server

```bash
npm run dev
```

The application will normally run at:

```text
http://localhost:5173
```

## 🔐 Authentication & Authorization

BookSphere uses JWT-based authentication to manage user sessions.

The application implements role-based authorization:

- **Users:** Can view books, members, issued books, and dashboard information.
- **Admins:** Have additional permissions to manage books, members, and book issuing and returning operations.

Admin-only operations are also protected at the backend level, rather than relying only on frontend restrictions.

## 🚀 Deployment

The frontend was previously deployed on Render. The live application is currently unavailable, so deployment details are not provided as an active demo.

## 🔗 Related Repository

**Backend Repository:**  
https://github.com/singh2007dev/library-management-system

## 👨‍💻 Author

**Ishveer Singh**

- GitHub: https://github.com/singh2007dev

Built as a full-stack project to gain practical experience with React, REST APIs, authentication, authorization, MySQL, and application deployment.
