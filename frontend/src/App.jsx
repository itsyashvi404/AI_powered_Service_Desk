import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import TicketDetails from './pages/TicketDetails';
import EngineerQueue from './pages/EngineerQueue';
import KnowledgeBase from './pages/KnowledgeBase';
import Admin from './pages/Admin';
import Login from './pages/Login';
import CreateTicket from './pages/CreateTicket';
import { analyticsAPI } from './api/client';

function MainApp() {
  const { user } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [stats, setStats] = useState({});

  const loadStats = async () => {
    try {
      const res = await analyticsAPI.getStats();
      setStats(res.data);
    } catch (e) {
      // Ignore initial stats load errors
    }
  };

  useEffect(() => {
    loadStats();
  }, [activePage, showCreateModal]);

  const handleSelectTicket = (ticketId) => {
    setSelectedTicketId(ticketId);
    setActivePage('ticket_details');
  };

  const handleTicketCreated = (ticketId) => {
    setShowCreateModal(false);
    setSelectedTicketId(ticketId);
    setActivePage('ticket_details');
    loadStats();
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-slate-950 text-slate-100">
      {/* Navigation Header */}
      <Navbar
        activePage={activePage}
        setActivePage={(page) => {
          setSelectedTicketId(null);
          setActivePage(page);
        }}
        onOpenCreateModal={() => setShowCreateModal(true)}
      />

      {/* Main Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          activePage={activePage}
          setActivePage={(page) => {
            setSelectedTicketId(null);
            setActivePage(page);
          }}
          stats={stats}
        />

        {/* Page Content viewport */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-950">
          <div className="max-w-7xl mx-auto">
            {activePage === 'login' && (
              <Login onSuccess={() => setActivePage('dashboard')} />
            )}

            {activePage === 'dashboard' && (
              <Dashboard
                onSelectTicket={handleSelectTicket}
                onOpenCreateModal={() => setShowCreateModal(true)}
              />
            )}

            {activePage === 'incidents' && (
              <Dashboard
                onSelectTicket={handleSelectTicket}
                onOpenCreateModal={() => setShowCreateModal(true)}
              />
            )}

            {activePage === 'ticket_details' && selectedTicketId && (
              <TicketDetails
                ticketId={selectedTicketId}
                onBack={() => setActivePage('dashboard')}
              />
            )}

            {activePage === 'engineer_queue' && (
              <EngineerQueue onSelectTicket={handleSelectTicket} />
            )}

            {activePage === 'knowledge' && <KnowledgeBase />}

            {activePage === 'admin' && <Admin />}
          </div>
        </main>
      </div>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <CreateTicket
          onClose={() => setShowCreateModal(false)}
          onCreated={handleTicketCreated}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
