# FinDash: Premium Finance Dashboard

A clean, responsive, and highly interactive finance dashboard built with React and Vite. It emphasizes a premium aesthetic using pure Vanilla CSS (no Tailwind), CSS variables for theming, and an intuitive user experience.

## Features

- **Overview Dashboard**:
  - Highlights Total Balance, Income, and Expenses.
  - Interactive **Balance Trend** (Line Chart) and **Spending Breakdown** (Pie Chart) powered by Recharts.
  - **AI Insights**: Dynamic insights based on top spending categories and monthly burn rate observations.
  
- **Transactions Management**:
  - Tabular list of categorized transactions.
  - **Search & Filtering**: Filter by keyword, type (Income/Expense), or Category.
  - **Sorting**: Click column headers to sort by Date, Amount, Description, or Category.

- **Role-Based Access Control (RBAC)**:
  - Simulated `Admin` and `Viewer` roles.
  - **Admin**: Can view, add new transactions, and delete existing ones.
  - **Viewer**: Read-only access to all dashboards and transactions without modification capabilities.

- **State Management & Persistence**:
  - Global state managed securely via **React Context API**.
  - Transactions and Dark/Light Mode preferences are persisted to `localStorage`.

- **Design Excellence**:
  - Smooth micro-animations, glassmorphism UI elements, and a vibrant default HSL color palette.
  - Built-in **Dark Mode** toggle.

## Tech Stack

- **Framework**: [React](https://react.dev/) via [Vite](https://vitejs.dev/)
- **Styling**: Vanilla CSS (CSS Modules & custom properties)
- **Charts**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Utilities**: `date-fns` (Date formatting), `uuid` (Unique IDs)

## Setup Instructions

Make sure you have [Node.js](https://nodejs.org/) installed, then follow these steps:

1. **Navigate to the core directory**:
   ```bash
   cd finance_dashboard
   ```

2. **Install all dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open in Browser**:
   Navigate to the local URL provided by Vite (usually `http://localhost:5173`).

## Project Structure Overview

- `src/App.jsx` - Main app entry point wrapping the DashboardProvider.
- `src/context/DashboardContext.jsx` - Core React Context managing filters, theme, user role, and mock transaction logic.
- `src/components/` - Global components including `Layout`, `Header`, and `Sidebar` that provide the app's skeleton.
- `src/views/` - Dedicated views containing business logic and styling specific to `OverviewView` and `TransactionsView`.
- `src/index.css` - Global CSS handling resets, fluid typography, glassmorphic utilities, and Dark/Light CSS variables.
