# Simulator regression checklist

Use X-Plane 12, Just Flight Warrior II, PilotsDeck 0.9.8-2026.12.02.1948, and the 15-key Stream Deck. Record the connection mode in each report. Retain the working connection settings. Start stationary on the ramp with the engine stopped and note the exact build/tag or commit tested.

| Page | Verify | Result |
| --- | --- | --- |
| Home | Battery, alternator, pump, landing and pitot: cockpit-to-deck and deck-to-cockpit | Not recorded |
| Start | Ignition positions, fuel selection, starter hold/release, parking brake and carb heat | Not recorded |
| Light/Ground | Lights, brightness, chocks, yoke, window, tablet | Not recorded |
| COM | Active/standby frequency formatting, increments, swap and monitoring | Not recorded |
| NAV | Frequencies, increments, swap and OBS | Not recorded |
| GPS | GNS 530 buttons, rotary controls and navigation | Not recorded |
| Autopilot | Verify supported modes, indications and disconnect in appropriate simulated conditions | Not recorded |
| Instruments | IAS, altitude, heading, VSI, barometer, flap and trim controls | Not recorded |
| Engine | RPM, oil temperature/pressure, fuel tank values and flow; compare units to aircraft | Not recorded |
| XPDR | Squawk formatting, digits, modes and IDENT | Not recorded |
| Tools | X-Camera, XChecklist, view commands and pause | Not recorded |
| All pages | Home/back/folder navigation; verify no duplicate actions or wrong artwork | Not recorded |

## Previously confirmed

Native comparison profile: battery switch graphics (native and Warrior), scalar and array battery values, landing light state/value, and old/new alternator arrays worked. The owner subsequently confirmed the v0.2.1 standalone profile imports and works. Individual results for all pages have not been collected.

## Bug triage

1. Record page, key, version, expected and actual behavior, and reproducible steps.
2. Distinguish command failure, bad state feedback, wrong formatting, wrong image and navigation failure.
3. Compare the DataRef in DataRefTool and check PilotsDeck Monitor; capture relevant log excerpts only. Redact private information.
4. Change a single binding or control family per branch, run static tests, and repeat the simulator test.
5. Record the result in the issue and mark fixed only after live confirmation.

Stop a starter test if release behavior is wrong; return the key to BOTH in the simulated cockpit manually. Test custom writes with the engine stopped before normal simulated flight.
