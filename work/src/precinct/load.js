import * as T from 'three';
import {gpuGeometry} from '../renderer/residency.js';
import {bytes64,chunk,sceneChunk,inflate,unpack,level} from '../assets.js';
import {finish,writingGloss} from '../inside/finish.js';
import {podiumPlan,buildGardens} from './podiumGardens.js';
import {decodeMaterials} from '../renderer/decodeMaterials.js';
import {prepareBeds,prepareScene} from './prepareBeds.js';
import {restorePatch} from './terrainPatch.js';
import {cpdWest} from './cpdWest.js';
import {plantingFinish} from './planting.js';
import {fitCampusTerrain} from './campusTerrain.js';
import {redundantCentennialScreen,fitCentennialExterior} from './centennialExterior.js';
import {cabinMotion} from './stationLift.js';
import {walkable,doorAnimator} from './walk.js';
import {makePrint,campusMark} from './signage.js';
import {nearbyPrints} from './nearbyPrints.js';
import {attachCommons} from '../inside/commons.js';
import {courtyardLight} from './reflections.js';
import {geometry,compactGeometry} from './geometry.js';
import {escalators} from './escalators.js';
import {cleatMaps} from './escalator.js';
import {eliotCourt} from './eliot.js';
import {models,weathered} from './models.js';
import {walkDetail} from './walkDetail.js';
import {dress} from './dress.js';
import {windows} from './windows.js';
import {noticeboards} from './noticeboards.js';
import {trims} from './trims.js';
import {street} from './street.js';
import {campusProps} from './props.js';
import {indoors} from './indoors.js';
import {passages} from './passages.js';
import {knowlesLink} from './knowlesLink.js';
import {gourmet,trimGourmet} from './gourmet.js';
import {tangFront} from './tangFront.js';
import {villageExterior,villageShell} from './villageExterior.js';
import {tsuiEntrance} from './tsuiEntrance.js';
import {swireTree} from './swireFront.js';
import {porchPlant} from './cymPorchPlan.js';
import {fitKnowles,knowlesMark,knowlesThreshold} from './knowlesRetrofit.js';
import {trimKnowlesLobby} from './knowlesLobby.js';
import {trimLeeLevers} from './leeLevers.js';
import {cymSpaces,trimCym,keepCymMark} from './cymSpaces.js';

async function bitmap(data,color,size,lite){
  const t=data.isCompressedTexture?data:new T.Texture(await createImageBitmap(
    new Blob([bytes64(data)],{type:'image/webp'}),{colorSpaceConversion:'none'}));
  t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;
  t.flipY=false;
  if(size){
    t.wrapS=t.wrapT=T.RepeatWrapping;
    t.repeat.set(1/size,1/size);
    t.anisotropy=lite?3:8;
  }else{
    t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.channel=1;
  }
  t.needsUpdate=true;
  return t;
}
const bump={aggregate:.0026,still:.0007,flags:.007,pebbles:.015,stock:.018,frit:.001,concrete:.003,tactile:.008,setts:.017,rubble:.034,plaster:.0016,brushed:.00043,terrazzo:.0012,earth:.003,ceramic:.004,water:.014,tread:.006,riser:.006,plate:.002,court:.016,arcade:.006,path:.009,paver:.012,laneStone:.004,plaza:.008,step:.013,brick:.008,facing:.005,micro:.003,clad:.004,mosaic:.004,stone:.006,granite:.004,drain:.008,lawn:.046,marble:.00035,parquet:.0016,tile:.005,soffit:.003,timber:.005,rib:.0036};
const transparency={still:.061,glass:.22,pane:.108,guard:.042,canopy:.19,frosted:.73};
bump.glassBlock=.014;
bump.ashlar=.024;
bump.mbRose=.0029;
bump.mbHex=.0026;
bump.mbBrick=.0086;
bump.mbRibbed=.0014;
bump.weathered=.018;
bump.hwTile=.0044;
bump.shawTile=.0042;
bump.hwClinker=.0042;
bump.hwSalmon=.0036;
bump.driveTile=.0042;
bump.curtain=.0006;
bump.hwMosaic=.0036;
bump.lbTile=.0043;
bump.podiumTile=.004;
bump.shutter=.012;
bump.formwork=.017;
bump.hwPaving=.0048;
bump.hwParapet=.0032;
bump.recessed=.001;
bump.screenBlade=.018;
// Many finishes lie in the plane of what carries them. The finish is always
// the one in front, so the two never shimmer through each other.
const order=['concrete formwork cast rubble','paint plaster soffit earth soil lawn asphalt','brick footbrick mbBrick ashlar mosaic hwTile hwClinker hwSalmon hwMosaic hwParapet shawTile lbTile podiumTile mbRibbed washed facing recessed',
  'stone clad court path plaza paver paving hwPaving laneStone linkStone setts flags pebbles arcade driveTile micro','granite tile terrazzo mbRose mbHex marble parquet boards carpet ceramic weathered aggregate','step veneer timber stripe rubber tactile','curtain metal rib grey','brushed drain','inox','plate tread riser comb belt lit display enamel'];
