import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationsApi } from '../../api/notifications';
import { NotificationItem } from '../../types/message';
import {
  Car,
  Bell,
  Heart,
  Shield,
  Layers,
  LogOut,
  LogIn,
  UserPlus,
  Menu,
  X,
  ChevronDown,
  Settings
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, role, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    notificationsApi
      .list()
      .then((res) => {
        setNotifications(res.items);
        setUnreadCount(res.unreadCount);
      })
      .catch(() => {
        // Ignore transient notification load errors
      });
  }, [location.pathname, isAuthenticated]);

  const handleMarkNotificationRead = async (id: string) => {
    await notificationsApi.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.notificationId === id ? { ...n, read: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const handleSignOut = async () => {
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-xl shadow-md shadow-blue-500/25 group-hover:scale-105 transition-transform">
              P
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-tight text-slate-950 flex items-center gap-1">
                Park<span className="text-blue-600">Karo</span>
              </span>
              <span className="text-[10px] font-semibold text-slate-400 -mt-1 tracking-wider uppercase">
                Dhaka Marketplace
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-semibold text-slate-600">
            <Link
              to="/search"
              className={`px-3 py-1.5 rounded-lg transition hover:text-blue-600 hover:bg-slate-50 ${
                location.pathname === '/search' ? 'text-blue-600 bg-blue-50/70 font-bold' : ''
              }`}
            >
              Find Parking
            </Link>
            {(!isAuthenticated || role === 'HOST') && (
              <Link
                to="/become-host"
                className={`px-3 py-1.5 rounded-lg transition hover:text-blue-600 hover:bg-slate-50 ${
                  location.pathname === '/become-host' ? 'text-blue-600 bg-blue-50/70 font-bold' : ''
                }`}
              >
                Host a Space
              </Link>
            )}
            {isAuthenticated && role === 'DRIVER' && (
              <Link
                to="/driver/dashboard"
                className={`px-3 py-1.5 rounded-lg transition hover:text-blue-600 hover:bg-slate-50 ${
                  location.pathname.startsWith('/driver') ? 'text-blue-600 bg-blue-50/70 font-bold' : ''
                }`}
              >
                Driver Hub
              </Link>
            )}
            {isAuthenticated && role === 'HOST' && (
              <Link
                to="/host/dashboard"
                className={`px-3 py-1.5 rounded-lg transition hover:text-blue-600 hover:bg-slate-50 ${
                  location.pathname.startsWith('/host') ? 'text-blue-600 bg-blue-50/70 font-bold' : ''
                }`}
              >
                Host Dashboard
              </Link>
            )}
            {isAuthenticated && role === 'ADMIN' && (
              <Link
                to="/admin/dashboard"
                className={`px-3 py-1.5 rounded-lg transition hover:text-blue-600 hover:bg-slate-50 ${
                  location.pathname.startsWith('/admin') ? 'text-blue-600 bg-blue-50/70 font-bold' : ''
                }`}
              >
                Admin Panel
              </Link>
            )}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {!isAuthenticated ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100 rounded-xl transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Register</span>
              </Link>
            </div>
          ) : (
            <>
              {role === 'DRIVER' && (
                <Link
                  to="/driver/favorites"
                  className="p-2 text-slate-600 hover:text-rose-500 hover:bg-slate-100 rounded-xl transition"
                  title="Saved spots"
                >
                  <Heart className="w-5 h-5" />
                </Link>
              )}

              {/* Notifications Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full ring-2 ring-white" />
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 py-3 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">Notifications</span>
                      <span className="text-[11px] text-blue-600 font-semibold">{unreadCount} unread</span>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-400">No notifications yet.</div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.notificationId}
                            onClick={() => handleMarkNotificationRead(notif.notificationId)}
                            className={`p-3 text-xs hover:bg-slate-50 cursor-pointer transition flex items-start gap-2.5 ${
                              !notif.read ? 'bg-blue-50/40' : ''
                            }`}
                          >
                            <div className="w-2 h-2 rounded-full bg-blue-600 mt-1 shrink-0" />
                            <div>
                              <p className="font-bold text-slate-900">{notif.title}</p>
                              <p className="text-slate-500 text-[11px] mt-0.5">{notif.message}</p>
                              <span className="text-[10px] text-slate-400 mt-1 block">
                                {new Date(notif.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="px-4 pt-2 border-t border-slate-100 text-center">
                      <Link
                        to="/driver/notifications"
                        onClick={() => setNotificationsOpen(false)}
                        className="text-xs font-bold text-blue-600 hover:text-blue-700"
                      >
                        View all notifications &rarr;
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center ring-2 ring-slate-200 overflow-hidden">
                    {user?.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{user?.name?.charAt(0).toUpperCase() || 'U'}</span>
                    )}
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-xs font-bold text-slate-900 leading-tight max-w-[110px] truncate">
                      {user?.name}
                    </p>
                    <p className="text-[10px] font-bold text-blue-600 uppercase">{role}</p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-3 py-2 border-b border-slate-100 mb-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{user?.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 uppercase">
                        {role} Account
                      </span>
                    </div>

                    <div className="space-y-0.5 text-xs font-semibold text-slate-700">
                      <Link
                        to="/profile"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition"
                      >
                        <Settings className="w-4 h-4 text-slate-400" />
                        Profile &amp; Settings
                      </Link>
                      {role === 'DRIVER' && (
                        <Link
                          to="/driver/dashboard"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition"
                        >
                          <Car className="w-4 h-4 text-slate-400" />
                          Driver Dashboard
                        </Link>
                      )}
                      {role === 'HOST' && (
                        <Link
                          to="/host/dashboard"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition"
                        >
                          <Layers className="w-4 h-4 text-slate-400" />
                          Host Dashboard
                        </Link>
                      )}
                      {role === 'ADMIN' && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition"
                        >
                          <Shield className="w-4 h-4 text-slate-400" />
                          Admin Dashboard
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out ({role})
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Mobile menu hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl md:hidden"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2">
          <div className="flex flex-col space-y-1 font-semibold text-sm text-slate-700">
            <Link
              to="/search"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-slate-50"
            >
              Find Parking
            </Link>
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg hover:bg-slate-50 text-blue-600 font-bold"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg bg-blue-600 text-white text-center font-bold"
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                {role === 'DRIVER' && (
                  <Link
                    to="/driver/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 rounded-lg hover:bg-slate-50"
                  >
                    Driver Hub
                  </Link>
                )}
                {role === 'HOST' && (
                  <Link
                    to="/host/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 rounded-lg hover:bg-slate-50"
                  >
                    Host Dashboard
                  </Link>
                )}
                {role === 'ADMIN' && (
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 rounded-lg hover:bg-slate-50"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg hover:bg-slate-50"
                >
                  Profile &amp; Settings
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-left px-3 py-2 rounded-lg text-rose-600 hover:bg-rose-50 font-bold"
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};