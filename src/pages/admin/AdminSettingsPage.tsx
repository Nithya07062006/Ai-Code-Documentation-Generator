import React, { useState } from 'react';
import { Shield, Key, Lock, Check } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';

export const AdminSettingsPage: React.FC = () => {
  const [mfaEnforced, setMfaEnforced] = useState(true);
  const [autoQuarantine, setAutoQuarantine] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Admin Security Settings</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Configure administrator access policies, API rate boundaries, and model security controls.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 space-y-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Access & Enforcement Policies</h3>

        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Enforce Two-Factor Authentication (2FA) for Staff
            </div>
            <div className="text-[11px] text-slate-400">
              Require hardware keys or TOTP for admin accounts
            </div>
          </div>
          <input
            type="checkbox"
            checked={mfaEnforced}
            onChange={(e) => setMfaEnforced(e.target.checked)}
            className="rounded text-brand-violet-600 focus:ring-brand-violet-500"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Automatic AST Abuse Quarantine
            </div>
            <div className="text-[11px] text-slate-400">
              Flag users generating &gt; 50,000 tokens per minute
            </div>
          </div>
          <input
            type="checkbox"
            checked={autoQuarantine}
            onChange={(e) => setAutoQuarantine(e.target.checked)}
            className="rounded text-brand-violet-600 focus:ring-brand-violet-500"
          />
        </label>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          {saved && <span className="text-xs font-bold text-emerald-500">Security policies saved!</span>}
          <div className="ml-auto">
            <Button variant="violet" onClick={handleSave}>
              Save Security Policies
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

