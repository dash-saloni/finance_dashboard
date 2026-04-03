import React, { useState } from 'react';
import { DashboardProvider } from './context/DashboardContext';
import Layout from './components/Layout';
import OverviewView from './views/OverviewView';
import TransactionsView from './views/TransactionsView';

function AppContent() {
  const [currentView, setCurrentView] = useState('overview');

  return (
    <Layout currentView={currentView} setCurrentView={setCurrentView}>
      {currentView === 'overview' && <OverviewView />}
      {currentView === 'transactions' && <TransactionsView />}
    </Layout>
  );
}

function App() {
  return (
    <DashboardProvider>
      <AppContent />
    </DashboardProvider>
  );
}

export default App;
