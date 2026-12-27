// Finishes for the lands. Same light, haze, shadows and grain textures as
// the mountain road; only what they are painted on is new.
import * as T from 'three'
import {common} from '../light.js'
import {soilGLSL} from '../soil-view.js'
import {cell} from './atlas.js'

const {abs}=Math
// A cheap sky for anything that mirrors it: horizon haze into blue, a
// little of the sun. The real sky shader is far too heavy to call here.
const skyTint=/*glsl*/`
vec3 skyTint(vec3 r){
  float h=max(0.,r.y);
  vec3 zenith=mix(vec3(.30,.47,.69),vec3(.23,.27,.42),dusk);
  vec3 c=mix(fogTint(r),zenith,(1.-exp(-h*3.1))*(1.-rainCloud));
  float s=sat(dot(r,sun));
  return c+keyLight*(.16*pow(s,24.)+1.1*pow(s,420.))*(1.-rainCloud);
}`

// ---- built things --------------------------------------------------------
const buildVertex=/*glsl*/`
attribute vec4 tint;
attribute vec3 finish;
varying vec3 P,N;
varying vec4 paint;
varying vec2 uvM;
flat varying float kind;
flat varying float seed;
uniform float clock,wind;
void main(){
  vec3 p=position,n=normal;
  kind=finish.z;uvM=finish.xy;paint=tint;
  seed=0.;
  #ifdef USE_INSTANCING
    mat4 frame=instanceMatrix;
    vec3 root=frame[3].xyz;
    seed=fract(dot(floor(root.xz),vec2(.1931,.3717)));
    if(abs(kind-8.)<.5){
      float gust=sin(clock*1.31+root.x*.043+root.z*.031)+.5*sin(clock*2.9+root.z*.21);
      float bend=finish.y*finish.y;
      p.x+=bend*(.11*gust+.05*sin(clock*4.7+p.y*1.9+p.x));
      p.z+=bend*.07*sin(clock*3.6+root.x+p.z*1.4);
    }
    P=(frame*vec4(p,1.)).xyz;
    N=mat3(frame)*(n/max(vec3(1e-4),vec3(dot(frame[0].xyz,frame[0].xyz),dot(frame[1].xyz,frame[1].xyz),dot(frame[2].xyz,frame[2].xyz))));
    #ifdef USE_INSTANCING_COLOR
      if(tint.r>.99&&tint.g<.01&&tint.b>.99)paint.rgb=instanceColor;
    #endif
  #else
    P=p;N=n;
  #endif
  gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(P-cameraPosition),1.);
}`
const buildFrag=/*glsl*/`
varying vec3 P,N;
varying vec4 paint;
varying vec2 uvM;
flat varying float kind;
flat varying float seed;
uniform sampler2D chip,schist,boards;
uniform float damp,lampsOn;
`+skyTint+/*glsl*/`
float edgeOf(float x,float at,float w){float f=fwidth(x);return smoothstep(w+f,w-f*.2,abs(x-at));}
void main(){
  vec3 n=normalize(N),V=cameraPosition-P;
  float dist=length(V);V/=dist;
  if(dot(n,V)<0.)n=-n;
  int k=int(kind+.5);
  vec3 c=paint.rgb;
  float ao=paint.a,night=sat(dusk*.92+under+rainCloud*.35);
  if(passId>.5){
    if(k==6){gl_FragColor=vec4(aerial(c*(.5+.9*night),P),1.);return;}
    if(k==7)c=texture2D(boards,uvM).rgb;
    c*=ambientLight(n,P)*ao+keyLight*(.10+sat(dot(n,sun)))*surfaceLight(P,n)*.9;
    gl_FragColor=vec4(aerial(c,P),1.);return;
  }
  float near=1.-smoothstep(26.,90.,dist);
  vec3 w=abs(n);
  vec2 wall=w.y>.7?P.xz:vec2(P.x*step(w.x,w.z)+P.z*step(w.z,w.x),P.y);
  vec4 grit=texture2D(chip,wall*.61),cloud=texture2D(fields,wall*.043+seed),streak=texture2D(schist,vec2(wall.x*.31,wall.y*.045)+seed);
  float grain=grit.z-.5,spec=.03,gloss=42.,mirror=0.,glow=0.,wrap=.10;
  if(k==0){c*=1.+grain*.16+(cloud.r-.5)*.13;}
  else if(k==1){
    // Concrete: form boards, rain streaks from the edges, algae low down.
    float lift=edgeOf(fract(uvM.y/1.24),.02,.010)*.4+edgeOf(fract(uvM.x/2.48),.02,.006)*.35;
    c*=.86+.30*cloud.g+grain*.26*near-lift*.16*near;
    c*=mix(1.,.62+.56*streak.b,.62*(1.-w.y*.7));
    c=mix(c,c*vec3(.66,.72,.50),(1.-ao)*.55*smoothstep(.38,.7,cloud.b));
  }else if(k==2){
    vec2 b=uvM/vec2(.25,.077);b.x+=.5*mod(floor(b.y),2.);
    float detail=1.-smoothstep(.25,1.2,max(fwidth(b.x),fwidth(b.y)));
    vec2 f=abs(fract(b)-.5);
    float joint=max(smoothstep(.45,.48,f.x),smoothstep(.39,.44,f.y))*detail;
    c*=.80+.42*mix(.5,hash21(floor(b)),detail)*(.8+.4*cloud.r);
    c=mix(c,vec3(.53,.50,.45),joint*.7);c*=.9+.3*grain;
  }else if(k==3){
    // Corrugated iron: seams, lapped sheets, rust where the water sits.
    float x=uvM.x/.076,fine=1.-smoothstep(.3,1.3,fwidth(x));
    float wave=cos(x*6.28318);
    vec3 side=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.)));
    n=normalize(n+side*wave*.42*fine);
    float sheet=hash21(vec2(floor(uvM.x/.83),floor(uvM.y/2.4))+seed*40.);
    c*=.82+.24*sheet+.10*wave*fine;
    float worn=smoothstep(.52,.80,cloud.r*.5+streak.g*.42+sheet*.20);
    c=mix(c,vec3(.40,.215,.115)*(.7+.6*grit.b),worn*.74);
    spec=.16*(1.-worn);gloss=26.;mirror=.13*(1.-worn);
  }else if(k==4){
    c*=.90+.16*cloud.r+grain*.10*near;spec=.34;gloss=64.;mirror=.15;
    c=mix(c,vec3(.36,.21,.13),.42*smoothstep(.62,.84,streak.b*.5+cloud.g*.45));
  }else if(k==5||k==13){
    bool tall=k==13;
    float F=tall?3.7:3.15,B=tall?1.5:2.86;
    vec2 g=vec2(uvM.x/B,uvM.y/F),id=floor(g),f=fract(g);
    float r=hash21(id+floor(seed*97.)),r2=hash21(id.yx+floor(seed*61.)+7.);
    float fw=max(fwidth(g.x),fwidth(g.y));
    float clear_=1.-smoothstep(.35,1.1,fw);
    vec2 half_=tall?vec2(.47,.40):vec2(r2<.18?.17:.29,.235);
    vec2 q=abs(f-vec2(.5,tall?.5:.50));
    float inside=smoothstep(half_.x+fw*.6,half_.x-fw*.4,q.x)*smoothstep(half_.y+fw*.6,half_.y-fw*.4,q.y);
    inside=mix((half_.x*half_.y)*4.,inside,clear_);
    float bars=tall?0.:max(edgeOf(f.x*B,.5*B,.030),max(edgeOf(fract(f.x*B/.16),.5,.09)*.55,edgeOf(fract(f.y*F/.42),.5,.035)*.5))*near;
    vec3 wallC=c*(.86+.24*cloud.r+grain*.14)*mix(1.,.66+.5*streak.b,.55);
    // Sunshade shadow and the damp line under each sill.
    wallC*=1.-.30*clear_*smoothstep(.80,.74,f.y)*step(.735,f.y)*step(q.x,half_.x+.06)*(1.-rainCloud);
    wallC*=1.-.16*clear_*smoothstep(.27,.02,f.y)*step(q.x,half_.x);
    vec3 R=reflect(-V,n);
    vec3 room=mix(vec3(.085,.095,.10),vec3(.30,.25,.19)*(.5+r),r2*.55);
    float fres=.10+.62*pow(1.-sat(dot(n,V)),3.);
    vec3 pane=mix(room,skyTint(vec3(R.x,abs(R.y)+.04,R.z)),tall?.34+.5*fres:fres);
    if(tall)pane*=mix(vec3(.62,.80,.86),vec3(.86,.83,.70),step(.6,seed));
    float on=step(r,.16+.50*night)*smoothstep(.12,.55,night);
    pane=mix(pane,mix(vec3(1.,.80,.47),vec3(.80,.92,1.),step(.7,r2))*(.72+.4*r2),on*.86);
    c=mix(wallC,pane*(1.-bars*.62),inside);
    glow=on*inside*.62;
    // Split air conditioners below some windows.
    if(!tall&&r2>.72){
      vec2 a=abs(f-vec2(.70,.13))-vec2(.12,.07);
      float unit_=clear_*step(max(a.x,a.y),0.);
      c=mix(c,vec3(.72,.72,.69)*(.7+.5*step(.3,fract(f.x*9.))),unit_);
    }
    if(tall)c*=1.-.32*edgeOf(f.x,.0,.03)*clear_;
    spec=inside*.35;gloss=180.;
  }else if(k==6){
    float level=.72+.95*night;
    gl_FragColor=vec4(aerial(c*level,P),1.);return;
  }else if(k==7){
    c=texture2D(boards,uvM).rgb;
    float face=pow(sat(dot(n,V)),4.);
    glow=.10+face*(.07+.22*night);spec=.10;gloss=90.;
  }else if(k==8){
    wrap=.34;c*=.82+.36*cloud.g+grain*.18;
    float back=pow(sat(dot(-V,sun)),3.);
    c*=1.+.9*back*(1.-rainCloud);spec=.10;gloss=18.;
  }else if(k==9){
    float ring=fract(uvM.y*2.6);
    c*=.74+.42*streak.b+grain*.2-.12*smoothstep(.9,1.,ring)*near;
  }else if(k==10){
    vec3 R=reflect(-V,n);
    float fres=.06+.8*pow(1.-sat(dot(n,V)),4.);
    c=mix(c,skyTint(vec3(R.x,abs(R.y),R.z)),fres);spec=.6;gloss=300.;
  }else if(k==11){
    float straw=texture2D(schist,vec2(uvM.x*1.9,uvM.y*.21)).b;
    c*=.58+.72*straw+grain*.3;c*=.85+.2*fract(uvM.y*2.2);
  }else if(k==12){
    float s=fract(uvM.x/1.),f=fwidth(uvM.x);
    float d=smoothstep(.5-f,.5+f,s)*(1.-smoothstep(1.-f,1.,s));
    c=mix(c,vec3(.075,.075,.08),mix(d,.5,smoothstep(.4,1.,f)));c*=.86+.2*cloud.r+grain*.2;
  }else if(k==14){c*=.86+.26*cloud.r;wrap=.24;}
  else if(k==16){
    vec2 t=P.xz/.6;vec2 e=abs(fract(t)-.5);float f=fwidth(t.x)+fwidth(t.y);
    float joint=smoothstep(.47-f*.3,.49,max(e.x,e.y))*(1.-smoothstep(.3,1.,f));
    c*=(.84+.26*hash21(floor(t))*(1.-smoothstep(.3,1.,f))+grain*.2)*(1.-.35*joint);
  }
  float sh=surfaceLight(P,n),nl=dot(n,sun);
  float lit=sat(mix(nl,nl*.5+.5,wrap));
  if(k==8)lit=max(lit,sat(-nl)*.55);
  vec3 col=c*(ambientLight(n,P)*ao*(.94+.10*w.y)+keyLight*(lit+.12)*sh*mix(1.,ao,.45));
  vec3 H=normalize(V+sun);
  col+=keyLight*spec*pow(sat(dot(n,H)),gloss)*sh;
  if(mirror>0.){vec3 R=reflect(-V,n);col=mix(col,skyTint(R)*.9,mirror*(.35+.65*pow(1.-sat(dot(n,V)),3.))*ao);}
  float wet=damp*.17*w.y*step(0.,n.y);
  col*=1.-wet;
  col+=c*glow;
  gl_FragColor=vec4(aerial(col,P),1.);
}`

