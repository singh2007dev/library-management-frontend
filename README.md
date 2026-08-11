# 📚 BookSphere — Smart Library Management

BookSphere is a full-stack library management system that helps manage books, members, and book issuing/returning through a role-based interface.

## 🌐 Live Demo

**Live Application:**
[BookSphere](https://library-management-frontend-teh2.onrender.com)

> The backend is hosted on Render's free instance, so the first request after inactivity may occasionally take longer.

---

## 🔑 Demo Account

You can create your own account through the **Register** page.

For quick access, you can also use the demo user account:

```text
Email: user@gmail.com
Password: user_user
Role: User
```

### 👤 User Permissions

A normal user can:

* View books
* Search books
* View members
* Search members
* View issued books
* Access the dashboard

A normal user **cannot** perform admin-only operations such as:

* ❌ Add books
* ❌ Edit books
* ❌ Delete books
* ❌ Add/edit/delete members
* ❌ Return books

These operations are restricted to users with the **Admin** role.

---

## ✨ Features

* 🔐 User registration and login
* 🔑 JWT-based authentication
* 👤 Role-based access control
* 📚 Book management
* 🔎 Search books by title
* 📄 Pagination
* 👥 Member management
* 🔎 Search members by name
* 📖 Book issuing
* ↩️ Book returning
* 🛡️ Admin-only operations
* 📊 Dashboard statistics
* 📱 Responsive interface

---

## 🛠️ Tech Stack

* **React**
* **Vite**
* **React Router**
* **Axios**
* **Tailwind CSS**
* **Lucide React**

---

## 🏗️ Application Flow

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

---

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

---

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Ishveer-Singh/library-management-frontend.git
cd library-management-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the backend URL

Configure the Axios API client to point to your backend:

```js
const api = axios.create({
    baseURL: "YOUR_BACKEND_URL/api/v1"
});
```

### 4. Start the development server

```bash
npm run dev
```

The application will normally run at:

```text
http://localhost:5173
```

---

## 🔐 Authentication & Authorization

BookSphere uses JWT-based authentication.

The application also implements role-based authorization. Admin-only actions are protected so that simply hiding an action in the frontend is not the only security measure—the backend also verifies permissions.

---

## 🚀 Deployment

The frontend is deployed on Render and communicates with the deployed Express backend through REST APIs.

---

## 🔗 Repositories

**Frontend:**
[GitHub Repository](https://github.com/Ishveer-Singh/library-management-frontend)

**Backend:**
[GitHub Repository](https://github.com/Ishveer-Singh/library-management-system)

---

## 👨‍💻 Author

**Ishveer Singh**

[GitHub Profile](https://github.com/Ishveer-Singh)

Built as a full-stack project to practice React, REST APIs, authentication, authorization, MySQL, and cloud deployment.
