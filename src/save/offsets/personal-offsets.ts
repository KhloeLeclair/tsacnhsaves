/**
 * Offset tables for personal.dat across all game revisions.
 * Data-driven port of NHSE.Core PersonalOffsets* classes.
 */

export interface PersonalOffsets {
	personalId: number;
	eventFlagsPlayer: number;
	eventFlagsPlayerLength: number;
	countAchievement: number;
	wallet: number;
	nowPoint: number;
	totalPoint: number;
	birthday: number;
	profileMain: number;
	profilePhoto: number;
	profileBirthday: number;
	profileFruit: number;
	profileTimestamp: number;
	profileIsMakeVillage: number;
	pockets1: number;
	pockets2: number;
	itemChest: number;
	itemChestCount: number;
	itemCollectBit: number;
	itemRemakeCollectBit: number;
	manpu: number;
	bank: number;
	recipes: number;
	maxRecipeID: number;
	pockets1Count: number;
	pockets2Count: number;
}

function buildPersonalOffsets(p: {
	playerBase: number;
	personalIdRel: number;
	eventFlagsPlayerRel: number;
	eventFlagsPlayerLength?: number;
	gSaveLifeSupportRel: number;
	birthdayRel: number;
	profileMainRel: number;
	playerOther: number;
	pockets1Rel: number;
	pockets2Offset?: number;
	walletOffset?: number;
	itemChestRel: number;
	itemChestCount?: number;
	itemCollectBitRel: number;
	itemRemakeCollectBitRel: number;
	manpuRel: number;
	bankRel: number;
	maxRecipeID: number;
}): PersonalOffsets {
	const player = p.playerBase;
	const gsLifeSupport = player + p.gSaveLifeSupportRel;
	const profileMain = player + p.profileMainRel;
	const po = p.playerOther;
	const pockets1 = po + p.pockets1Rel;
	// NHSE: Pockets2 = Pockets1 + (8 * Pockets1Count) + 0x18 = 0xB8 (20 slots)
	const pockets2 = p.pockets2Offset ?? pockets1 + 8 * 20 + 0x18;
	const wallet = p.walletOffset ?? pockets2 + 8 * 20 + 0x18;
	const bank = po + p.bankRel;

	return {
		personalId: player + p.personalIdRel,
		eventFlagsPlayer: player + p.eventFlagsPlayerRel,
		eventFlagsPlayerLength: p.eventFlagsPlayerLength ?? 0xe00,
		countAchievement: gsLifeSupport + 0xe98,
		wallet,
		nowPoint: gsLifeSupport + 0x5498,
		totalPoint: gsLifeSupport + 0x5498 + 8,
		birthday: player + p.birthdayRel,
		profileMain,
		profilePhoto: profileMain + 0x14,
		profileBirthday: profileMain + 0x23058,
		profileFruit: profileMain + 0x2305c,
		profileTimestamp: profileMain + 0x230cc,
		profileIsMakeVillage: profileMain + 0x230d0,
		pockets1,
		pockets2,
		itemChest: po + p.itemChestRel,
		itemChestCount: p.itemChestCount ?? 5000,
		itemCollectBit: po + p.itemCollectBitRel,
		itemRemakeCollectBit: po + p.itemRemakeCollectBitRel,
		manpu: po + p.manpuRel,
		bank,
		recipes: bank + 0x10,
		maxRecipeID: p.maxRecipeID,
		pockets1Count: 20,
		pockets2Count: 20,
	};
}

// 1.0.0 uses different profile offsets
function buildPersonalOffsets10(): PersonalOffsets {
	const player = 0x108;
	const gsLifeSupport = player + 0xbfd0;
	const profileMain = player + 0x11488;
	const po = 0x35bd0;
	const pockets1 = po + 0x04;
	const pockets2 = pockets1 + 8 * 20 + 0x18;
	const wallet = pockets2 + 8 * 20 + 0x18;
	const bank = po + 0x33014;

	return {
		personalId: player + 0xaf98,
		eventFlagsPlayer: player + 0xafd0,
		eventFlagsPlayerLength: 0xe00,
		countAchievement: gsLifeSupport + 0xe98,
		wallet,
		nowPoint: gsLifeSupport + 0x5498,
		totalPoint: gsLifeSupport + 0x5498 + 8,
		birthday: player + 0x11478,
		profileMain,
		profilePhoto: profileMain + 0x14,
		profileBirthday: profileMain + 0x23040,
		profileFruit: profileMain + 0x23044,
		profileTimestamp: profileMain + 0x230b4,
		profileIsMakeVillage: profileMain + 0x230b8,
		pockets1,
		pockets2,
		itemChest: po + 0x180,
		itemChestCount: 5000,
		itemCollectBit: po + 0xa04c,
		itemRemakeCollectBit: po + 0xa7a0,
		manpu: po + 0xaf70,
		bank,
		recipes: bank + 0x10,
		maxRecipeID: 0x2a0,
		pockets1Count: 20,
		pockets2Count: 20,
	};
}

const po10 = buildPersonalOffsets10();

const po11 = buildPersonalOffsets({
	playerBase: 0x110,
	personalIdRel: 0xafa8,
	eventFlagsPlayerRel: 0xafe0,
	gSaveLifeSupportRel: 0xbfe0,
	birthdayRel: 0x11488,
	profileMainRel: 0x114a0,
	playerOther: 0x35c10,
	pockets1Rel: 0x10,
	itemChestRel: 0x18c,
	itemCollectBitRel: 0xa058,
	itemRemakeCollectBitRel: 0xa7ac,
	manpuRel: 0xaf7c,
	bankRel: 0x33024,
	maxRecipeID: 0x2c8,
});

