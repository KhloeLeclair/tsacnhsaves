/**
 * Achievement / Nook Miles milestone data reader.
 * Ported from NHSE.Core AchievementList, LifeSupportAchievement
 */

import { readU8, readU32LE } from '../util/binary.js';
import { GSAVE_DATE_SIZE, type GSaveDate, readGSaveDate } from './date-time.js';

export const ACHIEVEMENT_MAX_COUNT = 512;
export const ACHIEVEMENT_MILESTONES = 6;

export interface AchievementEntry {
	/** Current count/progress for this achievement. */
	count: number;
	/** Whether each milestone tier has been viewed/acknowledged. */
	read: boolean[];
	/** Date each milestone tier was reached. */
	dates: GSaveDate[];
	/** Visibility/unlock flag. */
	flag: number;
}

/**
 * Achievement list size:
 * 512 * (4 bytes count + 6 bytes read + 6*4 bytes dates + 1 byte flag)
 */
export const ACHIEVEMENT_LIST_SIZE =
	ACHIEVEMENT_MAX_COUNT *
	(4 + ACHIEVEMENT_MILESTONES + ACHIEVEMENT_MILESTONES * GSAVE_DATE_SIZE + 1);

export function readAchievements(data: Uint8Array, offset: number): AchievementEntry[] {
	const entries: AchievementEntry[] = [];

	// Layout: counts[512], read[512][6], dates[512][6], flags[512]
	const countsOffset = offset;
	const readOffset = countsOffset + ACHIEVEMENT_MAX_COUNT * 4;
	const datesOffset = readOffset + ACHIEVEMENT_MAX_COUNT * ACHIEVEMENT_MILESTONES;
	const flagsOffset =
		datesOffset + ACHIEVEMENT_MAX_COUNT * ACHIEVEMENT_MILESTONES * GSAVE_DATE_SIZE;

	for (let i = 0; i < ACHIEVEMENT_MAX_COUNT; i++) {
		const count = readU32LE(data, countsOffset + i * 4);

		const read: boolean[] = [];
		for (let m = 0; m < ACHIEVEMENT_MILESTONES; m++) {
			read.push(readU8(data, readOffset + i * ACHIEVEMENT_MILESTONES + m) !== 0);
		}

		const dates: GSaveDate[] = [];
		for (let m = 0; m < ACHIEVEMENT_MILESTONES; m++) {
			dates.push(
				readGSaveDate(
					data,
					datesOffset + (i * ACHIEVEMENT_MILESTONES + m) * GSAVE_DATE_SIZE,
				),
			);
		}

		const flag = readU8(data, flagsOffset + i);

		entries.push({ count, read, dates, flag });
	}

	return entries;
}

/** Achievement definitions for known milestones. */
export interface AchievementDefinition {
	index: number;
	name: string;
	milestoneCount: number;
	thresholds: number[];
}

