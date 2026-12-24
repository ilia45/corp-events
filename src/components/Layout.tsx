import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Calendar, LogOut, Shield, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <Link to="/" className="inline-flex items-center gap-2 font-bold text-slate-900">
            <Calendar className="h-5 w-5 text-indigo-600" />
            CorpEvents
          </Link>

          <nav className="flex items-center gap-4 text-sm">
            <Link to="/" className="text-slate-600 hover:text-indigo-600">
              Мероприятия
            </Link>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700"
              >
                <Shield className="h-4 w-4" />
                Админка
              </Link>
            )}
            {user ? (
              <div className="flex items-center gap-3 border-l pl-4">
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <UserIcon className="h-4 w-4 text-slate-400" />
                  <span className="font-medium">{user.fullName}</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
                    {user.role === 'admin' ? 'админ' : 'сотрудник'}
                  </span>
                </span>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Выйти
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 font-medium text-white hover:bg-indigo-700"
              >
                Войти
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
};
