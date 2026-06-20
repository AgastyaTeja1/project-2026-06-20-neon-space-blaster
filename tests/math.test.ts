import { describe, it, expect } from 'vitest';
import {
  clamp,
  lerp,
  distance,
  normalize,
  scale,
  add,
  subtract,
  angleTo,
  fromAngle,
  randomRange,
  randomInt,
  rectsOverlap,
  circlesOverlap,
  wrapAngle,
  easeOutQuad,
  easeInOutCubic,
} from '../src/utils/math';

describe('clamp', () => {
  it('returns value when within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });
  it('clamps to min', () => {
    expect(clamp(-5, 0, 10)).toBe(0);
  });
  it('clamps to max', () => {
    expect(clamp(15, 0, 10)).toBe(10);
  });
});

describe('lerp', () => {
  it('returns a at t=0', () => {
    expect(lerp(0, 100, 0)).toBe(0);
  });
  it('returns b at t=1', () => {
    expect(lerp(0, 100, 1)).toBe(100);
  });
  it('returns midpoint at t=0.5', () => {
    expect(lerp(0, 100, 0.5)).toBe(50);
  });
});

describe('distance', () => {
  it('returns 0 for same point', () => {
    expect(distance({ x: 5, y: 5 }, { x: 5, y: 5 })).toBe(0);
  });
  it('returns correct euclidean distance', () => {
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });
});

describe('normalize', () => {
  it('returns unit vector', () => {
    const v = normalize({ x: 3, y: 4 });
    expect(Math.sqrt(v.x * v.x + v.y * v.y)).toBeCloseTo(1);
  });
  it('returns zero for zero vector', () => {
    expect(normalize({ x: 0, y: 0 })).toEqual({ x: 0, y: 0 });
  });
});

describe('scale', () => {
  it('scales vector by scalar', () => {
    expect(scale({ x: 2, y: 3 }, 2)).toEqual({ x: 4, y: 6 });
  });
  it('scales by zero', () => {
    expect(scale({ x: 2, y: 3 }, 0)).toEqual({ x: 0, y: 0 });
  });
});

describe('add / subtract', () => {
  it('adds vectors', () => {
    expect(add({ x: 1, y: 2 }, { x: 3, y: 4 })).toEqual({ x: 4, y: 6 });
  });
  it('subtracts vectors', () => {
    expect(subtract({ x: 5, y: 7 }, { x: 3, y: 2 })).toEqual({ x: 2, y: 5 });
  });
});

describe('angleTo', () => {
  it('returns 0 for horizontal right', () => {
    expect(angleTo({ x: 0, y: 0 }, { x: 1, y: 0 })).toBeCloseTo(0);
  });
  it('returns PI/2 for downward', () => {
    expect(angleTo({ x: 0, y: 0 }, { x: 0, y: 1 })).toBeCloseTo(Math.PI / 2);
  });
});

describe('fromAngle', () => {
  it('creates correct velocity from angle and speed', () => {
    const v = fromAngle(0, 5);
    expect(v.x).toBeCloseTo(5);
    expect(v.y).toBeCloseTo(0);
  });
  it('downward vector', () => {
    const v = fromAngle(Math.PI / 2, 3);
    expect(v.x).toBeCloseTo(0);
    expect(v.y).toBeCloseTo(3);
  });
});

describe('randomRange', () => {
  it('stays within range', () => {
    for (let i = 0; i < 100; i++) {
      const v = randomRange(5, 10);
      expect(v).toBeGreaterThanOrEqual(5);
      expect(v).toBeLessThanOrEqual(10);
    }
  });
});

describe('randomInt', () => {
  it('returns integers within range', () => {
    for (let i = 0; i < 100; i++) {
      const v = randomInt(3, 7);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThanOrEqual(7);
    }
  });
});

describe('rectsOverlap', () => {
  it('detects overlapping rects', () => {
    expect(
      rectsOverlap({ x: 0, y: 0, width: 10, height: 10 }, { x: 5, y: 5, width: 10, height: 10 })
    ).toBe(true);
  });
  it('returns false for non-overlapping rects', () => {
    expect(
      rectsOverlap(
        { x: 0, y: 0, width: 10, height: 10 },
        { x: 20, y: 20, width: 10, height: 10 }
      )
    ).toBe(false);
  });
  it('returns false for adjacent rects', () => {
    expect(
      rectsOverlap(
        { x: 0, y: 0, width: 10, height: 10 },
        { x: 10, y: 0, width: 10, height: 10 }
      )
    ).toBe(false);
  });
});

describe('circlesOverlap', () => {
  it('detects overlapping circles', () => {
    expect(circlesOverlap(0, 0, 5, 3, 0, 5)).toBe(true);
  });
  it('returns false for non-overlapping circles', () => {
    expect(circlesOverlap(0, 0, 5, 20, 0, 5)).toBe(false);
  });
  it('returns false for touching circles', () => {
    expect(circlesOverlap(0, 0, 5, 10, 0, 5)).toBe(false);
  });
});

describe('wrapAngle', () => {
  it('wraps angle > PI', () => {
    expect(wrapAngle(4)).toBeCloseTo(4 - 2 * Math.PI);
  });
  it('keeps small angle unchanged', () => {
    expect(wrapAngle(1)).toBeCloseTo(1);
  });
});

describe('easing functions', () => {
  it('easeOutQuad starts at 0', () => {
    expect(easeOutQuad(0)).toBe(0);
  });
  it('easeOutQuad ends at 1', () => {
    expect(easeOutQuad(1)).toBe(1);
  });
  it('easeInOutCubic is symmetric', () => {
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5);
  });
});