// ---- the plain -----------------------------------------------------------
// Fields are laid out in world metres, so the near ground, the far ground
// and two sheets that overlap at the interchange all show the same plots.
export const plainGLSL=skyTint+/*glsl*/`
struct Field{vec3 colour;float water;float rows;float bund;float tall;};
Field fieldAt(vec2 p,float foot){
  vec4 warp=texture2D(fields,p*.00061);
  vec2 q=mat2(.921,.389,-.389,.921)*p+38.*(warp.rg-.5);
  vec2 size=vec2(58.,31.);
  q.x+=21.*floor(q.y/size.y);
  vec2 id=floor(q/size),f=(q/size-id)*size;
  float h=hash21(id+3.);
  // Some plots are halved again.
  if(h>.55){float cut=size.x*(.36+.3*fract(h*17.));float s=step(cut,f.x);f.x=mix(f.x,f.x-cut,s);size.x=mix(cut,size.x-cut,s);id.x+=s*.37;}
  float e=min(min(f.x,size.x-f.x),min(f.y,size.y-f.y));
  float crop=hash21(id*1.7+11.),age=hash21(id.yx+5.);
  Field o;o.water=0.;o.tall=1.;
  vec3 young=mix(vec3(.268,.405,.098),vec3(.335,.455,.128),age);
  vec3 full=mix(vec3(.180,.305,.082),vec3(.232,.350,.094),age);
  vec3 ripe=mix(vec3(.560,.455,.165),vec3(.615,.520,.225),age);
  vec3 mud=mix(vec3(.262,.222,.170),vec3(.330,.282,.214),age);
  o.colour=crop<.34?young:crop<.60?full:crop<.72?ripe:crop<.80?mud:crop<.90?mix(vec3(.61,.54,.105),vec3(.42,.45,.12),age*.6):mix(vec3(.355,.40,.165),vec3(.43,.41,.215),age);
  if(crop<.34)o.water=smoothstep(.62,.30,age)*.85;
  if(crop>=.72&&crop<.80)o.water=age>.45?1.:.25;
  o.rows=.5+.5*sin((fract(h*7.)>.5?f.x:f.y)*24.);
  o.bund=smoothstep(.62+foot*.7,.22,e);
  return o;
}
vec3 plainColour(vec3 p,vec3 n,vec3 V,float dist,float home,float sand,float town,out float wetness){
  float foot=dist*.0016;
  vec4 broad=texture2D(fields,p.xz*.0043),mid=texture2D(fields,p.xz*.047),tuft=texture2D(chip,p.xz*.41),blade=texture2D(schist,p.xz*.83);
  float near=1.-smoothstep(30.,120.,dist);
  Field f=fieldAt(p.xz,foot);
  float rows=mix(.5,f.rows,1.-smoothstep(12.,46.,dist));
  float speck=(tuft.b-.5)*.62+(blade.b-.5)*.5;
  vec3 crop=f.colour*(.80+.40*mid.g)*(1.+speck*.52*near)*mix(1.,.80+.36*rows,.9);
  vec3 bund=mix(vec3(.225,.295,.105),vec3(.40,.34,.24),smoothstep(.50,.72,mid.r+speck*.25));
  wetness=f.water*(1.-f.bund)*(1.-home)*(1.-sand)*(1.-town);
  vec3 c=mix(crop,bund*(1.+speck*.4),f.bund*.92);
  // Swept earth, leaves and shade under the trees of a homestead.
  vec3 yard=mix(vec3(.345,.285,.205),vec3(.205,.235,.095),smoothstep(.38,.66,mid.g+speck*.3));
  c=mix(c,yard*(.78+.42*mid.b)*(1.+speck*.4),smoothstep(.12,.55,home));
  vec3 beach=mix(vec3(.545,.490,.385),vec3(.300,.262,.205),smoothstep(1.25,.42,p.y));
  float reed=smoothstep(.47,.64,mid.r*.6+broad.g*.5)*smoothstep(.75,1.5,p.y);
  beach=mix(beach,vec3(.300,.345,.135),reed*.8);
  c=mix(c,beach*(.86+.28*mid.b+speck*.3),smoothstep(.15,.75,sand));
  vec3 street=mix(vec3(.385,.360,.325),vec3(.300,.290,.180),smoothstep(.50,.70,mid.g+.2*broad.r));
  c=mix(c,street*(.82+.36*mid.b+speck*.34),smoothstep(.25,.6,town));
  c*=.86+.28*broad.r;
  // The last hand of mud above any waterline.
  float shore=smoothstep(.86,.34,p.y);
  c=mix(c,vec3(.205,.172,.128)*(.8+.4*mid.g),shore*.85);
  return c;
}
vec3 crownColour(vec3 p,vec3 n){
  vec3 g=texture2D(groves,p.xz*.021+p.y*.031).rgb,m=texture2D(fields,p.xz*.0137).rgb;
  vec3 c=mix(vec3(.108,.178,.060),vec3(.262,.345,.108),sat(g.g*.8+.36*m.g));
  return c*(.44+.80*g.r)*(.72+.42*sat(n.y));
}
vec3 floodedField(vec3 c,vec3 p,vec3 V,float wetness,float dist,float sh){
  if(wetness<.02)return c;
  vec2 t=texture2D(fields,p.xz*.31+clock*.011).rg-.5;
  vec3 n=normalize(vec3(t.x*.045,1.,t.y*.045));
  vec3 R=reflect(-V,n);R.y=abs(R.y);
  float fres=.05+.80*pow(1.-sat(dot(n,V)),3.6);
  float stems=smoothstep(.40,.62,texture2D(chip,p.xz*.93).b);
  float open=wetness*(1.-.62*stems*(1.-smoothstep(20.,90.,dist)));
  vec3 surface=mix(c*vec3(.60,.58,.52),skyTint(R),fres)+keyLight*.6*pow(sat(dot(R,sun)),900.)*sh;
  return mix(c,surface,sat(open));
}
`
const groundFrag=soilGLSL+/*glsl*/`
uniform sampler2D schist,chip,slate,groves;
uniform float damp,odometer;
uniform vec2 canopySample,terrainReach;
`+plainGLSL+/*glsl*/`
void main(){
  if(P.y<.3)discard;
  vec3 n=normalize(N);
  float home=min(paint.x,1.),canopy=max(0.,paint.x-1.),sand=paint.y,town=paint.z;
  if(passId>.5){
    vec3 g=mix(vec3(.225,.300,.105),vec3(.37,.33,.25),town>1.02?0.:max(sand,town))*(.84+.3*texture2D(fields,P.xz*.05).r);
    g*=ambientLight(n,P)+keyLight*(.079+sat(dot(n,sun)))*surfaceLight(P,n);
    gl_FragColor=vec4(aerial(g,P),1.);return;
  }
  float delta=coord.y-odometer;
  float reach=abs(delta)/(delta>0.?terrainReach.x:terrainReach.y);
  if(reach>.72){
    float phase=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+canopySample.x);
    if(smoothstep(.90,.992,reach)>phase)discard;
  }
  vec3 V=cameraPosition-P;float dist=length(V);V/=dist;
  float sh=surfaceLight(P,n),wetness=0.;
  float off=coord.x;
  vec3 c;
  if(canopy>.02){
    c=mix(plainColour(P,n,V,dist,1.,0.,0.,wetness),crownColour(P,n),smoothstep(.02,.35,canopy));wetness=0.;
  }else if(town>1.02){
    // Clipped lawn with the stripes of the mower and a worn edge.
    vec4 a=texture2D(schist,P.xz*.47),m=texture2D(fields,P.xz*.093);
    float stripe=smoothstep(-.12,.12,sin(P.x*1.15+P.z*.62));
    c=mix(vec3(.170,.262,.068),vec3(.222,.330,.090),stripe)*(.74+.52*a.b)*(.86+.3*m.r);
    c=mix(vec3(.40,.37,.32),c,smoothstep(1.02,1.9,town));
  }else c=plainColour(P,n,V,dist,home,sand,town,wetness);
  // The bank of the road: mown grass, bare patches, a dusty shoulder.
  float side=1.-smoothstep(13.,24.,off);
  float slope=sat((1.-n.y)*9.);
  float verge=town>1.02?0.:max(side*slope,1.-smoothstep(.5,3.,off));
  if(verge>.01){
    vec4 a=texture2D(schist,P.xz*.47),b=texture2D(chip,P.xz*.83),m=texture2D(fields,P.xz*.093+P.y*.04);
    float fine=(b.z-.48)*(1.-smoothstep(22.,70.,dist));
    vec3 grass=mix(vec3(.168,.225,.062),vec3(.318,.392,.128),sat(a.b*.8+m.r*.7-.36));
    grass+=fine*.22+(a.b-.5)*.10;
    float bare=smoothstep(.55,.74,m.g*.7+a.a*.34);
    vec3 earth=vec3(.375,.315,.235)*(.82+.4*a.b)+fine*.24;
    grass=mix(grass,earth,bare*.72);
    float dust=1.-smoothstep(.15,1.1,off+.5*(m.r-.5));
    grass=mix(grass,vec3(.42,.385,.33)*(.84+.3*a.b)+fine*.3,dust*step(0.,off)*.9);
    // Between the kerbs of the median everything is turned soil and lawn.
    if(off<0.){grass=mix(vec3(.205,.285,.085),vec3(.33,.26,.18),smoothstep(.56,.70,m.g*.6+a.b*.35))*(.8+.42*a.b)+fine*.2;}
    c=mix(c,grass,verge);wetness*=1.-verge;
  }
  vec4 contact=groundContact(P);
  c*=1.-.46*contact.z*contact.w;
  float nl=sat(dot(n,sun));
  c*=1.-damp*.15*(1.-wetness);
  vec3 col=c*(ambientLight(n,P)+keyLight*(nl+.10)*sh);
  col=floodedField(col,P,V,wetness,dist,sh);
  gl_FragColor=vec4(aerial(col,P),1.);
}`

