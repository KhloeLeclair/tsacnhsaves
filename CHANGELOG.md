# Changelog

## [0.2.0] - 2026-04-21

### Fixed

- `ACHIEVEMENT_DEFINITIONS` was a misaligned, hand-authored list that did not
  reflect NHSE.Core's `LifeSupportAchievement.List`. Indices, names, milestone
  counts, and thresholds were all wrong for most entries, and bit-toggle
  achievements (PlantFruit, CollectGoldTool, AttendFishingConvention,
  AttendInsectConvention, ChangeSymbol, ModifyIsland) were either missing or
  stored with a placeholder `thresholds: [0]` that caused
  `getCompletedMilestones` to bail out after the first tier. The table is now
  a faithful port of `NHSE.Core/Structures/Records/LifeSupportAchievement.cs`.

### Changed

- `AchievementDefinition.thresholds` is now always length `milestoneCount`. A
  `0` at slot `i` means "tier `i` is a bit-toggle on bit `i` of `count`",
  matching NHSE's per-slot `GetIsSatisfied` semantics. The placeholder
  `[0]`-with-larger-`milestoneCount` shape is gone.

### Added

- `isMilestoneSatisfied(count, threshold, tierIndex)` — direct port of NHSE's
  `LifeSupportAchievement.GetIsSatisfied`.
- `getSatisfiedTiers(entry, def): number[]` — returns the 1-based tier numbers
  satisfied by `entry.count`, using per-slot logic. Preferred over
  `getCompletedMilestones` when callers need the explicit list of completed
  tiers rather than just a count.

## [0.1.0] - 2025-04-13

### Added

- Initial release. TypeScript port of NHSE.Core for reading Animal Crossing:
  New Horizons save files.
