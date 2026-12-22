# V1.2.0 Implementation Plan
**Goal:** Fourth-stage real physics sandbox and narrative continuity.
**Architecture:** Matter.js locally embedded; independent physics, art, game UI, story and save adapters, integrated into existing story flow/GM.
**Spec:** docs/superpowers/specs/2026-12-22-mechanism-design.md
- [x] test physics: incomplete setup cannot win, valid ramp placement does, obstacle changes results, dynamic bodies reset.
- [x] implement physics.js deterministic fixed-step collision, bell goal and springs; actual tests.
- [x] implement art.js stage and tools, game.js tap/drag/rotate/play/reset, accessible interactive controls.
- [x] implement progression, old-save migration, reward, character profiles and navigation, GM sandbox.
- [x] update cache/version, voice lines; run node and browser tests, inspect artwork.
- [ ] backup reviewed candidate without publishing.
