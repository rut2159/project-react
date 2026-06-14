import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import * as authService from '../services/authService';
import * as userService from '../services/userService';
import type { User } from '../types';
import { User as UserIcon, AtSign, Briefcase } from 'lucide-react';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);

      try {
        const profileData = await authService.getMe();
        setProfile(profileData);
        setName(profileData.name);
        setEmail(profileData.email);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load profile information.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const displayedUser = profile ?? user;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const updatedUser = await userService.updateProfile({
        name,
        email,
        password: password || undefined,
      });
      setProfile(updatedUser);
      updateUser(updatedUser);
      setSuccessMessage('Profile updated successfully.');
      setPassword('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (!displayedUser) {
    return null;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold text-white">Profile</h1>
        <p className="text-sm text-slate-400">Update your profile details below. Role changes are managed by managers only.</p>
      </header>

      {loading && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
          Loading profile...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-red-300">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-500/15 text-indigo-300">
                <UserIcon size={32} />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-white">{displayedUser.name}</h2>
                <p className="text-slate-400">{displayedUser.role}</p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
                <div className="flex items-center gap-3 text-indigo-300">
                  <AtSign size={20} />
                  <p className="font-semibold text-white">Email</p>
                </div>
                <p className="mt-3 text-slate-400">{displayedUser.email}</p>
              </div>

              <div className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
                <div className="flex items-center gap-3 text-indigo-300">
                  <Briefcase size={20} />
                  <p className="font-semibold text-white">Role</p>
                </div>
                <p className="mt-3 text-slate-400">{displayedUser.role}</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
            {successMessage && (
              <div className="mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-sm text-emerald-300">
                {successMessage}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full rounded-lg bg-slate-800 border border-slate-700 px-4 py-2.5 text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-lg bg-slate-800 border border-slate-700 px-4 py-2.5 text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">New Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Leave blank to keep current password"
                  className="w-full rounded-lg bg-slate-800 border border-slate-700 px-4 py-2.5 text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-400">
                Role changes are not allowed here and are managed separately by managers.
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {saving ? 'Saving changes...' : 'Save Profile'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
