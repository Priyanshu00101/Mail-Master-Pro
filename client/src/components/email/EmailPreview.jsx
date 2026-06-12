import React from 'react';
import Modal from '../ui/Modal';

export default function EmailPreview({ isOpen, onClose, email = {} }) {
  const { to = [], cc = [], bcc = [], subject = '', body = '' } = email;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Email Preview" size="lg">
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <span style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-muted)', width: 60 }}>To:</span>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{to.join(', ') || '—'}</span>
        </div>
        {cc.length > 0 && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <span style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-muted)', width: 60 }}>CC:</span>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{cc.join(', ')}</span>
          </div>
        )}
        {bcc.length > 0 && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <span style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-muted)', width: 60 }}>BCC:</span>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{bcc.join(', ')}</span>
          </div>
        )}
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-muted)', width: 60 }}>Subject:</span>
          <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{subject || '(No subject)'}</span>
        </div>
      </div>

      <div
        style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: 20,
          minHeight: 200,
          fontSize: '0.875rem',
          lineHeight: 1.7,
          color: 'var(--text-primary)',
        }}
        dangerouslySetInnerHTML={{ __html: body || '<p style="color: var(--text-muted);">No content</p>' }}
      />
    </Modal>
  );
}
