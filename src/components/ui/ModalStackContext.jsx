import { createContext, useContext } from 'react';

/**
 * ModalStackContext — tracks the current modal nesting depth.
 * Default depth is 0 (no modal). Each nested Modal increments by 1.
 * Z-index is computed as 50 + (depth * 10).
 */
export const ModalStackContext = createContext(0);

/**
 * useModalDepth — returns the current modal nesting depth.
 */
export function useModalDepth() {
  return useContext(ModalStackContext);
}
