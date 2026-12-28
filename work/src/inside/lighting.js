import * as T from 'three';
import {surfaces} from './surfaces.js';
import {bounds,mid,diff,unit,dist} from './batch.js';

// One linear texture per occupied floor. The four channels describe contact
// at the foot of the joinery, luminaire spill, daylight and diffuser shapes.
// All distances are in plan metres. These are soft local approximations, not
// a replacement for the hosted viewer's world-space visibility pass.
const field=String.raw`
varying vec4 vHall;
varying vec3 hallEye;
uniform sampler2D hallLight;
uniform vec4 hallBounds;
uniform float hallWalk;
#ifdef ATLAS_RAKE
uniform vec4 hallTiers;
#endif
#ifdef ATLAS_LEVELS
uniform float hallRake;
#endif
uniform float hallSheen;
uniform vec3 hallSky;
vec2 hallCoord(vec2 p){return (p-hallBounds.xy)*hallBounds.zw;}
vec3 hallColour(vec3 albedo){
  vec2 uv=hallCoord(vHall.xz);
  vec4 light=texture2D(hallLight,uv);
  float height=max(0.,vHall.y);
  #ifdef ATLAS_RAKE
    // Resolve contact shadows against the tread under the fragment.
    float row=floor((vHall.z-hallTiers.x+.001)/hallTiers.y);
    height=max(0.,height-clamp(row,0.,hallTiers.w)*hallTiers.z);
  #endif
  #ifdef ATLAS_LEVELS
    height=max(0.,height-hallRake*light.b);
    light.b=0.;
  #endif
  float facing=abs(vHall.w);
  float floorWeight=step(.86,facing)*(1.-smoothstep(.035,.21,height));
  float occlusion=light.r*(.68*exp(-height*3.9)+.32*floorWeight);
  #ifdef ATLAS_LAB_DIFFUSER
    const float diffuserHeight=ATLAS_LAB_DIFFUSER;
  #elif defined(ATLAS_TEACHING)
    const float diffuserHeight=3.011;
  #else
    const float diffuserHeight=3.59;
  #endif
  float upward=smoothstep(1.24,diffuserHeight,height);
  // White balance is cooler at windows and warmer in the pools under lamps.
  #ifdef ATLAS_COMMONS
    // Courtyard bounce, warm ceiling spill and occlusion underneath desks.
    float vert=1.-smoothstep(.12,.86,facing);
    float ceiling=smoothstep(2.1,3.22,height);
    float beam=mix(light.g,light.a,(.22+.26*vert)*upward);
    #ifdef ATLAS_WHITE_FIXTURES
      vec3 base=vec3(.342+1.071*beam+.214*light.a*upward);
    #else
      vec3 base=vec3(.296,.318,.361)+vec3(1.122,1.043,.892)*beam;
      base+=light.a*upward*vec3(.23,.212,.188);
    #endif
    base+=light.b*hallSky*(1.16-.32*beam);
    base*=1.-.21*vert*ceiling*(1.-light.a);
    // Furniture absorbs part of the soft return from the floor.
    base*=1.-.152*light.r*exp(-height*1.34)*(1.-floorWeight);
    base*=1.-.84*occlusion;
  #elif defined(ATLAS_LAB_DIFFUSER)
    // Low suspended ceiling, cooler pools under the trays, warm return
    // from the quarry floor. Reduce spill up at the edges of the soffit.
    float cone=mix(light.g,light.a,.52*upward);
    vec3 base=vec3(.405,.367,.333)+vec3(.625,.64,.638)*cone;
    base+=light.b*hallSky*(.62-.36*cone);
    base+=light.a*upward*vec3(.245,.256,.286);
    base*=1.-.61*occlusion;
  #elif defined(ATLAS_TEACHING)
    float cone=mix(light.g,light.a,.47*upward);
    vec3 base=vec3(.373,.40,.45)+vec3(.81,.73,.605)*cone;
    base+=light.b*hallSky*(.84-.42*cone);
    base+=light.a*upward*vec3(.29,.277,.23);
    base*=1.-.72*occlusion;
  #else
    float cone=mix(light.g,light.a,.66*upward);
    vec3 base=vec3(.452,.472,.498)+vec3(.572,.505,.419)*cone;
    base+=light.b*hallSky*(.58-.38*cone);
    base+=light.a*upward*vec3(.36,.33,.24);
    base*=1.-.535*occlusion;
  #endif
  // Only the soft shape of the ceiling lamp is projected on polished floors.
  // Keep off glossy door panels, lift fronts and raised signage.
  if(floorWeight*hallSheen*hallWalk>.001){
    vec2 projected=vHall.xz+(vHall.xz-hallEye.xz)*diffuserHeight/max(1.,hallEye.y);
    vec2 sampleAt=hallCoord(projected);
    float distanceFade=1.-smoothstep(2.,10.5,distance(vHall.xz,projected));
    float sheen=texture2D(hallLight,sampleAt).a*distanceFade*hallSheen;
    #if defined(ATLAS_WHITE_FIXTURES) || defined(ATLAS_LAB_DIFFUSER)
      albedo+=vec3(sheen)*(1.-occlusion*.85);
    #else
      albedo+=vec3(1.,.954,.882)*sheen*(1.-occlusion*.85);
    #endif
  }
  return albedo*mix(vec3(1.),base,hallWalk);
}`;

