import { describe, expect, it } from 'vitest';
import { createGlobeDots } from './globeGeometry';

describe('createGlobeDots', () => {
  it('creates a finite front-facing dot sphere with Africa highlighted', () => {
    const dots = createGlobeDots();

    expect(dots.length).toBeGreaterThan(100);
    expect(dots.every(({ x, y, z }) => Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z) && z > 0)).toBe(true);
    expect(dots.some(({ land }) => land === 'africa')).toBe(true);
    expect(dots.some(({ land }) => land === 'other')).toBe(true);
    expect(dots.some(({ land }) => land === 'ocean')).toBe(true);
  });
});
