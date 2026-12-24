import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiSave, FiLock } from 'react-icons/fi';
import { authApi } from '@/api/auth';
import { useAuth } from '@/context/AuthContext';
import Avatar from '@/components/common/Avatar';
import RoleBadge from '@/components/common/RoleBadge';
import ImageUploader from '@/components/blog/ImageUploader';

const Profile = () => {
  const { user, setUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    avatar: user?.avatar || { url: '', fileId: '' },
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (profileForm.name.trim().length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }
    setSavingProfile(true);
    try {
      const data = await authApi.updateProfile({
        name: profileForm.name.trim(),
        bio: profileForm.bio.trim(),
        avatar: profileForm.avatar,
      });
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.userMessage || 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setSavingPassword(true);
    try {
      await authApi.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully');
    } catch (err) {
      toast.error(err.userMessage || 'Could not change password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Update your profile details, avatar, and account password.
        </p>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSaveProfile} className="card space-y-5 p-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar src={profileForm.avatar?.url} name={profileForm.name || user?.name} size="xl" />
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                {user?.email}
              </p>
              <RoleBadge role={user?.role} />
            </div>
            <ImageUploader
              label=""
              compact
              value={profileForm.avatar}
              onChange={(avatar) => setProfileForm((p) => ({ ...p, avatar }))}
              folder="/blogsphere/avatars"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-name" className="label">
            Display Name
          </label>
          <input
            id="prof-name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={profileForm.name}
            onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
            className="input"
          />
        </div>

        <div>
          <label htmlFor="prof-bio" className="label">
            Bio
          </label>
          <textarea
            id="prof-bio"
            rows={3}
            maxLength={400}
            value={profileForm.bio}
            onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
            placeholder="Tell readers a little about yourself..."
            className="input"
          />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingProfile} className="btn-primary">
            <FiSave className="h-4 w-4" />
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>

      {/* Password Form */}
      <form onSubmit={handleChangePassword} className="card space-y-4 p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
          <FiLock className="h-5 w-5 text-primary-600 dark:text-primary-400" />
          Change Password
        </h2>

        <div>
          <label htmlFor="cur-pw" className="label">
            Current Password
          </label>
          <input
            id="cur-pw"
            type="password"
            required
            value={passwordForm.currentPassword}
            onChange={(e) =>
              setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
            }
            className="input"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="new-pw" className="label">
              New Password (min 8 chars)
            </label>
            <input
              id="new-pw"
              type="password"
              required
              minLength={8}
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="conf-pw" className="label">
              Confirm New Password
            </label>
            <input
              id="conf-pw"
              type="password"
              required
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
              }
              className="input"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingPassword} className="btn-secondary">
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;
