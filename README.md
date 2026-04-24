# 💰 FinFlow — Personal Finance Tracker

A full-stack personal finance tracker built with React, Node.js, Express, and MongoDB.

---

## 🚀 Tech Stack

| Layer        | Technology                          |
|-------------|--------------------------------------|
| Frontend    | React 18 + Vite, Tailwind CSS        |
| Charts      | Chart.js + react-chartjs-2           |
| Routing     | React Router DOM v6                  |
| Backend     | Node.js + Express.js (MVC structure) |
| Database    | MongoDB + Mongoose                   |
| Auth        | JWT (JSON Web Tokens)                |
| Icons       | Lucide React                         |
| Toasts      | React Hot Toast                      |

---

## 📁 Project Structure

```
finance-tracker/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── transactionController.js
│   │   └── budgetController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── Transaction.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── transactions.js
│   │   └── budget.js
│   ├── .env
│   ├── package.json
│   └── server.js
└── frontend/
    ├── public/
    │   └── favicon.svg
    ├── src/
    │   ├── components/
    │   │   ├── BudgetBar.jsx
    │   │   ├── InsightsPanel.jsx
    │   │   ├── Layout.jsx
    │   │   ├── Spinner.jsx
    │   │   ├── StatCard.jsx
    │   │   ├── TransactionItem.jsx
    │   │   └── TransactionModal.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── TransactionContext.jsx
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   ├── Login.jsx
    │   │   ├── Profile.jsx
    │   │   ├── Register.jsx
    │   │   ├── Reports.jsx
    │   │   └── Transactions.jsx
    │   ├── utils/
    │   │   ├── api.js
    │   │   ├── helpers.js
    │   │   └── insights.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    └── vite.config.js
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))

---

### 1. Clone / Extract the project

```bash
cd finance-tracker
```

---

### 2. Configure Backend

```bash
cd backend
```

Edit the `.env` file:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/finance-tracker
# OR for Atlas:
# MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/finance-tracker
JWT_SECRET=your_super_secret_key_here_change_this
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

Install dependencies and start:

```bash
npm install
npm run dev      # development (with nodemon)
# OR
npm start        # production
```

Backend will run at: **http://localhost:5000**

---

### 3. Configure Frontend

```bash
cd ../frontend
npm install
npm run dev
```

Frontend will run at: **http://localhost:5173**

The Vite dev server proxies `/api` calls to `http://localhost:5000` automatically.

---

## 🔌 API Endpoints

### Auth
| Method | Route              | Description     | Auth |
|--------|--------------------|-----------------|------|
| POST   | /api/auth/register | Register user   | ✗    |
| POST   | /api/auth/login    | Login user      | ✗    |
| GET    | /api/auth/me       | Get current user| ✓    |
| PUT    | /api/auth/update   | Update profile  | ✓    |

### Transactions
| Method | Route                          | Description         | Auth |
|--------|--------------------------------|---------------------|------|
| POST   | /api/transactions/add          | Add transaction     | ✓    |
| GET    | /api/transactions/get          | Get all transactions| ✓    |
| GET    | /api/transactions/summary      | Get analytics       | ✓    |
| PUT    | /api/transactions/update/:id   | Update transaction  | ✓    |
| DELETE | /api/transactions/delete/:id   | Delete transaction  | ✓    |

### Budget
| Method | Route       | Description        | Auth |
|--------|-------------|--------------------|------|
| GET    | /api/budget | Get budget status  | ✓    |
| PUT    | /api/budget | Update budget      | ✓    |

---

## ✨ Features

- **Auth** — JWT-based login/signup with protected routes
- **Dashboard** — Overview cards (balance, income, expenses, savings), recent transactions, category breakdown, smart insights
- **Transactions** — Full CRUD with search and filter by type/category
- **Reports** — Chart.js bar chart (monthly trend) + pie chart (category breakdown), month-over-month comparison
- **Budget** — Monthly budget with visual progress bar and warning alerts
- **Smart Insights** — Logic-based tips (e.g. overspending categories, savings rate, month-over-month changes)
- **Profile** — Update name, currency preference, monthly budget
- **Responsive** — Works on mobile and desktop with a collapsible sidebar

---

## 🎨 Design Highlights

- **Dark theme** — Zinc/slate color palette with green accents
- **Custom fonts** — Syne (display), Plus Jakarta Sans (body), JetBrains Mono (numbers)
- **Animations** — Fade-in, slide-up, shimmer skeleton loaders
- **Toast notifications** — Success/error feedback throughout
- **Empty states** — Friendly UI when no data exists
- **Skeleton loaders** — While data is fetching

---

## 🏗️ Production Build

```bash
# Frontend build
cd frontend
npm run build
# Serves from /dist

# Backend
cd backend
NODE_ENV=production npm start
```

For production, set `NODE_ENV=production` and use a service like PM2 for the backend, and a CDN/Nginx for the built frontend.

---

## 📦 Key Environment Variables

| Variable       | Description                       | Default                            |
|----------------|-----------------------------------|------------------------------------|
| PORT           | Backend port                      | 5000                               |
| MONGO_URI      | MongoDB connection string         | mongodb://localhost:27017/finance-tracker |
| JWT_SECRET     | Secret for signing JWTs           | (required — change this!)          |
| JWT_EXPIRES_IN | JWT expiry duration               | 7d                                 |

---

> Built with ❤️ — FinFlow Personal Finance Tracker
