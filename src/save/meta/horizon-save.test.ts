import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACHIEVEMENT_DEFINITIONS, getCompletedMilestones } from '../../structures/achievements.js';
import {
	ART_IDS,
	BUG_IDS,
	countCatalogued,
	DIVE_IDS,
	FISH_IDS,
	FOSSIL_IDS,
} from '../../structures/catalog.js';
import { formatTime } from '../../structures/date-time.js';
import { Hemisphere } from '../../structures/enums.js';
import { getDonatedItemIds } from '../../structures/museum.js';
import { getLearnedReactions } from '../../structures/reactions.js';
import { getCraftedRecipes, getKnownRecipes } from '../../structures/recipe-book.js';
import { loadHorizonSave, validateSave } from './horizon-save.js';

async function loadSampleSave(): Promise<Map<string, Uint8Array>> {
	const files = new Map<string, Uint8Array>();
	const sampleDir = join(import.meta.dirname!, '..', '..', '..', 'sample-save');

	for (const name of await readdir(sampleDir)) {
		const data = await readFile(join(sampleDir, name)).catch(() => null);
		if (data) files.set(name, new Uint8Array(data));
	}

	for (let i = 0; i < 8; i++) {
		const vDir = `Villager${i}`;
		try {
			for (const name of await readdir(join(sampleDir, vDir))) {
				const data = await readFile(join(sampleDir, vDir, name));
				files.set(`${vDir}/${name}`, new Uint8Array(data));
			}
		} catch {
			/* dir doesn't exist */
		}
	}

	return files;
}

describe('HorizonSave with sample data', () => {
	it('should load and decrypt a 3.0.x save', async () => {
		const files = await loadSampleSave();
		const save = await loadHorizonSave(files);

		console.log(`Version: ${save.versionString}`);
		console.log(`Last saved: ${formatTime(save.lastSaved)}`);
		console.log(`Hemisphere: ${Hemisphere[save.hemisphere]}`);
		expect(save.versionString).toMatch(/^3\.0\./);
		expect(save.revisionIndex).toBeGreaterThanOrEqual(31);
		expect(save.players.length).toBeGreaterThan(0);

		const player = save.players[0]!;
		console.log(`Player: ${player.playerName}`);
		console.log(`Town: ${player.townName}`);
		console.log(`Nook Miles: ${player.nookMiles}`);
		console.log(`Total Nook Miles: ${player.totalNookMiles}`);

		expect(player.playerName.length).toBeGreaterThan(0);
		expect(player.townName.length).toBeGreaterThan(0);
		expect(player.nookMiles).toBeGreaterThanOrEqual(0);
		expect(player.nookMiles).toBeLessThanOrEqual(9_999_999);
	});

	it('should read villagers', async () => {
		const files = await loadSampleSave();
		const save = await loadHorizonSave(files);

		expect(save.villagers.length).toBe(10);
		const occupied = save.villagers.filter((v) => v.species !== 0 || v.variant !== 0);
		console.log(`Occupied villager slots: ${occupied.length}`);
		for (const v of occupied) {
			const personalityName =
				['Lazy', 'Jock', 'Cranky', 'Smug', 'Normal', 'Peppy', 'Snooty', 'Uchi', 'None'][
					v.personality
				] ?? '?';
			console.log(
				`  Species=${v.species} Variant=${v.variant} Personality=${personalityName} Phrase="${v.catchPhrase}"`,
			);
		}
		expect(occupied.length).toBeGreaterThan(0);
		expect(occupied.length).toBeLessThanOrEqual(10);
	});

	it('should read buildings', async () => {
		const files = await loadSampleSave();
		const save = await loadHorizonSave(files);

		const active = save.buildings.filter((b) => b.buildingType !== 0);
		console.log(`Active buildings: ${active.length}`);
		expect(active.length).toBeGreaterThan(0);
	});

	it('should read museum donations', async () => {
		const files = await loadSampleSave();
		const save = await loadHorizonSave(files);

		const donated = getDonatedItemIds(save.museum);
		console.log(`Museum donations: ${donated.size} items`);
		console.log(`Museum level: ${save.museum.level}`);
		expect(donated.size).toBeGreaterThanOrEqual(0);
	});

	it('should read recipe book', async () => {
		const files = await loadSampleSave();
		const save = await loadHorizonSave(files);

		const player = save.players[0]!;
		const known = getKnownRecipes(player.recipes, player.personalOffsets.maxRecipeID);
		const crafted = getCraftedRecipes(player.recipes, player.personalOffsets.maxRecipeID);
		console.log(`Known recipes: ${known.size}`);
		console.log(`Crafted recipes: ${crafted.size}`);
		expect(known.size).toBeGreaterThanOrEqual(crafted.size);
	});

	it('should read reactions', async () => {
		const files = await loadSampleSave();
		const save = await loadHorizonSave(files);

		const player = save.players[0]!;
		const learned = getLearnedReactions(player.reactions);
		console.log(`Learned reactions: ${learned.size}`);
		console.log(`Reaction wheel: ${player.reactions.wheel.map((r) => r).join(', ')}`);
		expect(learned.size).toBeGreaterThanOrEqual(0);
	});

	it('should read achievements', async () => {
		const files = await loadSampleSave();
		const save = await loadHorizonSave(files);

		const player = save.players[0]!;
		let totalCompleted = 0;
		let totalPossible = 0;
		for (const def of ACHIEVEMENT_DEFINITIONS) {
			const entry = player.achievements[def.index]!;
			const completed = getCompletedMilestones(entry, def);
			totalCompleted += completed;
			totalPossible += def.milestoneCount;
		}
		console.log(`Achievement milestones: ${totalCompleted}/${totalPossible}`);
		expect(totalCompleted).toBeGreaterThan(0);
	});

	it('should read catalog / critterpedia data', async () => {
		const files = await loadSampleSave();
		const save = await loadHorizonSave(files);

		const player = save.players[0]!;
		const po = player.personalOffsets;
		const data = player.personal.data;

		const fish = countCatalogued(data, po.itemCollectBit, FISH_IDS);
		const bugs = countCatalogued(data, po.itemCollectBit, BUG_IDS);
		const dive = countCatalogued(data, po.itemCollectBit, DIVE_IDS);
		const art = countCatalogued(data, po.itemCollectBit, ART_IDS);
		const fossils = countCatalogued(data, po.itemCollectBit, FOSSIL_IDS);

		console.log(`Fish: ${fish.catalogued}/${fish.total}`);
		console.log(`Bugs: ${bugs.catalogued}/${bugs.total}`);
		console.log(`Sea creatures: ${dive.catalogued}/${dive.total}`);
		console.log(`Art: ${art.catalogued}/${art.total}`);
		console.log(`Fossils: ${fossils.catalogued}/${fossils.total}`);

		// A played save should have caught at least some fish/bugs
		expect(fish.catalogued + bugs.catalogued).toBeGreaterThan(0);
	});

	it('should read player storage', async () => {
		const files = await loadSampleSave();
		const save = await loadHorizonSave(files);

		const player = save.players[0]!;
		const nonEmpty = player.storage.filter((i) => i.itemId !== 0xfffe);
		console.log(`Storage items: ${nonEmpty.length}/${player.storage.length} slots used`);
	});

	it('should validate hashes', async () => {
		const files = await loadSampleSave();
		const save = await loadHorizonSave(files);

		const invalid = validateSave(save);
		console.log(`Invalid hashes: ${invalid.length}`);
		expect(invalid.length).toBe(0);
	});
});
