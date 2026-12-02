import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Mail, Lock, ShieldAlert, KeyRound } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { PasswordInput } from '../../components/common/PasswordInput';
import { ThemeToggle } from '../../components/layout/ThemeToggle';
import { Badge } from '../../components/common/Badge';
import { authService } from '../../services/api';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!adminEmail.trim()) {
      newErrors.adminEmail = 'Admin email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
      newErrors.adminEmail = 'Please provide a valid administrative address';
    }

    if (!adminPassword) {
      newErrors.adminPassword = 'Admin key/password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const result = await authService.adminLogin(adminEmail, adminPassword);
      if (result.success) {
        navigate('/admin/dashboard');
      } else {
        setErrors({ adminPassword: result.message || 'Invalid administrator credentials.' });
      }
    } catch (error) {
      setErrors({
        adminPassword: error instanceof Error ? error.message : 'Administrator sign in failed.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative selection:bg-brand-violet-500/30">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-radial-gradient from-brand-violet-900/20 via-slate-950/80 to-slate-950 pointer-events-none -z-10" />

      {/* Top navigation */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Public Portal</span>
        </Link>
        <ThemeToggle />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mt-6">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-violet-600 to-rose-600 text-white shadow-xl shadow-brand-violet-600/30 mb-3">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <div className="flex items-center justify-center gap-2 mb-1">
          <Badge variant="violet" dot>
            RESTRICTED ACCESS
          </Badge>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Admin Control Center
        </h2>
        <p className="mt-1.5 text-xs text-slate-400 max-w-xs mx-auto">
          Administrative gateway for user governance, model performance monitoring, and audit controls.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-slate-900/95 py-8 px-6 sm:px-10 shadow-2xl rounded-2xl border border-slate-800 backdrop-blur-md">
          <form className="space-y-4" onSubmit={handleAdminLogin} noValidate>
            <Input
              label="Administrative Email"
              type="email"
              placeholder="admin@domain.com"
              leftIcon={<Mail className="w-4 h-4 text-brand-violet-400" />}
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              error={errors.adminEmail}
              className="bg-slate-950 border-slate-800 text-white focus:border-brand-violet-500 focus:ring-brand-violet-500/30"
            />

            <PasswordInput
              label="Admin Security Passkey"
              placeholder="••••••••••••"
              leftIcon={<KeyRound className="w-4 h-4 text-brand-violet-400" />}
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              error={errors.adminPassword}
              className="bg-slate-950 border-slate-800 text-white focus:border-brand-violet-500 focus:ring-brand-violet-500/30"
            />

            {/* Security notification */}
            <div className="p-3 rounded-xl bg-brand-violet-500/10 border border-brand-violet-500/25 text-[11px] text-slate-300 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-brand-violet-400">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Restricted Administrator Terminal</span>
              </div>
              <p className="text-slate-400 leading-normal">
                Authorized administrator credentials required. All login sessions and attempts are strictly monitored.
              </p>
            </div>

            <Button
              type="submit"
              variant="violet"
              className="w-full mt-2 font-bold"
              size="md"
              isLoading={isLoading}
              leftIcon={<Lock className="w-4 h-4" />}
            >
              Authenticate Administrator
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800 text-center text-xs text-slate-400">
            Standard user?{' '}
            <Link to="/login" className="font-semibold text-brand-blue-400 hover:underline">
              Switch to User Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
