# Just Flight PA-28-161 Warrior II — v0.2 beta
15-key Stream Deck; PilotsDeck 0.9.8 build 2026.12.02.1948; X-Plane 12.

## Install
Back up v0.1. Import the .ppp via PilotsDeck Profile Manager (same method as v0.1), select the 15-key device and then the profile named Just Flight Warrior II - XP12 - 15 Key v0.2. It has new profile/page/action identifiers so it can coexist with v0.1. If automatic switching selects v0.1, change the mapping or manually select v0.2. Retain your currently working connector settings. Do not uninstall v0.1 until v0.2 is tested.

## What changed
All PilotsDeck actions were reconstructed from the native v11 working C172 comparison/test configuration, preserving the prior artwork and layout. Battery and landing light use the tested scalar bindings; alternator uses the tested older array binding. Other arrays remain where appropriate. Dynamic actions use native state fields, and read-only value actions use the native Display Value structure (type 3, no command address). Removed Stream Deck static image overrides on PilotsDeck actions; graphics are drawn by PilotsDeck. Native command-once configuration for command buttons; dataref writes retain the previous v0.1 action type and write semantics. COM frequency displays now use 8.33-capable kHz datarefs scaled by 0.001; NAV uses 10 kHz datarefs scaled by 0.01. The original graphics and page navigation are preserved.

## Live test order (on ramp, X-Plane only)
1. Toggle battery, alternator, landing, fuel pump and pitot heat in cockpit and from deck; compare graphics.
2. ENGINE: check tank quantities and RPM; INSTRUMENTS: altitude, heading, barometer. COM/NAV: verify full frequency and digits against cockpit.
3. Test GPS, autopilot, transponder and tools. Test custom writes and ignition with engine stopped first; if starter fails to release immediately return it manually to BOTH. Fuel positions are numeric pending verification. Custom writes, mode values, radio scaling, and hold behavior are not confirmed live. Do not navigate away while holding a key.

## Validation limits
All command names and DataRef base names checked against supplied runtime exports. Native schema, page IDs, graphics and package ZIP integrity checked. Only the comparison profile's tested buttons are confirmed live; v0.2 has not itself been imported/tested here. No extra scripts or virtual joystick required. No aircraft files redistributed.
