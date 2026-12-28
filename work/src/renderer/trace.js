import {atlasSize,cell as cellSize,side as cells} from './surfaces.js';
import {passageTest} from './passage.js';
import {shaderStructs,shaderIntersectFunction} from 'three-mesh-bvh';

export const trace=`
precision highp isampler2D;
precision highp usampler2D;
#define BVH_STACK_DEPTH 45
`+shaderStructs+shaderIntersectFunction+passageTest+`
uniform BVH model;
uniform sampler2D tint,coords,atlas,baked;
uniform sampler2D previous,previousReflection;
uniform sampler2D surfaces,zMap,glass,glassZ;
uniform vec3 skyLight,sunlight,sun,eye;
uniform mat4 unproject;
uniform bool secondBounce;
uniform float sampleIndex,metres,roof,cone;
uniform vec2 pixel;
varying vec2 st;
layout(location=1) out vec4 reflectionOut;
const float tau=6.28318530718;
vec3 positionAt(vec2 uv,float z){
  vec4 p=unproject*vec4(uv*2.-1.,z*2.-1.,1.);
  return p.xyz/p.w;
}
vec3 surface(vec2 uv){
  uv=(floor(uv/pixel)+.5)*pixel;
  return positionAt(uv,texture2D(zMap,uv).r);
}
vec2 hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.xx+q.yz)*q.zy);
}
vec3 basis(vec3 n,vec2 p){
  vec3 u=normalize(cross(n,abs(n.y)>.93?vec3(1.,0.,0.):vec3(0.,1.,0.)));
  return u*p.x+cross(n,u)*p.y;
}
vec2 disc(vec2 r){
  return sqrt(r.y)*vec2(cos(tau*r.x),sin(tau*r.x));
}
uniform uint shellVertices,printStart;
// A passage can cut both skins of a wall. Continue from the first masked
// hit, preserving full distance for gloss, indirect attenuation and LOD.
bool hitScene(vec3 p,vec3 d,out uvec4 face,out vec3 normal,out vec3 bary,out float side,out float distanceOut){
  // The BVH API takes these as inout, including on a miss.
  face=uvec4(0u);normal=vec3(0.);bary=vec3(0.);side=1.;
  float travelled=0.;
  for(int i=0;i<16;i++){
    float hit=1.e12;
    if(!bvhIntersectFirstHit(model,p,d,face,normal,bary,side,hit))break;
    vec3 q=p+d*hit;
    bool pass=face.x<shellVertices&&inPassage(q);
    if(face.x>=printStart){
      vec2 printUV=textureSampleBarycoord(coords,bary,face.xyz).xy;
      pass=side<0.||textureLod(atlas,printUV,0.).a<.43;
    }
    if(!pass){
      distanceOut=travelled+hit;
      return true;
    }
    p=q+d*.001;
    travelled+=hit+.001;
  }
  distanceOut=1.e12;
  return false;
}
vec3 environment(vec3 d){
  float glow=max(0.,dot(sun,d)),up=max(0.,d.y);
  vec3 sky=mix(skyLight*1.16,skyLight*vec3(.34,.598,.931),1.-exp(-up*3.7));
  return sky+sunlight*(.35*pow(glow,7.)+2.72*pow(glow,550.)+11.*pow(glow,9200.));
}
// All rays use the same texture coordinates as the opaque surface. The
// atlas holds textures for the most visible materials on the current floor.
vec3 reflectance(uvec4 faces,vec3 bary,vec3 n,float lod,float hit,out vec3 sky,out float emitter){
  vec4 color=textureSampleBarycoord(tint,bary,faces.xyz);
  int tag=int(round(color.a));
  emitter=tag<0?1.:0.;
  sky=vec3(.686+.232*n.y);
  if(tag>0){
    vec4 q=textureSampleBarycoord(coords,bary,faces.xyz);
    if(tag>=256){
      // Luminous signs keep their radiance. Printed paper receives shading.
      emitter=tag==257?1.:0.;
      color.rgb=textureLod(atlas,q.xy,clamp(lod+log2(max(.2,hit)*.17),0.,2.)).rgb*color.rgb;
      tag=0;
    }
    if(tag>=128){
      sky=textureLod(baked,q.zw,0.).rgb*2.21;
      tag-=128;
    }
    if(tag>0){
      float index=float(tag-1);
      vec2 cell=vec2(mod(index,${cells}.),floor(index/${cells}.));
      float level=clamp(lod+log2(max(.2,hit)*.19),0.,4.);
      float inset=exp2(level)/(2.*float(textureSize(atlas,0).x)*${cellSize/atlasSize});
      vec2 uv=clamp(fract(q.xy),inset,1.-inset);
      color.rgb*=textureLod(atlas,(cell+uv)*${cellSize/atlasSize},level).rgb;
    }
  }
  return color.rgb;
}
// Alternate a surface ray with its sun visibility ray. Keep one traversal
// site so inlining on D3D11 does not duplicate the entire BVH and its stack
// for diffuse, glass, shadows and the optional second bounce.
vec3 bounce(vec3 p,vec3 dir,vec3 ld,float lod,vec2 rnd,bool shadowOnly,out float hit,out float source){
  hit=1.e12;source=0.;
  vec3 albedo=vec3(0.),sky=vec3(0.),normal=vec3(0.),incident=vec3(0.);
  vec3 firstAlbedo=vec3(0.),firstSky=vec3(0.),firstDirect=vec3(0.);
  float cosine=0.;
  bool further=false;
  int queries=shadowOnly?1:(secondBounce?4:2);
  for(int ray=0;ray<queries;ray++){
    bool sunRay=(ray&1)!=0;
    uvec4 faces;vec3 n,bary;float side,r;
    bool found=false;
    if(!sunRay||!(cosine<=0.))found=hitScene(p,sunRay?ld:dir,faces,n,bary,side,r);
    if(shadowOnly){incident=vec3(found?0.:1.);break;}
    if(sunRay){
      vec3 direct=cosine<=0.?vec3(0.):sunlight*cosine*(found?0.:1.);
      if(ray==1&&secondBounce&&hit<metres*4.){
        firstAlbedo=albedo;firstSky=sky;firstDirect=direct;
        further=true;
        dir=normalize(basis(normal,disc(rnd))+normal*sqrt(1.-rnd.y));
        continue;
      }
      incident=albedo*(sky+direct);
      break;
    }
    if(!found){incident=environment(dir);break;}
    float emitter;
    albedo=reflectance(faces,bary,n,ray==0?lod:3.55,r,sky,emitter);
    if(ray==0){hit=r;source=emitter;}
    if(emitter>.5){incident=albedo;break;}
    p=p+dir*r+n*clamp(.002+r*.00026,.002,.12);
    normal=n;
    cosine=dot(n,ld);
  }
  if(further){
    // Fade the further bounce into the preintegrated sky and ceiling fixtures.
    firstSky=mix(firstSky,min(incident,vec3(4.)),.336*(1.-smoothstep(metres,metres*4.,hit)));
    incident=firstAlbedo*(firstSky+firstDirect);
  }
  return incident;
}
void main(){
  vec2 uv=(floor(st/pixel)+.5)*pixel;
  vec4 pane=texture2D(glass,uv);
  float rawZ=texture2D(zMap,uv).r,paneZ=texture2D(glassZ,uv).r;
  bool glazing=pane.a>.001&&paneZ<rawZ;
  bool empty=rawZ>=.99999995;
  gl_FragColor=vec4(1.);
  reflectionOut=vec4(0.);
  if(empty&&!glazing)return;
  vec3 pos=positionAt(uv,rawZ);
  vec3 left=pos-surface(uv-vec2(pixel.x,0.));
  vec3 right=surface(uv+vec2(pixel.x,0.))-pos;
  vec3 down=pos-surface(uv-vec2(0.,pixel.y));
  vec3 up=surface(uv+vec2(0.,pixel.y))-pos;
  vec3 dx=dot(left,left)<dot(right,right)?left:right;
  vec3 dy=dot(down,down)<dot(up,up)?down:up;
  vec3 f=normalize(-pos);
  pos+=eye;
  vec3 normal=cross(dx,dy);
  normal=length(normal)<1.e-10?f:normalize(normal);
  if(dot(normal,f)<0.)normal=-normal;
  float dl=length(pos-eye);
  float bias=clamp(.00083+dl*.000237,.00127,metres*.055);
  vec3 orig=pos+normal*bias+f*bias*.24;
  vec2 xi=hash(gl_FragCoord.xy);
  vec2 r=fract(xi+sampleIndex*vec2(.754877667,.569840291));
  vec2 s=fract(xi.yx+sampleIndex*vec2(.318309886,.81723245)+.213);
  vec3 ld=normalize(sun+basis(sun,disc(s))*cone);
  vec2 extra=fract(hash(gl_FragCoord.yx+73.7)+sampleIndex*vec2(.61803399,.4029886));
  vec4 base=texture2D(surfaces,uv);
  vec3 indirect=vec3(1.);
  float shadow=1.;
  float gloss=clamp((base.a>1.5?3.:1.)-base.a,0.,1.);
  vec4 mirror=vec4(0.);
  // Reflection runs last because a pane or pond changes the shading frame.
  const int diffusePath=0,sunPath=1,mirrorPath=2;
  int paths=glazing||gloss>.075?3:2;
  for(int path=empty?mirrorPath:diffusePath;path<paths;path++){
    vec3 dir=ld;
    float lod=2.6;
    if(path==diffusePath){
      dir=normalize(basis(normal,disc(r))+normal*sqrt(1.-r.y));
    }else if(path==sunPath){
      if(!(dot(ld,normal)>-.014))continue;
    }else{
      if(glazing){
        pos=positionAt(uv,paneZ)+eye;
        f=normalize(eye-pos);
        normal=normalize(pane.xyz);
        if(dot(normal,f)<0.)normal=-normal;
        orig=pos+normal*.0014+f*.0011;
      }
      // The pond is identified by its high gloss on a lightmapped surface.
      // Perturb the reflected ray by two short waves in the horizontal plane.
      if(!glazing&&base.a>2.&&base.a<2.096&&normal.y>.93){
        vec2 p=pos.xz;
        vec2 r1=sin(p*vec2(21.1,38.6)+1.6*sin(p.yx*12.9));
        vec2 r2=sin(p.yx*vec2(77.4,26.9)+sin(p*6.3));
        normal=normalize(normal+vec3(.012*r1.x+.007*r2.x,0.,.014*r1.y+.008*r2.y));
      }
      vec3 ideal=reflect(-f,normal);
      float angular=glazing?length(pane.xyz):.006+.284*pow(1.-gloss,2.);
      vec2 d=fract(xi+vec2(.452,.135)+sampleIndex*vec2(.414213562,.73205081));
      dir=normalize(ideal+basis(ideal,disc(d))*angular);
      lod=angular*16.;
    }
    float hit,source;
    vec3 value=bounce(orig,dir,ld,lod,path==mirrorPath?extra.yx:extra,path==sunPath,hit,source);
    if(path==diffusePath){
      float contact=exp(-hit*.974);
      float local=exp(-hit/metres);
      // The atlas already carries occlusion and light from practical fixtures.
      // Keep a short contact term instead of multiplying the full AO twice.
      bool mapped=base.a>1.5;
      float weight=mapped?.213*local+.263*contact:.41*local+.355*contact;
      vec3 ambient=mix(vec3(.21),min(vec3(1.26),value),.81);
      indirect=mix(vec3(1.),ambient,weight);
      indirect+=min(vec3(2.2),value)*mix(.169,.119,float(mapped))*local;
      if(source>.5)indirect+=min(value,vec3(6.))*(mapped?.053:.394)*exp(-hit*.086);
      if(roof>.5)indirect=mix(indirect,vec3(1.),.095);
    }else if(path==sunPath){
      shadow=value.x;
    }else{
      float fresnel=pow(1.-clamp(dot(f,normal),0.,1.),5.);
      float str=glazing?mix(pane.a,.889,fresnel):
        mix(.03+.36*gloss*gloss,.87*sqrt(gloss),fresnel);
      mirror=vec4(min(vec3(9.),value)*str,str);
    }
  }
  if(base.a>3.5){indirect=vec3(1.);shadow=1.;}
  vec4 sampleLight=vec4(indirect,shadow);
#ifdef PHONE_ACCUMULATION
  gl_FragColor=sampleLight;
  reflectionOut=mirror;
#else
  float fraction=1./(sampleIndex+1.);
  gl_FragColor=sampleIndex<.5?sampleLight:mix(texture2D(previous,st),sampleLight,fraction);
  reflectionOut=sampleIndex<.5?mirror:mix(texture2D(previousReflection,st),mirror,fraction);
#endif
}`;

