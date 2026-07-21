const fs = require('fs');
const path = require('path');

const dir = 'c:/Users/User/Desktop/Gemini/Game';

// Read all files
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf-8');
const css = fs.readFileSync(path.join(dir, 'css/styles.css'), 'utf-8');
const jsSounds = fs.readFileSync(path.join(dir, 'js/sounds.js'), 'utf-8');
const jsCamera = fs.readFileSync(path.join(dir, 'js/camera.js'), 'utf-8');
const jsHistory = fs.readFileSync(path.join(dir, 'js/history.js'), 'utf-8');
const jsTracker = fs.readFileSync(path.join(dir, 'js/hand-tracker.js'), 'utf-8');
const jsGame = fs.readFileSync(path.join(dir, 'js/game.js'), 'utf-8');
const jsApp = fs.readFileSync(path.join(dir, 'js/app.js'), 'utf-8');

// Process JS
const stripExports = (code) => code.replace(/export class /g, 'class ');
let combinedJs = [
  stripExports(jsSounds),
  stripExports(jsCamera),
  stripExports(jsHistory),
  stripExports(jsTracker),
  stripExports(jsGame),
  jsApp.replace(/import .* from .*;/g, '')
].join('\n\n// ============================================\n\n');

// Inject CSS
let newHtml = html.replace('<link rel="stylesheet" href="css/styles.css">', '<style>\n' + css + '\n</style>');

// Inject JS
newHtml = newHtml.replace('<script type="module" src="js/app.js"></script>', '<script>\n' + combinedJs + '\n</script>');

// Save to bundle.js to keep in sync
fs.writeFileSync(path.join(dir, 'js/bundle.js'), combinedJs);

// Save to single.html
fs.writeFileSync(path.join(dir, 'single.html'), newHtml);
console.log('Successfully created single.html!');
