import React, { useState } from 'react';
import { Settings, Moon, Sun, Bell, Shield, Sliders, Check } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { useTheme } from '../../hooks/useTheme';

export const SettingsPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [autoDocstrings, setAutoDocstrings] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Workspace Settings</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Customize your editor environment, theme appearance, and automated generation defaults.
        </p>
      </div>

      <div className="space-y-4">
        {/* Theme Settings */}
        <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Interface Theme</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current mode: <strong className="capitalize">{theme}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-brand-blue-500" />}
            <span>Toggle Theme</span>
          </button>
        </div>

        {/* Generation Defaults */}
        <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Documentation Generator Preferences</h3>

          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Automatic Docstring Inlining
              </div>
              <div className="text-[11px] text-slate-400">
                Insert generated docstrings directly on save
              </div>
            </div>
            <input
              type="checkbox"
              checked={autoDocstrings}
              onChange={(e) => setAutoDocstrings(e.target.checked)}
              className="rounded text-brand-blue-600 focus:ring-brand-blue-500"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Email Generation Summaries
              </div>
              <div className="text-[11px] text-slate-400">
                Receive weekly digest of tokens saved and documents created
              </div>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="rounded text-brand-blue-600 focus:ring-brand-blue-500"
            />
          </label>
        </div>

        <div className="flex items-center justify-between pt-2">
          {saved && <span className="text-xs font-bold text-emerald-500">Preferences updated!</span>}
          <div className="ml-auto">
            <Button variant="primary" onClick={handleSave}>
              Save Settings
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

