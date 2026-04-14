/**
 * Offset tables for main.dat across all game revisions.
 * Data-driven port of NHSE.Core MainSaveOffsets* classes.
 */

export interface MainSaveOffsets {
	animal: number;
	landMyDesign: number;
	patternsPRO: number;
	patternFlag: number;
	patternTailor: number;
	patternsEditFlagStart: number;
	patternsProEditFlagStart: number;
	weatherArea: number;
	weatherRandSeed: number;
	mainFieldStructure: number;
	eventFlagLand: number;
	fruitFlags: number;
	fieldItem: number;
	landMakingMap: number;
	outsideField: number;
	myDesignMap: number;
	playerHouseList: number;
	npcHouseList: number;
	shopKabu: number;
	museum: number;
	visitor: number;
	saveFg: number;
	specialtyFruit: number;
	sisterFruit: number;
	sisterFlower: number;
	specialtyFlower: number;
	bulletinBoard: number;
	airportThemeColor: number;
	gSaveCampSite: number;
	gSaveNpcCamp: number;
	campLastVisitTime: number;
	lostItemBox: number;
	lastSavedTime: number;
	tourWeatherArea: number;
	tourHemisphere: number;
	tourWeatherRandSeed: number;
	patternCount: number;
	fieldItemAcreWidth: number;
}

export const PLAYER_COUNT = 8;
export const VILLAGER_COUNT = 10;
export const PATTERN_TAILOR_COUNT = 8;
export const BUILDING_COUNT = 46;
export const RECYCLE_BIN_COUNT = 40;

const DESIGN_PATTERN_SIZE = 0x2a8;
const DESIGN_PATTERN_PRO_SIZE = 0x8a8;

function buildMainOffsets(p: {
	gsLandStart: number;
	animal: number;
	gsWeather: number;
	landMyDesign: number;
	patternCount: number;
	editFlagStart: number;
	eventFlagLand: number;
	gsMainFieldStart: number;
	landMakingMapRel?: number;
	mainFieldStructureRel?: number;
	outsideFieldRel?: number;
	myDesignMapRel?: number;
	playerHouseList: number;
	npcHouseList: number;
	gsShop: number;
	shopKabuRel: number;
	museum: number;
	visitor: number;
	saveFg: number;
	bulletinBoard: number;
	airportThemeColor: number;
	gsCampSite: number;
	gsLandOtherStart: number;
	lostItemBox: number;
	lastSavedTime: number;
	tourWeatherArea: number;
	fieldItemAcreWidth?: number;
}): MainSaveOffsets {
	const patternCount = p.patternCount;
	const landMyDesign = p.landMyDesign;
	const patternsPRO = landMyDesign + patternCount * DESIGN_PATTERN_SIZE;
	const patternFlag = patternsPRO + patternCount * DESIGN_PATTERN_PRO_SIZE;
	const patternTailor = patternFlag + DESIGN_PATTERN_SIZE;
	const gsMainFieldStart = p.gsMainFieldStart;
	const fieldItemAcreWidth = p.fieldItemAcreWidth ?? 7;
	const saveFg = p.saveFg;
	const specialtyFruit = saveFg + 0x900;
	const sisterFlower = saveFg + 0x924;
	const gsCampSite = p.gsCampSite;

	return {
		animal: p.animal,
		landMyDesign,
		patternsPRO,
		patternFlag,
		patternTailor,
		patternsEditFlagStart: p.editFlagStart,
		patternsProEditFlagStart: p.editFlagStart + 0x64,
		weatherArea: p.gsWeather + 0x14,
		weatherRandSeed: p.gsWeather + 0x18,
		eventFlagLand: p.eventFlagLand,
		fruitFlags: p.eventFlagLand + 246,
		fieldItem: gsMainFieldStart,
		landMakingMap: gsMainFieldStart + (p.landMakingMapRel ?? 0xaaa00),
		mainFieldStructure: gsMainFieldStart + (p.mainFieldStructureRel ?? 0xcf600),
		outsideField: gsMainFieldStart + (p.outsideFieldRel ?? 0xcf998),
		myDesignMap: gsMainFieldStart + (p.myDesignMapRel ?? 0xcfa34),
		playerHouseList: p.playerHouseList,
		npcHouseList: p.npcHouseList,
		shopKabu: p.gsShop + p.shopKabuRel,
		museum: p.museum,
		visitor: p.visitor,
		saveFg,
		specialtyFruit,
		sisterFruit: specialtyFruit + 2,
		sisterFlower,
		specialtyFlower: sisterFlower + 1,
		bulletinBoard: p.bulletinBoard,
		airportThemeColor: p.airportThemeColor,
		gSaveCampSite: gsCampSite,
		gSaveNpcCamp: gsCampSite + 4,
		campLastVisitTime: gsCampSite + 0x110,
		lostItemBox: p.lostItemBox,
		lastSavedTime: p.lastSavedTime,
		tourWeatherArea: p.tourWeatherArea,
		tourHemisphere: p.tourWeatherArea + 0x14,
		tourWeatherRandSeed: p.tourWeatherArea + 0x18,
		patternCount,
		fieldItemAcreWidth,
	};
}

