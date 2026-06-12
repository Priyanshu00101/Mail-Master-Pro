import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Send, 
  FileText, 
  Calendar, 
  TrendingUp, 
  Plus, 
  Users, 
  Clock, 
  ArrowUpRight, 
  Megaphone, 
  UserPlus 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import AreaChartComponent from '../components/charts/AreaChartComponent';
import PieChartComponent from '../components/charts/PieChartComponent';
import * as analyticsService from '../services/analyticsService';
import * as campaignService from '../services/campaignService';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [statsData, campaignsData] = await Promise.all([
          analyticsService.getDashboardStats(),
          campaignService.getCampaigns()
        ]);
        setStats(statsData);
        setCampaigns(campaignsData.slice(0, 3));
      } catch (error) {
        toast.error('Failed to load dashboard data');
        console.error(error);
        
        // Fallback dummy data if no backend is reachable
        setStats({
          totalSent: '12,450',
          drafts: '24',
          scheduled: '8',
          campaigns: '3',
          performanceData: [],
          statusDistribution: [],
          recentActivity: [
            { description: 'Campaign "Q3 Update" finished sending', time: '10 minutes ago', type: 'campaign' },
            { description: 'Imported 250 new contacts', time: '2 hours ago', type: 'contact' }
          ]
        });
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const getActivityIcon = (type) => {
    const t = type?.toLowerCase() || '';
    if (t.includes('campaign')) return Megaphone;
    if (t.includes('contact')) return Users;
    if (t.includes('template')) return FileText;
    if (t.includes('login') || t.includes('register')) return Clock;
    return Send;
  };

  const StatCard = ({ title, value, icon: Icon, trend, trendType = 'positive' }) => (
    <div className="stat-card">
      <div className="flex justify-between items-start">
        <div>
          <p className="stat-label">{title}</p>
          <h3 className="stat-value">{value}</h3>
        </div>
        <div className="stat-icon bg-[var(--bg-hover)] text-[var(--accent-primary)]">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {trend && (
        <div className={`stat-change ${trendType}`}>
          <span className="font-semibold">{trend}</span>
          <span className="text-[var(--text-muted)]">vs last month</span>
        </div>
      )}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 max-w-[1400px] mx-auto page-transition"
    >
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user?.name || 'User'}! 👋</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{today}</p>
        </div>
        <div className="flex space-x-3">
          <Button onClick={() => navigate('/compose')} icon={<Plus className="h-4 w-4" />}>
            New Email
          </Button>
          <Button onClick={() => navigate('/campaigns')} variant="outline" icon={<TrendingUp className="h-4 w-4" />}>
            New Campaign
          </Button>
        </div>
      </div>

      {/* Grid Row 1: Stats */}
      {loading ? (
        <div className="grid-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid-4">
          <StatCard title="Total Sent" value={stats?.totalSent || '0'} icon={Send} trend="+15%" trendType="positive" />
          <StatCard title="Drafts" value={stats?.drafts || '0'} icon={FileText} trend="0%" trendType="positive" />
          <StatCard title="Scheduled" value={stats?.scheduled || '0'} icon={Calendar} trend="+2" trendType="positive" />
          <StatCard title="Active Campaigns" value={stats?.campaigns || '0'} icon={TrendingUp} trend="+1" trendType="positive" />
        </div>
      )}

      {/* Grid Row 2: Charts & Side Widgets */}
      <div className="grid-3">
        
        {/* Left Column: Email Performance Area Chart */}
        <div className="col-span-2 space-y-6">
          <div className="glass-card p-6 rounded-xl shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Email Performance (Last 7 Days)</h2>
            </div>
            {loading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <div className="h-64">
                <AreaChartComponent data={stats?.performanceData} />
              </div>
            )}
          </div>

          {/* Recent Campaigns Widget */}
          <div className="glass-card p-6 rounded-xl shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Recent Campaigns</h2>
              <Button onClick={() => navigate('/campaigns')} variant="ghost" size="sm" iconRight={<ArrowUpRight size={14} />}>
                View All
              </Button>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : campaigns.length === 0 ? (
              <div className="text-center py-6 text-[var(--text-muted)] text-sm">No campaigns created yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Campaign</th>
                      <th>Status</th>
                      <th>Recipients</th>
                      <th>Engagement</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaigns.map((c) => {
                      const delivered = c.stats?.delivered || 0;
                      const opened = c.stats?.opened || 0;
                      const openRate = delivered > 0 ? Math.round((opened / delivered) * 100) : 0;
                      return (
                        <tr key={c.id}>
                          <td>
                            <span className="font-semibold text-[var(--text-primary)]">{c.name}</span>
                          </td>
                          <td>
                            <span className={`badge ${
                              c.status === 'completed' ? 'badge-success' :
                              c.status === 'running' ? 'badge-info' :
                              c.status === 'scheduled' ? 'badge-warning' :
                              'badge-default'
                            }`}>
                              {c.status}
                            </span>
                          </td>
                          <td>{c.recipients?.length || 0}</td>
                          <td>
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-[var(--border-color)] h-1.5 rounded-full overflow-hidden">
                                <div className="bg-[var(--accent-primary)] h-full" style={{ width: `${openRate}%` }}></div>
                              </div>
                              <span className="text-xs font-medium text-[var(--text-secondary)]">{openRate}% open</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Quick Actions, Campaign Status, and Activity Log */}
        <div className="space-y-6">
          
          {/* Quick Actions Panel */}
          <div className="glass-card p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
            <div className="grid-2">
              <button 
                onClick={() => navigate('/compose')} 
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-glass)] hover:bg-[var(--bg-hover)] hover:border-[var(--accent-primary)] transition-all group text-center"
              >
                <div className="p-2 bg-[var(--bg-hover)] text-[var(--accent-primary)] rounded-lg mb-2 group-hover:scale-110 transition-transform">
                  <Send size={18} />
                </div>
                <span className="text-xs font-semibold text-[var(--text-primary)]">New Email</span>
              </button>
              <button 
                onClick={() => navigate('/campaigns')} 
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-glass)] hover:bg-[var(--bg-hover)] hover:border-[var(--accent-primary)] transition-all group text-center"
              >
                <div className="p-2 bg-[var(--bg-hover)] text-[var(--accent-primary)] rounded-lg mb-2 group-hover:scale-110 transition-transform">
                  <Megaphone size={18} />
                </div>
                <span className="text-xs font-semibold text-[var(--text-primary)]">New Campaign</span>
              </button>
              <button 
                onClick={() => navigate('/contacts')} 
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-glass)] hover:bg-[var(--bg-hover)] hover:border-[var(--accent-primary)] transition-all group text-center"
              >
                <div className="p-2 bg-[var(--bg-hover)] text-[var(--accent-primary)] rounded-lg mb-2 group-hover:scale-110 transition-transform">
                  <UserPlus size={18} />
                </div>
                <span className="text-xs font-semibold text-[var(--text-primary)]">Add Contact</span>
              </button>
              <button 
                onClick={() => navigate('/templates')} 
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-glass)] hover:bg-[var(--bg-hover)] hover:border-[var(--accent-primary)] transition-all group text-center"
              >
                <div className="p-2 bg-[var(--bg-hover)] text-[var(--accent-primary)] rounded-lg mb-2 group-hover:scale-110 transition-transform">
                  <FileText size={18} />
                </div>
                <span className="text-xs font-semibold text-[var(--text-primary)]">New Template</span>
              </button>
            </div>
          </div>

          {/* Campaign Distribution Chart */}
          <div className="glass-card p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Campaign Status</h2>
            {loading ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <div className="h-48">
                <PieChartComponent data={stats?.statusDistribution} />
              </div>
            )}
          </div>

          {/* Recent Activity Feed */}
          <div className="glass-card p-6 rounded-xl shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Recent Activity</h2>
              <Button onClick={() => navigate('/activity')} variant="ghost" size="sm">
                History
              </Button>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : (
              <div className="space-y-3">
                {(stats?.recentActivity || []).length > 0 ? (
                  stats.recentActivity.map((activity, idx) => {
                    const Icon = getActivityIcon(activity.type);
                    return (
                      <div key={idx} className="flex items-center space-x-3 p-2 hover:bg-[var(--bg-hover)] rounded-lg transition-colors">
                        <div className="p-2 bg-[var(--bg-hover)] text-[var(--accent-primary)] rounded-full flex-shrink-0">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{activity.description}</p>
                          <p className="text-[10px] text-[var(--text-muted)] mt-0.5">{activity.time}</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center text-[var(--text-muted)] py-4 text-xs">No recent activity</div>
                )}
              </div>
            )}
          </div>
        </div>

      </div>
    </motion.div>
  );
};

export default Dashboard;
