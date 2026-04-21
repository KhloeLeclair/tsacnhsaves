/**
 * Achievement / Nook Miles milestone data reader.
 * Ported from NHSE.Core AchievementList, LifeSupportAchievement
 */

import { readU8, readU32LE } from '../util/binary.js';
import { GSAVE_DATE_SIZE, type GSaveDate, readGSaveDate } from './date-time.js';

export const ACHIEVEMENT_MAX_COUNT = 512;
export const ACHIEVEMENT_MILESTONES = 6;

export interface AchievementEntry {
	/** Current count/progress for this achievement. For bit-toggle milestones, each bit represents one tier. */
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

/**
 * Achievement definition.
 *
 * Mirrors NHSE.Core LifeSupportAchievement per-slot semantics: each entry in
 * `thresholds` (length `milestoneCount`) is either a positive integer (the tier
 * is satisfied when `count >= threshold`) or `0` (the tier is a bit-toggle —
 * satisfied when bit `i` of `count` is set).
 *
 * In practice all in-game achievements are either all-counter or all-bitfield,
 * but the per-slot model matches NHSE and handles any future mixed case.
 */
export interface AchievementDefinition {
	index: number;
	name: string;
	milestoneCount: number;
	thresholds: number[];
}

/**
 * Achievement definitions ported from
 * NHSE.Core/Structures/Records/LifeSupportAchievement.cs (LifeSupportAchievement.List).
 *
 * Gaps in the index space match NHSE exactly — those slots are unused by the
 * game. 6-/4-/3-/2-tier all-zero entries are bit-toggle achievements (PlantFruit,
 * CollectGoldTool, AttendFishingConvention, AttendInsectConvention, ChangeSymbol,
 * ModifyIsland).
 */
export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
	{ index: 0x00, name: 'CatchFish', milestoneCount: 5, thresholds: [10, 100, 500, 2000, 5000] },
	{ index: 0x01, name: 'CatchInsect', milestoneCount: 5, thresholds: [10, 100, 500, 2000, 5000] },
	{ index: 0x02, name: 'CatchFishContinuously', milestoneCount: 3, thresholds: [10, 50, 100] },
	{ index: 0x03, name: 'FillFishList', milestoneCount: 5, thresholds: [10, 20, 40, 60, 80] },
	{ index: 0x04, name: 'FillInsectList', milestoneCount: 5, thresholds: [10, 20, 40, 60, 80] },
	{ index: 0x05, name: 'ShootDownBalloon', milestoneCount: 5, thresholds: [5, 20, 50, 100, 300] },
	{ index: 0x06, name: 'PlantFlowerSeed', milestoneCount: 5, thresholds: [10, 50, 100, 200, 300] },
	{ index: 0x07, name: 'PlantFruit', milestoneCount: 6, thresholds: [0, 0, 0, 0, 0, 0] },
	{ index: 0x08, name: 'PlantTreeSeedling', milestoneCount: 3, thresholds: [5, 10, 30] },
	{ index: 0x09, name: 'BuyKabu', milestoneCount: 1, thresholds: [1] },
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
		thresholds: [5000, 50000, 500000, 2000000, 5000000],
	},
	{ index: 0x0c, name: 'BuyItemRcm', milestoneCount: 1, thresholds: [1] },
	{ index: 0x0d, name: 'SellItemRcm', milestoneCount: 1, thresholds: [1] },
	{ index: 0x0e, name: 'RemakeFurniture', milestoneCount: 5, thresholds: [5, 20, 50, 100, 200] },
	{ index: 0x0f, name: 'FillCatalog', milestoneCount: 5, thresholds: [100, 200, 300, 400, 500] },
	{ index: 0x10, name: 'BuyItemCatalog', milestoneCount: 5, thresholds: [1, 20, 50, 100, 200] },
	{ index: 0x11, name: 'GotoTotakekeShow', milestoneCount: 5, thresholds: [1, 10, 30, 60, 100] },
	{ index: 0x12, name: 'VisitAnotherIsland', milestoneCount: 3, thresholds: [1, 5, 10] },
	{ index: 0x13, name: 'InviteFriend', milestoneCount: 3, thresholds: [1, 5, 10] },
	{ index: 0x15, name: 'DayPlayed', milestoneCount: 5, thresholds: [3, 20, 50, 100, 300] },
	{ index: 0x17, name: 'WaterPlant', milestoneCount: 5, thresholds: [10, 50, 100, 500, 1000] },
	{ index: 0x18, name: 'BeStungbyWasp', milestoneCount: 1, thresholds: [1] },
	{ index: 0x19, name: 'CatchSeminonukegara', milestoneCount: 1, thresholds: [1] },
	{ index: 0x1a, name: 'CatchNomi', milestoneCount: 3, thresholds: [1, 5, 10] },
	{ index: 0x1b, name: 'BeStungbyPoisonousInsect', milestoneCount: 1, thresholds: [1] },
	{ index: 0x1f, name: 'FillReactionList', milestoneCount: 5, thresholds: [1, 10, 20, 30, 42] },
	{ index: 0x20, name: 'CatchTrash', milestoneCount: 3, thresholds: [3, 10, 20] },
	{ index: 0x21, name: 'PayImmigrationCost', milestoneCount: 1, thresholds: [1] },
	{ index: 0x22, name: 'RepayLoan', milestoneCount: 1, thresholds: [1] },
	{ index: 0x23, name: 'UseMydesign', milestoneCount: 1, thresholds: [1] },
	{ index: 0x24, name: 'UseMydesignPRO', milestoneCount: 1, thresholds: [1] },
	{ index: 0x25, name: 'SellWeed', milestoneCount: 5, thresholds: [50, 200, 1000, 2000, 3000] },
	{ index: 0x27, name: 'CollectGoldTool', milestoneCount: 6, thresholds: [0, 0, 0, 0, 0, 0] },
	{ index: 0x28, name: 'GetSRankonHHA', milestoneCount: 1, thresholds: [1] },
	{ index: 0x29, name: 'AttendFishingConvention', milestoneCount: 4, thresholds: [0, 0, 0, 0] },
	{ index: 0x2a, name: 'AttendInsectConvention', milestoneCount: 4, thresholds: [0, 0, 0, 0] },
	{ index: 0x2b, name: 'HelpGul', milestoneCount: 3, thresholds: [1, 10, 20] },
	{ index: 0x2c, name: 'HelpGst', milestoneCount: 3, thresholds: [1, 10, 20] },
	{ index: 0x2d, name: 'MakePerfectSnowball', milestoneCount: 3, thresholds: [1, 10, 20] },
	{ index: 0x2e, name: 'ReachMyBirthday', milestoneCount: 1, thresholds: [1] },
	{ index: 0x2f, name: 'CelebrateVillagersBithday', milestoneCount: 3, thresholds: [1, 10, 20] },
	{ index: 0x30, name: 'AttendCountdownParty', milestoneCount: 1, thresholds: [1] },
	{ index: 0x31, name: 'BreakTool', milestoneCount: 5, thresholds: [1, 20, 50, 100, 200] },
	{ index: 0x32, name: 'SendLetter', milestoneCount: 5, thresholds: [5, 20, 50, 100, 200] },
	{ index: 0x33, name: 'MakePitfall', milestoneCount: 1, thresholds: [1] },
	{ index: 0x34, name: 'FallintoPitfall', milestoneCount: 1, thresholds: [1] },
	{ index: 0x35, name: 'ImmigratetoIsland', milestoneCount: 1, thresholds: [1] },
	{ index: 0x36, name: 'BeFriendwithVillager', milestoneCount: 3, thresholds: [1, 2, 3] },
	{ index: 0x37, name: 'FillRecipeList', milestoneCount: 5, thresholds: [10, 50, 100, 150, 200] },
	{ index: 0x38, name: 'BootPhone', milestoneCount: 1, thresholds: [1000] },
	{ index: 0x39, name: 'StrikeRock8Times', milestoneCount: 1, thresholds: [1] },
	{
		index: 0x3a,
		name: 'AchieveAppQuest',
		milestoneCount: 5,
		thresholds: [5, 50, 200, 1000, 3000],
	},
	{
		index: 0x3b,
		name: 'AchieveVillagersQuest',
		milestoneCount: 5,
		thresholds: [1, 10, 50, 100, 300],
	},
	{ index: 0x3c, name: 'DigBell', milestoneCount: 1, thresholds: [1] },
	{ index: 0x3d, name: 'DigFossil', milestoneCount: 1, thresholds: [1] },
	{ index: 0x3e, name: 'JudgeFossil', milestoneCount: 5, thresholds: [5, 30, 100, 300, 500] },
	{ index: 0x3f, name: 'DigShell', milestoneCount: 5, thresholds: [5, 20, 50, 100, 200] },
	{ index: 0x40, name: 'PutFurnitureOutside', milestoneCount: 1, thresholds: [10] },
	{ index: 0x43, name: 'StrikeWood', milestoneCount: 5, thresholds: [20, 100, 500, 2000, 5000] },
	{ index: 0x44, name: 'GreetAllVillager', milestoneCount: 5, thresholds: [1, 10, 20, 30, 50] },
	{ index: 0x45, name: 'SellShell', milestoneCount: 5, thresholds: [10, 50, 200, 500, 1000] },
	{ index: 0x46, name: 'SellFruit', milestoneCount: 5, thresholds: [20, 100, 500, 1000, 3000] },
	{ index: 0x47, name: 'CatchBeeContinuously', milestoneCount: 1, thresholds: [1] },
	{ index: 0x48, name: 'DIYTool', milestoneCount: 5, thresholds: [5, 50, 200, 1000, 3000] },
	{ index: 0x49, name: 'DIYFurniture', milestoneCount: 5, thresholds: [5, 50, 200, 1000, 3000] },
	{ index: 0x4b, name: 'TakePicture', milestoneCount: 1, thresholds: [1] },
	{ index: 0x4c, name: 'BootPhoneBeginner', milestoneCount: 1, thresholds: [10] },
	{ index: 0x4d, name: 'HouseStorageItem', milestoneCount: 5, thresholds: [20, 50, 100, 200, 300] },
	{
		index: 0x4e,
		name: 'PlaceFurnitureMyHouse',
		milestoneCount: 5,
		thresholds: [5, 15, 30, 100, 150],
	},
	{
		index: 0x4f,
		name: 'FallFurnitureLeaf',
		milestoneCount: 5,
		thresholds: [1, 10, 20, 50, 100],
	},
	{ index: 0x50, name: 'DropPresentinWater', milestoneCount: 1, thresholds: [1] },
	{ index: 0x51, name: 'ReformMyHome', milestoneCount: 3, thresholds: [1, 3, 5] },
	{ index: 0x52, name: 'ExtendMyHome', milestoneCount: 5, thresholds: [1, 2, 5, 6, 7] },
	{ index: 0x53, name: 'PostMessageBoard', milestoneCount: 1, thresholds: [1] },
	{ index: 0x54, name: 'UseCloset', milestoneCount: 1, thresholds: [1] },
	{ index: 0x55, name: 'PrayShootingStar', milestoneCount: 3, thresholds: [1, 30, 200] },
	{ index: 0x56, name: 'ChangeSymbol', milestoneCount: 2, thresholds: [0, 0] },
	{ index: 0x57, name: 'UpdatePassport', milestoneCount: 1, thresholds: [1] },
	{ index: 0x58, name: 'ModifyIsland', milestoneCount: 3, thresholds: [0, 0, 0] },
	{ index: 0x59, name: 'BuildFence', milestoneCount: 1, thresholds: [20] },
	{ index: 0x5a, name: 'DonateFake', milestoneCount: 1, thresholds: [1] },
	{ index: 0x5b, name: 'BuyatTsunekichiShop', milestoneCount: 3, thresholds: [1, 10, 20] },
	{ index: 0x5c, name: 'PlantBushSeedling', milestoneCount: 3, thresholds: [1, 5, 20] },
	{ index: 0x5f, name: 'FillSeafoodList', milestoneCount: 5, thresholds: [5, 10, 20, 30, 40] },
	{ index: 0x60, name: 'GiveScallopsToSeo', milestoneCount: 3, thresholds: [1, 10, 20] },
	{ index: 0x62, name: 'CatchSeafood', milestoneCount: 5, thresholds: [5, 50, 250, 1000, 2500] },
	{
		index: 0x64,
		name: 'PlantVegetableSeedling',
		milestoneCount: 5,
		thresholds: [5, 20, 50, 100, 200],
	},
	{
		index: 0x66,
		name: 'HarvestVegetable',
		milestoneCount: 5,
		thresholds: [10, 50, 150, 500, 1000],
	},
	{ index: 0x67, name: 'VisitKappeiTour', milestoneCount: 5, thresholds: [3, 10, 20, 30, 50] },
	{ index: 0x68, name: 'FillGyroidList', milestoneCount: 3, thresholds: [5, 15, 20] },
	{ index: 0x69, name: 'FillCookingList', milestoneCount: 3, thresholds: [10, 30, 50] },
	{ index: 0x6a, name: 'DigGyroid', milestoneCount: 1, thresholds: [1] },
	{ index: 0x6b, name: 'CookFood', milestoneCount: 5, thresholds: [5, 30, 100, 300, 500] },
	{ index: 0x6c, name: 'DrinkCoffee', milestoneCount: 5, thresholds: [5, 10, 20, 30, 50] },
	{
		index: 0x6d,
		name: 'JoinRadioGymnastics',
		milestoneCount: 5,
		thresholds: [3, 10, 20, 30, 50],
	},
	{ index: 0x6e, name: 'DIYTrade', milestoneCount: 5, thresholds: [5, 50, 150, 300, 500] },
	{ index: 0x6f, name: 'GuideNoRoomNPC', milestoneCount: 3, thresholds: [1, 5, 10] },
	{ index: 0x70, name: 'CoordinateHotelRoom', milestoneCount: 3, thresholds: [1, 5, 20] },
];

