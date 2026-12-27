// The distant edge of the world, in place of the mountain panorama.
export const landSky={
  delta:/*glsl*/`
vec3 mountain(vec3 d,float u,float angle,vec3 sky){
  // Two ranks of far trees standing in the haze, broken by open water.
  float a=atan(d.x,-d.z);
  float t=texture2D(fields,vec2(a*1.9,.31)).r*.62+texture2D(fields,vec2(a*7.3,.77)).g*.38;
  float s=texture2D(fields,vec2(a*3.1+.4,.13)).g*.6+texture2D(fields,vec2(a*13.,.52)).b*.4;
  float w=.0012;
  float back=smoothstep(w,-w,angle-(.0035+.0095*smoothstep(.30,.72,t)));
  float front=smoothstep(w,-w,angle-(.0010+.0085*smoothstep(.40,.74,s)));
  vec3 fog=fogTint(d);
  vec3 c=mix(sky,mix(fog,vec3(.42,.50,.50)*(.7+.3*bounce),.34),back*.8);
  c=mix(c,mix(fog,vec3(.27,.36,.27)*(.72+.4*bounce),.42),front*.86);
  return mix(c,mist,.7*rainCloud*(back+front)*.5);
}`
}
