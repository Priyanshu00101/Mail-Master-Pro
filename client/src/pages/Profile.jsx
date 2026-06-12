import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Camera, Mail, Shield, Save, Key, Calendar, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';

const Profile = () => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState({
    name: user?.name || 'John Doe',
    email: user?.email || 'john@example.com',
  });
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [avatar, setAvatar] = useState(null);

  const handleProfileSave = (e) => {
    e.preventDefault();
    toast.success('Profile updated successfully');
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    toast.success('Password changed successfully');
    setPasswords({ current: '', new: '', confirm: '' });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAvatar(url);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2 mb-2">
          <User className="h-6 w-6 text-primary" />
          My Profile
        </h1>
        <p className="text-gray-500">Manage your personal information and security</p>
      </div>

      <div className="grid-3">
        <div className="space-y-6">
          <div className="glass-card rounded-xl p-6 text-center">
            <div className="relative inline-block mb-4">
              <div className="h-24 w-24 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden border-4 border-white shadow-md mx-auto">
                {avatar ? (
                  <img src={avatar} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-3xl font-bold text-primary">{profileData.name.charAt(0)}</span>
                )}
              </div>
              <label className="absolute bottom-0 right-0 p-1.5 bg-white rounded-full shadow-md cursor-pointer hover:bg-gray-50 text-gray-600 transition-colors">
                <Camera className="h-4 w-4" />
                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
              </label>
            </div>
            <h2 className="text-xl font-bold">{profileData.name}</h2>
            <p className="text-gray-500 text-sm">{profileData.email}</p>
            <div className="mt-4 inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
              <Shield className="h-3 w-3 mr-1" /> Premium Plan
            </div>
          </div>

          <div className="glass-card rounded-xl p-6">
            <h3 className="font-semibold text-gray-800 mb-4 border-b pb-2">Account Info</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 text-blue-500 rounded-lg"><Calendar className="h-4 w-4" /></div>
                <div>
                  <p className="text-xs text-gray-500">Joined</p>
                  <p className="text-sm font-medium">January 15, 2023</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 text-purple-500 rounded-lg"><Send className="h-4 w-4" /></div>
                <div>
                  <p className="text-xs text-gray-500">Total Emails Sent</p>
                  <p className="text-sm font-medium">124,592</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-2 space-y-6">
          <div className="glass-card rounded-xl overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-800">Personal Information</h2>
            </div>
            <form onSubmit={handleProfileSave} className="p-6 space-y-4">
              <div className="form-row">
                <Input 
                  label="Full Name" 
                  icon={<User className="h-4 w-4" />} 
                  value={profileData.name} 
                  onChange={(e) => setProfileData({...profileData, name: e.target.value})} 
                  required 
                />
                <Input 
                  label="Email Address" 
                  type="email" 
                  icon={<Mail className="h-4 w-4" />} 
                  value={profileData.email} 
                  onChange={(e) => setProfileData({...profileData, email: e.target.value})} 
                  required 
                />
              </div>
              <div className="flex justify-end pt-4 border-t mt-4">
                <Button type="submit" icon={<Save className="h-4 w-4" />}>Save Profile</Button>
              </div>
            </form>
          </div>

          <div className="glass-card rounded-xl overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-800">Change Password</h2>
            </div>
            <form onSubmit={handlePasswordSave} className="p-6 space-y-4">
              <Input 
                type="password" 
                label="Current Password" 
                icon={<Key className="h-4 w-4" />} 
                value={passwords.current} 
                onChange={(e) => setPasswords({...passwords, current: e.target.value})} 
                required 
              />
              <div className="form-row">
                <Input 
                  type="password" 
                  label="New Password" 
                  icon={<Key className="h-4 w-4" />} 
                  value={passwords.new} 
                  onChange={(e) => setPasswords({...passwords, new: e.target.value})} 
                  required 
                />
                <Input 
                  type="password" 
                  label="Confirm New Password" 
                  icon={<Key className="h-4 w-4" />} 
                  value={passwords.confirm} 
                  onChange={(e) => setPasswords({...passwords, confirm: e.target.value})} 
                  required 
                />
              </div>
              <div className="flex justify-end pt-4 border-t mt-4">
                <Button type="submit" icon={<Save className="h-4 w-4" />}>Update Password</Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Profile;
