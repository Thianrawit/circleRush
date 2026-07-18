const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('css/styles.css', 'utf8');
const js = fs.readFileSync('js/bundle.js', 'utf8');

html = html.replace('<link rel="stylesheet" href="css/styles.css">', `<style>\n${css}\n</style>`);
html = html.replace('<script type="module" src="js/app.js"></script>', `<script>\n${js}\n</script>`);

fs.writeFileSync('single.html', html);
console.log('Successfully created single.html');
