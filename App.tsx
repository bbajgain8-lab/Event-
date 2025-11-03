
import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { useAppContext } from './hooks/useAppContext';
import AuthScreen from './components/auth/AuthScreen';
import AdminDashboard from './components/admin/AdminDashboard';
import OrganizerDashboard from './components/organizer/OrganizerDashboard';
import CreateEventForm from './components/organizer/CreateEventForm';
import UserHomeScreen from './components/user/UserHomeScreen';
import EventDetailsScreen from './components/user/EventDetailsScreen';
import MyTicketsScreen from './components/user/MyTicketsScreen';
import { UserRole } from './types';
import Header from './components/shared/Header';

const App: React.FC = () => {
  const { currentUser } = useAppContext();

  return (
    <HashRouter>
      <div className="min-h-screen bg-slate-50">
        <Header />
        <main className="p-4 sm:p-8 pb-24">
          <Routes>
            {!currentUser && (
              <Route path="*" element={<AuthScreen />} />
            )}

            {currentUser?.role === UserRole.Admin && (
              <Route path="/*" element={<AdminDashboard />} />
            )}

            {currentUser?.role === UserRole.Organizer && (
              <>
                <Route path="/" element={<OrganizerDashboard />} />
                <Route path="/create-event" element={<CreateEventForm />} />
                <Route path="*" element={<OrganizerDashboard />} />
              </>
            )}

            {currentUser?.role === UserRole.User && (
              <>
                <Route path="/" element={<UserHomeScreen />} />
                <Route path="/event/:id" element={<EventDetailsScreen />} />
                <Route path="/my-tickets" element={<MyTicketsScreen />} />
                <Route path="*" element={<UserHomeScreen />} />
              </>
            )}
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;