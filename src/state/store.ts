export type Listener<T> = (state: T) => void;

export class ReactiveStore<T> {
  private state: T;
  private listeners = new Set<Listener<T>>();

  constructor(initial: T) {
    this.state = initial;
  }

  getState(): T {
    return this.state;
  }

  setState(updater: Partial<T> | ((prev: T) => T)): void {
    const next =
      typeof updater === 'function'
        ? (updater as (prev: T) => T)(this.state)
        : { ...this.state, ...updater };
    this.state = next;
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  subscribe(listener: Listener<T>): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export interface GlobalLabState {
  motionMode: 'active' | 'still';
  systemReducedMotion: boolean;
  activeBackends: Record<string, 'WebGPU' | 'Canvas2D'>;
}

export function createGlobalLabStore(): ReactiveStore<GlobalLabState> {
  const reduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let persisted: 'active' | 'still' | null = null;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem('sl-motion-mode') : null;
    if (raw === 'active' || raw === 'still') {
      persisted = raw;
    }
  } catch {
    persisted = null;
  }

  return new ReactiveStore<GlobalLabState>({
    motionMode: persisted ?? (reduced ? 'still' : 'active'),
    systemReducedMotion: reduced,
    activeBackends: {},
  });
}