const offsets10 = buildMainOffsets({
	gsLandStart: 0x108,
	animal: 0x110,
	gsWeather: 0x1d70b8,
	landMyDesign: 0x1d72f0,
	patternCount: 50,
	editFlagStart: 0x8be258,
	eventFlagLand: 0x2010fc,
	gsMainFieldStart: 0x2018fc,
	playerHouseList: 0x2dbba8,
	npcHouseList: 0x40dba8,
	gsShop: 0x40edf0,
	shopKabuRel: 0x2ad0,
	museum: 0x411b88,
	visitor: 0x414f8c,
	saveFg: 0x4151bc,
	bulletinBoard: 0x415b00,
	airportThemeColor: 0x4f6708,
	gsCampSite: 0x4f65f0,
	gsLandOtherStart: 0x4fa1e0,
	lostItemBox: 0xabc400,
	lastSavedTime: 0xb00928,
	tourWeatherArea: 0xb00778,
});

const offsets11 = buildMainOffsets({
	gsLandStart: 0x110,
	animal: 0x120,
	gsWeather: 0x1d70a8,
	landMyDesign: 0x1d7310,
	patternCount: 50,
	editFlagStart: 0x8be260,
	eventFlagLand: 0x20111c,
	gsMainFieldStart: 0x20191c,
	playerHouseList: 0x2dc348,
	npcHouseList: 0x40e348,
	gsShop: 0x40f590,
	shopKabuRel: 0x2ad0,
	museum: 0x412328,
	visitor: 0x41572c,
	saveFg: 0x41595c,
	bulletinBoard: 0x4162a0,
	airportThemeColor: 0x4f6ea8,
	gsCampSite: 0x4f6d90,
	gsLandOtherStart: 0x4faa80,
	lostItemBox: 0xabde70,
	lastSavedTime: 0xac27c8,
	tourWeatherArea: 0xac2618,
});

const offsets12 = buildMainOffsets({
	gsLandStart: 0x110,
	animal: 0x120,
	gsWeather: 0x1d70c0,
	landMyDesign: 0x1d7310,
	patternCount: 50,
	editFlagStart: 0x8be260,
	eventFlagLand: 0x20111c,
	gsMainFieldStart: 0x20191c,
	playerHouseList: 0x2dc348,
	npcHouseList: 0x40e348,
	gsShop: 0x40f590,
	shopKabuRel: 0x2ad0,
	museum: 0x4125d4,
	visitor: 0x4159d8,
	saveFg: 0x415c08,
	bulletinBoard: 0x416550,
	airportThemeColor: 0x4f7158,
	gsCampSite: 0x4f6d90,
	gsLandOtherStart: 0x4fad30,
	lostItemBox: 0xaca0a0,
	lastSavedTime: 0xace9f8,
	tourWeatherArea: 0xace848,
});

const offsets13 = buildMainOffsets({
	gsLandStart: 0x110,
	animal: 0x120,
	gsWeather: 0x1d70c0,
	landMyDesign: 0x1d7310,
	patternCount: 50,
	editFlagStart: 0x8be260,
	eventFlagLand: 0x20111c,
	gsMainFieldStart: 0x20191c,
	playerHouseList: 0x2dc348,
	npcHouseList: 0x40e348,
	gsShop: 0x40f590,
	shopKabuRel: 0x2ad0,
	museum: 0x4125d4,
	visitor: 0x4159d8,
	saveFg: 0x415c08,
	bulletinBoard: 0x416550,
	airportThemeColor: 0x4f7158,
	gsCampSite: 0x4f6d90,
	gsLandOtherStart: 0x4fad60,
	lostItemBox: 0xaca150,
	lastSavedTime: 0xaceaa8,
	tourWeatherArea: 0xace8f8,
});

