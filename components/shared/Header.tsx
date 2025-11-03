
import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../../hooks/useAppContext';
import { UserRole } from '../../types';

const TicketIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>
);

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);

const LogOutIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
);

const BackIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
);


const Header: React.FC = () => {
  const { currentUser, logout } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };
  
  const showBackButton = location.pathname !== '/';

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case UserRole.Admin:
        return <span className="text-xs font-semibold bg-red-100 text-red-800 px-2 py-1 rounded-full">Admin</span>;
      case UserRole.Organizer:
        return <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-2 py-1 rounded-full">Organizer</span>;
      case UserRole.User:
        return <span className="text-xs font-semibold bg-green-100 text-green-800 px-2 py-1 rounded-full">User</span>;
      default:
        return null;
    }
  };

  return (
    <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-slate-200">
      <div className="max-w-6xl mx-auto p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
            {currentUser && showBackButton && (
                <button onClick={() => navigate(-1)} className="text-slate-500 hover:text-indigo-600 p-2 -ml-2 rounded-full transition-colors" title="Go Back">
                    <BackIcon />
                </button>
            )}
            <Link to="/" className="text-2xl font-bold text-indigo-600">
                EventHive
            </Link>
        </div>
        <div className="flex items-center space-x-4">
          {currentUser && (
            <>
              <div className="hidden sm:flex items-center space-x-2">
                <div className="p-2 bg-slate-100 rounded-full">
                    <UserIcon />
                </div>
                <div>
                    <p className="font-semibold text-slate-700">{currentUser.name}</p>
                    {getRoleBadge(currentUser.role)}
                </div>
              </div>
              {currentUser.role === UserRole.User && (
                  <Link to="/my-tickets" className="text-slate-600 hover:text-indigo-600 transition-colors p-2 rounded-full hover:bg-indigo-50" title="My Tickets">
                      <TicketIcon />
                  </Link>
              )}
              <button onClick={handleLogout} className="text-slate-600 hover:text-red-600 transition-colors p-2 rounded-full hover:bg-red-50" title="Logout">
                <LogOutIcon />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;