/** Look up an achievement definition by index. */
export function getAchievementDefinition(index: number): AchievementDefinition | undefined {
	return ACHIEVEMENT_DEFINITIONS.find((d) => d.index === index);
}

/**
 * Returns true if milestone tier `tierIndex` (0-based) is satisfied by `count`.
 *
 * Mirrors NHSE.Core LifeSupportAchievement.GetIsSatisfied: a positive threshold
 * uses `count >= threshold`; a 0 threshold is a bit-toggle test on bit `tierIndex`.
 */
export function isMilestoneSatisfied(
	count: number,
	threshold: number,
	tierIndex: number,
): boolean {
	if (threshold > 0) return count >= threshold;
	return ((count >>> tierIndex) & 1) !== 0;
}

/**
 * Returns the 1-based tier numbers that are satisfied for `entry` under `def`.
 *
 * Preferred over {@link getCompletedMilestones} when callers need the explicit
 * list of completed tiers (e.g. to render tier dots or persist per-tier state).
 */
export function getSatisfiedTiers(
	entry: AchievementEntry,
	def: AchievementDefinition,
): number[] {
	const tiers: number[] = [];
	for (let i = 0; i < def.milestoneCount; i++) {
		const threshold = def.thresholds[i] ?? 0;
		if (isMilestoneSatisfied(entry.count, threshold, i)) tiers.push(i + 1);
	}
	return tiers;
}

/** Get the completed milestone count for an achievement entry. */
export function getCompletedMilestones(
	entry: AchievementEntry,
	def: AchievementDefinition,
): number {
	let completed = 0;
	for (let i = 0; i < def.milestoneCount; i++) {
		const threshold = def.thresholds[i] ?? 0;
		if (isMilestoneSatisfied(entry.count, threshold, i)) completed++;
	}
	return completed;
}
