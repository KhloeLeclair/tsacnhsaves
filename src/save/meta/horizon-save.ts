/**
 * Top-level save file loader for Animal Crossing: New Horizons.
 * Ported from NHSE.Core HorizonSave
 */

import { readEncryptedInt32 } from '../../encryption/encrypted-int32.js';
import { type AchievementEntry, readAchievements } from '../../structures/achievements.js';
import { type Building, readBuildings } from '../../structures/building.js';
import { type GSaveTime, readGSaveTime } from '../../structures/date-time.js';
import type { AirportColor, Hemisphere } from '../../structures/enums.js';
import { type Item, readItemArray } from '../../structures/item.js';
import { type MuseumData, readMuseum } from '../../structures/museum.js';
import { type ReactionData, readReactionsForRevision } from '../../structures/reactions.js';
import { type RecipeBookData, readRecipeBook } from '../../structures/recipe-book.js';
import { readTurnipStonk, type TurnipStonk } from '../../structures/turnips.js';
import { getVillagerSize, readVillager, type VillagerData } from '../../structures/villager.js';
import { readString } from '../../util/binary.js';
import {
	BUILDING_COUNT,
	getMainOffsets,
	type MainSaveOffsets,
	VILLAGER_COUNT,
} from '../offsets/main-offsets.js';
import { getPersonalOffsets, type PersonalOffsets } from '../offsets/personal-offsets.js';
import { type DecryptedFilePair, getInvalidHashes, loadFilePair } from './encrypted-file-pair.js';
import { getKnownRevisionIndex, getVersionString } from './revision-checker.js';

export interface PlayerData {
	personal: DecryptedFilePair;
	personalOffsets: PersonalOffsets;
	playerName: string;
	townName: string;
	wallet: number;
	bank: number;
	nookMiles: number;
	totalNookMiles: number;
	pocket: Item[];
	bag: Item[];
	storage: Item[];
	recipes: RecipeBookData;
	reactions: ReactionData;
	achievements: AchievementEntry[];
}

export interface HorizonSaveData {
	main: DecryptedFilePair;
	mainOffsets: MainSaveOffsets;
	players: PlayerData[];
	revisionIndex: number;
	versionString: string;
	museum: MuseumData;
	villagers: VillagerData[];
	buildings: Building[];
	turnips: TurnipStonk;
	hemisphere: Hemisphere;
	airportColor: AirportColor;
	lastSaved: GSaveTime;
}

/**
 * Loads a complete ACNH save from a flat file map.
 *
 * @param files Map of relative path → file contents.
 *   For a typical save folder, keys would be like:
 *   "main.dat", "mainHeader.dat",
 *   "Villager0/personal.dat", "Villager0/personalHeader.dat", etc.
 */
export async function loadHorizonSave(files: Map<string, Uint8Array>): Promise<HorizonSaveData> {
	// Load and decrypt main save
	const main = await loadFilePair(files, 'main');
	const rev = getKnownRevisionIndex(main.info);
	if (rev < 0) {
		throw new Error(
			`Unknown save revision: major=0x${main.info.major.toString(16)}, minor=0x${main.info.minor.toString(16)}, saveRev=${main.info.saveRevision}`,
		);
	}

	const mainOffsets = getMainOffsets(rev);
	const versionString = getVersionString(rev);
	const mainData = main.data;

	// Read island-wide data from main save
	const museum = readMuseum(mainData, mainOffsets.museum);
	const hemisphere = mainData[mainOffsets.weatherArea]! as Hemisphere;
	const airportColor = mainData[mainOffsets.airportThemeColor]! as AirportColor;
	const lastSaved = readGSaveTime(mainData, mainOffsets.lastSavedTime);

	// Read villagers
	const villagerSize = getVillagerSize(rev);
	const villagers: VillagerData[] = [];
	for (let i = 0; i < VILLAGER_COUNT; i++) {
		villagers.push(readVillager(mainData, mainOffsets.animal + i * villagerSize, rev));
	}

	// Read buildings
	const buildings = readBuildings(mainData, mainOffsets.mainFieldStructure, BUILDING_COUNT);

	// Read turnip (Stalk Market) data
	const turnips = readTurnipStonk(mainData, mainOffsets.shopKabu);

	// Load players (Villager0-7)
	const players: PlayerData[] = [];
	for (let i = 0; i < 8; i++) {
		const villagerDir = `Villager${i}`;
		const personalHeaderPath = `${villagerDir}/personalHeader.dat`;
		if (!files.has(personalHeaderPath)) continue;

		const personal = await loadFilePair(files, 'personal', villagerDir);
		const po = getPersonalOffsets(rev);
		const pData = personal.data;

		const playerName = readString(pData, po.personalId + 0x20, 10);
		const townName = readString(pData, po.personalId + 0x04, 10);

		// Read encrypted values
		const personalView = new DataView(pData.buffer, pData.byteOffset, pData.byteLength);
		const wallet = readEncryptedInt32(personalView, po.wallet).value;
		const bank = readEncryptedInt32(personalView, po.bank).value;
		const nookMiles = readEncryptedInt32(personalView, po.nowPoint).value;
		const totalNookMiles = readEncryptedInt32(personalView, po.totalPoint).value;

		// Read inventory
		const pocket = readItemArray(pData, po.pockets2, po.pockets2Count);
		const bag = readItemArray(pData, po.pockets1, po.pockets1Count);
		const storage = readItemArray(pData, po.itemChest, po.itemChestCount);

		// Read collections
		const recipes = readRecipeBook(pData, po.recipes);
		const reactions = readReactionsForRevision(pData, po.manpu, rev);
		const achievements = readAchievements(pData, po.countAchievement);

		players.push({
			personal,
			personalOffsets: po,
			playerName,
			townName,
			wallet,
			bank,
			nookMiles,
			totalNookMiles,
			pocket,
			bag,
			storage,
			recipes,
			reactions,
			achievements,
		});
	}

	return {
		main,
		mainOffsets,
		players,
		revisionIndex: rev,
		versionString,
		museum,
		villagers,
		buildings,
		turnips,
		hemisphere,
		airportColor,
		lastSaved,
	};
}

/**
 * Validates all hashes in the save data.
 * Returns an empty array if all hashes are valid.
 */
export function validateSave(save: HorizonSaveData): Array<{ file: string; hashOffset: number }> {
	const issues: Array<{ file: string; hashOffset: number }> = [];
	for (const h of getInvalidHashes(save.main)) {
		issues.push({ file: 'main.dat', hashOffset: h.hashOffset });
	}
	for (const player of save.players) {
		for (const h of getInvalidHashes(player.personal)) {
			issues.push({ file: `${player.playerName}/personal.dat`, hashOffset: h.hashOffset });
		}
	}
	return issues;
}