const po12 = buildPersonalOffsets({
	playerBase: 0x110,
	personalIdRel: 0xafa8,
	eventFlagsPlayerRel: 0xafe0,
	gSaveLifeSupportRel: 0xbfe0,
	birthdayRel: 0x1168c,
	profileMainRel: 0x116a0,
	playerOther: 0x35e40,
	pockets1Rel: 0x10,
	itemChestRel: 0x18c,
	itemCollectBitRel: 0xa058,
	itemRemakeCollectBitRel: 0xa7ac,
	manpuRel: 0xaf7c,
	bankRel: 0x345e4,
	maxRecipeID: 0x2da,
});

const po13 = po12; // identical

const po14 = buildPersonalOffsets({
	playerBase: 0x110,
	personalIdRel: 0xafa8,
	eventFlagsPlayerRel: 0xafe0,
	gSaveLifeSupportRel: 0xbfe0,
	birthdayRel: 0x1168c,
	profileMainRel: 0x116a0,
	playerOther: 0x35e40,
	pockets1Rel: 0x10,
	itemChestRel: 0x18c,
	itemCollectBitRel: 0xa058,
	itemRemakeCollectBitRel: 0xa7ac,
	manpuRel: 0xaf7c,
	bankRel: 0x350c4,
	maxRecipeID: 0x2da,
});

const po15 = buildPersonalOffsets({
	playerBase: 0x110,
	personalIdRel: 0xafa8,
	eventFlagsPlayerRel: 0xafe0,
	gSaveLifeSupportRel: 0xbfe0,
	birthdayRel: 0x1228c,
	profileMainRel: 0x122a0,
	playerOther: 0x36a50,
	pockets1Rel: 0x10,
	itemChestRel: 0x18c,
	itemCollectBitRel: 0xa058,
	itemRemakeCollectBitRel: 0xa7ac,
	manpuRel: 0xaf7c,
	bankRel: 0x35244,
	maxRecipeID: 0x2e1,
});

const po16 = po15; // identical

const po17 = buildPersonalOffsets({
	playerBase: 0x110,
	personalIdRel: 0xafa8,
	eventFlagsPlayerRel: 0xafe0,
	gSaveLifeSupportRel: 0xbfe0,
	birthdayRel: 0x1228c,
	profileMainRel: 0x122a0,
	playerOther: 0x36a50,
	pockets1Rel: 0x10,
	itemChestRel: 0x18c,
	itemCollectBitRel: 0xa058,
	itemRemakeCollectBitRel: 0xa7ac,
	manpuRel: 0xaf7c,
	bankRel: 0x22594,
	maxRecipeID: 0x308,
});

const po18 = po17;
const po19 = po17;
const po110 = po17;

const po111 = buildPersonalOffsets({
	playerBase: 0x110,
	personalIdRel: 0xafa8,
	eventFlagsPlayerRel: 0xafe0,
	gSaveLifeSupportRel: 0xbfe0,
	birthdayRel: 0x1228c,
	profileMainRel: 0x122a0,
	playerOther: 0x36a50,
	pockets1Rel: 0x10,
	itemChestRel: 0x18c,
	itemCollectBitRel: 0xa058,
	itemRemakeCollectBitRel: 0xa7ac,
	manpuRel: 0xaf7c,
	bankRel: 0x22594,
	maxRecipeID: 0x3d6,
});

const po20 = buildPersonalOffsets({
	playerBase: 0x110,
	personalIdRel: 0xafa8,
	eventFlagsPlayerRel: 0xafe0,
	gSaveLifeSupportRel: 0xbfe0,
	birthdayRel: 0x1228c,
	profileMainRel: 0x122a0,
	playerOther: 0x36a50,
	pockets1Rel: 0x10,
	itemChestRel: 0x18c,
	itemCollectBitRel: 0xa058,
	itemRemakeCollectBitRel: 0xa7ac,
	manpuRel: 0xaf7c,
	bankRel: 0x24afc,
	maxRecipeID: 0x430,
});

const po30 = buildPersonalOffsets({
	playerBase: 0x110,
	personalIdRel: 0xc138,
	eventFlagsPlayerRel: 0xc170,
	eventFlagsPlayerLength: 0x1000,
	gSaveLifeSupportRel: 0xd170,
	birthdayRel: 0x1341c,
	profileMainRel: 0x13430,
	playerOther: 0x37be0,
	pockets1Rel: 0x10,
	itemChestRel: 0x18c,
	itemChestCount: 9000,
	itemCollectBitRel: 0x11d58,
	itemRemakeCollectBitRel: 0x124ac,
	manpuRel: 0x12c7c,
	bankRel: 0x2d69c,
	maxRecipeID: 0x430,
});

const offsetMap: PersonalOffsets[] = [
	po10,
	po11,
	po11,
	po11,
	po11,
	po11,
	po12,
	po12,
	po13,
	po13,
	po14,
	po14,
	po14,
	po15,
	po15,
	po16,
	po17,
	po18,
	po19,
	po110,
	po111,
	po111,
	po20,
	po20,
	po20,
	po20,
	po20,
	po20,
	po20,
	po20,
	po20,
	po30,
	po30,
];

export function getPersonalOffsets(revisionIndex: number): PersonalOffsets {
	const o = offsetMap[revisionIndex];
	if (!o) throw new Error(`Unknown revision index: ${revisionIndex}`);
	return o;
}
