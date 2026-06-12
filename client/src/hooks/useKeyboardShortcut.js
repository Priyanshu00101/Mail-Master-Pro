import { useEffect, useCallback } from 'react';

export default function useKeyboardShortcut(shortcuts = []) {
  const handleKeyDown = useCallback((e) => {
    for (const shortcut of shortcuts) {
      const { key, ctrlKey = false, metaKey = false, shiftKey = false, callback } = shortcut;

      const ctrlMatch = ctrlKey ? (e.ctrlKey || e.metaKey) : true;
      const metaMatch = metaKey ? e.metaKey : true;
      const shiftMatch = shiftKey ? e.shiftKey : true;
      const keyMatch = e.key.toLowerCase() === key.toLowerCase();

      if (keyMatch && ctrlMatch && metaMatch && shiftMatch) {
        e.preventDefault();
        callback(e);
        break;
      }
    }
  }, [shortcuts]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