const rank=new Map(order.flatMap((names,i)=>names.split(' ').map(m=>[m,i])));
function surface(m,texture,ao){
  const lift=rank.get(m)??0,opts={side:T.DoubleSide,vertexColors:true,...lift&&{polygonOffset:true,polygonOffsetFactor:-.03*lift,polygonOffsetUnits:-1.5*lift}};
  if(m==='lit'||m==='display'){
    const light=new T.MeshBasicMaterial({...opts,color:new T.Color().setScalar(m==='lit'?3.38:1.354)});
    light.name=m;
    light.onBeforeCompile=shader=>{
      shader.uniforms.writingGloss=writingGloss;
      shader.fragmentShader='uniform bool writingGloss;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
        '#include <opaque_fragment>\nif(writingGloss)gl_FragColor.a=4.;');
    };
    return light;
  }
  const opacity=transparency[m];
  const shine={aggregate:.413,flags:.49,pebbles:.38,still:.055,setts:.679,frit:.258,concrete:.249,tactile:.483,rubble:.835,brushed:.487,terrazzo:.225,timber:.36,ceramic:.289,earth:.281,rib:.51,inox:.29,belt:.47,tread:.46,riser:.5,comb:.5,plate:.4,metal:.38,water:.069,glass:.14,pane:.086,guard:.069,canopy:.23,paint:.51,clad:.44,granite:.38,marble:.214,micro:.42,parquet:.318,tile:.34,court:.536,paver:.497,arcade:.493,path:.561,laneStone:.537,plaza:.516};
  const props={...opts,roughness:shine[m]??.81,metalness:m==='inox'?.61:m==='brushed'?.44:m==='metal'?.32:m==='tread'||m==='plate'?.16:0};
  if(m==='glassBlock')props.roughness=.164;
  if(m==='shawTile')props.roughness=.291;
  if(m==='hwTile'||m==='hwClinker'||m==='hwSalmon'||m==='hwMosaic'||m==='lbTile'||m==='hwParapet')props.roughness=.339;
  if(m==='hwPaving')props.roughness=.484;
  if(m==='driveTile')props.roughness=.39;
  if(m==='mbRose')props.roughness=.394;
  if(m==='mbHex'||m==='mbRibbed')props.roughness=.247;
  if(m==='recessed')props.roughness=.25;
  if(m==='screenBlade')props.roughness=.49;
  if(texture){
    props.map=texture[0];
    if(texture[2]){
      props.normalMap=texture[1];props.normalScale=texture.scanned?new T.Vector2(1,1):new T.Vector2(.242,.242);
      props.roughnessMap=texture[2];props.roughness=texture.scanned?1:m==='boards'?.72:.974;
    }else{
      props.bumpMap=texture[1];props.bumpScale=bump[m]??.006;
    }
  }
  if(opacity)Object.assign(props,{transparent:true,depthWrite:false,opacity,forceSinglePass:true});
  if(m==='mesh')Object.assign(props,{transparent:true,depthWrite:false,opacity:.31});
  if(!props.transparent)Object.assign(props,{aoMap:ao,aoMapIntensity:1});
  const material=new T.MeshStandardMaterial(props);
  material.name=m;
  finish(material,m,!!props.aoMap);
  if(material.aoMap){
    const before=material.onBeforeCompile,key=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>key+'-lightmap';
    material.onBeforeCompile=(shader,r)=>{
      before.call(material,shader,r);
      shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',
        'reflectedLight.indirectDiffuse *= texture2D(aoMap,vAoMapUv).rgb * 3.;');
    };
  }
  // Ribbed concrete: crisp upright ribs placed in world metres, so they never stretch or weave.
  if(m==='mbRibbed'){
    const before=material.onBeforeCompile,key=material.customProgramCacheKey();
    material.bumpMap=null;material.roughness=.6;
    material.customProgramCacheKey=()=>key+'-ribs';
    material.onBeforeCompile=(shader,r)=>{
      before.call(material,shader,r);
      shader.vertexShader=shader.vertexShader
        .replace('#include <common>','#include <common>\nvarying vec3 vRibAt;\nvarying vec3 vRibN;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvRibAt=(modelMatrix*vec4(transformed,1.)).xyz;\nvRibN=mat3(modelMatrix)*normal;');
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <common>','#include <common>\nvarying vec3 vRibAt;\nvarying vec3 vRibN;')
        .replace('#include <map_fragment>',`vec2 ribDir=length(vRibN.xz)>.2?normalize(vec2(-vRibN.z,vRibN.x)):vec2(1.,0.);
float ribX=dot(vRibAt.xz,ribDir)/.11,ribF=fract(ribX),ribW=fwidth(ribX);
float ribFace=smoothstep(.06,.14,ribF)-smoothstep(.56,.64,ribF);
float ribLit=smoothstep(.06,.1,ribF)-smoothstep(.16,.2,ribF);
float ribShade=smoothstep(.62,.66,ribF)-smoothstep(.8,.86,ribF);
float rib=.68+.5*ribFace+.32*ribLit-.3*ribShade;
rib=mix(rib,.95,smoothstep(.3,.8,ribW));
diffuseColor.rgb*=vec3(.49,.52,.48)*rib;`);
    };
  }
  // Tiled and cast walls that only ever stand in the rain.
  if(['hwMosaic','hwClinker','hwSalmon','formwork'].includes(m)){
    const before=material.onBeforeCompile,key=material.customProgramCacheKey();
    material.userData.worn=true;material.customProgramCacheKey=()=>key+'-worn';
    material.onBeforeCompile=(shader,r)=>{before.call(material,shader,r);weathered(shader)};
  }
  return material;
}
const sin=.042,cos=Math.sqrt(1-sin*sin);
function panel(q,poses,far){
  const {w,h}=q;
  const c=makePrint(q,far);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const cls=q.lit?T.MeshBasicMaterial:T.MeshLambertMaterial;
  const m=new cls({map:tex,transparent:!q.bg,depthWrite:!!q.bg,side:T.FrontSide,color:new T.Color().setScalar(q.lit||1)});
  // The history installation projects onto hanging scrims and an LED
  // column. Registration is at the middle of the arc, like flat signage.
  let plane;
  if(q.radius){
    const angle=w/q.radius;
    plane=new T.CylinderGeometry(q.radius,q.radius,h,Math.ceil(angle*12),1,true,-angle/2,angle);
    plane.translate(0,0,-q.radius);
    if(!q.bg){m.side=T.DoubleSide;m.forceSinglePass=true}
  }else plane=new T.PlaneGeometry(w,h);
  const obj=poses.length===1?new T.Mesh(plane,m):new T.InstancedMesh(plane,m,poses.length);
  const matrix=new T.Matrix4();
  poses.forEach(({at,out:[x,y]},i)=>{
    matrix.makeRotationY(Math.atan2(cos*x+sin*y,sin*x-cos*y)).setPosition(...at);
    if(obj.isInstancedMesh)obj.setMatrixAt(i,matrix);else obj.applyMatrix4(matrix);
  });
  obj.renderOrder=5;obj.userData.print=true;obj.userData.decoration=true;
  // The backing surface owns the place. The same printed sign may be
  // instanced across more than one building.
  obj.raycast=()=>{};
  obj.name=q.string.slice(0,36);
  return obj;
}
function yieldForInput(){
  if(!document.body?.dataset?.opening)return;
  return globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0));
}
// Fit trimmed land while the main thread mounts signs and furnishings.
// A blocked worker or a different survey falls back to the local decoder.
async function terrainPatches({extra,patch},campusLand){
  if(campusLand){
    const land=await campusLand,parts=[];
    for(const o of land.children){
      const key=o.name+'_'+o.userData.part;
      if(patch[key])parts.push({key,info:patch[key],ground:o.userData.kind==='ground'});
    }
    if(parts.length&&parts.length===Object.values(patch).filter(Boolean).length){
      const rows=await prepareScene('terrain',{parts,raw:extra});
      if(rows)return {patches:new Map(rows.map(row=>[row.key,row]))};
    }
  }
  return {extra:await inflate(extra)};
}
export async function district(lite,specimens,onFacades,mobile=false,change=null,camera=null,progress,campusLand){
  const city=mobile?change:null;
  // Scanned grain, worn edges and dirty joints for the common finishes. The
  // patterns and average colours are those of the library, which stands in.
  const versions=JSON.parse(document.documentElement.dataset.structures||'{}');
  // On the phone assembly takes roughly as long as receiving the two packs.
  // Count completed meshes and fittings as well as the network bytes.
  let scenePart=0,finishPart=0;
  const report=()=>progress(.52*(.75*scenePart+.25*finishPart));
  const scans=lite?null:sceneChunk('finishes',versions.finishes,
    progress&&((part)=>{finishPart=part;report()})).catch(()=>null);
  const fitted=lite?null:chunk('indoors',versions.indoors).then(indoors).catch(()=>null);
  // Only city blocks are in the northern pack. Their arrival must not
  // hold the first web frame or a visitor's walk across Main Campus.
  const streamNorth=document.body?.dataset.opening&&versions['models-north-far'];
  // Decode geometry, daylight and glazing as soon as their own files land.
  // Waiting for the last prop pack before starting this work leaves the
  // browser's decompressors and image decoders idle on a cold visit.
  const library=sceneChunk('library',document.documentElement.dataset.precinct,
    progress&&((part)=>{scenePart=part;report()}));
  // Start as soon as the survey lands, while textures and meshes are still decoding.
  const planting=library.then(({plants})=>{
    const court=eliotCourt();
    const garden=podiumPlan([...plants.map(porchPlant),...court.plants,swireTree]);
    return {court,garden,beds:mobile?prepareBeds(garden.plants,lite):null};
  });
  const terrain=library.then(data=>terrainPatches(data,campusLand));
  terrain.catch(()=>{});
  const finishes=Promise.all([library,scans]).then(async([data,scanned])=>{
    if(!scanned&&data.split)Object.assign(data.maps,(await chunk('library-plain',versions['library-plain'])).maps);
    if(scanned)Object.assign(data.maps,scanned.maps);
    return decodeMaterials(Object.entries(data.maps),mobile,async([m,[w,...layers]])=>
      [m,await Promise.all(layers.map((image,i)=>bitmap(image,i===0,w,lite)))]);
  });
  // Construct the building shells alongside the foreground precinct.
  // Their first consumer is the fittings pass below.
  const buildings=models(streamNorth?['models']:undefined,{first:true,city,camera});
  buildings.catch(()=>{});
  const parts=Promise.all([
    library,specimens,scans,
    campusProps(versions.props).catch(()=>null),fitted
  ]).then(result=>{performance.mark('atlas-precinct-download');return result});
  const [[data,trees,scanned,props,rooms],raw,ao,textures,outer,{court,garden,beds}]=await Promise.all([
    parts,library.then(data=>inflate(data.raw)),
    library.then(data=>bitmap(data.lighting,false,0,lite)),finishes,
    Promise.resolve(scans).then(scanned=>windows(scanned?.facades?.panes)),planting
  ]);
  let north;
  const group=new T.Group();group.name='Main Library & Sun Yat-sen Place';
  const light=courtyardLight(lite,data.probes);
  performance.mark('atlas-precinct-textures');
  progress?.(.55);
  const maps=new Map(textures),materials=new Map();
  for(const m of Object.keys(scanned?.maps||{}))maps.get(m).scanned=true;
  group.userData.light=light;
  const cabin=cabinMotion();
  group.userData.lift=cabin.set;
  const doors=[],hinges=new Map();
  for(const [key,{pin,threshold,turn}] of Object.entries(data.hinges||{})){
    const object=new T.Group();
    object.name=key;
    object.position.set(...pin);
    hinges.set(key,{object,threshold:knowlesThreshold(key,threshold),turn,fraction:0});
    group.add(object);
  }
  function mount(object,leaf){
    cabin.mount(object,leaf);
    if(!hinges.has(leaf)){group.add(object);return}
    const pivot=hinges.get(leaf).object;
    object.position.sub(pivot.position);
    pivot.add(object);
  }
  const materialFor=m=>{
    if(!materials.has(m)){
      const s=surface(m,maps.get(m==='still'?'water':m)||cleatMaps()[m],ao);
      light.coat(s,m);
      materials.set(m,s);
    }
    return materials.get(m);
  };
  const machines=escalators(),covered=street(),dressed=dress(),edges=trims(scanned?.facades),boards=noticeboards([...(scanned?.facades?.boards||[]),...(props?.boards||[])],props);
  let open;
  const knowlesCovers=[],cymCovers={CYMAC:[],CYCC:[]};
  async function addParts(list,raw,added=[],valid=null){
    // Preserve the packed index even for a culled face. Large scenes can
    // have thousands of parts. Give the directory time to handle input.
    const parts=[];
    let last=performance.now();
    for(let index=0;index<list.length;index++){
      const p=list[index];
      if(redundantCentennialScreen(p))continue;
      const shape=geometry(p,raw),i=p.i??index;
      props?.cut(shape,i);const sheet=outer.split(shape,i);
      rooms?.mark(shape,i);
      parts.push([p,shape,false]);
      if(sheet)parts.push([p,sheet,true]);
      if(index%16===0&&performance.now()-last>32){
        if(!valid)progress?.(.55+.08*(index+1)/list.length);
        await yieldForInput();last=performance.now();
        if(valid&&!valid())return added;
      }
    }
    if(!valid)progress?.(.63);
    for(let index=0;index<parts.length;index++){
      // A walking tile must mount in one update. During boot we can let
      // Safari paint the meter between groups of finished surfaces.
      if(!valid&&progress&&index%16===0&&performance.now()-last>32){
        progress(.63+.12*index/parts.length);
        await yieldForInput();last=performance.now();
      }
      const [p,shape,out]=parts[index];
      machines.trim(shape,p);covered.trim(shape,p);dressed.trim(shape,p);
      fitKnowles(shape,p);
      const cover=trimKnowlesLobby(shape,p);
      if(cover){
        const panel=new T.Mesh(cover,materialFor(p.m));
        panel.name='Knowles · distant closure · '+p.m;
        Object.assign(panel.userData,{district:true,place:'KB',noTrace:true});
        panel.receiveShadow=true;panel.castShadow=!panel.material.transparent;
        knowlesCovers.push(panel);group.add(panel);added.push(panel);
      }
      trimLeeLevers(shape,p);trimGourmet(shape,p);
      const closed=trimCym(shape,p);
      if(closed){
        const panel=new T.Mesh(closed,materialFor(p.m));
        panel.name='CYM · distant closure · '+p.m;
        Object.assign(panel.userData,{district:true,place:p.place,noTrace:true});
        panel.receiveShadow=true;
        cymCovers[p.place].push(panel);group.add(panel);added.push(panel);
      }
      if(p.place==='LILY'&&p.m==='lawn'){
        // The bank by the pond passes over the glazed passage, not through it.
        const at=shape.attributes.position;
        for(let i=0;i<at.count;i++)if(at.getX(i)>337.6&&at.getX(i)<345&&at.getZ(i)>13.2&&at.getZ(i)<22.8)at.setY(i,Math.max(at.getY(i),88.5));
      }
      if(!shape.index.count){shape.dispose();continue}
      // Baked daylight of the open lawn on Sun Yat-sen Place.
      if(!open&&p.m==='lawn')open=[shape.attributes.uv1.getX(0),shape.attributes.uv1.getY(0)];
      const finish=plantingFinish(p),base=materialFor(finish);
      const material=out?outer.material(base,finish):base,mesh=new T.Mesh(shape,material);
      const [code,element,side]=p.place.split(':');
      mesh.userData.place=p.place==='TECH:III'?'TL3':code;
      added.push(mesh);
      if(element==='slide')doors.push({object:mesh,code,side:+side});
      mesh.castShadow=!material.transparent;mesh.receiveShadow=true;
      mesh.name='Library precinct · '+p.place+' · '+finish;mesh.userData.district=true;
      fitCentennialExterior(mesh,p.place);
      // Trim first. CYM closure panels share the untrimmed vertex arrays.
      if(mobile&&!closed)compactGeometry(shape);
      mount(mesh,p.place);
    }
    return added;
  }
  await addParts(data.parts,raw);
  // The source base64 and descriptors are not needed by late arrivals.
  delete data.raw;delete data.extra;delete data.parts;delete data.maps;delete data.lighting;
  performance.mark('atlas-precinct-meshes');
  progress?.(.75);
  onFacades?.(group);
  await yieldForInput();
  for(const mesh of machines.build(materialFor))group.add(mesh);
  for(const mesh of covered.build(materialFor,open))group.add(mesh);
  progress?.(.78);
  await yieldForInput();
  for(const mesh of dressed.build(materialFor,open))group.add(mesh);
  for(const mesh of court.build(materialFor,open))group.add(mesh);
  progress?.(.81);
  await yieldForInput();
  function addModel(mesh){
    fitCentennialExterior(mesh);
    if(mobile&&mesh.userData.place&&!mesh.geometry.userData.compacted)compactGeometry(mesh.geometry);
    group.add(mesh);
  }
  const modelled=await buildings;
  for(const mesh of modelled.build(materialFor,open))addModel(mesh);
  progress?.(.85);
  if(progress)await yieldForInput();
  for(const mesh of edges.build(materialFor,open))group.add(mesh);
  for(const mesh of boards.build())group.add(mesh);
  if(props)group.add(props.group);
  performance.mark('atlas-fittings-mounted');
  progress?.(.88);
  await yieldForInput();
  rooms?.build(materialFor,data.marks,group);
  performance.mark('atlas-indoor-fixtures');
  progress?.(.90);
  const choosePassages=passages(group,knowlesCovers),chooseCym=cymSpaces(group,cymCovers);
  await yieldForInput();
  villageShell(group);
  const chooseVillage=villageExterior(group),chooseTang=tangFront(group),chooseWest=cpdWest(group,maps);
  await yieldForInput();
  const chooseKnowles=knowlesLink(group),chooseTsui=tsuiEntrance(group),chooseGourmet=gourmet(group);
  const signs=nearbyPrints((design,poses,far)=>{
    const art=panel(design,poses,far);
    if(design.graphic==='canopyLight')light.addWindow(art.material);
    mount(art,design.leaf);
    if(mobile)return distant=>{
      const map=art.material.map,old=map.image;
      map.dispose();
      map.image=makePrint(design,distant);map.needsUpdate=true;
      old.width=old.height=0;
    };
  },mobile);
  group.userData.choose=eye=>{
    if(mobile)camera?.updateMatrixWorld();
    modelled.choose(eye);north?.choose(eye);edges.choose(eye);boards.choose(eye);
    props?.choose(eye);rooms?.choose(eye);choosePassages(eye);chooseCym(eye);chooseKnowles(eye);chooseTsui(eye);chooseGourmet(eye);chooseVillage(eye);chooseTang(eye);chooseWest(eye);
    signs.choose(eye);
    group.userData.walkDetail?.update(eye);
  };
  // Share printed labels and repeated signs including their textures.
  const prints=new Map();
  for(const rawMark of data.marks){
    if(!keepCymMark(rawMark))continue;
    const mark=knowlesMark(rawMark);
    if(!mark)continue;
    const {at,out,...design}=campusMark(mark);
    if(props&&!props.keepMark({at}))continue;
    const key=JSON.stringify(design);
    if(!prints.has(key))prints.set(key,{design,poses:[]});
    prints.get(key).poses.push({at,out});
  }
  performance.mark('atlas-signs-start');
  progress?.(.93);
  let last=performance.now();
  for(const {design,poses} of prints.values()){
    signs.add(design,poses);
    if(performance.now()-last>32){
      await yieldForInput();last=performance.now();
    }
  }
  performance.mark('atlas-signs-ready');
  performance.mark('atlas-precinct-fittings');
  progress?.(.95);
  await yieldForInput();
  performance.mark('atlas-gardens-start');
  const prepared=beds?await beds:null;
  progress?.(.965);
  // Hand the worker to the queued terrain job before assembling the
  // garden. Otherwise the transferred buffers wait behind the whole draw.
  if(beds)await yieldForInput();
  performance.mark('atlas-gardens-assemble');
  const gardens=buildGardens(garden,lite,trees,maps.get('lawn')[0],mobile?'instances':false,prepared);
  if(mobile)for(const o of gardens.children){
    if(o.isMesh&&!o.isInstancedMesh&&o.userData.noTrace&&o.userData.decoration)gpuGeometry(o);
  }
  group.add(gardens);
  performance.mark('atlas-gardens-ready');
  progress?.(.98);
  await yieldForInput();
  performance.mark('atlas-commons-start');
  attachCommons(group,maps,light,mobile);
  performance.mark('atlas-commons-ready');
  const {patches,extra}=await terrain;
  progress?.(.99);
  // Use trimmed sections with UVs intact instead of cutting a tube at eye height.
  group.userData.fit=groups=>{
    for(const g of groups){
      if(!g.name.startsWith('campus-'))continue;
      for(const o of g.children){
        const key=o.name+'_'+o.userData.part,p=data.patch[key];
        if(p===undefined)continue;
        if(p===false){o.visible=false;o.raycast=()=>{};continue}
        o.geometry.dispose();
        if(patches)o.geometry=restorePatch(patches.get(key));
        else{
          o.geometry=unpack(p,extra);
          if(o.userData.kind==='ground')level(o.geometry);
        }
      }
    }
    fitCampusTerrain(groups);
    court.clearOut(groups);
    modelled.clear(groups);
    delete group.userData.fit;delete data.patch;
  };
  group.userData.floor=walkable(data.open);
  group.userData.insets=data.insets;
  // Each load can finish after the scene has been replaced. Do not
  // construct meshes in a disposed group or change the new campus.
  if(streamNorth)group.userData.north=async(current,camera)=>{
    if(!north){
      const blocks=await models(['models-north'],{first:true,city,camera});
      if(!current())return [];
      north=blocks;
      return blocks.build(materialFor,open);
    }
    return north.arrive(current);
  };
  let controller;
  group.userData.refinements=[scanned?.refine,data.refine].filter(Boolean);
  group.userData.releaseTiles=()=>{
    controller?.abort();modelled.releaseCity();north?.releaseCity();
  };
  group.userData.arrive=async current=>{
    if(mobile&&change&&data.split&&versions['library-walk']&&/^https?:$/.test(location.protocol)){
      controller=new AbortController();
      const {signal}=controller;
      try{
        const pack=await chunk('library-walk',versions['library-walk'],signal);
        if(!current()||signal.aborted)return [];
        function unmount(meshes){
          const removed=new Set(meshes);
          cabin.unmount(removed);
          for(let i=doors.length-1;i>=0;i--)if(removed.has(doors[i].object))doors.splice(i,1);
          for(const panels of [knowlesCovers,...Object.values(cymCovers)])
            for(let i=panels.length-1;i>=0;i--)if(removed.has(panels[i]))panels.splice(i,1);
          for(const o of meshes){o.removeFromParent();o.geometry.dispose()}
          if(current()&&!signal.aborted&&meshes.length)change([],meshes);
        }
        group.userData.walkDetail=walkDetail(pack,versions['library-more'],{
          current,signal,camera,unmount,
          async mount(parts,bytes,valid){
            const meshes=[];
            try{
              await addParts(parts,bytes,meshes,valid);
              if(valid())change(meshes,[]);
              return meshes;
            }catch(error){
              unmount(meshes);
              throw error;
            }
          }
        });
      }catch(error){
        if(!current()||signal.aborted)return [];
        console.warn('Using original precinct detail',error);
      }
    }
    const more=data.split&&!group.userData.walkDetail?await chunk('library-more',versions['library-more']):null;
    const bytes=more?await inflate(more.raw):null;
    if(!current())return [];
    const added=more?await addParts(more.parts,bytes):[];
    for(const mesh of await modelled.arrive(current)){addModel(mesh);added.push(mesh)}
    return added;
  };
  group.userData.doors=doorAnimator(doors,[...hinges.values()]);
  return group;
}