// Joint bilateral resolve. Average soft diffuse illumination over a wider
// region than mirror images. Never blur the primary material or text.
export const combine=`
varying vec2 st;
uniform sampler2D lighting,zMap,indirect,sunlit,reflection,glassZ;
uniform vec2 stepSize;
uniform float sampleIndex,nearPlane,farPlane;
float depth(float z){
  return nearPlane*farPlane/(farPlane-z*(farPlane-nearPlane));
}
void main(){
  float raw=texture2D(zMap,st).r,pane=texture2D(glassZ,st).r;
  float z=depth(raw),reflector=depth(min(raw,pane));
  vec4 sum=vec4(0.),spec=vec4(0.);
  float weight=0.,mWeight=0.;
  vec2 samplePoint=st/stepSize-.5,centre=floor(samplePoint+.5);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec2 offset=vec2(float(i),float(j)),uv=(centre+offset+.5)*stepSize;
    float d2=dot(centre+offset-samplePoint,centre+offset-samplePoint);
    float ds=texture2D(zMap,uv).r,dg=texture2D(glassZ,uv).r;
    float dz=abs(depth(ds)-z)/max(.018,z*.0045);
    float rz=abs(depth(min(ds,dg))-reflector)/max(.013,reflector*.0045);
    // Reject disocclusions. Normalising nine tiny weights can otherwise
    // substitute an entire window reflection for a thin foreground frame.
    float w=dz<5.5?exp(-d2*(sampleIndex<4.?.56:1.)-dz):0.;
    bool sameLayer=(dg<ds)==(pane<raw);
    float g=rz<5.5&&sameLayer?exp(-d2*(pane<raw?3.02:1.27)-rz):0.;
    sum+=texture2D(lighting,uv)*w;weight+=w;
    spec+=texture2D(reflection,uv)*g;mWeight+=g;
  }
  vec4 light=weight>1.e-5?sum/weight:vec4(1.);
  spec=mWeight>1.e-5?spec/mWeight:vec4(0.);
  vec3 ambient=texture2D(indirect,st).rgb;
  vec3 direct=max(vec3(0.),texture2D(sunlit,st).rgb-ambient);
  vec3 base=ambient*light.rgb+direct*light.a;
  gl_FragColor=vec4(base*(1.-spec.a)+spec.rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
