// Capture the original contact mesh at the initial mobile campus opening,
// before any optional walk detail arrives. No renderer is needed to pack it.
import {readFileSync as read,readdirSync,existsSync,realpathSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const version=data=>createHash('sha256').update(data).digest('hex').slice(0,16);
export function contactSource(dir){
  const hash=createHash('sha256');
  // Include the loader, generated ground fits, tree selection and all
  // precinct transforms, not just the original terrain archives.
  for(const file of ['assets.js','renderer/surveyNormals.js','forest.js','canopy.js','roads.js',
    ...readdirSync('src/precinct').sort().filter(f=>/\.(js|json)$/.test(f)).map(f=>'precinct/'+f)]){
    hash.update(file).update(read(join('src',file)));
  }
  for(const name of ['campus-land','campus-trees','campus-structures','north-land','north-trees',
    'north-structures','crowns','canopy','library','props','indoors','models-far','models-gap']){
    const file=join(dir,name+'.js');
    hash.update(name).update(existsSync(file)?read(file):'absent');
  }
  return hash.digest('hex').slice(0,16);
}
export function contactVersion(dir,source=contactSource(dir)){
  const file=join(dir,'mobile-contact.bin');
  if(!existsSync(file))return;
  const bytes=read(file);
  try{
    if(gunzipSync(bytes).toString('ascii',0,16)===source)return version(bytes);
  }catch{ /* An incomplete optional pack must not enter the manifest. */ }
  console.warn('Ignoring stale mobile contact shadows');
}
export function packContact(scan,source){
  const {feet,indexBytes}=scan;
  assert.match(source,/^[a-f0-9]{16}$/);
  assert(feet.length&&feet.every(f=>f.length===4&&f.every(Number.isFinite)));
  const [position,color,index]=[scan.position,scan.color,scan.index].map(s=>Buffer.from(s,'base64'));
  const count=feet.length*61;
  assert.equal(position.length,count*12);assert.equal(color.length,count*16);
  assert([2,4].includes(indexBytes)&&index.length%(3*indexBytes)===0);
  const header=Buffer.alloc(24);
  header.write(source);header.writeUInt32LE(feet.length,16);header.writeUInt32LE(indexBytes,20);
  const trunks=Buffer.from(Float32Array.from(feet.flat()).buffer);
  return gzipSync(Buffer.concat([header,trunks,position,color,index]),{level:9});
}
if(process.argv[1]&&existsSync(process.argv[1])&&fileURLToPath(import.meta.url)===realpathSync(process.argv[1])){
  const dir='../outputs/HKU Atlas/scenes';
  const scan=JSON.parse(read(process.argv[2],'utf8'));
  const html=read(join(dir,'../index.html'));
  assert.equal(scan.indexHash,version(html),'Scan from a different viewer');
  const source=contactSource(dir);
  const manifest=JSON.parse(html.toString().match(/data-structures='([^']+)'/)[1]);
  assert.equal(manifest['mobile-contact-source'],source,'Rebuild and recapture the original scene');
  const bytes=packContact(scan,source);
  writeFileSync(join(dir,'mobile-contact.bin'),bytes);
  console.log('Mobile contact',scan.feet.length,'trunks',bytes.length,'bytes',version(bytes));
}
