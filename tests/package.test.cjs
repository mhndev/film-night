const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const read = file => fs.readFileSync('app/' + file, 'utf8');
const page = new JSDOM(read('index.html'), {runScripts:'outside-only'});
const scripts = Array.from(page.window.document.scripts, tag => tag.getAttribute('src'));
assert.deepEqual(scripts,['library.js','hls.min.js','vault.js','platform.js','adapter.js','core.js','playback.js','options.js','catalog.js','sync.js','titles.js','artwork.js','series.js','feeds.js','people.js','stars.js','actors.js','franchises.js','collection-index.js','collections.js','discovery.js','search-index.js','viewers.js','watching.js','screens.js','qr.js','together.js','launch.js']);
for (const name of scripts) new vm.Script(read(name), {filename:name});
assert(fs.readFileSync('app/hls.min.js').equals(fs.readFileSync('node_modules/hls.js/dist/hls.min.js')));
const config = new JSDOM(read('config.xml'), {contentType:'text/xml'});
assert.equal(config.window.document.documentElement.getAttribute('version'), require('../package.json').version);
const {films,shelves} = vm.runInNewContext(read('library.js')+';({films,shelves})');
for (const id of Object.values(shelves).flat()) {
 assert(films[id] && fs.existsSync('app/art/'+id+'.webp'), 'Missing poster '+id);
}
for (const id of shelves.Spotlight) assert(fs.existsSync('app/art/wide'+id+'.webp'));
for (const file of ['test.mp4','icon.png','screen.css','HLS-LICENSE.txt']) assert(fs.statSync('app/'+file).size);
page.window.close();
config.window.close();
assert(fs.readFileSync('app/mediabunny.min.js').equals(fs.readFileSync('node_modules/mediabunny/dist/bundles/mediabunny.min.cjs')));
assert(fs.readFileSync('app/MEDIABUNNY-LICENSE.txt').equals(fs.readFileSync('node_modules/mediabunny/LICENSE')));
