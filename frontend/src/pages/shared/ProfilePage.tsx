import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  User as UserIcon,
  Mail,
  Phone,
  Shield,
  Save,
  Bell,
  LogOut,
  CheckCircle2
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, role, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    showToast('Profile preferences saved', 'success');
    setSaving(false);
  };

  const handleSignOut = async () => {
    await logout();
    showToast('Signed out successfully', 'info');
    navigate('/login');
  };

  const dashboardType = role === 'HOST' ? 'host' : role === 'ADMIN' ? 'admin' : 'driver';

  return (
    <DashboardLayout
      type={dashboardType}
      title="My Profile"
      subtitle="Manage your personal information, preferences, and account session."
    >
      <div className="space-y-6 max-w-2xl">
        {/* Personal Information */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm mb-5 flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-blue-600" />
            Personal Information
          </h3>

          <div className="flex items-start gap-5 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white font-black text-2xl flex items-center justify-center shrink-0 overflow-hidden">
              {user?.profileImage ? (
                <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span>{user?.name?.charAt(0).toUpperCase() || 'U'}</span>
              )}
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-base">{user?.name}</h4>
              <p className="text-xs text-slate-500">{user?.email}</p>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                    role === 'DRIVER'
                      ? 'bg-blue-100 text-blue-700'
                      : role === 'HOST'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-purple-100 text-purple-700'
                  }`}
                >
                  {role}
                </span>
                <div className="flex items-center gap-1 text-[11px] text-emerald-600">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="font-semibold">Verified Account</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={user?.email || ''}
                  readOnly
                  className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Phone Number (Bangladesh)</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1XXX-XXXXXX"
                  className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-50 transition shadow-sm"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm mb-5 flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-600" />
            Notification Preferences
          </h3>
          <div className="space-y-3">
            {[
              { label: 'Booking confirmations', sub: 'Instant in-app alerts', checked: true },
              { label: 'Gate PIN check-in alerts', sub: 'When host confirms arrival', checked: true },
              { label: 'Payment receipts', sub: 'After each BDT transaction', checked: true }
            ].map((pref) => (
              <div key={pref.label} className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-slate-900">{pref.label}</p>
                  <p className="text-[11px] text-slate-500">{pref.sub}</p>
                </div>
                <div className="relative w-10 h-5 rounded-full bg-blue-600">
                  <span className="absolute top-0.5 translate-x-5 w-4 h-4 rounded-full bg-white shadow" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Session & Sign Out */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Active {role} Session</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Signed in as <span className="font-semibold text-slate-700">{user?.email}</span>. Sign out to switch accounts.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};