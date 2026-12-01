import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, getHomeRouteForRole } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { IdentityDocumentType } from '../../types/user';
import {
  User as UserIcon,
  Mail,
  Phone,
  Lock,
  Car,
  Layers,
  UserPlus,
  ShieldCheck,
  CreditCard
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<'DRIVER' | 'HOST'>('DRIVER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [idDocumentType, setIdDocumentType] = useState<IdentityDocumentType>('NID');
  const [idDocumentNumber, setIdDocumentNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let normalizedDocNumber: string | undefined;

    if (role === 'DRIVER') {
      const trimmedDoc = idDocumentNumber.trim();
      if (!trimmedDoc) {
        setError(
          idDocumentType === 'NID'
            ? 'Please enter your Bangladesh National ID (NID) number.'
            : 'Please enter your BRTA Driving License number.'
        );
        return;
      }

      if (idDocumentType === 'NID') {
        const digitsOnly = trimmedDoc.replace(/[\s-]/g, '');
        if (!/^(?:\d{10}|\d{13}|\d{17})$/.test(digitsOnly)) {
          setError('Invalid NID format. Enter a 10, 13, or 17-digit Bangladesh NID number.');
          return;
        }
        normalizedDocNumber = digitsOnly;
      } else {
        const cleanLicense = trimmedDoc.toUpperCase().replace(/\s+/g, '');
        if (!/^[A-Z0-9-]{8,20}$/.test(cleanLicense)) {
          setError(
            'Invalid Driving License format. Enter 8 to 20 letters/numbers (e.g. DK0123456CL0001).'
          );
          return;
        }
        normalizedDocNumber = cleanLicense;
      }
    }

    setSubmitting(true);
    try {
      const createdUser = await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role,
        ...(role === 'DRIVER'
          ? {
              idDocumentType,
              idDocumentNumber: normalizedDocNumber
            }
          : {})
      });
      showToast(`Account created! Welcome to ParkKaro, ${createdUser.name}.`, 'success');
      navigate(getHomeRouteForRole(createdUser.role), { replace: true });
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-slate-50 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 shadow-xl p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-black text-slate-900">Create Your Account</h1>
          <p className="text-xs text-slate-500 mt-1">
            Choose your role to get started in Dhaka
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setRole('DRIVER');
              setError(null);
            }}
            className={`p-4 rounded-2xl border text-left transition ${
              role === 'DRIVER'
                ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/20'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Car className={`w-5 h-5 mb-2 ${role === 'DRIVER' ? 'text-blue-600' : 'text-slate-500'}`} />
            <p className="text-xs font-extrabold text-slate-900">I'm a Driver</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Find &amp; reserve parking spots</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('HOST');
              setError(null);
            }}
            className={`p-4 rounded-2xl border text-left transition ${
              role === 'HOST'
                ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-600/20'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Layers className={`w-5 h-5 mb-2 ${role === 'HOST' ? 'text-emerald-600' : 'text-slate-500'}`} />
            <p className="text-xs font-extrabold text-slate-900">I'm a Host</p>
            <p className="text-[11px] text-slate-500 mt-0.5">List spaces &amp; earn BDT</p>
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tariqul Islam"
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Bangladesh Phone Number *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Mandatory Identity Verification for Drivers */}
          {role === 'DRIVER' && (
            <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  Driver Identity Verification *
                </span>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                  Required
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIdDocumentType('NID');
                    setIdDocumentNumber('');
                    setError(null);
                  }}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                    idDocumentType === 'NID'
                      ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  National ID (NID)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIdDocumentType('DRIVING_LICENSE');
                    setIdDocumentNumber('');
                    setError(null);
                  }}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                    idDocumentType === 'DRIVING_LICENSE'
                      ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Driving License
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {idDocumentType === 'NID'
                    ? 'Bangladesh NID Number (10, 13, or 17 digits) *'
                    : 'BRTA Driving License Number *'}
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={idDocumentNumber}
                    onChange={(e) =>
                      setIdDocumentNumber(
                        idDocumentType === 'DRIVING_LICENSE'
                          ? e.target.value.toUpperCase()
                          : e.target.value
                      )
                    }
                    placeholder={
                      idDocumentType === 'NID'
                        ? 'e.g. 19982612345678901'
                        : 'e.g. DK0123456CL0001'
                    }
                    maxLength={idDocumentType === 'NID' ? 20 : 20}
                    className="w-full pl-9 pr-4 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Only the last 4 digits are shown to hosts (e.g.{' '}
                  <span className="font-mono font-semibold">
                    {idDocumentType === 'NID' ? 'NID ••••8901' : 'DL ••••0001'}
                  </span>
                  ) for gate security.
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>
              {submitting
                ? 'Creating account...'
                : `Register as ${role === 'HOST' ? 'Parking Host' : 'Driver'}`}
            </span>
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-blue-600 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};