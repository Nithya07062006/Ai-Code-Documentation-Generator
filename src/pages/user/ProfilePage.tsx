import React, { useState } from 'react';
import { User, Mail, Shield, GitBranch, Save } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { getStoredUser } from '../../services/api';

export const ProfilePage: React.FC = () => {
  const currentUser = getStoredUser();

  const [profile, setProfile] = useState({
    name: currentUser?.name || 'Developer',
    email: currentUser?.email || '',
    institution: 'School of Computer Science',
    primaryLanguage: 'TypeScript / Python',
    bio: 'Software engineer and academic researcher focusing on compiler engineering, code generation, and developer tools.',
  });

  // Compute initials from the real user name
  const displayInitials = profile.name
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Developer Profile</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Manage your developer credentials, default language preferences, and academic identity.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-blue-600 to-brand-violet-600 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
            {displayInitials}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{profile.name}</h2>
            <p className="text-xs text-slate-400">{profile.email}</p>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant="blue">Student / Researcher</Badge>
              <Badge variant="emerald">Verified Member</Badge>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Input
            label="Full Name"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            leftIcon={<User className="w-4 h-4" />}
          />

          <Input
            label="Email Address"
            type="email"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            leftIcon={<Mail className="w-4 h-4" />}
          />

          <Input
            label="Academic Affiliation"
            value={profile.institution}
            onChange={(e) => setProfile({ ...profile, institution: e.target.value })}
          />

          <div className="space-y-1.5 text-left">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Developer Bio
            </label>
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="w-full rounded-lg text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 p-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-blue-500/50"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            {savedSuccess && (
              <span className="text-xs font-semibold text-emerald-500">
                ✓ Profile updated successfully!
              </span>
            )}
            <div className="ml-auto">
              <Button type="submit" variant="primary" leftIcon={<Save className="w-4 h-4" />}>
                Save Changes
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
