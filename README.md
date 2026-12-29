# Pro Keyz for Windows

Extract the full archive into C:\Users\WINDOWS-PC\OneDrive\Documents\ChatGPT\piano.
Back up local edits first. If an existing file is named samples, rename it to samples-old before extracting.

Open that folder in File Explorer. Type cmd in the address bar and press Enter.
With Python installed, run the following command.

    python -m http.server 8000 --bind 127.0.0.1

Open http://127.0.0.1:8000/ in Chrome or Edge. Leave the terminal open while playing.
Press Ctrl+C in the terminal to stop the server.

Choose Browse sounds to preview instruments or Connect piano to set up a MIDI keyboard.
Keep the samples and animations folders beside index.html.

## Customize your piano

- Open **Settings → Song Detective → Song list** to search by title or composer. Try the main melody at any speed or in a different key. Turn off Song Detective to silence the guesses.

- Turn on **Show note** to see the notes you play above the keys. Notes struck together share a label.
- Use **Transpose** to shift new notes up or down by up to 36 semitones (three octaves). Hold Shift while clicking − or + to move a whole octave. Tap the number to reset to zero. Show note displays the pitch you hear while the keyboard highlights the key you pressed.
- In **Settings**, turn on **Advanced range settings**. Choose both notes or enter the number of keys starting at the lowest note. B1 through C5 includes 38 keys. Turn the switch off to return to the connected piano's saved range or the standard 88 keys.
- Open **Characters** to try an animal, hats, glasses and colors. **Scene animation** controls motion and how many quick notes trigger a bigger reaction.
- Your browser remembers your choices. **Reset** under Appearance leaves the range, Show note switch, theme and instrument alone.

## Song Detective

The [source list](songs/sources.html) covers 15,000 catalog entries, including arrangements and movements. The app loads the title list on demand and the matching index on the first played note when enabled. The combined size is about 4.8 MB. No microphone, recordings or external recognition service are used.

The detector compares 12-note windows to distinctive passages sampled every four attacks, with shorter openings for three pieces. It groups chord attacks within 48 ms, takes the highest key and tries an additional line with low accompaniment filtered out. Fast passages, ornaments, alternate arrangements and mistakes can prevent matches. Guesses have a 35-second cooldown.

The generated files in songs/ ship with the site. The offline tool `node tools/build-catalog.cjs <staging-directory>` expects a curated Mutopia catalog.json with id, listing cells c and optional parts referencing numbered .mid files, O’Neill’s 1903 folk.jsonl and 1907 oneill-HEAD/1001/abc folder, Aird books 0.abc to 5.abc and Ryan files numbered from 6.abc. Source scores are excluded from the site. When rebuilding, bump the catalog version in detect.js and page asset versions in index.html together.

The expansion includes British Folk Database material under CC BY-NC 4.0. Keep the [credits](songs/sources.html) with the catalog and use it noncommercially. Expansion builds also read pages.json (a list of RISM export filenames containing records with id, composer, title, label and pae), vmp-<page>.txt manuscript files and brit.tsv (filename and pitch vector, tab-separated).

## Practice

Songs opens the practice list. Gold marks the key to play, and the Key menu shifts the physical notes by up to two octaves. The footer transpose changes sounding pitch independently. The 30–220 BPM metronome can run alone or follow the practice transport. Connect MIDI before starting practice.

For a full rebuild, pass the path to abcjs 6.5.2 dist/abcjs-basic-min.js as a second argument after the staging directory. Without it the builder should only rebuild recognition. The practice index uses 0 for recognition only, 1 for timed melody and 2 for even-beat historical openings. Each file groups up to 100 catalog rows. Triples encode onset in 24ths of a beat, MIDI key and length in the same ticks. Melodies use one line and up to 2,400 attacks. Bump the guide fetch version in practice.js when rebuilding.
