import React, { createContext, useState, useEffect, useContext } from 'react';
import { v4 as uuidv4 } from 'uuid';

const DashboardContext = createContext();

export const useDashboard = () => useContext(DashboardContext);

// Initial Mock Data
const initialTransactions = [
  { id: uuidv4(), date: '2023-10-01', amount: 5000, category: 'Salary', type: 'income', description: 'Monthly Salary' },
  { id: uuidv4(), date: '2023-10-02', amount: 120, category: 'Food', type: 'expense', description: 'Groceries' },
  { id: uuidv4(), date: '2023-10-05', amount: 60, category: 'Transport', type: 'expense', description: 'Gas Station' },
  { id: uuidv4(), date: '2023-10-10', amount: 200, category: 'Utilities', type: 'expense', description: 'Electric Bill' },
  { id: uuidv4(), date: '2023-10-15', amount: 800, category: 'Rent', type: 'expense', description: 'Apartment Rent' },
  { id: uuidv4(), date: '2023-10-18', amount: 300, category: 'Freelance', type: 'income', description: 'Web Design Project' },
  { id: uuidv4(), date: '2023-10-22', amount: 80, category: 'Food', type: 'expense', description: 'Restaurant' },
  { id: uuidv4(), date: '2023-10-25', amount: 150, category: 'Entertainment', type: 'expense', description: 'Concert Tickets' },
];

export const DashboardProvider = ({ children }) => {
  // State Initialization
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('finance_transactions');
    return saved ? JSON.parse(saved) : initialTransactions;
  });

  const [role, setRole] = useState('Admin'); // 'Admin' or 'Viewer'
  
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('finance_theme');
    return saved ? saved : 'light';
  });

  const [filters, setFilters] = useState({
    search: '',
    type: 'all', // 'all', 'income', 'expense'
    category: 'all'
  });

  // Effects
  useEffect(() => {
    localStorage.setItem('finance_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('finance_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Actions
  const addTransaction = (transactionData) => {
    if (role !== 'Admin') return;
    const newTransaction = {
      ...transactionData,
      id: uuidv4(),
      amount: parseFloat(transactionData.amount)
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const deleteTransaction = (id) => {
    if (role !== 'Admin') return;
    setTransactions(prev => prev.filter(t => t.id !== id));
  };
  
  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const updateFilters = (newFilters) => setFilters(prev => ({ ...prev, ...newFilters }));

  return (
    <DashboardContext.Provider value={{
      transactions,
      role,
      setRole,
      theme,
      toggleTheme,
      filters,
      updateFilters,
      addTransaction,
      deleteTransaction
    }}>
      {children}
    </DashboardContext.Provider>
  );
};
