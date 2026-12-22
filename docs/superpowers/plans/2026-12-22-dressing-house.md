# Implementation plan V1.1.0
- [x] Write regression assertions for role slots/legacy saves/GM and house route.
- [x] Build reusable avatar data/art, preserve all old rendering and equipment; new clothing and hair silhouettes, basic boy/girl presets, accessible pictogram categories.
- [x] Implement scene-integrated home/first chapter house door, illustrated interior/mirror, selectable clothing and body parts; return to prior scene without losing progress. Remove wardrobe from parent settings.
- [x] GM all inventory and independent sandbox: namespace persistence, jump levels, rewards, collection, audio/effects, reset sandbox only.
- [x] Adjust gendered cues when boy, generate matching voice prompts; verify all source, legacy saves, first 3 levels and UI on desktop/mobile; inspect rendered assets, provide screenshots.
- [x] Package candidate; wait separate release approval.

Verification record: old costume saves migrate with default existing girl appearance. Nine independent equipment/identity categories, 43 items; eight hairstyles, four natural skin tones, three faces/eyes/mouths. Fresh boy/girl presets are freely mixable with all old and new fashion. First village room entrance, mirror, rack, shoe cupboard, vanity and exit implemented. GM all item categories, read-only mix, flower previews, sessionStorage-only sandbox with independent jump, reward, discover, voice and sound tests. Real Chromium at 1440x850, 844x390, 667x260 verified first house, avatar changes, persisted appearance, GM all slots, sandbox unlock/jump/exit and real save unchanged. Prior 3 level and mobile layout suites verified; eight original A-voice clips added for neutral references and room. No fourth level or career uniform changes.
