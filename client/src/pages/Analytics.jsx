import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Mail, MousePointer2 } from 'lucide-react';
import AreaChartComponent from '../components/charts/AreaChartComponent';
import PieChartComponent from '../components/charts/PieChartComponent';
import LineChartComponent from '../components/charts/LineChartComponent';
import BarChartComponent from '../components/charts/BarChartComponent';
import Skeleton from '../components/ui/Skeleton';
import * as analyticsService from '../services/analyticsService';

const Analytics = () => {
  const [period, setPeriod] = useState('Weekly');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const result = await analyticsService.getAnalytics(period);
        setData(result);
      } catch (e) {
        setData({
          overview: { sent: '45,231', openRate: '34.2%', clickRate: '12.8%', bounceRate: '2.1%' }
        });
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [period]);

  const StatCard = ({ title, value, icon: Icon, trend, positive }) => (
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
        <div className={`stat-change ${positive ? 'positive' : 'negative'}`}>
          <span className="font-semibold">{trend}</span>
          <span className="text-[var(--text-muted)]">vs last period</span>
        </div>
      )}
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="max-w-[1400px] mx-auto space-y-6 page-transition"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-[var(--accent-primary)]" />
            Analytics & Reports
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Measure your email campaign performance</p>
        </div>
        <div className="bg-[var(--bg-glass)] border border-[var(--border-color)] rounded-lg p-1 inline-flex">
          {['Daily', 'Weekly', 'Monthly'].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                period === p 
                  ? 'bg-[var(--accent-gradient)] text-white shadow-sm' 
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid-4">
          <StatCard title="Emails Sent" value={data?.overview?.sent || '0'} icon={Mail} trend="12.5%" positive={true} />
          <StatCard title="Avg. Open Rate" value={data?.overview?.openRate || '0%'} icon={BarChart3} trend="2.1%" positive={true} />
          <StatCard title="Avg. Click Rate" value={data?.overview?.clickRate || '0%'} icon={MousePointer2} trend="0.5%" positive={false} />
          <StatCard title="Bounce Rate" value={data?.overview?.bounceRate || '0%'} icon={TrendingUp} trend="1.2%" positive={false} />
        </div>
      )}

      <div className="grid-2">
        <div className="glass-card p-6 rounded-xl">
          <h3 className="text-lg font-semibold mb-4">Email Performance Trend</h3>
          {loading ? <Skeleton className="h-72" /> : <div className="h-72"><LineChartComponent /></div>}
        </div>
        <div className="glass-card p-6 rounded-xl">
          <h3 className="text-lg font-semibold mb-4">Delivery Rate</h3>
          {loading ? <Skeleton className="h-72" /> : <div className="h-72"><AreaChartComponent /></div>}
        </div>
        <div className="glass-card p-6 rounded-xl">
          <h3 className="text-lg font-semibold mb-4">Campaign Comparison</h3>
          {loading ? <Skeleton className="h-72" /> : <div className="h-72"><BarChartComponent /></div>}
        </div>
        <div className="glass-card p-6 rounded-xl">
          <h3 className="text-lg font-semibold mb-4">Email Status Distribution</h3>
          {loading ? <Skeleton className="h-72" /> : <div className="h-72"><PieChartComponent /></div>}
        </div>
      </div>
    </motion.div>
  );
};

export default Analytics;
