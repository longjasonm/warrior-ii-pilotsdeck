# Warrior II button artwork maker

Double-click `index.html` in Windows File Explorer. The page runs locally in your browser without npm, a server or internet access. Enter a label and a lowercase filename slug, choose the switch, command, navigation or empty frame style, and save each PNG. Check Blank label to use the existing switch or command art without lettering. The individual blank PNGs are also provided for editing in any graphics editor. All artwork is 144 × 144; the existing switch bodies and borders are reused, while browser text may vary slightly by platform.

For a switch named `red_flashlight`, save the three `switch_red_flashlight_{off,on,unknown}.png` images to the **live** PilotsDeck `Images/WarriorII` directory (not the Stream Deck profile's image directory). In Stream Deck, duplicate a working Dynamic Button and change its binding and image settings. For a binary DataRef, use 0 for off and 1 for on; the unknown artwork is optional if supported by your action. Test both directions in X-Plane. This tool does not create or change simulator bindings.

Export the profile and run the importer with your live WarriorII image folder:

```powershell
npm run import -- "./imports/Warrior.streamDeckProfile" --assets "C:/path/to/Images/WarriorII"
npm run import -- "./imports/Warrior.streamDeckProfile" --assets "C:/path/to/Images/WarriorII" --apply
npm test
```

If the binding is not in the verified catalog, also provide the relevant DataRefTool export with `--datarefs` or `--commands` as documented in the main README. Review the resulting source diff before committing. Do not commit sample artwork unless it is actually used by the profile.