/** Known achievement definitions (subset of key ones for collection tracking). */
export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
	{ index: 0x00, name: 'CatchFish', milestoneCount: 5, thresholds: [10, 100, 500, 2000, 5000] },
	{ index: 0x01, name: 'CatchInsect', milestoneCount: 5, thresholds: [10, 100, 500, 2000, 5000] },
	{
		index: 0x02,
		name: 'CatchFishContinuously',
		milestoneCount: 5,
		thresholds: [5, 10, 30, 50, 100],
	},
	{ index: 0x03, name: 'FillFishList', milestoneCount: 5, thresholds: [10, 20, 40, 60, 80] },
	{ index: 0x04, name: 'FillInsectList', milestoneCount: 5, thresholds: [10, 20, 40, 60, 80] },
	{ index: 0x05, name: 'FillShellList', milestoneCount: 1, thresholds: [0] },
	{ index: 0x06, name: 'SellKabu', milestoneCount: 5, thresholds: [1, 10, 50, 100, 150] },
	{ index: 0x07, name: 'BuyKabu', milestoneCount: 5, thresholds: [1, 10, 30, 50, 100] },
	{
		index: 0x08,
		name: 'PlantFlowerSeed',
		milestoneCount: 5,
		thresholds: [10, 50, 100, 200, 500],
	},
	{ index: 0x09, name: 'PlantFruitTrees', milestoneCount: 5, thresholds: [1, 10, 20, 50, 100] },
	{
		index: 0x0a,
		name: 'HowmuchSellKabu',
		milestoneCount: 5,
		thresholds: [1000, 10000, 100000, 1000000, 10000000],
	},
	{
		index: 0x0b,
		name: 'HowmuchBuyItem',
		milestoneCount: 5,
		thresholds: [5000, 50000, 200000, 1000000, 5000000],
	},
	{ index: 0x0c, name: 'WaterPlant', milestoneCount: 5, thresholds: [10, 50, 100, 200, 500] },
	{ index: 0x0d, name: 'CatchTrash', milestoneCount: 5, thresholds: [3, 10, 20, 50, 100] },
	{ index: 0x0e, name: 'HaveGoldTool', milestoneCount: 6, thresholds: [0] },
	{ index: 0x0f, name: 'DIY', milestoneCount: 5, thresholds: [5, 50, 200, 1000, 3000] },
	{
		index: 0x10,
		name: 'FurnitureReMakeCount',
		milestoneCount: 5,
		thresholds: [5, 20, 50, 100, 200],
	},
	{ index: 0x11, name: 'ShellFountainCount', milestoneCount: 1, thresholds: [0] },
	{
		index: 0x12,
		name: 'CatchBeachShell',
		milestoneCount: 5,
		thresholds: [10, 50, 200, 500, 1000],
	},
	{ index: 0x13, name: 'FillFossilList', milestoneCount: 5, thresholds: [5, 15, 30, 50, 73] },
	{ index: 0x14, name: 'FillMuseumFish', milestoneCount: 5, thresholds: [5, 20, 40, 60, 80] },
	{ index: 0x15, name: 'FillMuseumInsect', milestoneCount: 5, thresholds: [5, 20, 40, 60, 80] },
	{ index: 0x16, name: 'FillMuseumFossil', milestoneCount: 5, thresholds: [5, 15, 30, 50, 73] },
	{ index: 0x17, name: 'VisitorCountHouse', milestoneCount: 5, thresholds: [1, 3, 10, 20, 30] },
	{ index: 0x18, name: 'BootHouseLevel', milestoneCount: 6, thresholds: [0] },
	{
		index: 0x19,
		name: 'HouseStorageCount',
		milestoneCount: 5,
		thresholds: [50, 100, 200, 300, 500],
	},
	{
		index: 0x1a,
		name: 'PlaceFurnitureMyHouse',
		milestoneCount: 5,
		thresholds: [5, 15, 30, 100, 150],
	},
	{
		index: 0x1b,
		name: 'PlaceFurnitureOutdoors',
		milestoneCount: 5,
		thresholds: [10, 30, 100, 150, 200],
	},
	{ index: 0x1c, name: 'FillCatalog', milestoneCount: 5, thresholds: [100, 200, 300, 400, 500] },
	{ index: 0x1d, name: 'PlayerBirthday', milestoneCount: 1, thresholds: [0] },
	{ index: 0x1e, name: 'UpdateMyDesign', milestoneCount: 5, thresholds: [1, 10, 20, 30, 50] },
	{ index: 0x1f, name: 'FillReactionList', milestoneCount: 5, thresholds: [1, 10, 20, 30, 42] },
	{ index: 0x20, name: 'Fall_Pitfall', milestoneCount: 5, thresholds: [1, 3, 5, 10, 20] },
	{ index: 0x21, name: 'StungByBee', milestoneCount: 5, thresholds: [1, 3, 5, 10, 20] },
	{ index: 0x22, name: 'StungByScorpion', milestoneCount: 1, thresholds: [0] },
	{ index: 0x23, name: 'SellFruit', milestoneCount: 5, thresholds: [20, 100, 500, 2000, 5000] },
	{ index: 0x24, name: 'VisitorCountTown', milestoneCount: 5, thresholds: [1, 5, 10, 20, 30] },
	{ index: 0x25, name: 'LetterSent', milestoneCount: 5, thresholds: [5, 20, 50, 100, 200] },
	{ index: 0x26, name: 'LetterReceived', milestoneCount: 5, thresholds: [5, 20, 50, 100, 200] },
	{ index: 0x27, name: 'TalkVillager', milestoneCount: 5, thresholds: [10, 50, 200, 500, 1000] },
	{
		index: 0x28,
		name: 'SellAtShop',
		milestoneCount: 5,
		thresholds: [20, 200, 1000, 5000, 10000],
	},
	{ index: 0x29, name: 'BuyAtShop', milestoneCount: 5, thresholds: [20, 100, 500, 2000, 5000] },
	{ index: 0x2a, name: 'TreasureHunt', milestoneCount: 5, thresholds: [1, 10, 30, 50, 100] },
	{ index: 0x2b, name: 'WriteBottleLetter', milestoneCount: 5, thresholds: [1, 10, 30, 50, 100] },
	{ index: 0x2c, name: 'ReadBottleLetter', milestoneCount: 5, thresholds: [1, 10, 30, 50, 100] },
	{ index: 0x2d, name: 'Shoot', milestoneCount: 5, thresholds: [5, 20, 50, 100, 300] },
	{ index: 0x2e, name: 'TreeShakeItem', milestoneCount: 5, thresholds: [5, 20, 50, 100, 500] },
	{ index: 0x2f, name: 'ChangeClothes', milestoneCount: 5, thresholds: [10, 30, 50, 100, 200] },
	{ index: 0x30, name: 'ShopBelowPrice', milestoneCount: 5, thresholds: [10, 50, 100, 200, 500] },
	{ index: 0x31, name: 'ShopHighPrice', milestoneCount: 5, thresholds: [10, 50, 100, 200, 500] },
	{ index: 0x32, name: 'DailyLogCount', milestoneCount: 5, thresholds: [3, 10, 20, 50, 100] },
	{
		index: 0x33,
		name: 'WalkCount',
		milestoneCount: 5,
		thresholds: [5000, 50000, 200000, 500000, 1000000],
	},
	{ index: 0x34, name: 'NPC_Totakeke', milestoneCount: 5, thresholds: [1, 10, 20, 30, 50] },
	{ index: 0x35, name: 'RainbowCount', milestoneCount: 1, thresholds: [0] },
	{ index: 0x36, name: 'NPC_RollanC', milestoneCount: 5, thresholds: [1, 5, 10, 20, 30] },
	{ index: 0x37, name: 'FillRecipeList', milestoneCount: 5, thresholds: [10, 50, 100, 150, 200] },
	{
		index: 0x38,
		name: 'AchieveAppQuest_LV5',
		milestoneCount: 5,
		thresholds: [5, 20, 50, 100, 200],
	},
	{ index: 0x39, name: 'UseStarWand', milestoneCount: 1, thresholds: [0] },
	{
		index: 0x3a,
		name: 'AchieveAppQuest',
		milestoneCount: 5,
		thresholds: [5, 50, 200, 1000, 3000],
	},
	{ index: 0x3b, name: 'FenceCount', milestoneCount: 5, thresholds: [10, 50, 100, 200, 500] },
	{ index: 0x3c, name: 'SetupBridge', milestoneCount: 5, thresholds: [1, 2, 3, 5, 8] },
	{ index: 0x3d, name: 'SetupSlope', milestoneCount: 5, thresholds: [1, 2, 3, 5, 8] },
	{ index: 0x3e, name: 'SellWeed', milestoneCount: 5, thresholds: [50, 200, 1000, 2000, 3000] },
	{ index: 0x3f, name: 'DesignatedPlant', milestoneCount: 5, thresholds: [1, 10, 30, 50, 100] },
	{
		index: 0x40,
		name: 'SellShellPrice',
		milestoneCount: 5,
		thresholds: [1000, 5000, 30000, 100000, 500000],
	},
	{ index: 0x41, name: 'PullWeed', milestoneCount: 5, thresholds: [50, 200, 1000, 2000, 3000] },
	{ index: 0x42, name: 'EatFruit', milestoneCount: 5, thresholds: [1, 10, 20, 50, 100] },
	{ index: 0x43, name: 'BreakRock', milestoneCount: 5, thresholds: [1, 20, 50, 100, 200] },
	{ index: 0x44, name: 'LandMaking', milestoneCount: 5, thresholds: [1, 50, 200, 1000, 3000] },
	{ index: 0x45, name: 'PhotoStudio', milestoneCount: 5, thresholds: [1, 5, 10, 30, 100] },
	{ index: 0x46, name: 'CatchDiving', milestoneCount: 5, thresholds: [1, 10, 50, 200, 500] },
	{ index: 0x47, name: 'FillDivingList', milestoneCount: 5, thresholds: [5, 10, 20, 30, 40] },
	{ index: 0x48, name: 'FillMuseumArt', milestoneCount: 5, thresholds: [1, 5, 15, 30, 43] },
	{ index: 0x49, name: 'FillMuseumDiving', milestoneCount: 5, thresholds: [5, 10, 20, 30, 40] },
	{ index: 0x4a, name: 'DreamLuna', milestoneCount: 5, thresholds: [1, 5, 10, 20, 30] },
	{ index: 0x6b, name: 'Cooking', milestoneCount: 5, thresholds: [5, 50, 200, 500, 1000] },
	{
		index: 0x6c,
		name: 'FillCookRecipeList',
		milestoneCount: 5,
		thresholds: [10, 30, 50, 80, 100],
	},
	{ index: 0x6d, name: 'CollectGyroid', milestoneCount: 5, thresholds: [1, 20, 50, 100, 189] },
	{ index: 0x6e, name: 'DIYTrade', milestoneCount: 5, thresholds: [5, 50, 150, 300, 500] },
	{ index: 0x6f, name: 'StretchCount', milestoneCount: 5, thresholds: [1, 20, 50, 100, 200] },
	{
		index: 0x70,
		name: 'RadioGymnasticsCount',
		milestoneCount: 5,
		thresholds: [1, 10, 30, 50, 100],
	},
];

/** Look up an achievement definition by index. */
export function getAchievementDefinition(index: number): AchievementDefinition | undefined {
	return ACHIEVEMENT_DEFINITIONS.find((d) => d.index === index);
}

/** Get the completed milestone count for an achievement entry. */
export function getCompletedMilestones(
	entry: AchievementEntry,
	def: AchievementDefinition,
): number {
	let completed = 0;
	for (let i = 0; i < def.milestoneCount; i++) {
		const threshold = def.thresholds[i];
		if (threshold === undefined) break;
		if (threshold === 0) {
			// Bit-toggle milestone
			if ((entry.count & (1 << i)) !== 0) completed++;
		} else {
			if (entry.count >= threshold) completed++;
		}
	}
	return completed;
}
