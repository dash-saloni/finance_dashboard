import React, { useState, useMemo } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { Search, Plus, Trash2, X, ArrowUpDown } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import './TransactionsView.css';

const TransactionsView = () => {
  const { transactions, role, filters, updateFilters, addTransaction, deleteTransaction } = useDashboard();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: '',
    type: 'expense',
    date: format(new Date(), 'yyyy-MM-dd')
  });

  const categories = useMemo(() => {
    const cats = new Set(transactions.map(t => t.category));
    return Array.from(cats);
  }, [transactions]);

  // Filtering and Sorting
  const filteredAndSortedTransactions = useMemo(() => {
    let result = transactions;

    // Filter by type
    if (filters.type !== 'all') {
      result = result.filter(t => t.type === filters.type);
    }

    // Filter by category
    if (filters.category !== 'all') {
      result = result.filter(t => t.category === filters.category);
    }

    // Filter by search query
    if (filters.search) {
      const lowerQuery = filters.search.toLowerCase();
      result = result.filter(t => 
        t.description.toLowerCase().includes(lowerQuery) || 
        t.category.toLowerCase().includes(lowerQuery)
      );
    }

    // Sort
    result = [...result].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return result;
  }, [transactions, filters, sortConfig]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.description || !formData.amount || !formData.category || !formData.date) return;
    
    addTransaction(formData);
    setIsModalOpen(false);
    setFormData({
      description: '',
      amount: '',
      category: '',
      type: 'expense',
      date: format(new Date(), 'yyyy-MM-dd')
    });
  };

  return (
    <div className="transactions-container animate-fade-in">
      
      {/* Controls Bar */}
      <div className="controls-bar glass">
        <div className="filters-group">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search transactions..." 
              value={filters.search}
              onChange={(e) => updateFilters({ search: e.target.value })}
            />
          </div>
          
          <select 
            className="filter-select"
            value={filters.type}
            onChange={(e) => updateFilters({ type: e.target.value })}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select 
            className="filter-select"
            value={filters.category}
            onChange={(e) => updateFilters({ category: e.target.value })}
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {role === 'Admin' && (
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={18} />
            <span>Add Transaction</span>
          </button>
        )}
      </div>

      {/* Table */}
      <div className="table-container glass">
        <table className="transactions-table">
          <thead>
            <tr>
              <th onClick={() => requestSort('date')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  Date <ArrowUpDown size={14} />
                </div>
              </th>
              <th onClick={() => requestSort('description')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  Description <ArrowUpDown size={14} />
                </div>
              </th>
              <th onClick={() => requestSort('category')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  Category <ArrowUpDown size={14} />
                </div>
              </th>
              <th>Type</th>
              <th onClick={() => requestSort('amount')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  Amount <ArrowUpDown size={14} />
                </div>
              </th>
              {role === 'Admin' && <th style={{ width: '80px', textAlign: 'center' }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedTransactions.length > 0 ? (
              filteredAndSortedTransactions.map((tx) => (
                <tr key={tx.id}>
                  <td>{format(parseISO(tx.date), 'MMM dd, yyyy')}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{tx.description}</td>
                  <td>{tx.category}</td>
                  <td>
                    <span className={`type-badge ${tx.type}`}>
                      {tx.type}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600, color: tx.type === 'income' ? 'var(--success-color)' : 'var(--text-primary)' }}>
                    {tx.type === 'income' ? '+' : '-'}₹{parseFloat(tx.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  {role === 'Admin' && (
                    <td style={{ textAlign: 'center' }}>
                      <button className="action-btn delete" onClick={() => setTransactionToDelete(tx.id)} title="Delete">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={role === 'Admin' ? 6 : 5}>
                  <div className="empty-state">
                    <p>No transactions found matching your criteria.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Transaction Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setIsModalOpen(false)}>
              <X size={24} />
            </button>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Add Transaction</h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Type</label>
                <select 
                  className="form-input" 
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

              <div className="form-group">
                <label>Description</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="e.g., Grocery Store"
                />
              </div>

              <div className="form-group">
                <label>Amount</label>
                <input 
                  type="number" 
                  step="0.01"
                  className="form-input" 
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  placeholder="0.00"
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  placeholder="e.g., Food, Salary"
                  list="category-suggestions"
                />
                <datalist id="category-suggestions">
                  {categories.map(cat => <option key={cat} value={cat} />)}
                </datalist>
              </div>

              <div className="form-group">
                <label>Date</label>
                <input 
                  type="date" 
                  className="form-input" 
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {transactionToDelete && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px', textAlign: 'center' }}>
            <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Confirm Deletion</h3>
            <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
              Are you sure you want to delete this transaction? This action cannot be undone.
            </p>
            <div className="form-actions" style={{ justifyContent: 'center' }}>
              <button 
                className="btn-secondary" 
                onClick={() => setTransactionToDelete(null)}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                style={{ backgroundColor: 'var(--danger-color)' }}
                onClick={() => {
                  deleteTransaction(transactionToDelete);
                  setTransactionToDelete(null);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionsView;