// ---- the far country ------------------------------------------------------
const farVertex=/*glsl*/`
uniform vec2 terrainReach;
uniform float odometer;
attribute vec4 lie;
varying vec3 P,N;
varying float station;
varying vec3 land_;
void main(){
  float along=lie.x-odometer;
  float fade=abs(along)/(along<0.?terrainReach.y:terrainReach.x);
  vec3 p=position;
  float inside=max(lie.y,smoothstep(.70,.88,fade));
  p.y=mix(-9.,p.y-.16*(1.-lie.y),inside);
  P=p;N=normal;station=abs(along);
  land_=vec3(fract(lie.z),floor(lie.z)*.01,lie.w);
  gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(p-cameraPosition),1.);
}`
const farFrag=common+/*glsl*/`
uniform sampler2D schist,chip,groves;
varying vec3 P,N;
varying float station;
varying vec3 land_;
`+plainGLSL+/*glsl*/`
void main(){
  if(P.y<.3)discard;
  vec3 V=cameraPosition-P;float dist=length(V);V/=dist;
  vec3 n=normalize(N);
  float home=land_.x,sand=land_.y,canopy=land_.z,wetness;
  vec3 c=plainColour(P,n,V,dist,home,sand,0.,wetness);
  c=mix(c,crownColour(P,n),smoothstep(.12,.42,canopy));
  wetness*=1.-smoothstep(.1,.3,canopy);
  vec3 col=c*(ambientLight(n,P)+keyLight*(sat(dot(n,sun))+.10));
  col=floodedField(col,P,V,wetness,dist,1.);
  float tail=smoothstep(3300.,3900.,station);
  if(tail>0.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<tail)discard;
  gl_FragColor=vec4(aerial(col,P),1.);
}`

export function landMaterials(u){
  const works=new T.ShaderMaterial({vertexShader:buildVertex,fragmentShader:common+buildFrag,uniforms:u,side:T.DoubleSide})
  works.name='Built surfaces'
  return {works,far:new T.ShaderMaterial({vertexShader:farVertex,fragmentShader:farFrag,uniforms:u,side:T.DoubleSide})}
}
export const landGround=groundFrag
