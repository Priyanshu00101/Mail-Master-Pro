import React, { useState, useCallback } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Send, Save, Eye, FileText, Paperclip, Upload } from 'lucide-react';
import Button from '../ui/Button';
import RecipientInput from './RecipientInput';
import EmailPreview from './EmailPreview';

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ align: [] }],
    ['link', 'image'],
    ['clean'],
  ],
};

const quillFormats = [
  'header', 'bold', 'italic', 'underline', 'strike',
  'color', 'background', 'list', 'bullet', 'align',
  'link', 'image',
];

export default function EmailComposerComponent({
  initialData = {},
  onSend,
  onSaveDraft,
  onSelectTemplate,
  sending = false,
  saving = false,
  autoSaveStatus = '',
}) {
  const [to, setTo] = useState(initialData.to || []);
  const [cc, setCc] = useState(initialData.cc || []);
  const [bcc, setBcc] = useState(initialData.bcc || []);
  const [toInput, setToInput] = useState('');
  const [ccInput, setCcInput] = useState('');
  const [bccInput, setBccInput] = useState('');
  const [subject, setSubject] = useState(initialData.subject || '');
  const [body, setBody] = useState(initialData.body || '');
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [attachments, setAttachments] = useState([]);

  const handleSend = useCallback(() => {
    let finalTo = [...to];
    if (toInput.trim()) {
      const email = toInput.trim().toLowerCase();
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (regex.test(email) && !finalTo.includes(email)) finalTo.push(email);
    }
    let finalCc = [...cc];
    if (ccInput.trim()) {
      const email = ccInput.trim().toLowerCase();
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (regex.test(email) && !finalCc.includes(email)) finalCc.push(email);
    }
    let finalBcc = [...bcc];
    if (bccInput.trim()) {
      const email = bccInput.trim().toLowerCase();
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (regex.test(email) && !finalBcc.includes(email)) finalBcc.push(email);
    }
    if (onSend) onSend({ to: finalTo, cc: finalCc, bcc: finalBcc, subject, body, attachments });
  }, [to, toInput, cc, ccInput, bcc, bccInput, subject, body, attachments, onSend]);

  const handleSaveDraft = useCallback(() => {
    let finalTo = [...to];
    if (toInput.trim()) {
      const email = toInput.trim().toLowerCase();
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (regex.test(email) && !finalTo.includes(email)) finalTo.push(email);
    }
    let finalCc = [...cc];
    if (ccInput.trim()) {
      const email = ccInput.trim().toLowerCase();
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (regex.test(email) && !finalCc.includes(email)) finalCc.push(email);
    }
    let finalBcc = [...bcc];
    if (bccInput.trim()) {
      const email = bccInput.trim().toLowerCase();
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (regex.test(email) && !finalBcc.includes(email)) finalBcc.push(email);
    }
    if (onSaveDraft) onSaveDraft({ to: finalTo, cc: finalCc, bcc: finalBcc, subject, body, attachments });
  }, [to, toInput, cc, ccInput, bcc, bccInput, subject, body, attachments, onSaveDraft]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    setAttachments((prev) => [...prev, ...files]);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
  }, []);

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <>
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="composer-field">
          <span className="composer-field-label">To</span>
          <RecipientInput emails={to} onChange={setTo} placeholder="Add recipients..." inputValue={toInput} setInputValue={setToInput} />
          {!showCcBcc && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setShowCcBcc(true)}
              style={{ flexShrink: 0 }}
            >
              CC/BCC
            </button>
          )}
        </div>

        {showCcBcc && (
          <>
            <div className="composer-field">
              <span className="composer-field-label">CC</span>
              <RecipientInput emails={cc} onChange={setCc} placeholder="Add CC..." inputValue={ccInput} setInputValue={setCcInput} />
            </div>
            <div className="composer-field">
              <span className="composer-field-label">BCC</span>
              <RecipientInput emails={bcc} onChange={setBcc} placeholder="Add BCC..." inputValue={bccInput} setInputValue={setBccInput} />
            </div>
          </>
        )}

        <div className="composer-field">
          <span className="composer-field-label">Subject</span>
          <input
            type="text"
            className="composer-field-input"
            placeholder="Email subject..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>

        <div style={{ borderBottom: '1px solid var(--border-color)' }}>
          <ReactQuill
            theme="snow"
            value={body}
            onChange={setBody}
            modules={quillModules}
            formats={quillFormats}
            placeholder="Write your email..."
          />
        </div>

        <div
          className="drop-zone"
          style={{ margin: 16, padding: attachments.length ? 16 : 24 }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          {attachments.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {attachments.map((file, i) => (
                <div key={i} className="email-chip">
                  <Paperclip size={12} />
                  {file.name}
                  <button onClick={() => removeAttachment(i)}>×</button>
                </div>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={() => document.getElementById('file-upload')?.click()}>
                <Upload size={14} /> Add more
              </button>
            </div>
          ) : (
            <>
              <Upload size={24} className="drop-icon" style={{ margin: '0 auto 8px' }} />
              <p className="drop-text">
                Drag & drop files here, or <span onClick={() => document.getElementById('file-upload')?.click()}>browse</span>
              </p>
            </>
          )}
          <input
            id="file-upload"
            type="file"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => setAttachments(prev => [...prev, ...Array.from(e.target.files)])}
          />
        </div>

        <div className="composer-toolbar">
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="primary" icon={Send} loading={sending} onClick={handleSend}>
              Send
            </Button>
            <Button variant="secondary" icon={Save} loading={saving} onClick={handleSaveDraft}>
              Save Draft
            </Button>
            <Button variant="ghost" icon={Eye} onClick={() => setShowPreview(true)}>
              Preview
            </Button>
            {onSelectTemplate && (
              <Button variant="ghost" icon={FileText} onClick={onSelectTemplate}>
                Template
              </Button>
            )}
          </div>
          {autoSaveStatus && (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {autoSaveStatus}
            </span>
          )}
        </div>
      </div>

      <EmailPreview
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        email={{ to, cc, bcc, subject, body }}
      />
    </>
  );
}
