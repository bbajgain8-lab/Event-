import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../hooks/useAppContext';
import { UserRole } from '../../types';

const AuthScreen: React.FC = () => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.User);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login, signup } = useAppContext();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLoginView) {
      const result = login({ email, password });
      if (result === 'INVALID') {
        setError('Invalid email or password.');
      } else {
        navigate('/');
      }
    } else {
      // Signup
      if (!name) {
        setError('Please enter your name.');
        return;
      }
      const result = signup({ name, email, password, role });
      if (result === 'EXISTS') {
        setError('An account with this email already exists.');
      } else {
        navigate('/');
      }
    }
  };

  const toggleView = () => {
    setIsLoginView(!isLoginView);
    setError('');
    setEmail('');
    setPassword('');
    setName('');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] px-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg border border-slate-200">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-900">
            {isLoginView ? 'Welcome Back!' : 'Create an Account'}
          </h1>
          <p className="mt-2 text-slate-600">
            {isLoginView ? 'Sign in to continue to EventHive' : 'Join EventHive today'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <p className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-md border border-red-200">{error}</p>}
          
          {!isLoginView && (
            <div>
              <label className="text-sm font-bold text-slate-600 block mb-1">Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full p-2.5 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
          )}

          <div>
            <label className="text-sm font-bold text-slate-600 block mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full p-2.5 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500" />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-600 block mb-1">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full p-2.5 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500" />
          </div>

          {!isLoginView && (
            <div>
              <label className="text-sm font-bold text-slate-600 block">I am a...</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center gap-2 p-3 border border-slate-300 rounded-md flex-1 has-[:checked]:bg-indigo-50 has-[:checked]:border-indigo-400">
                  <input type="radio" name="role" value={UserRole.User} checked={role === UserRole.User} onChange={() => setRole(UserRole.User)} className="text-indigo-600 focus:ring-indigo-500" />
                  User
                </label>
                <label className="flex items-center gap-2 p-3 border border-slate-300 rounded-md flex-1 has-[:checked]:bg-indigo-50 has-[:checked]:border-indigo-400">
                  <input type="radio" name="role" value={UserRole.Organizer} checked={role === UserRole.Organizer} onChange={() => setRole(UserRole.Organizer)} className="text-indigo-600 focus:ring-indigo-500" />
                  Organizer
                </label>
              </div>
            </div>
          )}
          
          <button type="submit" className="w-full py-3 px-4 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-all shadow-sm">
            {isLoginView ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div className="text-center pt-2">
          <button onClick={toggleView} className="text-sm font-medium text-indigo-600 hover:underline">
            {isLoginView ? 'Need an account? Sign Up' : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;