import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import EmailComposerComponent from '../components/email/EmailComposerComponent';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import { LayoutTemplate, X, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import * as emailService from '../services/emailService';
import * as templateService from '../services/templateService';

const EmailComposer = () => {
  const [showTemplates, setShowTemplates] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [searchTemplate, setSearchTemplate] = useState('');
  
  const [composerKey, setComposerKey] = useState(1);
  const [composerData, setComposerData] = useState({
    to: [],
    cc: [],
    bcc: [],
    subject: '',
    body: '',
  });

  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (showTemplates) {
      fetchTemplates();
    }
  }, [showTemplates]);

  const fetchTemplates = async () => {
    try {
      setTemplatesLoading(true);
      const data = await templateService.getTemplates();
      setTemplates(data || []);
    } catch (error) {
      console.error(error);
      setTemplates([
        { id: 1, name: 'Welcome Email', category: 'Onboarding', subject: 'Welcome!', body: '<p>Welcome to our platform...</p>' },
        { id: 2, name: 'Monthly Newsletter', category: 'Newsletter', subject: 'Updates', body: '<p>Here is what happened this month...</p>' }
      ]);
    } finally {
      setTemplatesLoading(false);
    }
  };

  const handleSend = async (payload) => {
    if (!payload.to || payload.to.length === 0) {
      toast.error('At least one recipient (To) is required');
      return;
    }
    if (!payload.subject || !payload.subject.trim()) {
      toast.error('Subject line is required');
      return;
    }
    
    setSending(true);
    try {
      await emailService.createEmail({
        ...payload,
        status: 'sent'
      });
      toast.success('Email sent successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send email');
    } finally {
      setSending(false);
    }
  };

  const handleSaveDraft = async (payload) => {
    if (!payload.subject || !payload.subject.trim()) {
      toast.error('Subject line is required to save a draft');
      return;
    }

    setSaving(true);
    try {
      await emailService.createEmail({
        ...payload,
        status: 'draft'
      });
      toast.success('Draft saved successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save draft');
    } finally {
      setSaving(false);
    }
  };

  const handleSelectTemplate = (template) => {
    setComposerData({
      to: [],
      cc: [],
      bcc: [],
      subject: template.subject || '',
      body: template.body || '',
    });
    setComposerKey(prev => prev + 1);
    toast.success(`Loaded template: ${template.name}`);
    setShowTemplates(false);
  };

  const filteredTemplates = templates.filter(t => 
    t.name.toLowerCase().includes(searchTemplate.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex h-[calc(100vh-var(--header-height)-48px)] overflow-hidden page-transition max-w-[1400px] mx-auto"
    >
      <div className={`flex-1 flex flex-col p-2 overflow-y-auto transition-all ${showTemplates ? 'mr-80' : ''}`}>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Compose Email</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Design and dispatch a new message</p>
          </div>
          <div>
            <Button
              variant="outline"
              icon={<LayoutTemplate className="h-4 w-4" />}
              onClick={() => setShowTemplates(!showTemplates)}
            >
              Templates
            </Button>
          </div>
        </div>
        
        <div className="flex-1 min-h-0">
          <EmailComposerComponent 
            key={composerKey}
            initialData={composerData} 
            onSend={handleSend}
            onSaveDraft={handleSaveDraft}
            onSelectTemplate={() => setShowTemplates(!showTemplates)}
            sending={sending}
            saving={saving}
          />
        </div>
      </div>

      <AnimatePresence>
        {showTemplates && (
          <motion.div
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-80 border-l border-[var(--border-color)] bg-[var(--bg-secondary)] h-full fixed right-0 top-0 shadow-xl z-20 pt-20 flex flex-col"
          >
            <div className="p-4 border-b border-[var(--border-color)] flex justify-between items-center bg-[var(--bg-glass)]">
              <h2 className="font-bold text-sm text-[var(--text-primary)]">Templates</h2>
              <button 
                onClick={() => setShowTemplates(false)} 
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-4 border-b border-[var(--border-color)] bg-[var(--bg-glass)]">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input 
                  type="text" 
                  placeholder="Search templates..." 
                  className="w-full bg-[var(--bg-hover)] border border-[var(--border-color)] rounded-md py-1.5 pl-9 pr-3 text-xs focus:outline-none focus:border-[var(--accent-primary)] text-[var(--text-primary)]"
                  value={searchTemplate}
                  onChange={(e) => setSearchTemplate(e.target.value)}
                />
              </div>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-3 pb-24">
              {templatesLoading ? (
                [1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-lg" />)
              ) : filteredTemplates.length === 0 ? (
                <div className="text-center text-xs text-[var(--text-muted)] py-8">No templates found.</div>
              ) : (
                filteredTemplates.map((template) => (
                  <div 
                    key={template.id} 
                    onClick={() => handleSelectTemplate(template)}
                    className="border border-[var(--border-color)] rounded-lg p-3 hover:border-[var(--accent-primary)] cursor-pointer transition-colors bg-[var(--bg-glass)] hover:bg-[var(--bg-hover)] group"
                  >
                    <h3 className="font-bold text-xs mb-1 group-hover:text-[var(--accent-primary)] transition-colors text-[var(--text-primary)]">
                      {template.name}
                    </h3>
                    <p className="text-[10px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                      {template.snippet || template.subject}
                    </p>
                    <div className="mt-2 text-[10px] text-[var(--accent-primary)] font-semibold flex items-center gap-1">
                      Use Template &rarr;
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default EmailComposer;
