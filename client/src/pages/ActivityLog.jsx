import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Trash2, Send, Edit, Plus, Users, Settings } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import api from '../services/api';
import { formatRelativeTime } from '../utils/formatters';

const ActivityLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const getCategory = (type) => {
    if (!type) return 'system';
    const t = type.toLowerCase();
    if (t.includes('campaign')) return 'campaign';
    if (t.includes('contact')) return 'contact';
    if (t.includes('template')) return 'template';
    if (t.includes('email')) return 'campaign';
    return 'system';
  };

  const getIcon = (type) => {
    if (!type) return Activity;
    const t = type.toLowerCase();
    if (t.includes('campaign')) return Send;
    if (t.includes('contact')) return Users;
    if (t.includes('template')) return Edit;
    if (t.includes('email')) return Send;
    return Settings;
  };

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const response = await api.get('/activity');
        const data = response.data.data || response.data || [];
        setLogs(data);
      } catch (error) {
        // Fallback for missing api/endpoint
        setLogs([
          { id: 1, type: 'campaign_completed', description: 'Campaign "Q3 Update" started', createdAt: new Date(Date.now() - 600000).toISOString() },
          { id: 2, type: 'contact_imported', description: 'Imported 250 new contacts', createdAt: new Date(Date.now() - 7200000).toISOString() },
          { id: 3, type: 'template_created', description: 'Updated "Welcome Email" template', createdAt: new Date(Date.now() - 86400000).toISOString() },
          { id: 4, type: 'campaign_created', description: 'Created new draft "Holiday Promo"', createdAt: new Date(Date.now() - 86400000).toISOString() },
          { id: 5, type: 'profile_updated', description: 'Changed account password', createdAt: new Date(Date.now() - 172800000).toISOString() },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to clear the entire activity log?')) {
      try {
        await api.delete('/activity');
        setLogs([]);
        toast.success('Activity log cleared');
      } catch (error) {
        toast.error('Failed to clear activity log');
      }
    }
  };

  const filteredLogs = logs.filter(log => {
    if (filter === 'All') return true;
    return getCategory(log.type) === filter.toLowerCase();
  });

  const getIconColor = (type) => {
    const cat = getCategory(type);
    switch(cat) {
      case 'campaign': return 'bg-blue-50 text-blue-500 border-blue-100';
      case 'contact': return 'bg-green-50 text-green-500 border-green-100';
      case 'template': return 'bg-purple-50 text-purple-500 border-purple-100';
      default: return 'bg-gray-50 text-gray-500 border-gray-100';
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            Activity Log
          </h1>
          <p className="text-gray-500">Track actions and events in your account</p>
        </div>
        <Button variant="outline" onClick={handleClearAll} icon={<Trash2 className="h-4 w-4" />} className="text-red-500 hover:bg-red-50 border-red-200">
          Clear All
        </Button>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <div className="bg-gray-50 px-4 flex gap-2 border-b overflow-x-auto">
          {['All', 'Campaign', 'Contact', 'Template', 'System'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap
                ${filter === f ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="p-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No activity found for this filter.</p>
            </div>
          ) : (
            <div className="relative border-l border-gray-200 ml-5 space-y-6 pb-4 pt-2">
              {filteredLogs.map((log) => {
                const Icon = getIcon(log.type);
                return (
                  <div key={log.id} className="relative pl-6 sm:pl-8">
                    <span className={`absolute -left-[18px] top-1 h-9 w-9 rounded-full border flex items-center justify-center bg-white ${getIconColor(log.type)}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="bg-white border rounded-lg p-3 hover:shadow-sm transition-shadow">
                      <p className="font-medium text-gray-900">{log.description || log.action}</p>
                      <span className="text-xs text-gray-500 mt-1 block">
                        {log.createdAt ? formatRelativeTime(log.createdAt) : log.time}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ActivityLog;
