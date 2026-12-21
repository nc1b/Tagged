# Tagged
Build a donor, follow their body after death, then move them to another country and watch the ending flip.

## Run it locally

Plain HTML, CSS and JavaScript modules, so it needs a local server (modules don't load from file://):

    python3 -m http.server 8000

Then open http://localhost:8000.

## Files

- `js/rules.js` decides where a donor goes in each country
- `js/sim.js` runs the numbers for Stage 4
- `js/guess.js` is the "guess first" widget
- `js/stage1.js` to `js/stage4.js` hold each stage's UI
- `sources.md` lists a source for every rule