const offsets14 = buildMainOffsets({
	gsLandStart: 0x110,
	animal: 0x120,
	gsWeather: 0x1d70c0,
	landMyDesign: 0x1d7310,
	patternCount: 50,
	editFlagStart: 0x8be260,
	eventFlagLand: 0x20111c,
	gsMainFieldStart: 0x20191c,
	playerHouseList: 0x2dc348,
	npcHouseList: 0x40e348,
	gsShop: 0x40f590,
	shopKabuRel: 0x2ad0,
	museum: 0x4125d4,
	visitor: 0x4159d8,
	saveFg: 0x415c08,
	bulletinBoard: 0x416550,
	airportThemeColor: 0x4f7158,
	gsCampSite: 0x4f6d90,
	gsLandOtherStart: 0x4fada0,
	lostItemBox: 0xb00c10,
	lastSavedTime: 0xb054a8,
	tourWeatherArea: 0xb052f8,
});

const offsets15 = buildMainOffsets({
	gsLandStart: 0x110,
	animal: 0x120,
	gsWeather: 0x1e24c0,
	landMyDesign: 0x1e2710,
	patternCount: 50,
	editFlagStart: 0x8be260,
	eventFlagLand: 0x20c51c,
	gsMainFieldStart: 0x20cd1c,
	playerHouseList: 0x2e7748,
	npcHouseList: 0x419748,
	gsShop: 0x41a990,
	shopKabuRel: 0x2b10,
	museum: 0x41da14,
	visitor: 0x420e18,
	saveFg: 0x421048,
	bulletinBoard: 0x421990,
	airportThemeColor: 0x502598,
	gsCampSite: 0x502480,
	gsLandOtherStart: 0x5061e0,
	lostItemBox: 0xb1bbd0,
	lastSavedTime: 0xb20468,
	tourWeatherArea: 0xb202b8,
});

const offsets16 = buildMainOffsets({
	gsLandStart: 0x110,
	animal: 0x120,
	gsWeather: 0x1e24c0,
	landMyDesign: 0x1e2710,
	patternCount: 50,
	editFlagStart: 0x8be260,
	eventFlagLand: 0x20c51c,
	gsMainFieldStart: 0x20cd1c,
	playerHouseList: 0x2e7748,
	npcHouseList: 0x419748,
	gsShop: 0x41a990,
	shopKabuRel: 0x2be0,
	museum: 0x41dae4,
	visitor: 0x420ee8,
	saveFg: 0x421118,
	bulletinBoard: 0x421a60,
	airportThemeColor: 0x502668,
	gsCampSite: 0x502480,
	gsLandOtherStart: 0x5062b0,
	lostItemBox: 0xb207a0,
	lastSavedTime: 0xb25038,
	tourWeatherArea: 0xb24e88,
});

const offsets17 = buildMainOffsets({
	gsLandStart: 0x110,
	animal: 0x120,
	gsWeather: 0x1e24c0,
	landMyDesign: 0x1e2710,
	patternCount: 50,
	editFlagStart: 0x8be260,
	eventFlagLand: 0x20a518,
	gsMainFieldStart: 0x20ad18,
	playerHouseList: 0x2e5744,
	npcHouseList: 0x417744,
	gsShop: 0x41898c,
	shopKabuRel: 0x2cb0,
	museum: 0x41bcb0,
	visitor: 0x41f0b4,
	saveFg: 0x41f2e4,
	bulletinBoard: 0x41fc28,
	airportThemeColor: 0x500830,
	gsCampSite: 0x500718,
	gsLandOtherStart: 0x504470,
	lostItemBox: 0x844af0,
	lastSavedTime: 0x849388,
	tourWeatherArea: 0x8491d8,
});

const offsets18 = offsets17; // same

const offsets19 = buildMainOffsets({
	gsLandStart: 0x110,
	animal: 0x120,
	gsWeather: 0x1e24c0,
	landMyDesign: 0x1e2710,
	patternCount: 100,
	editFlagStart: 0x8be260,
	eventFlagLand: 0x22dab8,
	gsMainFieldStart: 0x22e2b8,
	playerHouseList: 0x308ce4,
	npcHouseList: 0x43ace4,
	gsShop: 0x43bf2c,
	shopKabuRel: 0x2d40,
	museum: 0x43f2e0,
	visitor: 0x4426e4,
	saveFg: 0x442914,
	bulletinBoard: 0x443258,
	airportThemeColor: 0x523e60,
	gsCampSite: 0x523d48,
	gsLandOtherStart: 0x527aa0,
	lostItemBox: 0x868360,
	lastSavedTime: 0x86ccc0,
	tourWeatherArea: 0x86caac,
});

