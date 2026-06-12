import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Bell, Monitor, Database, AlertTriangle, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';

const Settings = () => {
  const [settings, setSettings] = useState({
    theme: 'system',
    fontSize: 'medium',
    emailNotifications: true,
    soundEnabled: true,
    autoSave: true,
    autoSaveInterval: '5'
  });

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    toast.success('Settings saved successfully');
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all local data? This action cannot be undone.')) {
      toast.success('Local data cleared');
    }
  };

  const Section = ({ title, icon: Icon, children, description }) => (
    <div className="glass-card rounded-xl overflow-hidden mb-6">
      <div className="bg-gray-50 px-6 py-4 border-b flex items-center gap-3">
        <Icon className="h-5 w-5 text-gray-500" />
        <div>
          <h2 className="font-semibold text-gray-800">{title}</h2>
          {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
        </div>
      </div>
      <div className="p-6 space-y-6">
        {children}
      </div>
    </div>
  );

  const Toggle = ({ label, description, checked, onChange }) => (
    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium text-sm text-gray-800">{label}</p>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checked ? 'bg-primary' : 'bg-gray-200'}`}
      >
        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
      </button>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <SettingsIcon className="h-6 w-6 text-primary" />
            Settings
          </h1>
          <p className="text-gray-500">Manage your application preferences</p>
        </div>
        <Button onClick={handleSave} icon={<Save className="h-4 w-4" />}>Save Changes</Button>
      </div>

      <Section title="Appearance" icon={Monitor} description="Customize how MailMaster Pro looks">
        <div className="grid-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Theme</label>
            <select className="w-full border-gray-300 rounded-lg shadow-sm h-10 px-3" value={settings.theme} onChange={(e) => handleChange('theme', e.target.value)}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System Default</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Font Size</label>
            <select className="w-full border-gray-300 rounded-lg shadow-sm h-10 px-3" value={settings.fontSize} onChange={(e) => handleChange('fontSize', e.target.value)}>
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
        </div>
      </Section>

      <Section title="Notifications" icon={Bell} description="Control when and how you receive alerts">
        <Toggle 
          label="Email Notifications" 
          description="Receive weekly summary reports and campaign alerts via email." 
          checked={settings.emailNotifications} 
          onChange={(v) => handleChange('emailNotifications', v)} 
        />
        <hr className="border-gray-100" />
        <Toggle 
          label="Sound Effects" 
          description="Play a short sound when a campaign finishes sending." 
          checked={settings.soundEnabled} 
          onChange={(v) => handleChange('soundEnabled', v)} 
        />
      </Section>

      <Section title="Editor Preferences" icon={Database} description="Configure behavior for the email composer">
        <Toggle 
          label="Auto-save Drafts" 
          description="Automatically save changes while you compose emails." 
          checked={settings.autoSave} 
          onChange={(v) => handleChange('autoSave', v)} 
        />
        {settings.autoSave && (
          <div className="mt-4 pl-4 border-l-2 border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">Auto-save Interval (minutes)</label>
            <select className="w-48 border-gray-300 rounded-lg shadow-sm h-10 px-3" value={settings.autoSaveInterval} onChange={(e) => handleChange('autoSaveInterval', e.target.value)}>
              <option value="1">1 minute</option>
              <option value="5">5 minutes</option>
              <option value="10">10 minutes</option>
            </select>
          </div>
        )}
      </Section>

      <Section title="Keyboard Shortcuts" icon={Monitor}>
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 font-medium text-gray-900">Action</th>
                <th className="px-4 py-3 font-medium text-gray-900">Shortcut (Mac)</th>
                <th className="px-4 py-3 font-medium text-gray-900">Shortcut (Windows)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr><td className="px-4 py-3">Save Draft</td><td className="px-4 py-3"><kbd className="bg-gray-100 px-2 py-1 rounded">Cmd + S</kbd></td><td className="px-4 py-3"><kbd className="bg-gray-100 px-2 py-1 rounded">Ctrl + S</kbd></td></tr>
              <tr><td className="px-4 py-3">Send Email</td><td className="px-4 py-3"><kbd className="bg-gray-100 px-2 py-1 rounded">Cmd + Enter</kbd></td><td className="px-4 py-3"><kbd className="bg-gray-100 px-2 py-1 rounded">Ctrl + Enter</kbd></td></tr>
              <tr><td className="px-4 py-3">New Campaign</td><td className="px-4 py-3"><kbd className="bg-gray-100 px-2 py-1 rounded">Cmd + N</kbd></td><td className="px-4 py-3"><kbd className="bg-gray-100 px-2 py-1 rounded">Ctrl + N</kbd></td></tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Danger Zone" icon={AlertTriangle}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-red-50 rounded-lg border border-red-100">
          <div>
            <h3 className="font-semibold text-red-800">Clear Local Data</h3>
            <p className="text-sm text-red-600 mt-1">This will permanently delete your cached data, drafts, and unsaved changes from this browser.</p>
          </div>
          <Button variant="outline" className="mt-4 sm:mt-0 text-red-600 border-red-200 hover:bg-red-100" onClick={handleClearData}>
            Clear Data
          </Button>
        </div>
      </Section>
    </motion.div>
  );
};

export default Settings;