export class FloorLighting {
  constructor(outline,commons=false,whiteFixtures=false){
    this.whiteFixtures=whiteFixtures;
    this.commons=commons;
    const {x0,y0,w,d}=bounds(outline);
    const density=Math.min(24,(commons?1920:1020)/(Math.max(w,d)+2));
    this.width=Math.ceil((w+2)*density);
    this.height=Math.ceil((d+2)*density);
    this.density=density;this.x=x0-1;this.z=y0-1;
    this.pixels=new Uint8Array(4*this.width*this.height);
    this.columnDistance=new Float64Array(this.width);
  }
  // Stamp an oriented rectangle with a smooth falloff. Combine contacts by
  // maximum so adjacent trim, glass beads and skirtings do not create seams.
  stamp([x,z],w,d,[nx,nz],channel,radius,power,additive=false){
    const ppm=this.density,sx=(x-this.x)*ppm-.5,sy=(z-this.z)*ppm-.5;
    const a=w*.5*ppm,b=d*.5*ppm,r=radius*ppm,rr=1/(r*r);
    const u=a*Math.abs(nz)+b*Math.abs(nx)+r,v=b*Math.abs(nz)+a*Math.abs(nx)+r;
    const xmin=Math.max(0,Math.floor(sx-u)),xmax=Math.min(this.width-1,Math.ceil(sx+u));
    const ymin=Math.max(0,Math.floor(sy-v)),ymax=Math.min(this.height-1,Math.ceil(sy+v));
    // For axis-aligned lights the two distances are independent. Reuse
    // each column's squared distance through all rows of a broad spill.
    const aligned=(nx===0&&Math.abs(nz)===1)||(nz===0&&Math.abs(nx)===1);
    const columns=this.columnDistance;
    if(aligned){
      const extent=nx?b:a;
      for(let col=xmin;col<=xmax;col++){
        const dx=Math.max(0,Math.abs(col-sx)-extent);
        columns[col]=dx*dx;
      }
    }
    for(let row=ymin;row<=ymax;row++){
      const dy=row-sy,edge=Math.max(0,Math.abs(dy)-(nx?a:b));
      let i=(row*this.width+xmin)*4+channel;
      for(let col=xmin;col<=xmax;col++,i+=4){
        let squared;
        if(aligned)squared=columns[col]+edge*edge;
        else{
          const dx=col-sx;
          const s=Math.max(0,Math.abs(dx*nz-dy*nx)-a);
          const t=Math.max(0,Math.abs(dx*nx+dy*nz)-b);
          squared=s*s+t*t;
        }
        const k=1-squared*rr;
        if(k<=0)continue;
        const contribution=power*k*k*k;
        const old=this.pixels[i];
        const value=additive?old+contribution*(255-old):Math.max(old,255*contribution);
        this.pixels[i]=Math.min(255,value+.5);
      }
    }
  }
  opening(a,b){
    const [x,z]=unit(diff(b,a));
    this.stamp(mid(a,b),dist(a,b),.21,[-z,x],2,5.45,.94);
  }
  fixture(p,y,w,h,d,key,n=[0,1]){
    if(key==='lamp'&&y>2.3&&Math.min(w,d)>.035){
      const size=Math.min(1,Math.sqrt(w*d)*1.34);
      if(this.commons){
        // A line of fittings shares a diffuse pool. Use the narrow alpha
        // channel for the reflected shape of each strip.
        this.stamp(p,w,d,n,1,3.427+size,.407+.148*size,true);
      }else if(this.corridor)this.stamp(p,w,d,n,1,3.14,.84,true);
      else this.stamp(p,w,d,n,1,2.72+size,.74+.21*size,true);
      this.stamp(p,w*.65,d*.65,n,3,.79+.18*size,.94);
    }else if(y-h*.5<.22&&y+h*.5>.098&&h>.047&&Math.min(w,d)>.016){
      const scale=Math.min(1,.26+h*.56);
      this.stamp(p,w,d,n,0,.125+.27*scale,.39+.57*scale);
      if(this.commons)this.stamp(p,w,d,n,0,.159,.953);
    }
  }
  // Finish the lighting field after stamping the corridor fittings. A
  // neighbouring window should not illuminate a closed studio through a
  // solid partition. Keep the operation local to each oriented room.
  enclosure({c,n,width,depth},sky,spill){
    const ppm=this.density,halfW=width/2,halfD=depth/2;
    const spanX=halfW*Math.abs(n[1])+halfD*Math.abs(n[0]);
    const spanY=halfW*Math.abs(n[0])+halfD*Math.abs(n[1]);
    const midX=(c[0]-this.x)*ppm-.5,midY=(c[1]-this.z)*ppm-.5;
    const x0=Math.max(0,Math.floor(midX-ppm*spanX)),x1=Math.min(this.width-1,Math.ceil(midX+ppm*spanX));
    const y0=Math.max(0,Math.floor(midY-ppm*spanY)),y1=Math.min(this.height-1,Math.ceil(midY+ppm*spanY));
    const pixels=this.pixels;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const u=(x-midX)/ppm,v=(y-midY)/ppm;
      const a=halfW-Math.abs(n[1]*u-n[0]*v),b=halfD-Math.abs(n[0]*u+n[1]*v);
      if(a<0||b<0)continue;
      const k=4*(y*this.width+x);
      const wall=1-.233*Math.max(0,1-Math.min(a,b)*1.219)**2;
      const corner=1-.479*Math.max(0,1-(a+b)*.996)**2;
      pixels[k+1]=Math.round(pixels[k+1]*wall*corner*spill);
      pixels[k+2]=Math.round(pixels[k+2]*corner*sky);
      pixels[k+3]=Math.round(pixels[k+3]*corner);
    }
  }
  // In a windowless auditorium the blue channel can hold a height
  // field. The contact pass can then follow curved and split landings.
  levels(rise,height){
    this.rise=rise;
    for(let z=0;z<this.height;z++)for(let x=0;x<this.width;x++){
      const y=height(this.x+(x+.5)/this.density,this.z+(z+.5)/this.density);
      this.pixels[4*(z*this.width+x)+2]=Math.round(255*y/rise);
    }
  }
  bind(materials,top,sky,tiers){
    const texture=new T.DataTexture(this.pixels,this.width,this.height);
    texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;
    texture.generateMipmaps=true;texture.needsUpdate=true;
    const box=new T.Vector4(this.x,this.z,this.density/this.width,this.density/this.height);
    const uniforms={hallBounds:{value:box},hallLight:{value:texture},hallSky:{value:sky},
      hallWalk:{get value(){return top.visible?1:0}}};
    if(this.rise)uniforms.hallRake={value:this.rise};
    if(tiers)uniforms.hallTiers={value:tiers};
    for(const [key,m] of materials){
      if(!m.isMeshStandardMaterial)continue;
      const prior=m.onBeforeCompile.bind(m),cache=m.customProgramCacheKey();
      if(this.commons)m.defines={...m.defines,ATLAS_COMMONS:1};
      if(this.corridor)m.defines={...m.defines,ATLAS_TEACHING:1};
      if(this.labDiffuser)m.defines={...m.defines,ATLAS_LAB_DIFFUSER:this.labDiffuser};
      if(this.whiteFixtures)m.defines={...m.defines,ATLAS_WHITE_FIXTURES:1};
      if(this.rise)m.defines={...m.defines,ATLAS_LEVELS:1};
      if(tiers)m.defines={...m.defines,ATLAS_RAKE:1};
      const sheen=m.userData.floorSheen??surfaces[key]?.sheen??({boards:.104,mosaic:.019,olive:.021,heritage:.051})[key]??0;
      m.customProgramCacheKey=()=>cache+'-hall';
      m.onBeforeCompile=(shader,renderer)=>{
        prior(shader,renderer);
        Object.assign(shader.uniforms,uniforms,{hallSheen:{value:sheen}});
        // District floors have a rigid translation and yaw. Project the eye
        // into the drawing frame before finding the reflected fixture.
        shader.vertexShader='varying vec4 vHall; varying vec3 hallEye;\n'+shader.vertexShader.replace(
          '#include <begin_vertex>','#include <begin_vertex>\nvHall=vec4(position,normal.y); hallEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);');
        shader.fragmentShader=field+'\n'+shader.fragmentShader.replace(
          '#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=hallColour(diffuseColor.rgb);');
      };
    }
    this.pixels=null;
    return texture;
  }
}
