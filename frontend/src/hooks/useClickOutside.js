import { useEffect, useRef } from 'react';

export function useClickOutside(ref, handler, enabled = true) {
  const savedHandler = useRef(handler);
  savedHandler.current = handler;

  useEffect(() => {
    if (!enabled) return undefined;
    const listener = (event) => {
      if (!ref.current || ref.current.contains(event.target)) return;
      savedHandler.current?.(event);
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, enabled]);
}
