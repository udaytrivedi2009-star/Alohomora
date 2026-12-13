import React, { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export const ProfilePage: React.FC = () => {
  const { user, vendorProfile, refreshProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved('');
    setError('');
    try {
      await api.updateMe(name);
      await refreshProfile();
      setSaved('Profile updated successfully');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved('');
    setError('');
    try {
      await api.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setSaved('Password changed successfully');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 uppercase">
            {user.role}
          </span>
        </div>

        {saved && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{saved}</div>}
        {error && <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Save Changes
          </button>
        </form>

        {vendorProfile && (
          <div className="border-t border-slate-200 pt-4 text-sm">
            <h2 className="font-semibold text-slate-900">Vendor Store</h2>
            <p className="mt-1 text-slate-600">
              <strong>{vendorProfile.storeName}</strong> — Status:{' '}
              <span className="font-semibold uppercase">{vendorProfile.status}</span>
            </p>
          </div>
        )}
      </div>

      <form
        onSubmit={handlePasswordChange}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-8"
      >
        <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">New Password (min 6 chars)</label>
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Update Password
        </button>
      </form>
    </div>
  );
};
