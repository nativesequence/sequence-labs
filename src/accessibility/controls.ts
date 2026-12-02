import type { ReactiveStore, GlobalLabState } from '../state/store.js';

export function announcePolite(message: string): void {
  const region = document.getElementById('sl-live-announcer');
  if (!region) return;
  region.textContent = '';
  window.setTimeout(() => {
    region.textContent = message;
  }, 20);
}

export function initMotionControls(store: ReactiveStore<GlobalLabState>): void {
  const toggles = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]'));

  const syncButtons = (state: GlobalLabState) => {
    const isStill = state.motionMode === 'still';
    document.documentElement.dataset.motion = state.motionMode;
    for (const btn of toggles) {
      btn.setAttribute('aria-pressed', String(isStill));
      btn.textContent = isStill ? 'Motion: Still' : 'Motion: Active';
      btn.title = isStill
        ? 'Authored Stillness enabled. Click to resume live instrument motion.'
        : 'Live instrument motion active. Click to switch to Authored Stillness.';
    }
  };

  syncButtons(store.getState());
  store.subscribe(syncButtons);

  for (const btn of toggles) {
    btn.addEventListener('click', () => {
      const next = store.getState().motionMode === 'active' ? 'still' : 'active';
      try {
        window.localStorage.setItem('sl-motion-mode', next);
      } catch {
        // Ignore storage restrictions
      }
      store.setState({ motionMode: next });
      announcePolite(
        next === 'still'
          ? 'Instrument motion set to Authored Stillness.'
          : 'Instrument motion set to Active.',
      );
    });
  }

  if (typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMqChange = (event: MediaQueryListEvent) => {
      store.setState({
        systemReducedMotion: event.matches,
        motionMode: event.matches ? 'still' : 'active',
      });
    };
    mq.addEventListener('change', onMqChange);
  }
}

export function initMobileNavigation(): void {
  const toggle = document.getElementById('sl-nav-toggle') as HTMLButtonElement | null;
  const drawer = document.getElementById('sl-mobile-drawer');
  const closeBtn = document.getElementById('sl-drawer-close') as HTMLButtonElement | null;
  if (!toggle || !drawer) return;

  const setOpen = (open: boolean) => {
    drawer.hidden = !open;
    drawer.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('sl-drawer-open', open);
    if (open) {
      closeBtn?.focus();
    } else {
      toggle.focus();
    }
  };

  toggle.addEventListener('click', () => {
    const currentlyOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!currentlyOpen);
  });

  closeBtn?.addEventListener('click', () => setOpen(false));

  drawer.addEventListener('click', (event) => {
    if (event.target === drawer) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
    }
  });
}
