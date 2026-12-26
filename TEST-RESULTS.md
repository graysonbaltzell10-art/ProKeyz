# Pro Keyz package verification

The app was served over HTTP at a repository-style subpath (/Pro-Keyz/) and
tested in headless Chromium with real Web Audio decoding and a simulated Web
MIDI keyboard. The previous single-file build was used as the source.

| Check | Result |
|---|---|
| JavaScript syntax (all five scripts) | Pass |
| Source sample bytes preserved | Pass, 521 of 521 |
| Sound catalog and banks | Pass, 106 sound choices across 100 banks |
| Every MP3 requested and decoded | Pass, 521 of 521 |
| No audio files fetched at initial page load | Pass |
| Relative paths from repository subpath | Pass |
| MIDI connection and 61-key range calibration | Pass |
| Recalibration to 88 keys and saved range on reconnect | Pass |
| Virtual and simulated MIDI sustain pedals, independent and combined | Pass |
| Search/filter, preview and instrument switching | Pass |
| On-screen piano keyboard | Pass |
| Five backgrounds and note-driven scene effects | Pass |
| Saved character, hat, color, motion intensity, trigger and theme | Pass |
| Missing sample error, preservation of selected sound and retry | Pass |
| Unexpected browser JavaScript errors during feature tests | None |

No live GitHub deployment or physical MIDI hardware was available for this
verification. Browser-based on-device testing is still needed after publishing.