const offsets110 = buildMainOffsets({
	gsLandStart: 0x110,
	animal: 0x120,
	gsWeather: 0x1e24d0,
	landMyDesign: 0x1e2720,
	patternCount: 100,
	editFlagStart: 0x8be260,
	eventFlagLand: 0x22dac8,
	gsMainFieldStart: 0x22e2c8,
	playerHouseList: 0x308cf4,
	npcHouseList: 0x43acf4,
	gsShop: 0x43bf3c,
	shopKabuRel: 0x2d40,
	museum: 0x43f2f0,
	visitor: 0x4426f4,
	saveFg: 0x442924,
	bulletinBoard: 0x443268,
	airportThemeColor: 0x523e70,
	gsCampSite: 0x523d58,
	gsLandOtherStart: 0x527ab0,
	lostItemBox: 0x868370,
	lastSavedTime: 0x86ccd0,
	tourWeatherArea: 0x86cabc,
});

const offsets111 = offsets110; // same

const offsets20 = buildMainOffsets({
	gsLandStart: 0x110,
	animal: 0x120,
	gsWeather: 0x1e3700,
	landMyDesign: 0x1e3958,
	patternCount: 100,
	editFlagStart: 0x8be260,
	eventFlagLand: 0x22ec00,
	gsMainFieldStart: 0x22f400,
	playerHouseList: 0x30a7cc,
	npcHouseList: 0x44f90c,
	gsShop: 0x45b61c,
	shopKabuRel: 0x2d40,
	museum: 0x45ed54,
	visitor: 0x462158,
	saveFg: 0x462388,
	bulletinBoard: 0x462cd0,
	airportThemeColor: 0x5438d8,
	gsCampSite: 0x5437c0,
	gsLandOtherStart: 0x547520,
	lostItemBox: 0x8b9be0,
	lastSavedTime: 0x8be540,
	tourWeatherArea: 0x8be32c,
});

const offsets30 = buildMainOffsets({
	gsLandStart: 0x110,
	animal: 0x120,
	gsWeather: 0x110 + 0x1e35f0,
	landMyDesign: 0x110 + 0x1e3848,
	patternCount: 100,
	editFlagStart: 0x5b3d50 + 0x3c9640,
	eventFlagLand: 0x110 + 0x22ebf0,
	gsMainFieldStart: 0x110 + 0x22f3f0,
	landMakingMapRel: 0xdb600,
	mainFieldStructureRel: 0x100200,
	outsideFieldRel: 0x1005ac,
	myDesignMapRel: 0x100648,
	playerHouseList: 0x110 + 0x33cad0,
	npcHouseList: 0x110 + 0x481c10,
	gsShop: 0x110 + 0x48d920,
	shopKabuRel: 0x2d40,
	museum: 0x110 + 0x491110,
	visitor: 0x110 + 0x494514,
	saveFg: 0x110 + 0x494760,
	bulletinBoard: 0x110 + 0x4950a8,
	airportThemeColor: 0x110 + 0x575cb0,
	gsCampSite: 0x110 + 0x575b98,
	gsLandOtherStart: 0x5b3d50,
	lostItemBox: 0x5b3d50 + 0x3c4fc0,
	lastSavedTime: 0x5b3d50 + 0x3c9920,
	tourWeatherArea: 0x5b3d50 + 0x3c970c,
	fieldItemAcreWidth: 9,
});

/** Revision index → MainSaveOffsets */
const offsetMap: MainSaveOffsets[] = [
	offsets10,
	offsets11,
	offsets11,
	offsets11,
	offsets11,
	offsets11,
	offsets12,
	offsets12,
	offsets13,
	offsets13,
	offsets14,
	offsets14,
	offsets14,
	offsets15,
	offsets15,
	offsets16,
	offsets17,
	offsets18,
	offsets19,
	offsets110,
	offsets111,
	offsets111,
	offsets20,
	offsets20,
	offsets20,
	offsets20,
	offsets20,
	offsets20,
	offsets20,
	offsets20,
	offsets20,
	offsets30,
	offsets30,
];

export function getMainOffsets(revisionIndex: number): MainSaveOffsets {
	const o = offsetMap[revisionIndex];
	if (!o) throw new Error(`Unknown revision index: ${revisionIndex}`);
	return o;
}
