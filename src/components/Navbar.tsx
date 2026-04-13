import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, X, User, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Heart className="w-10 h-10 text-rose-500" />
            <span className="text-4xl font-philosopher  text-gray-900">WeddingVenue</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`px-3 py-2 rounded-md font-poppins text-sm font-medium transition-colors ${
                isActive('/') ? 'text-rose-600 bg-rose-50' : 'text-gray-700 hover:text-rose-600'
              }`}
            >
              Home
            </Link>
            <Link
              to="/venues"
              className={`px-3 py-2 rounded-md font-poppins text-sm font-medium transition-colors ${
                isActive('/venues') ? 'text-rose-600 bg-rose-50' : 'text-gray-700 hover:text-rose-600'
              }`}
            >
              Venues
            </Link>
            <Link
              to="/services"
              className={`px-3 py-2 rounded-md text-sm font-poppins font-medium transition-colors ${
                isActive('/services') ? 'text-rose-600 bg-rose-50' : 'text-gray-700 hover:text-rose-600'
              }`}
            >
              Services
            </Link>
            <Link
              to="/transport"
              className={`px-3 py-2 rounded-md text-sm font-poppins font-medium transition-colors ${
                isActive('/transport') ? 'text-rose-600 bg-rose-50' : 'text-gray-700 hover:text-rose-600'
              }`}
            >
              Transport
            </Link>
            <Link
              to="/about"
              className={`px-3 py-2 rounded-md text-sm font-poppins font-medium transition-colors ${
                isActive('/about') ? 'text-rose-600 bg-rose-50' : 'text-gray-700 hover:text-rose-600'
              }`}
            >
              About
            </Link>
            <Link
              to="/contact"
              className={`px-3 py-2 rounded-md text-sm font-poppins font-medium transition-colors ${
                isActive('/contact') ? 'text-rose-600 bg-rose-50' : 'text-gray-700 hover:text-rose-600'
              }`}
            >
              Contact
            </Link>
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center font-poppins space-x-2 text-gray-700 hover:text-rose-600 transition-colors"
                >
                  <User className="w-5 h-5" />
                  <span>{user.full_name}</span>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-2 z-10">
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="block px-4 font-poppins py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Settings className="w-4 h-4 inline mr-2" />
                        Admin Panel
                      </Link>
                    )}
                    <Link
                      to="/vendor/dashboard"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-poppins"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Settings className="w-4 h-4 inline mr-2" />
                      Vendor Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-poppins"
                    >
                      <LogOut className="w-4 h-4 inline mr-2" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-gray-700 font-poppins hover:text-rose-600 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-rose-600 text-white px-3 py-2 rounded-md font-poppins hover:bg-rose-700 transition-colors"
                >
                   Become a Vendor 
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-700 hover:text-rose-600 transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
            <Link
              to="/"
              className={`block px-3 py-2 rounded-md text-base  font-poppins font-medium ${
                isActive('/') ? 'text-rose-600  bg-rose-50' : 'text-gray-700 hover:text-rose-600'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/venues"
              className={`block px-3 py-2 rounded-md font-poppins text-base font-medium ${
                isActive('/venues') ? 'text-rose-600 bg-rose-50' : 'text-gray-700 hover:text-rose-600'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Venues
            </Link>
            <Link
              to="/services"
              className={`block px-3 py-2 font-poppins rounded-md text-base font-medium ${
                isActive('/services') ? 'text-rose-600 bg-rose-50' : 'text-gray-700 hover:text-rose-600'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Services
            </Link>
            <Link
              to="/transport"
              className={`block px-3 py-2 font-poppins rounded-md text-base font-medium ${
                isActive('/transport') ? 'text-rose-600 bg-rose-50' : 'text-gray-700 hover:text-rose-600'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Transport
            </Link>
            <Link
              to="/about"
              className={`block px-3 py-2 rounded-md font-poppins text-base font-medium ${
                isActive('/about') ? 'text-rose-600 bg-rose-50' : 'text-gray-700 hover:text-rose-600'
              }`}
              onClick={() => setIsOpen(false)}
            >
              About
            </Link>
            <Link
              to="/contact"
              className={`block px-3 py-2 rounded-md font-poppins text-base font-medium ${
                isActive('/contact') ? 'text-rose-600 bg-rose-50' : 'text-gray-700 hover:text-rose-600'
              }`}
              onClick={() => setIsOpen(false)}
            >
              Contact
            </Link>
            {user ? (
              <div className="border-t pt-2">
                <div className="px-3 py-2 text-sm font-poppins text-gray-500">{user.full_name}</div>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="block px-3 py-2 text-base font-medium font-serif text-gray-700 hover:text-rose-600"
                    onClick={() => setIsOpen(false)}
                  >
                    Admin Panel
                  </Link>
                )}
                <Link
                  to="/vendor/dashboard"
                  className="block px-3 py-2 text-base font-medium font-poppins text-gray-700 font-serif hover:text-rose-600"
                  onClick={() => setIsOpen(false)}
                >
                  Vendor Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-3 py-2 text-base font-medium font-poppins text-gray-700 hover:text-rose-600"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="border-t pt-2">
                <Link
                  to="/login"
                  className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-rose-600 font-poppins"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-rose-600 font-poppins"
                  onClick={() => setIsOpen(false)}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;