import { describe, expect, it } from 'vitest';
import { ADVENTURERS } from '@night-bazaar/engine';
import { AI_NAME_COUNT } from '../../server/src/view.ts';
import { th } from './th.ts';

describe('Thai adventurer text', () => {
  it('gives every adventurer its own Thai name', () => {
    for (const a of ADVENTURERS) expect(th.adventurers[a.id], a.id).toMatch(/^[฀-๿]+$/);
    expect(new Set(Object.values(th.adventurers)).size).toBe(ADVENTURERS.length);
    expect(Object.keys(th.adventurers)).toHaveLength(ADVENTURERS.length);
  });

  it('gives every adventurer rules text: its Suits, its ability and its scoring condition', () => {
    for (const a of ADVENTURERS) {
      expect(th.cardText[a.id].length, a.id).toBeGreaterThanOrEqual(3);
      expect(th.cardText[a.id].some((line) => line.startsWith('★')), a.id).toBe(true);
    }
  });
});

it('has a different default name for every AI name number the server can pick', () => {
  expect(new Set(th.waiting.aiNames).size).toBe(AI_NAME_COUNT);
});
