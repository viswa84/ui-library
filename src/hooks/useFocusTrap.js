import { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * useFocusTrap — traps Tab/Shift+Tab inside a container and restores focus on deactivate.
 *
 * @param {React.RefObject} containerRef - Ref to the container element
 * @param {boolean} active - Whether the trap is active
 */
export function useFocusTrap(containerRef, active) {
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!active || !containerRef.current) return;

    // Save the currently focused element to restore later
    previousFocusRef.current = document.activeElement;

    // Focus the first focusable element (or [data-autofocus]) after a tick
    requestAnimationFrame(() => {
      if (!containerRef.current) return;
      const autoFocus = containerRef.current.querySelector('[data-autofocus]');
      if (autoFocus) {
        autoFocus.focus();
      } else {
        const first = containerRef.current.querySelectorAll(FOCUSABLE);
        if (first.length > 0) first[0].focus();
      }
    });

    const handleKeyDown = (e) => {
      if (e.key !== 'Tab' || !containerRef.current) return;

      // Re-query every time (content may have changed)
      const focusable = [...containerRef.current.querySelectorAll(FOCUSABLE)];
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        // Shift+Tab: if at first element, wrap to last
        if (document.activeElement === first || !containerRef.current.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        // Tab: if at last element, wrap to first
        if (document.activeElement === last || !containerRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    // Listen on the container itself so it's scoped
    const container = containerRef.current;
    container.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
      // Restore focus to the element that was focused before the trap activated
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
      previousFocusRef.current = null;
    };
  }, [active, containerRef]);
}
