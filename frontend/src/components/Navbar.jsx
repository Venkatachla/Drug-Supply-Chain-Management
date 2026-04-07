import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Menu, X, LogOut, BarChart3, Home } from 'lucide-react';
import { ROLE_NAMES } from '../utils/constants';

export function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    const role = user.role;
    const paths = {
      'SUPPLIER': '/supplier',
      'MANUFACTURER': '/manufacturer',
      'DISTRIBUTOR': '/distributor',
      'PHARMACY': '/pharmacist',
      'REGULATOR': '/regulator',
      'PATIENT': '/buyer',
    };
    return paths[role] || '/';
  };

  return (
    <nav className="bg-primary border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <BarChart3 className="w-8 h-8 text-accent" />
              <span className="text-white font-bold text-xl hidden sm:inline">DrugChain</span>
            </Link>
          </div>

          {/* Desktop menu */}
          <div className="hidden md:flex items-center gap-8">
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardPath()}
                  className="flex items-center gap-2 text-gray-300 hover:text-accent transition"
                >
                  <Home className="w-5 h-5" />
                  <span>{ROLE_NAMES[user?.role] || 'Dashboard'}</span>
                </Link>
                
                <Link to="/verify" className="text-gray-300 hover:text-accent transition">
                  Verify Drug
                </Link>

                <div className="flex items-center gap-4 pl-8 border-l border-slate-700">
                  <span className="text-sm text-gray-400">{user?.email}</span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-3 py-2 rounded bg-accent hover:bg-accent/80 text-primary transition"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-300 hover:text-accent transition">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded bg-accent hover:bg-accent/80 text-primary transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-300 hover:text-accent"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden pb-4 border-t border-slate-700">
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardPath()}
                  className="block px-3 py-2 text-gray-300 hover:text-accent transition"
                >
                  Dashboard
                </Link>
                <Link
                  to="/verify"
                  className="block px-3 py-2 text-gray-300 hover:text-accent transition"
                >
                  Verify Drug
                </Link>
                <div className="px-3 py-2 text-sm text-gray-400">{user?.email}</div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-gray-300 hover:text-accent transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block px-3 py-2 text-gray-300 hover:text-accent transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block px-3 py-2 text-gray-300 hover:text-accent transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
