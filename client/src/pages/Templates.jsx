import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, Star, Edit, Copy, Trash2, LayoutTemplate } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import Select from '../components/ui/Select';
import Skeleton from '../components/ui/Skeleton';
import * as templateService from '../services/templateService';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const CATEGORIES = ['All', 'Marketing', 'Newsletter', 'Transactional', 'Onboarding'];

const Templates = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState(null);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const data = await templateService.getTemplates();
      setTemplates(data || []);
    } catch (error) {
      console.error(error);
      setTemplates([
        { id: 1, name: 'Welcome Email', category: 'Onboarding', snippet: 'Welcome to our platform...', usageCount: 45, favorite: true },
        { id: 2, name: 'Monthly Newsletter', category: 'Newsletter', snippet: 'Here is what happened this month...', usageCount: 12, favorite: false }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (currentTemplate.id) {
        await templateService.updateTemplate(currentTemplate.id, currentTemplate);
        toast.success('Template updated');
      } else {
        await templateService.createTemplate(currentTemplate);
        toast.success('Template created');
      }
      setIsModalOpen(false);
      fetchTemplates();
    } catch (error) {
      toast.error('Failed to save template');
    }
  };

  const handleDelete = async () => {
    try {
      await templateService.deleteTemplate(currentTemplate.id);
      toast.success('Template deleted');
      setIsDeleteModalOpen(false);
      fetchTemplates();
    } catch (error) {
      toast.error('Failed to delete template');
    }
  };

  const handleToggleFavorite = async (template) => {
    try {
      await templateService.toggleFavorite(template.id);
      fetchTemplates();
      toast.success(template.favorite ? 'Removed from favorites' : 'Added to favorites');
    } catch (error) {
      toast.error('Failed to update favorite status');
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await templateService.duplicateTemplate(id);
      toast.success('Template duplicated');
      fetchTemplates();
    } catch (error) {
      toast.error('Failed to duplicate template');
    }
  };

  const openCreateModal = () => {
    setCurrentTemplate({ name: '', subject: '', category: 'Marketing', body: '' });
    setIsModalOpen(true);
  };

  const filteredTemplates = templates.filter(t => 
    (activeCategory === 'All' || t.category === activeCategory) &&
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  const getCategoryBadgeVariant = (cat) => {
    switch (cat?.toLowerCase()) {
      case 'marketing': return 'primary';
      case 'newsletter': return 'info';
      case 'transactional': return 'success';
      case 'onboarding': return 'warning';
      default: return 'default';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="space-y-6 max-w-[1400px] mx-auto page-transition"
    >
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <LayoutTemplate className="h-6 w-6 text-[var(--accent-primary)]" />
            Templates
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Manage your reusable email templates</p>
        </div>
        <div className="page-actions flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="input-group w-full sm:w-64">
            <Search className="input-icon" />
            <input 
              type="text"
              placeholder="Search templates..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input"
            />
          </div>
          <Button onClick={openCreateModal} icon={<Plus className="h-4 w-4" />} className="w-full sm:w-auto">
            Create Template
          </Button>
        </div>
      </div>

      {/* Tabs Filter */}
      <div className="flex gap-1 overflow-x-auto pb-1 border-b border-[var(--border-color)]">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2.5 whitespace-nowrap transition-colors font-semibold text-xs border-b-2
              ${activeCategory === cat 
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]' 
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Templates */}
      {loading ? (
        <div className="grid-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="text-center py-20 glass-card rounded-xl">
          <LayoutTemplate className="h-12 w-12 text-[var(--text-muted)] mx-auto mb-4" />
          <h3 className="text-lg font-semibold">No templates found</h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Try adjusting your filters or create a new template.</p>
          <Button onClick={openCreateModal} className="mt-4" icon={<Plus className="h-4 w-4" />}>
            Create Template
          </Button>
        </div>
      ) : (
        <div className="grid-3">
          {filteredTemplates.map(template => (
            <div key={template.id} className="glass-card rounded-xl overflow-hidden flex flex-col group border border-[var(--border-color)] hover:border-[var(--accent-primary)] transition-all duration-200">
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-3">
                  <Badge variant={getCategoryBadgeVariant(template.category)}>
                    {template.category}
                  </Badge>
                  <button 
                    onClick={() => handleToggleFavorite(template)}
                    className="text-[var(--text-muted)] hover:text-amber-400 transition-colors"
                  >
                    <Star className={`h-4.5 w-4.5 ${template.favorite ? 'text-amber-400 fill-current' : ''}`} />
                  </button>
                </div>
                <h3 className="font-bold text-base mb-1 truncate text-[var(--text-primary)]">{template.name}</h3>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">{template.snippet}</p>
              </div>
              <div className="bg-[var(--bg-glass)] px-5 py-3 border-t border-[var(--border-color)] flex items-center justify-between">
                <span className="text-xs text-[var(--text-muted)] font-medium">{template.usageCount || 0} uses</span>
                <div className="flex space-x-1">
                  <button 
                    onClick={() => { setCurrentTemplate(template); setIsModalOpen(true); }} 
                    className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-[var(--bg-hover)] transition-colors rounded-md"
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleDuplicate(template.id)}
                    className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-[var(--bg-hover)] transition-colors rounded-md"
                    title="Duplicate"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => { setCurrentTemplate(template); setIsDeleteModalOpen(true); }} 
                    className="p-1.5 text-[var(--text-secondary)] hover:text-red-500 hover:bg-[var(--bg-hover)] transition-colors rounded-md"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      //! End of template grid
      {/* Create / Edit Modal */}
      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={currentTemplate?.id ? 'Edit Template' : 'Create Template'} size="lg" closeOnBackdrop={false}>
          <form onSubmit={handleSave} className="space-y-4">
            <Input label="Template Name" value={currentTemplate?.name || ''} onChange={(e) => setCurrentTemplate({...currentTemplate, name: e.target.value})} required />
            <div className="form-row">
              <Input label="Subject Line" value={currentTemplate?.subject || ''} onChange={(e) => setCurrentTemplate({...currentTemplate, subject: e.target.value})} required />
              <div className="form-group">
                <label className="form-label">Category</label>
                <Select 
                  value={currentTemplate?.category || 'Marketing'} 
                  onChange={(e) => setCurrentTemplate({...currentTemplate, category: e.target.value})}
                  options={CATEGORIES.filter(c => c !== 'All').map(c => ({ value: c, label: c }))}
                />
              </div>
            </div>
            <div>
              <label className="form-label">Content</label>
              <div className="h-64 mb-12">
                <ReactQuill theme="snow" value={currentTemplate?.body || ''} onChange={(val) => setCurrentTemplate({...currentTemplate, body: val})} style={{ height: '100%' }} />
              </div>
            </div>
            <div className="flex justify-end space-x-3 pt-4 border-t border-[var(--border-color)]">
              <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit">Save Template</Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Confirm Delete" closeOnBackdrop={false}>
          <div className="p-2">
            <p className="text-sm text-[var(--text-secondary)] mb-6">Are you sure you want to delete the template <strong>{currentTemplate?.name}</strong>? This action cannot be undone.</p>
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

export default Templates;
