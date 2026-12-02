export interface PointerState {
  x: number;
  y: number;
  active: boolean;
}

export function attachPassivePointer(
  element: HTMLElement,
  onChange: (state: PointerState) => void,
): () => void {
  const state: PointerState = { x: 0.52, y: 0.48, active: false };

  const updateFromClient = (clientX: number, clientY: number, active: boolean) => {
    const rect = element.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    state.x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    state.y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    state.active = active;
    onChange({ ...state });
  };

  const onPointerMove = (e: PointerEvent) => updateFromClient(e.clientX, e.clientY, true);
  const onPointerDown = (e: PointerEvent) => updateFromClient(e.clientX, e.clientY, true);
  const onPointerLeave = () => {
    state.active = false;
    onChange({ ...state });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = 0.04;
    let moved = false;
    if (e.key === 'ArrowLeft') {
      state.x = Math.max(0, state.x - step);
      moved = true;
    } else if (e.key === 'ArrowRight') {
      state.x = Math.min(1, state.x + step);
      moved = true;
    } else if (e.key === 'ArrowUp') {
      state.y = Math.max(0, state.y - step);
      moved = true;
    } else if (e.key === 'ArrowDown') {
      state.y = Math.min(1, state.y + step);
      moved = true;
    }
    if (moved) {
      e.preventDefault();
      state.active = true;
      onChange({ ...state });
    }
  };

  element.addEventListener('pointermove', onPointerMove, { passive: true });
  element.addEventListener('pointerdown', onPointerDown, { passive: true });
  element.addEventListener('pointerleave', onPointerLeave, { passive: true });
  element.addEventListener('keydown', onKeyDown);

  return () => {
    element.removeEventListener('pointermove', onPointerMove);
    element.removeEventListener('pointerdown', onPointerDown);
    element.removeEventListener('pointerleave', onPointerLeave);
    element.removeEventListener('keydown', onKeyDown);
  };
}
