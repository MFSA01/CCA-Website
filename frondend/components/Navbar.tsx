
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Rocket, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    // Replace history and redirect to home
    navigate('/', { replace: true });
    // Force reload to clear any cached state
    window.location.href = '#/';
  };

  const navLinks = [
    { name: 'Beranda', path: '/' },
    { name: 'Layanan', path: '/services' },
    { name: 'Bootcamp', path: '/bootcamp' },
    // { name: 'Tentang Kami', path: '/about' },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.onerror = null; 
    if (user?.name) {
        e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0ea5e9&color=fff`;
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2 group">
            {/* <div className="w-8 h-8 bg-gradient-to-br from-brand-blue to-brand-orange rounded-lg flex items-center justify-center text-white font-bold text-lg transform group-hover:rotate-12 transition-transform">
              C
            </div> */}
            <img src="img/icon.png" alt="logo-cca" className="h-8 w-auto"/>
            <span className="text-xl font-bold">
              <span className="text-blue-600">CC</span><span className="font-normal text-orange-600">Agency</span>
            </span>
          </Link>

          <div className="hidden md:flex space-x-8 items-center">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors duration-200 ${
                  isActive(link.path) 
                    ? 'text-brand-orange' 
                    : 'text-slate-600 hover:text-brand-blue'
                }`}
              >
                {link.name}
              </Link>
            ))}

            <div className="pl-4 border-l border-slate-200 ml-4 flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <Link 
                    to="/dashboard"
                    className="flex items-center space-x-2 text-sm font-medium text-slate-700 hover:text-brand-blue"
                  >
                    <LayoutDashboard size={18} />
                    <span>Dashboard</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 px-4 py-2 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium transition"
                  >
                    <LogOut size={16} />
                    <span>Keluar</span>
                  </button>
                  {/* CHANGED: Use user.foto */}
                  {user?.foto && (
                     <img 
                        src={user.foto} 
                        alt={user.name} 
                        className="w-8 h-8 rounded-full border border-slate-200 object-cover"
                        onError={handleImageError}
                     />
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="px-5 py-2.5 rounded-full bg-brand-orange text-white text-sm font-medium hover:bg-orange-600 transition shadow-lg shadow-orange-200 flex items-center space-x-2"
                >
                  <User size={16} />
                  <span>Masuk / Daftar</span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-600 hover:text-brand-blue focus:outline-none"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-slate-100 absolute w-full">
          <div className="px-4 pt-2 pb-6 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`block px-3 py-3 rounded-md text-base font-medium ${
                  isActive(link.path)
                    ? 'bg-brand-blue/10 text-brand-blue'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-4 border-t border-slate-100 mt-2">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-3 px-3 py-3 text-slate-600 hover:bg-slate-50 rounded-md"
                  >
                    <LayoutDashboard size={20} />
                    <span>Dashboard</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-3 py-3 text-red-500 hover:bg-red-50 rounded-md"
                  >
                    <LogOut size={20} />
                    <span>Keluar</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="block w-full text-center px-4 py-3 rounded-lg bg-brand-orange text-white font-medium hover:bg-orange-600"
                >
                  Masuk / Daftar
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
