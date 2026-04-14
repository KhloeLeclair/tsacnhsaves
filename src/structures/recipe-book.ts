/**
 * Recipe book data (DIY recipes).
 * Ported from NHSE.Core
 */

import { getFlag } from '../util/flags.js';

const BIT_FLAG_ARRAY_SIZE = 0x100;
export const RECIPE_BOOK_SIZE = BIT_FLAG_ARRAY_SIZE * 4; // 0x400
export const RECIPE_COUNT = BIT_FLAG_ARRAY_SIZE * 8; // 2048

export interface RecipeBookData {
	/** Raw recipe book bytes for flag queries. */
	raw: Uint8Array;
}

export function readRecipeBook(data: Uint8Array, offset: number): RecipeBookData {
	return { raw: data.slice(offset, offset + RECIPE_BOOK_SIZE) };
}

export function isRecipeKnown(book: RecipeBookData, recipe: number): boolean {
	return getFlag(book.raw, 0, recipe);
}

export function isRecipeMade(book: RecipeBookData, recipe: number): boolean {
	return getFlag(book.raw, BIT_FLAG_ARRAY_SIZE, recipe);
}

export function isRecipeNew(book: RecipeBookData, recipe: number): boolean {
	return getFlag(book.raw, BIT_FLAG_ARRAY_SIZE * 2, recipe);
}

export function isRecipeFavorite(book: RecipeBookData, recipe: number): boolean {
	return getFlag(book.raw, BIT_FLAG_ARRAY_SIZE * 3, recipe);
}

/** Returns a set of recipe indices that are known. */
export function getKnownRecipes(book: RecipeBookData, maxRecipeId: number): Set<number> {
	const known = new Set<number>();
	for (let i = 0; i < maxRecipeId; i++) {
		if (isRecipeKnown(book, i)) known.add(i);
	}
	return known;
}

/** Returns a set of recipe indices that have been crafted. */
export function getCraftedRecipes(book: RecipeBookData, maxRecipeId: number): Set<number> {
	const crafted = new Set<number>();
	for (let i = 0; i < maxRecipeId; i++) {
		if (isRecipeMade(book, i)) crafted.add(i);
	}
	return crafted;
}
