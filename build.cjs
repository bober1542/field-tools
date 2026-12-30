'use strict';
// Optional, dependency-free single-file build for offline demos.
const fs = require('node:fs');
const path = require('node:path');
const app = ['.', './dist', '../field-tools/dist']
  .map(dir => path.resolve(__dirname, dir))
  .find(dir => fs.existsSync(path.join(dir, 'match.js')));
const read = name => fs.readFileSync(path.join(app, name), 'utf8');
const inline = name => '<script>\n' + read(name).replace(/<\/script/gi,'<\\/script') + '\n</script>';
const html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>\n'+read('style.css')+'\n</style>')
  .replace(/<script defer src="(?:match|ui)\.js"><\/script>/g, '')
  .replace('</body>', () => inline('match.js') + '\n' + inline('ui.js') + '\n</body>');
if (html.includes('<script defer') || !html.includes('<style>') || !html.includes('window.catalogMatch'))
  throw Error('Could not inline the local assets');
const out = path.join(__dirname, 'Catalog-Match.html');
fs.writeFileSync(out, html, 'utf8');
console.log(path.basename(out), fs.statSync(out).size, 'bytes');
