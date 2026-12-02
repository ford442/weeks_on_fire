import { describe, expect, it } from 'vitest';

import { songs } from '../data/songs';

import { recipes } from './recipes';

describe('recipes', () => {
  it('provides unique ids and complete, nonempty recipe content', () => {
    expect(recipes.length).toBeGreaterThan(0);
    expect(new Set(recipes.map((recipe) => recipe.id)).size).toBe(recipes.length);
    for (const recipe of recipes) {
      expect(recipe.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      for (const field of [recipe.title, recipe.serves, recipe.time, recipe.note]) {
        expect(field.trim()).not.toBe('');
      }
      for (const list of [recipe.ingredients, recipe.steps]) {
        expect(list.length).toBeGreaterThan(0);
        expect(list.every((item) => item.trim().length > 0)).toBe(true);
      }
      if (recipe.nod !== undefined) expect(recipe.nod.trim()).not.toBe('');
    }
  });

  it('links every song reference to a real catalog song', () => {
    const songIds = new Set(songs.map((song) => song.id));
    const linkedRecipes = recipes.filter((recipe) => recipe.songId !== undefined);
    expect(linkedRecipes.length).toBeGreaterThan(0);
    for (const recipe of linkedRecipes) expect(songIds.has(recipe.songId!)).toBe(true);
  });
});
