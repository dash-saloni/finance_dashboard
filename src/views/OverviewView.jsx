import React, { useMemo } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, Label
} from 'recharts';
import { ArrowUpRight, ArrowDownRight, Activity, Lightbulb, TrendingUp, AlertTriangle } from 'lucide-react';
import { format, parseISO, isAfter, subDays } from 'date-fns';
import './OverviewView.css';

const OverviewView = () => {
  const { transactions } = useDashboard();

  const { totalIncome, totalExpense, balance, chartData, categoryData, topCategory } = useMemo(() => {
    let income = 0;
    let expense = 0;
    
    // Group by category for pie chart
    const catMap = {};
    
    // Group by date for line chart
    const dateMap = {};

    transactions.forEach(t => {
      const amount = parseFloat(t.amount);
      if (t.type === 'income') {
        income += amount;
      } else {
        expense += amount;
        catMap[t.category] = (catMap[t.category] || 0) + amount;
      }

      // Format date for grouping
      const dateStr = t.date; 
      if (!dateMap[dateStr]) dateMap[dateStr] = { date: dateStr, balance: 0, income: 0, expense: 0 };
      if (t.type === 'income') dateMap[dateStr].income += amount;
      else dateMap[dateStr].expense += amount;
    });

    const categoryDataArray = Object.keys(catMap).map(key => ({ name: key, value: catMap[key] }))
      .sort((a,b) => b.value - a.value);

    // Calculate running balance for chart (assuming sorted by date usually, but let's sort them)
    const sortedDates = Object.keys(dateMap).sort();
    let currentBal = 0;
    const chartDataArray = sortedDates.map(date => {
      currentBal += dateMap[date].income - dateMap[date].expense;
      return {
        date: format(parseISO(date), 'MMM dd'),
        balance: currentBal,
        expense: dateMap[date].expense
      };
    });

    return {
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense,
      chartData: chartDataArray,
      categoryData: categoryDataArray,
      topCategory: categoryDataArray.length > 0 ? categoryDataArray[0] : null
    };
  }, [transactions]);

  const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

  return (
    <div className="overview-container animate-fade-in">
      {/* Summary Cards */}
      <div className="summary-cards-container">
        <div className="summary-card glass total">
          <div className="summary-card-header">
            <h3 className="summary-card-title">Total Balance</h3>
            <div className="summary-icon-wrapper">
              <Activity size={24} />
            </div>
          </div>
          <div className="summary-amount">₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
        </div>

        <div className="summary-card glass income">
          <div className="summary-card-header">
            <h3 className="summary-card-title">Total Income</h3>
            <div className="summary-icon-wrapper">
              <ArrowUpRight size={24} />
            </div>
          </div>
          <div className="summary-amount">₹{totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
        </div>

        <div className="summary-card glass expense">
          <div className="summary-card-header">
            <h3 className="summary-card-title">Total Expenses</h3>
            <div className="summary-icon-wrapper">
              <ArrowDownRight size={24} />
            </div>
          </div>
          <div className="summary-amount">₹{totalExpense.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card glass">
          <h3>Balance Trend</h3>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="date" stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)' }} />
                <YAxis stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)' }} tickFormatter={(val) => `₹${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)', color: 'var(--text-primary)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--primary-color)' }}
                />
                <Line type="monotone" dataKey="balance" stroke="url(#colorPrimary)" strokeWidth={3} dot={{ fill: 'var(--primary-color)', strokeWidth: 2 }} activeDot={{ r: 8 }} />
                <defs>
                  <linearGradient id="colorPrimary" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="hsl(217, 91%, 60%)" />
                    <stop offset="100%" stopColor="hsl(256, 82%, 60%)" />
                  </linearGradient>
                </defs>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card glass">
          <h3>Spending by Category</h3>
          <div className="chart-wrapper">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius="55%"
                    outerRadius="75%"
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                    cornerRadius={4}
                  >
                    <Label 
                      value={`₹${totalExpense.toLocaleString('en-IN')}`} 
                      position="center" 
                      fill="var(--text-primary)" 
                      fontSize={18} 
                      fontWeight={700}
                    />
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)', borderRadius: '8px', boxShadow: 'var(--shadow-md)' }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                    formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                  />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ color: 'var(--text-secondary)' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)' }}>
                No expense data available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Insights */}
      <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>AI Insights</h3>
      <div className="insights-section">
        {topCategory && (
          <div className="insight-card glass">
            <div className="insight-icon">
              <TrendingUp size={24} />
            </div>
            <div className="insight-content">
              <h4>Highest Spending</h4>
              <p>Your highest spending category is <strong>{topCategory.name}</strong>, accounting for <strong>₹{topCategory.value.toLocaleString('en-IN')}</strong>.</p>
            </div>
          </div>
        )}
        
        <div className="insight-card glass">
          <div className="insight-icon" style={{ color: 'var(--success-color)' }}>
            <Lightbulb size={24} />
          </div>
          <div className="insight-content">
            <h4>Monthly Observation</h4>
            <p>You have a positive cashflow. Keeping expenses below income helps build long-term wealth.</p>
          </div>
        </div>
        
        {totalExpense > totalIncome * 0.8 && (
          <div className="insight-card glass" style={{ borderLeft: '4px solid var(--warning-color)' }}>
            <div className="insight-icon" style={{ color: 'var(--warning-color)' }}>
              <AlertTriangle size={24} />
            </div>
            <div className="insight-content">
              <h4>High Burn Rate Alert</h4>
              <p>Your expenses are over 80% of your income. Consider reviewing discretionary spending categories.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OverviewView;
