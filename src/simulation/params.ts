import type { ParameterSpec } from '../content/types.js';
import { clamp, normalizeSeed } from './prng.js';

export interface InstrumentParamState {
  seed: number;
  values: Record<string, number>;
}

export function createDefaultParamState(
  specs: readonly ParameterSpec[],
  defaultSeed: number,
): InstrumentParamState {
  const values: Record<string, number> = {};
  for (const spec of specs) {
    values[spec.key] = spec.defaultValue;
  }
  return { seed: defaultSeed, values };
}

export function encodeInstrumentState(state: InstrumentParamState): string {
  const params = new URLSearchParams();
  params.set('seed', String(state.seed));
  const sortedKeys = Object.keys(state.values).sort();
  for (const key of sortedKeys) {
    const num = state.values[key];
    if (Number.isFinite(num)) {
      params.set(key, String(Number(num.toFixed(4))));
    }
  }
  return `#${params.toString()}`;
}

export function decodeInstrumentState(
  hashOrSearch: string,
  specs: readonly ParameterSpec[],
  defaultSeed: number,
): InstrumentParamState {
  const base = createDefaultParamState(specs, defaultSeed);
  const cleaned = hashOrSearch.replace(/^[#?]+/, '');
  if (!cleaned) {
    return base;
  }

  const parsed = new URLSearchParams(cleaned);
  const seedRaw = parsed.get('seed');
  if (seedRaw !== null) {
    base.seed = normalizeSeed(seedRaw, defaultSeed);
  }

  for (const spec of specs) {
    const raw = parsed.get(spec.key);
    if (raw !== null) {
      const n = Number.parseFloat(raw);
      if (Number.isFinite(n)) {
        const clamped = clamp(n, spec.min, spec.max);
        const snapped = Math.round((clamped - spec.min) / spec.step) * spec.step + spec.min;
        base.values[spec.key] = Number(clamp(snapped, spec.min, spec.max).toFixed(4));
      }
    }
  }

  return base;
}
