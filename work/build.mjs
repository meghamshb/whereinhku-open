import {build} from 'esbuild';
import {branches,twigLinks} from './src/precinct/branches.js';
import {contactSource,contactVersion} from './scripts/mobile-contact.mjs';
import {readFileSync as read, writeFileSync as write,mkdirSync,copyFileSync as copy,readdirSync,existsSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const root='../outputs/HKU Atlas';
mkdirSync(root+'/scenes',{recursive:true});
copy('src/launch.html',root+'/Start-whereinhku.html');
// Refresh the existing offline shortcut in older checkouts as well.
if(existsSync(root+'/Start-Atlas.html'))copy('src/launch.html',root+'/Start-Atlas.html');
// A single GLB with its textures embedded, usable from a file URL too.
const specimens=gzipSync(read('studio/Campus trees.glb'),{level:9});
write(root+'/scenes/crowns.js','HKUload("crowns",'+JSON.stringify(specimens.toString('base64'))+');\n');
// Keep both workers available offline. Inert text avoids compiling either
// until the viewer actually needs desktop ray geometry or phone planting.
async function workerText(file){
  const res=await build({entryPoints:[file],bundle:true,minify:true,legalComments:'inline',format:'iife',platform:'browser',target:'es2022',write:false});
  return res.outputFiles[0].text;
}
const [worker,beds]=await Promise.all([workerText('src/renderer/ray-tree.js'),workerText('src/precinct/bed-worker.js')]);
const icons=[...new Set([...read('src/icons.txt','utf8').trim().split(/\s+/)])];
const svg=icons.map(x=>'<symbol id="i-'+x+'" viewBox="0 0 24 24">'+read('node_modules/lucide-static/icons/'+x+'.svg','utf8').split(/<svg[^>]*>/)[1].split('</svg>')[0]+'</symbol>').join('');
write('src/symbols.js','export default '+JSON.stringify(svg));
let css=read('src/style.css','utf8')+'\n'+read('src/wayfinding.css','utf8');
// Place symbols: one line icon per kind of place, masked so it takes the text colour.
for(const [name,file] of Object.entries({
  board:'graduation-cap',building:'building-2',places:'map-pin','building-government':'landmark',
  'building-store':'store',food:'utensils',heart:'heart-pulse',home:'house',library:'library',
  'location-ripple':'map-pin',mic:'music','people-community':'users-round',bookmark:'bookmark',
  train:'train-front',tree:'trees'
})){
  const art=read('node_modules/lucide-static/icons/'+file+'.svg','utf8').replace(/<!--[\s\S]*?-->/,'').replace('stroke-width="2"','stroke-width="1.75"').replace(/\s+/g,' ').trim();
  css+='.g-'+name+'{--glyph:url("data:image/svg+xml,'+encodeURIComponent(art)+'")}';
}
// The orbit labels and in-scene lettering use the original faces. The
// navigation faces and their notices travel inside the offline viewer.
function face(family,file,weights){
 return '@font-face{font-family:'+family+';src:url(data:font/woff2;base64,'+read(file).toString('base64')+') format("woff2");font-style:normal;font-weight:'+weights+';font-display:swap}';
}
for(const f of ['inter','manrope']){
 css=face(f,'node_modules/@fontsource-variable/'+f+'/files/'+f+'-latin-wght-normal.woff2','100 900')+css;
}
for(const [family,weights] of [['space-grotesk','300 700'],['atkinson-hyperlegible-next','200 800']]){
 const path='src/fonts/'+family;
 css='/*! '+read(path+'.LICENSE.txt','utf8')+' */\n'+face(family,path+'.woff2',weights)+css;
}
// Newsreader is subset to the WhereInHKU letters. The full licence travels with the title.
css='/*! '+read('src/fonts/newsreader.LICENSE.txt','utf8')+' */\n'+css;
for(const [suffix,style,weight] of [['','normal',600],['-italic','italic',500]]){
 const data=read('src/fonts/newsreader-title'+suffix+'.ttf').toString('base64');
 css+='@font-face{font-family:newsreader-title;font-style:'+style+';font-weight:'+weight+';font-display:swap;src:url(data:font/ttf;base64,'+data+') format("truetype")}';
}
const res=await build({entryPoints:['src/main.js'],bundle:true,treeShaking:true,minify:true,legalComments:'inline',format:'iife',platform:'browser',target:'es2022',write:false});
const emblem='data:image/svg+xml;base64,'+read('src/whereinhku.svg').toString('base64');
// All three roadside surveys are fixed. Solve the nearest-twig search
// once here, so the map can keep painting while it opens on phones.
const links=['embankment','drive','westDrive'].map(name=>{
  const {stems,leaf}=JSON.parse(read('src/precinct/'+name+'.json','utf8'));
  return twigLinks(branches(stems).grown,leaf);
});
const html=read('src/index.html','utf8')
  .replace('/* ROADSIDE_LINKS */',()=>JSON.stringify(links))
  .replaceAll('CAMPUS_EMBLEM',emblem)
  .replace('/* STYLE */',()=>css)
  .replace('OPENING_PORTRAIT',()=>read('src/opening/portrait.webp').toString('base64'))
  .replace('OPENING_WIDE',()=>read('src/opening/wide.webp').toString('base64'))
  .replace('/* RAY_WORKER */',()=>JSON.stringify(worker).replaceAll('<','\\u003c'))
  .replace('/* BED_WORKER */',()=>gzipSync(beds,{level:9}).toString('base64'))
  .replace('/* SCRIPT */',()=>res.outputFiles[0].text.replaceAll('</script','<\\/script'));
for(const file of ['OSM-teaching-rooms.json','OSM-library-walks.json'])copy('data/'+file,root+'/'+file);
if(existsSync('build/scenes'))for(const f of readdirSync('build/scenes').filter(x=>x.endsWith('.js'))){
 const from='build/scenes/'+f,to=root+'/scenes/'+f;
 if(!existsSync(to)||statSync(from).mtimeMs>statSync(to).mtimeMs)copy(from,to);
}
await import('./scripts/split-load.mjs');
// Optional offline pages. Opening the campus does not fetch these scans.
for(const key of ['paving','mineral']){
  const name='mobile-detail-'+key;
  const encoded=read('studio/mobile/'+key+'.webp').toString('base64');
  write(root+'/scenes/'+name+'.js','HKUload("'+name+'","'+encoded+'");\n');
}
// Keep a returning browser from using the previous building geometry and
// material maps with the new walk. Hash the copy that will actually ship.
for(const name of ['aerial.webp','opening-portrait.mp4','opening-wide.mp4'])copy('src/opening/'+name,root+'/scenes/'+name);
const version=file=>createHash('sha256').update(read(root+'/scenes/'+file)).digest('hex').slice(0,16);
// Key each optional page separately. Changing C1 should not invalidate
// photographs for every other building on the next visit.
const versions={};
for(const file of readdirSync(root+'/scenes').sort()){
  const match=/^detail-([a-z0-9]+)\.js$/i.exec(file);
  if(match)versions[match[1]]=version(file);
}
const structures=Object.fromEntries(readdirSync(root+'/scenes').filter(f=>/-(structures|land)\.js$/.test(f)||/^(harbour|hills|life|ground|details|props|indoors|(finishes|library-|models|roads|canopy|skylight|light|mobile-detail-).*)\.js$/.test(f)).map(f=>[f.slice(0,-3),version(f)]));
for(const file of readdirSync(root+'/scenes')){
  if(/^mobile-skyline(?:\.json|-\d+\.bin)$/.test(file))structures[file.split('.')[0]]=version(file);
  const match=/^astc-([a-z-]+)\.bin$/.exec(file);
  if(match&&existsSync(root+'/scenes/'+match[1]+'.js'))structures['astc-'+match[1]]=version(file);
}
const sourceId=contactSource(root+'/scenes');
structures['mobile-contact-source']=sourceId;
const contactHash=contactVersion(root+'/scenes',sourceId);
if(contactHash)structures['mobile-contact']=contactHash;
write(root+'/index.html',html
  .replace('AERIAL_HASH',version('aerial.webp'))
  .replace('PORTRAIT_MOTION_HASH',version('opening-portrait.mp4'))
  .replace('WIDE_MOTION_HASH',version('opening-wide.mp4'))
  .replace('CROWNS_HASH',version('crowns.js'))
  .replace('PRECINCT_HASH',version('library.js'))
  .replace('STRUCTURES_HASH',JSON.stringify(structures))
  .replace('FACADE_HASH',JSON.stringify(versions)));
console.log('Wrote',root,Math.round(html.length/1024)+' KiB');
