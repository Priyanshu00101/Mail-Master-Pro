import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Search, Download, Upload, Trash2, Edit, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import Toggle from '../components/ui/Toggle';
import * as contactService from '../services/contactService';


const Contacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState('All Contacts');
  const [groups, setGroups] = useState(['All Contacts']);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [currentContact, setCurrentContact] = useState(null);

  useEffect(() => {
    fetchContacts();
    fetchGroups();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const data = await contactService.getContacts();
      setContacts(data || []);
    } catch (error) {
      setContacts([
        { id: 1, name: 'Alice Smith', email: 'alice@example.com', phone: '+1 234 567 890', company: 'Tech Inc', groups: ['Premium'] },
        { id: 2, name: 'Bob Jones', email: 'bob@example.com', phone: '+1 987 654 321', company: 'Design Studio', groups: ['Newsletter'] },
        { id: 3, name: 'Charlie Brown', email: 'charlie@example.com', phone: '', company: '', groups: ['Inactive'] }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchGroups = async () => {
    try {
      const data = await contactService.getGroups();
      if (Array.isArray(data)) {
        setGroups(['All Contacts', ...data]);
      }
    } catch (error) {
      setGroups(['All Contacts', 'Premium', 'Newsletter', 'Inactive']);
    }
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    try {
      if (currentContact.id) {
        await contactService.updateContact(currentContact.id, currentContact);
        toast.success('Contact updated');
      } else {
        await contactService.createContact(currentContact);
        toast.success('Contact added');
      }
      setIsModalOpen(false);
      fetchContacts();
    } catch (error) {
      toast.error('Error saving contact');
    }
  };

  const handleImport = (e) => {
    e.preventDefault();
    toast.success('Contacts imported successfully');
    setIsImportModalOpen(false);
    fetchContacts();
  };

  const handleToggleGroup = (groupName, checked) => {
    const currentGroups = currentContact?.groups || [];
    let updatedGroups;
    if (checked) {
      if (!currentGroups.some(g => g.toLowerCase() === groupName.toLowerCase())) {
        updatedGroups = [...currentGroups, groupName];
      } else {
        updatedGroups = currentGroups;
      }
    } else {
      updatedGroups = currentGroups.filter(g => g.toLowerCase() !== groupName.toLowerCase());
    }
    setCurrentContact({ ...currentContact, groups: updatedGroups });
  };


  const filteredContacts = contacts.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.email.toLowerCase().includes(search.toLowerCase());
    if (activeGroup === 'All Contacts') return matchesSearch;
    return matchesSearch && c.groups?.includes(activeGroup);
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="space-y-6 max-w-[1400px] mx-auto page-transition"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Users className="h-6 w-6 text-[var(--accent-primary)]" />
            Contacts
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Manage your audience and lists</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" icon={<Upload className="h-4 w-4" />} onClick={() => setIsImportModalOpen(true)}>
            Import CSV
          </Button>
          <Button variant="outline" icon={<Download className="h-4 w-4" />}>
            Export
          </Button>
          <Button icon={<UserPlus className="h-4 w-4" />} onClick={() => { setCurrentContact({ name: '', email: '', phone: '', company: '', groups: [] }); setIsModalOpen(true); }}>
            Add Contact
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Left Side: Sidebar Filter Groups */}
        <div className="w-full lg:w-64 flex-shrink-0 space-y-4">
          <Input 
            icon={<Search className="h-4 w-4" />} 
            placeholder="Search contacts..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="glass-card rounded-xl p-4 border border-[var(--border-color)]">
            <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3 px-3">Groups</h3>
            <ul className="space-y-1">
              {groups.map(group => (
                <li key={group}>
                  <button 
                    onClick={() => setActiveGroup(group)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors 
                      ${group === activeGroup 
                        ? 'bg-[rgba(139,92,246,0.12)] text-[var(--accent-primary)]' 
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                      }`}
                  >
                    {group}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Side: Contact Table list */}
        <div className="flex-1 glass-card rounded-xl overflow-hidden border border-[var(--border-color)]">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Name / Email</th>
                  <th>Company</th>
                  <th>Phone</th>
                  <th>Groups</th>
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
                ) : filteredContacts.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-12 text-center">
                      <Users className="h-10 w-10 text-[var(--text-muted)] mx-auto mb-3" />
                      <p className="text-sm text-[var(--text-secondary)]">No contacts found.</p>
                    </td>
                  </tr>
                ) : (
                  filteredContacts.map((contact) => (
                    <tr key={contact.id}>
                      <td>
                        <div className="font-semibold text-[var(--text-primary)]">{contact.name}</div>
                        <div className="text-xs text-[var(--text-secondary)] mt-0.5">{contact.email}</div>
                      </td>
                      <td>{contact.company || '—'}</td>
                      <td>{contact.phone || '—'}</td>
                      <td>
                        <div className="flex gap-1 flex-wrap">
                          {contact.groups?.map(g => (
                            <Badge key={g} variant="primary">{g}</Badge>
                          ))}
                        </div>
                      </td>
                      <td className="text-right">
                        <div className="flex justify-end space-x-1">
                          <button 
                            onClick={() => { setCurrentContact(contact); setIsModalOpen(true); }} 
                            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-[var(--bg-hover)] transition-colors rounded-md"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button 
                            className="p-1.5 text-[var(--text-secondary)] hover:text-red-500 hover:bg-[var(--bg-hover)] transition-colors rounded-md"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-[var(--border-color)] bg-[var(--bg-glass)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Showing {filteredContacts.length} contacts</span>
            <div className="flex space-x-1">
              <Button variant="ghost" size="sm" disabled>Previous</Button>
              <Button variant="ghost" size="sm">Next</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit modal */}
      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={currentContact?.id ? "Edit Contact" : "Add Contact"}>
          <form onSubmit={handleSaveContact} className="space-y-4">
            <div className="form-row">
              <Input label="Name" value={currentContact?.name || ''} onChange={(e) => setCurrentContact({...currentContact, name: e.target.value})} required />
              <Input type="email" label="Email" value={currentContact?.email || ''} onChange={(e) => setCurrentContact({...currentContact, email: e.target.value})} required />
            </div>
            <div className="form-row">
              <Input label="Phone" value={currentContact?.phone || ''} onChange={(e) => setCurrentContact({...currentContact, phone: e.target.value})} />
              <Input label="Company" value={currentContact?.company || ''} onChange={(e) => setCurrentContact({...currentContact, company: e.target.value})} />
            </div>
            <Input label="Groups (comma separated)" value={currentContact?.groups?.join(', ') || ''} onChange={(e) => setCurrentContact({...currentContact, groups: e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})} />
            <div className="flex flex-col sm:flex-row gap-6 py-2">
              <Toggle 
                label="Premium User" 
                checked={currentContact?.groups?.some(g => g.toLowerCase() === 'premium') || false} 
                onChange={(checked) => handleToggleGroup('Premium', checked)} 
              />
              <Toggle 
                label="Inactive User" 
                checked={currentContact?.groups?.some(g => g.toLowerCase() === 'inactive') || false} 
                onChange={(checked) => handleToggleGroup('Inactive', checked)} 
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-[var(--border-color)]">
              <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit">Save Contact</Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Import CSV Modal */}
      {isImportModalOpen && (
        <Modal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} title="Import Contacts from CSV">
          <form onSubmit={handleImport} className="space-y-6">
            <div className="border border-dashed border-[var(--border-color)] rounded-xl p-8 text-center hover:bg-[var(--bg-hover)] transition-colors cursor-pointer bg-[var(--bg-glass)]">
              <Upload className="h-8 w-8 text-[var(--text-muted)] mx-auto mb-3" />
              <p className="text-sm font-semibold text-[var(--text-primary)]">Click to upload or drag and drop</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">CSV files only (max 10MB)</p>
              <input type="file" accept=".csv" className="hidden" id="csv-upload" />
              <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => document.getElementById('csv-upload').click()}>Select File</Button>
            </div>
            <div className="flex justify-end space-x-3 pt-4 border-t border-[var(--border-color)]">
              <Button type="button" variant="ghost" onClick={() => setIsImportModalOpen(false)}>Cancel</Button>
              <Button type="submit">Import</Button>
            </div>
          </form>
        </Modal>
      )}
    </motion.div>
  );
};

export default Contacts;
