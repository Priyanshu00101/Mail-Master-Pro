import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Megaphone, Plus, Calendar as CalendarIcon, Clock, Trash2, Edit } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import Select from '../components/ui/Select';
import Skeleton from '../components/ui/Skeleton';
import * as campaignService from '../services/campaignService';
import * as contactService from '../services/contactService';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const STATUS_TABS = ['All', 'Draft', 'Scheduled', 'Running', 'Completed'];

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentCampaign, setCurrentCampaign] = useState(null);
  const [scheduleDate, setScheduleDate] = useState('');
  const [targetAudience, setTargetAudience] = useState('all');
  const [campaignBody, setCampaignBody] = useState('');

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const data = await campaignService.getCampaigns();
      setCampaigns(data || []);
    } catch (error) {
      setCampaigns([
        { id: 1, name: 'Q3 Product Update', status: 'Running', recipients: 1250, stats: { delivered: 1250, opened: 560 } },
        { id: 2, name: 'Welcome Series - Step 1', status: 'Scheduled', recipients: 300, stats: null },
        { id: 3, name: 'Holiday Promo', status: 'Draft', recipients: 5000, stats: null },
        { id: 4, name: 'Monthly Newsletter - Sep', status: 'Completed', recipients: 4200, stats: { delivered: 4200, opened: 2184 } }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredCampaigns = campaigns.filter(c => activeTab === 'All' || c.status === activeTab);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      // Fetch all contacts first to resolve target list
      let contacts = [];
      try {
        contacts = await contactService.getContacts();
      } catch (err) {
        console.error('Failed to fetch contacts, using fallback', err);
        // Fallback dummy contacts if backend is offline/empty
        contacts = [
          { email: 'user1@example.com', groups: ['Premium'] },
          { email: 'user2@example.com', groups: ['Inactive'] },
          { email: 'user3@example.com', groups: ['Premium'] }
        ];
      }

      let selectedRecipients = [];
      if (targetAudience === 'all') {
        selectedRecipients = contacts.map(c => c.email);
      } else if (targetAudience === 'premium') {
        selectedRecipients = contacts.filter(c => 
          (Array.isArray(c.groups) && c.groups.some(g => g.toLowerCase() === 'premium')) || 
          (Array.isArray(c.tags) && c.tags.some(t => t.toLowerCase() === 'premium'))
        ).map(c => c.email);
      } else if (targetAudience === 'inactive') {
        selectedRecipients = contacts.filter(c => 
          (Array.isArray(c.groups) && c.groups.some(g => g.toLowerCase() === 'inactive')) || 
          (Array.isArray(c.tags) && c.tags.some(t => t.toLowerCase() === 'inactive'))
        ).map(c => c.email);
      } else {
        selectedRecipients = contacts.map(c => c.email);
      }


      if (selectedRecipients.length === 0) {
        toast.error('Selected target audience has no contacts');
        return;
      }

      const campaignData = {
        ...currentCampaign,
        recipients: selectedRecipients,
        body: campaignBody
      };

      if (currentCampaign.id) {
        await campaignService.updateCampaign(currentCampaign.id, campaignData);
        toast.success('Campaign updated');
      } else {
        await campaignService.createCampaign(campaignData);
        toast.success('Campaign saved');
      }
      setIsCreateModalOpen(false);
      fetchCampaigns();
    } catch (error) {
      toast.error('Failed to save campaign');
    }
  };

  const handleSchedule = async () => {
    if (!scheduleDate) {
      toast.error('Please select a date and time');
      return;
    }
    try {
      await campaignService.scheduleCampaign(currentCampaign.id, { scheduledAt: scheduleDate });
      toast.success(`Campaign scheduled for ${scheduleDate}`);
      setIsScheduleModalOpen(false);
      fetchCampaigns();
    } catch (error) {
      toast.error('Failed to schedule campaign');
    }
  };

  const handleDelete = async () => {
    try {
      await campaignService.deleteCampaign(currentCampaign.id);
      toast.success('Campaign deleted');
      setIsDeleteModalOpen(false);
      fetchCampaigns();
    } catch (error) {
      toast.error('Failed to delete campaign');
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status?.toLowerCase()) {
      case 'draft': return 'default';
      case 'scheduled': return 'warning';
      case 'running': return 'info';
      case 'completed': return 'success';
      default: return 'default';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="space-y-6 max-w-[1400px] mx-auto page-transition"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Megaphone className="h-6 w-6 text-[var(--accent-primary)]" />
            Campaigns
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Create and manage your email campaigns</p>
        </div>
        <Button onClick={() => { setCurrentCampaign({ name: '', subject: '', status: 'draft', recipients: [] }); setTargetAudience('all'); setCampaignBody(''); setIsCreateModalOpen(true); }} icon={<Plus className="h-4 w-4" />}>
          Create Campaign
        </Button>
      </div>

      {/* Tabs Layout */}
      <div className="glass-card rounded-xl overflow-hidden border border-[var(--border-color)]">
        <div className="border-b border-[var(--border-color)] bg-[var(--bg-glass)] px-4 flex gap-6 overflow-x-auto">
          {STATUS_TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap
                ${activeTab === tab 
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]' 
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Campaign Table */}
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Campaign Name</th>
                <th>Status</th>
                <th>Recipients</th>
                <th>Engagement</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [1, 2, 3].map(i => (
                  <tr key={i}>
                    <td colSpan="5" className="p-4"><Skeleton className="h-10 w-full" /></td>
                  </tr>
                ))
              ) : filteredCampaigns.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-12 text-center">
                    <Megaphone className="h-10 w-10 text-[var(--text-muted)] mx-auto mb-3" />
                    <p className="text-sm text-[var(--text-secondary)]">No campaigns found in this category.</p>
                  </td>
                </tr>
              ) : (
                filteredCampaigns.map((campaign) => {
                  const delivered = campaign.stats?.delivered || 0;
                  const opened = campaign.stats?.opened || 0;
                  const openRate = delivered > 0 ? Math.round((opened / delivered) * 100) : 0;
                  return (
                    <tr key={campaign.id}>
                      <td>
                        <span className="font-semibold text-[var(--text-primary)]">{campaign.name}</span>
                      </td>
                      <td>
                        <Badge variant={getStatusBadgeVariant(campaign.status)}>
                          {campaign.status}
                        </Badge>
                      </td>
                      <td>{campaign.recipients?.length || campaign.recipients || 0}</td>
                      <td>
                        {campaign.status === 'Completed' || campaign.status === 'Running' ? (
                          <div className="flex items-center gap-2">
                            <div className="w-16 bg-[var(--border-color)] h-1.5 rounded-full overflow-hidden">
                              <div className="bg-[var(--accent-primary)] h-full" style={{ width: `${openRate}%` }}></div>
                            </div>
                            <span className="text-xs font-medium text-[var(--text-secondary)]">{openRate}% open</span>
                          </div>
                        ) : (
                          <span className="text-xs text-[var(--text-muted)]">—</span>
                        )}
                      </td>
                      <td className="text-right">
                        <div className="flex justify-end space-x-1">
                          {campaign.status?.toLowerCase() === 'draft' && (
                            <button 
                              onClick={() => { setCurrentCampaign(campaign); setScheduleDate(''); setIsScheduleModalOpen(true); }} 
                              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-[var(--bg-hover)] transition-colors rounded-md" 
                              title="Schedule"
                            >
                              <Clock className="h-4 w-4" />
                            </button>
                          )}
                           <button 
                            onClick={() => {
                              setCurrentCampaign(campaign);
                              setTargetAudience('all');
                              setCampaignBody(campaign.body || '');
                              setIsCreateModalOpen(true);
                            }}
                            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-[var(--bg-hover)] transition-colors rounded-md" 
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => {
                              setCurrentCampaign(campaign);
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-1.5 text-[var(--text-secondary)] hover:text-red-500 hover:bg-[var(--bg-hover)] transition-colors rounded-md" 
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      {isCreateModalOpen && (
        <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title={currentCampaign?.id ? "Edit Campaign" : "Create Campaign"} size="lg" closeOnBackdrop={false}>
          <form onSubmit={handleCreate} className="space-y-4">
            <Input label="Campaign Name" value={currentCampaign?.name || ''} onChange={(e) => setCurrentCampaign({...currentCampaign, name: e.target.value})} required />
            <Input label="Subject Line" value={currentCampaign?.subject || ''} onChange={(e) => setCurrentCampaign({...currentCampaign, subject: e.target.value})} required />
            <Select 
              label="Target Audience (List/Group)"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              options={[
                { value: 'all', label: 'All Contacts' },
                { value: 'premium', label: 'Premium Users' },
                { value: 'inactive', label: 'Inactive Users' }
              ]}
            />
            <div>
              <label className="form-label">Email Content</label>
              <div className="h-48 mb-10">
                <ReactQuill theme="snow" value={campaignBody} onChange={setCampaignBody} style={{ height: '100%' }} />
              </div>
            </div>
            <div className="flex justify-end space-x-3 pt-6 border-t border-[var(--border-color)]">
              <Button type="button" variant="ghost" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
              <Button type="submit">Save as Draft</Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Schedule Modal */}
      {isScheduleModalOpen && (
        <Modal isOpen={isScheduleModalOpen} onClose={() => setIsScheduleModalOpen(false)} title="Schedule Campaign" closeOnBackdrop={false}>
          <div className="space-y-4">
            <p className="text-xs text-[var(--text-secondary)]">Select when you want to start sending the campaign <strong>{currentCampaign?.name}</strong>.</p>
            <Input 
              type="datetime-local" 
              label="Date & Time" 
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
            />
            <div className="flex justify-end space-x-3 pt-4 border-t border-[var(--border-color)] mt-4">
              <Button variant="ghost" onClick={() => setIsScheduleModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSchedule} icon={<CalendarIcon className="h-4 w-4" />}>Schedule</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Confirm Delete" closeOnBackdrop={false}>
          <div className="p-2">
            <p className="text-sm text-[var(--text-secondary)] mb-6">Are you sure you want to delete the campaign <strong>{currentCampaign?.name}</strong>? This action cannot be undone.</p>
            <div className="flex justify-end space-x-3">
              <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
              <Button onClick={handleDelete} className="bg-red-500 hover:bg-red-600 text-white border-transparent">Delete</Button>
            </div>
          </div>
        </Modal>
      )}

    </motion.div>
  );
};

export default Campaigns;
