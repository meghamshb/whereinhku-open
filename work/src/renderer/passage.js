// Shared by the visible colour, shadow-depth and ray passes. Only original
// city shells are cut where a legacy walk passes through a sealed arcade.
export const passageTest=`
uniform sampler2D maskTex;
uniform vec4 originXZ;
bool inPassage(vec3 p){
  vec2 uv=(p.xz-originXZ.xy)*originXZ.zw;
  if(any(lessThan(uv,vec2(0.)))||any(greaterThanEqual(uv,vec2(1.))))return false;
  // The street mask has no mipmaps. An implicit gradient here also
  // affects every caller inside the divergent secondary-ray loop.
  vec2 delta=p.y-textureLod(maskTex,uv,0.).rg;
  return (delta.x>-.07&&delta.x<3.46)||(delta.y>-.07&&delta.y<3.46);
}`;
