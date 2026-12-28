/* ===== engine: maths, geometry kit, shaders, sky, sea, particles ===== */
const T=THREE,PI=Math.PI,{sin,cos,abs,min,max,sqrt,hypot,floor,exp,atan2}=Math;
const $=i=>document.getElementById(i);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),cl=(v,a=0,b=1)=>max(a,min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const rnd=(i,j=0)=>{const s=sin(i*127.1+j*311.7)*43758.5453;return s-floor(s)},rand=(a,b)=>a+Math.random()*(b-a);
const angTo=(a,b,k)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return a+d*k};
const vnoise=(x,z)=>{const i=floor(x),j=floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(rnd(i,j),rnd(i+1,j),u),lerp(rnd(i,j+1),rnd(i+1,j+1),u),v)};

/* Every shape is a parametric grid. aX = (bone, sway, glow); glow -1 marks ground. */
class Kit{
 constructor(){this.I=[];this.P=[];this.N=[];this.C=[];this.X=[];this.bone=0;this.glow=0}
 grid(fn,nu,nv,o={}){if(this.q){if(nu>6)nu=max(6,Math.round(nu*this.q));if(nv>6)nv=max(5,Math.round(nv*this.q))}
  const s=o.s==null?[1,1,1]:o.s.length?o.s:[o.s,o.s,o.s],r=o.r||[0,0,0],p=o.p||[0,0,0],[sx,cx,sy,cy,sz,cz]=[sin(r[0]),cos(r[0]),sin(r[1]),cos(r[1]),sin(r[2]),cos(r[2])];
  const V=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){let[x,y,z]=fn(i/nu,j/nv,i,j);x*=s[0];y*=s[1];z*=s[2];[x,y]=[x*cz-y*sz,x*sz+y*cz];[y,z]=[y*cx-z*sx,y*sx+z*cx];[x,z]=[x*cy+z*sy,z*cy-x*sy];V.push([x+p[0],y+p[1],z+p[2]])}
  const id=(i,j)=>j*(nu+1)+i,A=V.map(()=>[0,0,0]),col=typeof o.c=='function'?o.c:()=>o.c,F=[];
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)for(const t of[[id(i,j),id(i+1,j),id(i+1,j+1)],[id(i,j),id(i+1,j+1),id(i,j+1)]]){
   const[a,b,c]=t.map(k=>V[k]),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
   if(hypot(...n)<1e-9)continue;for(const k of t)for(let q=0;q<3;q++)A[k][q]+=n[q];F.push([t,n,i,j])}
  if(o.w)for(let j=0;j<=nv;j++){const a=A[id(0,j)],b=A[id(nu,j)];for(let q=0;q<3;q++)a[q]=b[q]=a[q]+b[q]}
  const vc=o.vc&&V.map((_,k)=>{const i=k%(nu+1),j=floor(k/(nu+1)),c=o.vc(i/nu,j/nv,i,j);return typeof c=='string'?rgb(c):c});
  if(!o.flat&&(vc||typeof o.c!='function')){const n0=this.P.length/3,c0=vc?0:typeof o.c=='string'?rgb(o.c):o.c,b=o.b??this.bone,g=o.g??this.glow;for(let k=0;k<V.length;k++){const m=A[k],l=hypot(...m)||1,q=vc?vc[k]:c0,v=floor(k/(nu+1))/nv;this.P.push(V[k][0],V[k][1],V[k][2]);this.N.push(m[0]/l,m[1]/l,m[2]/l);this.C.push(q[0],q[1],q[2]);this.X.push(b,o.sw?(typeof o.sw=='function'?o.sw(v):o.sw):0,g)}for(const[t]of F)this.I.push(n0+t[0],n0+t[1],n0+t[2]);return this}
  for(const[t,n,i,j]of F){const c=vc?0:col(i/nu,j/nv,i,j),cc=typeof c=='string'?rgb(c):c;for(const k of t){const m=o.flat?n:A[k],l=hypot(...m)||1,q=vc?vc[k]:cc,v=floor(k/(nu+1))/nv;this.I.push(this.P.length/3);this.P.push(V[k][0],V[k][1],V[k][2]);this.N.push(m[0]/l,m[1]/l,m[2]/l);this.C.push(q[0],q[1],q[2]);this.X.push(o.b??this.bone,o.sw?(typeof o.sw=='function'?o.sw(v):o.sw):0,o.g??this.glow)}}
  return this}
 lathe(pf,n,o){return this.grid((u,v)=>{const q=v*(pf.length-1),k=min(floor(q),pf.length-2),f=q-k,r=lerp(pf[k][0],pf[k+1][0],f),y=lerp(pf[k][1],pf[k+1][1],f),a=u*2*PI;return[sin(a)*r,y,cos(a)*r]},n,o.nv||pf.length-1,{w:1,...o})}
 ball(r,o){return this.grid((u,v)=>{const a=u*2*PI,b=(v-.5)*PI;return[sin(a)*cos(b)*r,sin(b)*r,cos(a)*cos(b)*r]},o.n||12,o.m||8,{w:1,...o})}
 cyl(a,b,h,o){return this.lathe([[0,0],[b,0],[b,.001],[a,h-.001],[a,h],[0,h]],o.n||8,{flat:1,...o})}
 box(w,h,d,o){const F=[[[-1,-1,1],[2,0,0],[0,2,0]],[[1,-1,-1],[-2,0,0],[0,2,0]],[[1,-1,1],[0,0,-2],[0,2,0]],[[-1,-1,-1],[0,0,2],[0,2,0]],[[-1,1,1],[2,0,0],[0,0,-2]],[[-1,-1,-1],[2,0,0],[0,0,2]]];for(const[a,u,v]of F)this.grid((s,t)=>[(a[0]+u[0]*s+v[0]*t)*w/2,(a[1]+u[1]*s+v[1]*t)*h/2,(a[2]+u[2]*s+v[2]*t)*d/2],1,1,{flat:1,...o});return this}
 tube(pt,r,o={}){const n=pt.length,at=v=>{const q=v*(n-1),k=min(floor(q),n-2),f=q-k,g=i=>pt[cl(i,0,n-1)],[a,b,c,d]=[g(k-1),g(k),g(k+1),g(k+2)];return[0,1,2].map(i=>.5*(2*b[i]+(c[i]-a[i])*f+(2*a[i]-5*b[i]+4*c[i]-d[i])*f*f+(3*b[i]-a[i]-3*c[i]+d[i])*f*f*f))},z=pt[n-1].map((q,i)=>abs(q-pt[0][i])),up=o.up||(z[1]>max(z[0],z[2])?[0,.01,1]:[0,1,.01]);
  return this.grid((u,v)=>{const c=at(v),e=at(min(1,v+.01)),b0=at(max(0,v-.01)),t=e.map((x,i)=>x-b0[i]),l=hypot(...t)||1;t.forEach((x,i)=>t[i]=x/l);let N=[up[1]*t[2]-up[2]*t[1],up[2]*t[0]-up[0]*t[2],up[0]*t[1]-up[1]*t[0]];const m=hypot(...N)||1;N=N.map(x=>x/m);const B=[t[1]*N[2]-t[2]*N[1],t[2]*N[0]-t[0]*N[2],t[0]*N[1]-t[1]*N[0]],a=u*2*PI,R=typeof r=='function'?r(v):r,R2=R*(o.f||1);return c.map((x,i)=>x+cos(a)*N[i]*R+sin(a)*B[i]*R2)},o.n||6,o.nv||(n-1)*4,{w:1,...o})}
 /* stamp a finished kit into this one: still scenery becomes one mesh */
 /* one leaf: two triangles lit as part of the round crown it grows on */
 leaf(p,n,r,a,c,sw=0){const l=hypot(n[0],n[2])||1,u=[n[2]/l,0,-n[0]/l],v=[-n[1]*n[0]/l,l,-n[1]*n[2]/l],e=(i,q)=>(u[i]*cos(a+q)+v[i]*sin(a+q))*r,A=[0,1,2].map(i=>p[i]-e(i,0)),B=[0,1,2].map(i=>p[i]+e(i,0)+n[i]*r*.1),C=[0,1,2].map(i=>p[i]+e(i,PI/2)*.42+n[i]*r*.22),D=[0,1,2].map(i=>p[i]-e(i,PI/2)*.42+n[i]*r*.22);for(const t of[A,C,B,A,B,D]){this.P.push(...t);this.N.push(...n);this.C.push(...c);this.X.push(0,sw,0)}}
 stamp(k,x,y,z,s=1,ry=0){const c=cos(ry),d=sin(ry),{P,N,C,X,I}=k,n0=this.P.length/3;for(let i=0;i<I.length;i++)this.I.push(n0+I[i]);for(let i=0;i<P.length;i+=3){this.P.push(x+(P[i]*c+P[i+2]*d)*s,y+P[i+1]*s,z+(P[i+2]*c-P[i]*d)*s);this.N.push(N[i]*c+N[i+2]*d,N[i+1],N[i+2]*c-N[i]*d);this.C.push(C[i],C[i+1],C[i+2]);this.X.push(X[i],X[i+1]*s,X[i+2])}}
 geo(){return this.g||(this.g=geom({position:this.P,normal:this.N,aCol:this.C,aX:this.X},this.I))}
}
const geom=(o,I)=>{const g=new T.BufferGeometry();if(I)g.setIndex(new T.BufferAttribute(new Uint32Array(I),1));for(const k in o)g.setAttribute(k,new T.BufferAttribute(o[k]instanceof Float32Array?o[k]:new Float32Array(o[k]),3));return g};
/* a model is made on first use; low() is the lighter copy shown far away */
const lazy=f=>{let k,l;const g=()=>{if(!k){k=new Kit();f(k)}return k};g.low=()=>{if(!l){l=new Kit();l.q=.58;f(l)}return l};return g};

/* uniforms every material shares */
const U={uT:{value:0},uSun:{value:[.5,.7,.5]},uSunC:{value:[1,1,1]},uAmb:{value:[.5,.5,.6]},uGnd:{value:[.3,.3,.3]},uTop:{value:[.2,.4,.6]},uHor:{value:[1,.7,.5]},uFog:{value:.008},uDisc:{value:[0,.2,-1]},uDiscC:{value:[1,.9,.7,.05]},uStar:{value:0},uCloud:{value:[1,.8,.7,.6]},uSeaA:{value:[.4,.85,.8]},uSeaB:{value:[.03,.3,.36]},
 uFocus:{value:[0,0,0,0]},uDepth:{value:0},uShadow:{value:null},uSh:{value:1},uGrain:{value:2048},uFine:{value:1},uC:{value:[0,0,0]},uR:{value:[1,0,0]},uU:{value:[0,1,0]},uLamp:{value:new Float32Array(24)},uFlash:{value:0}};
const NOISE=`float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}`;
const FOGF=`uniform vec3 uHor,uSun,uSunC,uDisc;uniform float uFog,uFlash;vec3 fogged(vec3 c,vec3 w){vec3 d=w-cameraPosition;float l=length(d);d/=l;float f=1.-exp(-pow(l*uFog,1.7));vec3 k=uHor+uSunC*.22*pow(max(dot(d,normalize(uDisc)),0.),6.);return mix(c,k,f)+uFlash*.25;}`;
/* bones: 1-2 legs, 3-4 arms, 5 head, 6 cloth, 7 worm, 8 flag, 9 eyes, 10 mouth. On a body aX.y runs 0-1 along the limb, so knees and elbows bend as soft curves */
const VS=`attribute vec3 aCol,aX;uniform float uT,uDepth,uCh;uniform vec3 uC,uR,uU,uSun;uniform vec4 uL,uA,uB,uHd,uK;uniform float uGrip;varying vec3 vC,vN,vW,vX;varying float vD;
void rx(inout vec3 p,inout vec3 n,float y,float z,float a){float c=cos(a),s=sin(a);p.y-=y;p.z-=z;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=y;p.z+=z;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
void ry(inout vec3 p,inout vec3 n,float a){float c=cos(a),s=sin(a);p.xz=vec2(p.x*c+p.z*s,p.z*c-p.x*s);n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);}
void rz(inout vec3 p,inout vec3 n,vec2 o,float a){float c=cos(a),s=sin(a);p.xy-=o;p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c)+o;n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}
void main(){vec3 p=position,n=normal;float b=aX.x,sw=aX.y;vec3 o=modelMatrix[3].xyz;
if(uCh>.5){sw=0.;float t=aX.y,w=smoothstep(.46,.98,p.y);
if(b>.5&&b<2.5){vec2 q=b<1.5?uL.xy:uL.zw;rx(p,n,.075,0.,(q.x-q.y)*.8*smoothstep(.86,1.,t));rx(p,n,.27,-.01,q.y*smoothstep(.36,.64,t));rx(p,n,.5,0.,-q.x*smoothstep(-.05,.3,t));}
else if(b>2.5&&b<4.5){float s=b<3.5?-1.:1.;vec2 q=b<3.5?uA.xy:uA.zw;w=1.;if(t>1.001)rz(p,n,vec2(s*.287,.578),-s*(s>0.?min(uGrip,1.):.3)*(t-1.)*2.1);rx(p,n,.79,.0,-q.y*smoothstep(.34,.66,t));rz(p,n,vec2(s*.175,.95),s*(uB.x+(s>0.?max(uGrip-1.,0.):0.))*smoothstep(0.,.25,t));rx(p,n,.95,0.,-q.x*smoothstep(.0,.25,t));}
else if(b>5.5&&b<6.5){float q=clamp((.54-p.y)*2.1,0.,1.),d=mix(sin(uL.x),sin(uL.z),smoothstep(-.16,.16,p.x));p.z+=q*(d*.34+uK.y)+q*q*.012*sin(uT*1.6+p.x*9.);p.x+=q*uK.x;p.xz*=1.+q*abs(sin(uL.x)-sin(uL.z))*.05;}
else if(b>4.5){w=1.;if(b>8.5&&b<9.5)p.y=1.305+(p.y-1.305)*uK.z;if(b>9.5)p.y=1.2+(p.y-1.2)*uHd.w;float h=smoothstep(.99,1.1,p.y);rz(p,n,vec2(0.,1.04),uHd.z*h);ry(p,n,uHd.y*h);rx(p,n,1.04,0.,uHd.x*h);}
else p.xz*=1.+uK.w*smoothstep(.55,.8,p.y)*smoothstep(1.02,.85,p.y);
ry(p,n,uB.y*w);rx(p,n,.5,0.,uB.z*w);rz(p,n,vec2(0.,.5),uB.w*w);}
else if(b>6.5&&b<7.5){float q=sin(p.x*4.6+uT*7.+o.x*3.);p.z+=q*.13;p.y+=cos(p.x*3.+uT*5.+o.z)*.05;}else if(b>7.5)p.z+=sin(p.x*3.5-uT*5.+o.x)*.16*p.x;
vec4 w=modelMatrix*vec4(p,1.);if(sw>0.){float q=uT*1.3+w.x*.23+w.z*.31;w.x+=(sin(q)+.4*sin(q*2.7))*sw;w.z+=cos(q*.8)*sw*.6;w.y+=sin(q*1.9+position.x*3.)*sw*.25;}
vW=w.xyz;vC=aCol;vX=vec3(b,sw,aX.z);vN=normalize(mat3(modelMatrix)*n);vec3 q=vW-uC;vD=dot(q,-uSun)/60.+.5;
if(uDepth>.5)gl_Position=vec4(dot(q,uR)/28.,dot(q,uU)/28.,vD*2.-1.,1.);else gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`uniform vec4 uFocus;uniform float uDepth,uSh,uT,uCh,uGrain,uFine;uniform vec3 uAmb,uGnd,uC,uR,uU;uniform sampler2D uShadow;uniform vec4 uLamp[6],uTint;varying vec3 vC,vN,vW,vX;varying float vD;${FOGF}${NOISE}
float un(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
/* songket: gold thread diamonds drawn per pixel. vC = cell x, cell y, packed colour */
vec3 songket(vec3 k,float l){float h=floor(k.z*262143.+.5);vec3 a=vec3(floor(h/4096.),mod(floor(h/64.),64.),mod(h,64.))/63.,gd=vec3(.98,.76,.3)*(.86+.14*sin(k.x*90.));float w=.012+l*.006;vec2 f=abs(fract(k.xy)-.5);float d=f.x+f.y;vec3 c=mix(a*.68,a,smoothstep(.5-w,.5+w,d));
c=mix(c,gd,smoothstep(w+.022,.022,abs(d-.5)));c=mix(c,mix(a,vec3(1.,.72,.52),.8),smoothstep(w+.02,.02,abs(d-.29)));c=mix(c,gd,smoothstep(.12+w,.12,d));vec2 e=abs(fract(k.xy+.5)-.5);c=mix(c,gd,smoothstep(.085+w,.085,e.x+e.y));
float y=k.y;c=mix(c,gd,max(smoothstep(.34,.3,y),smoothstep(w,.0,abs(y-.46)-.03)));if(y<.3)c=mix(c,a*.8,smoothstep(.5,.4,abs(fract(k.x*2.)-.5)*2.+abs(y-.15)*4.));return c*(.95+.05*sin(k.x*150.)*sin(k.y*110.));}
float shade(vec3 N){vec3 q=vW+N*(uCh>.5?.1:vX.y>.001?.42:.09)-uC;vec2 u=vec2(dot(q,uR),dot(q,uU))/56.+.5;vec2 e=abs(u-.5);float edge=max(e.x,e.y);if(edge>.49||uSh<.5)return 1.;float d=dot(q,-uSun)/60.+.5-.0012,s=0.,T=uGrain;
if(uFine<.5){vec2 g=u*T-.5,f=fract(g),b=(floor(g)+.5)/T;float k=1./T;s=mix(mix(step(d,un(texture2D(uShadow,b))),step(d,un(texture2D(uShadow,b+vec2(k,0.)))),f.x),mix(step(d,un(texture2D(uShadow,b+vec2(0.,k)))),step(d,un(texture2D(uShadow,b+vec2(k,k)))),f.x),f.y);return mix(s,1.,smoothstep(.42,.49,edge));}
vec2 g=u*T-.5,f=fract(g),b=(floor(g)-.5)/T;vec2 w0=1.-f,w2=f;
for(int j=0;j<3;j++)for(int i=0;i<3;i++){vec2 o=vec2(float(i),float(j));float wx=i==0?w0.x:i==1?1.:w2.x,wy=j==0?w0.y:j==1?1.:w2.y;s+=wx*wy*step(d,un(texture2D(uShadow,b+o/T)));}return mix(s*.25,1.,smoothstep(.42,.49,edge));}
void main(){if(uDepth>.5){vec4 e=fract(vD*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;return;}
if(vX.z>-.5&&(uFocus.w<.5||distance(vW,uFocus.xyz)>1.25)){float dd=fract(dot(floor(gl_FragCoord.xy),vec2(.754878,.569840)));vec3 cw=vW-cameraPosition;if(dd>smoothstep(.5,1.5,length(cw)))discard;if(uFocus.w>.5){vec3 ax=uFocus.xyz-cameraPosition;float tt=dot(cw,ax)/dot(ax,ax);if(tt<.84){float rr=length(cw-ax*tt);if(dd*.92+.08>smoothstep(.3,1.05,rr+max(0.,tt-.7)*4.))discard;}}}
if(vX.y>.001&&fract(dot(floor(gl_FragCoord.xy),vec2(.754878,.569840)))>smoothstep(2.4,4.6,length(cameraPosition-vW)))discard;
vec3 N=normalize(vN),V=normalize(cameraPosition-vW),B=vC;if(!gl_FrontFacing)N=-N;float dl=length(cameraPosition-vW);if(vX.z>1.5&&vX.z<2.5)B=songket(vC,dl);
if(vX.z>2.5){vec3 g=normalize(cross(vec3(0.,1.,0.),N)+vec3(1e-4));float u=dot(vW,g),y=vW.y*2.6;float f=ns(vec2(u*26.,y*.9))*.6+ns(vec2(u*60.,y*2.))*.4;B*=.72+.5*f;B*=.86+.14*smoothstep(.0,.35,fract(y+ns(vec2(u*5.,floor(y)))*.35));}
if(vX.z<-.5){float q=ns(vW.xz*1.3)*.55+ns(vW.xz*5.)*.3+ns(vW.xz*17.)*.15;B*=.8+.36*q;B=mix(B,B*vec3(1.1,1.04,.8),smoothstep(.5,.75,ns(vW.xz*.32+4.)));B=mix(B,B*vec3(.66,.62,.6),smoothstep(.42,.06,vW.y));}
float nl=dot(N,uSun),sd=shade(N),wr=uCh>.5?-.36:-.12,df=smoothstep(wr,1.,nl)*mix(sd,1.,uCh*.12);vec3 L=mix(uGnd,uAmb,N.y*.5+.5)+uSunC*df;
if(uCh>.5){float tm=smoothstep(-.5,.05,nl)*smoothstep(.55,.05,nl);L+=uSunC*vec3(.34,.11,.05)*tm;L+=(uAmb*.24+uSunC*vec3(.13,.1,.08))*max(dot(N,V),0.);}
for(int i=0;i<6;i++){if(uLamp[i].w<=0.)continue;vec3 d=uLamp[i].xyz-vW;float r=length(d);L+=vec3(1.,.62,.28)*uLamp[i].w*(.35+.65*max(dot(N,d/r),0.))/(1.+r*r*.16);}
vec3 c=B*L;float rim=pow(1.-max(dot(N,V),0.),3.);c+=rim*(uAmb*.35+uSunC*.18)*(vX.z<-.5?.15:1.)*(.4+B);if(uCh>.5){vec3 hv=normalize(uSun+V);c+=uSunC*.05*sd*pow(max(dot(N,hv),0.),22.);}c=1.-exp(-c*1.3);float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.18);
c=mix(c,B*(1.05+.1*sin(uT*9.+vW.x*4.)),vX.z>1.5?0.:clamp(vX.z,0.,1.));c=mix(c,uTint.rgb,uTint.a*(.45+.55*rim));gl_FragColor=vec4(fogged(c,vW),1.);}`;
const mat=(o={})=>new T.ShaderMaterial({uniforms:{...U,uCh:{value:0},uL:{value:[0,0,0,0]},uA:{value:[0,0,0,0]},uB:{value:[0,0,0,0]},uHd:{value:[0,0,0,0]},uK:{value:[0,0,1,0]},uGrip:{value:.3},uTint:{value:[1,1,1,0]}},vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,...o});
const MAT=mat();
const mesh=(k,m=MAT)=>{if(typeof k=='function')k=k();const o=new T.Mesh(k.geo?k.geo():k,m);o.frustumCulled=false;return o};
const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.15,1400);
const noShadow=[];/* hidden while the shadow picture is drawn */

/* sky */
const sky=mesh((()=>{const k=new Kit();k.ball(900,{n:32,m:24,c:'#ffffff'});return k})(),new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,depthWrite:false,depthTest:false,vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
fragmentShader:`uniform vec3 uTop,uHor,uDisc,uSunC;uniform vec4 uDiscC,uCloud;uniform float uStar,uT,uFlash;varying vec3 vP;${NOISE}
void main(){vec3 d=normalize(vP),D=normalize(uDisc);float y=max(d.y,0.);vec3 c=mix(uHor,uTop,1.-pow(1.-min(y*1.55,1.),2.3));float a=max(dot(d,D),0.);c+=uSunC*(.22*pow(a,6.)+.4*pow(a,60.));
if(uStar>0.){vec2 q=vec2(atan(d.x,d.z)*46.,d.y*62.);vec2 i=floor(q);float h=hs(i);vec2 o=fract(q)-.5-(vec2(hs(i+3.),hs(i+7.))-.5)*.6;c+=uStar*step(.86,h)*smoothstep(.13,.0,length(o))*(.55+.45*sin(uT*2.+h*90.))*smoothstep(.02,.25,d.y);}
float r=sqrt(max(2.-2.*dot(d,D),0.));c=mix(c,max(c,uDiscC.rgb*1.06),smoothstep(uDiscC.w,uDiscC.w*.94,r));
if(d.y>.015){vec2 p=d.xz/(d.y+.16)*1.7+uT*.006;float f=ns(p)*.5+ns(p*2.1+4.)*.3+ns(p*4.3)*.2;float m=smoothstep(1.02-uCloud.w*.62,1.12-uCloud.w*.4,f+.28)*smoothstep(.015,.16,d.y);c=mix(c,uCloud.rgb*(.82+.3*f)+uSunC*.12*pow(a,4.),m*.85);}
gl_FragColor=vec4(c+uFlash*.45,1.);}`}));sky.renderOrder=-10;scene.add(sky);noShadow.push(sky);

/* sea: colour and foam follow the depth of the ground below */
let sea;const makeSea=H=>{const n=110,f=u=>{u=u*2-1;return Math.sign(u)*(abs(u)*70+abs(u)**7*760)};const P=[],X=[];const pt=(i,j)=>{const x=f(i/n),z=f(j/n)-4;P.push(x,0,z);X.push(H(x,z),0,0)};const I=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)pt(i,j);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,b,b+1,a,b+1,a+1)}
 sea=mesh(geom({position:P,aX:X},I),new T.ShaderMaterial({uniforms:{...U,uWave:{value:99}},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`attribute vec3 aX;uniform float uT,uWave;varying vec3 vW;varying float vH,vB;void main(){vec3 p=position;vH=aX.x;float a=smoothstep(.1,-2.2,vH);p.y+=(.1*sin(p.x*.42+uT*1.1)+.09*sin(p.z*.55-uT*1.3+p.x*.2)+.05*sin((p.x+p.z)*1.1+uT*1.9))*(.3+.9*a);vB=exp(-pow((p.z-uWave)/1.1,2.))*smoothstep(26.,12.,abs(p.x));p.y+=vB*.95*smoothstep(.3,-.4,vH);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`uniform float uT;uniform vec3 uSeaA,uSeaB,uTop,uAmb;uniform vec4 uLamp[6];varying vec3 vW;varying float vH,vB;${FOGF}${NOISE}
void main(){vec3 V=cameraPosition-vW;float l=length(V);V/=l;float dp=max(-vH,0.),t=uT;vec2 p=vW.xz;float k=1./(1.+l*.018);vec2 g=vec2(cos(p.x*.9+t*1.2+ns(p*.4)*5.),cos(p.y*1.1-t*1.4+ns(p*.4+9.)*5.))*.11+(vec2(ns(p*2.2+t*.7),ns(p*2.2-t*.6+7.))-.5)*.34*k;vec3 N=normalize(vec3(g.x,1.,g.y));
vec3 c=mix(uSeaA,uSeaB,1.-exp(-dp*.72));float F=.04+.96*pow(1.-max(dot(N,V),0.),4.);vec3 R=reflect(-V,N);vec3 s=mix(uHor,uTop,pow(clamp(R.y*1.4,0.,1.),.6));c=mix(c,s,clamp(F,0.,.75));
vec3 D=normalize(uDisc);float sp=pow(max(dot(R,D),0.),180.)*1.6+pow(max(dot(R,D),0.),18.)*.22;c+=uSunC*sp;
float ca=ns(p*1.5+vec2(t*.35,-t*.2))+ns(p*1.7-vec2(t*.3,t*.25));c+=uSeaA*smoothstep(.09,.0,abs(ca-1.))*.3*exp(-dp*1.1);
for(int i=0;i<6;i++){if(uLamp[i].w<=0.)continue;vec3 d=uLamp[i].xyz-vW;vec3 h=normalize(normalize(d)+V);c+=vec3(1.,.62,.28)*uLamp[i].w*(pow(max(dot(N,h),0.),40.)*1.1+.1)/(1.+dot(d,d)*.1);}
float n=ns(p*1.9+t*.3)*.6+ns(p*5.)*.4;float e=smoothstep(.2+.1*sin(t*1.1+p.x*.15),.0,dp-n*.14);float b=smoothstep(.72,.95,sin(dp*7.5-t*1.25+n*2.6)*.5+.5)*exp(-dp*2.2)*.75;float m=clamp(e+b+smoothstep(.45,.95,vB+n*.25)*step(.05,vB),0.,1.);c=mix(c,vec3(.97,1.,.98)*(uAmb*.62+uSunC*.5+.2),m*.92);
float al=mix(.62,.97,1.-exp(-dp*1.5));al=max(al,m);al*=smoothstep(.12,-.02,vH);gl_FragColor=vec4(fogged(c,vW),al);}`}));sea.renderOrder=2;scene.add(sea);noShadow.push(sea)};

/* particles: one mesh of camera-facing quads */
const PMAX=420,parts=[],glows=[];const pP=new Float32Array(PMAX*18),pC=new Float32Array(PMAX*18),pX=new Float32Array(PMAX*18);{const q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];for(let i=0;i<PMAX*6;i++){pX[i*3]=q[i%6][0];pX[i*3+1]=q[i%6][1]}}
const pG=geom({position:pP,aCol:pC,aX:pX}),pM=mesh(pG,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`attribute vec3 aCol,aX;varying vec3 vC;varying vec2 vU;void main(){vC=aCol;vU=aX.xy;vec4 q=viewMatrix*vec4(position,1.);q.xy+=aX.xy*aX.z;gl_Position=projectionMatrix*q;}`,fragmentShader:`varying vec3 vC;varying vec2 vU;void main(){float r=length(vU);if(r>1.)discard;float a=pow(1.-r,2.2)+.35*smoothstep(.22,.0,r);gl_FragColor=vec4(vC*a,1.);}`}));pM.renderOrder=5;scene.add(pM);noShadow.push(pM);
const puff=(x,y,z,c,n=8,o={})=>{c=rgb(c);for(let i=0;i<n&&parts.length<260;i++){const a=rand(0,2*PI),s=rand(.3,1)*(o.v??2);parts.push({x,y,z,vx:cos(a)*s,vy:rand(.4,1.2)*(o.up??2),vz:sin(a)*s,g:o.g??4,c,s:rand(.6,1.2)*(o.s??.16),t:0,l:rand(.6,1.1)*(o.l??.8)})}};
function drawParts(dt){let n=0;const put=(x,y,z,c,s,a)=>{if(n>=PMAX)return;for(let i=0;i<6;i++){const k=(n*6+i)*3;pP[k]=x;pP[k+1]=y;pP[k+2]=z;pC[k]=c[0]*a;pC[k+1]=c[1]*a;pC[k+2]=c[2]*a;pX[k+2]=s}n++};
 for(const g of glows)if(g.a>0)put(g.x,g.y,g.z,g.c,g.s*(1+.06*sin(U.uT.value*8+g.x*5)),g.a);
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>p.l){parts.splice(i,1);continue}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;put(p.x,p.y,p.z,p.c,p.s,(1-p.t/p.l)*.9)}
 for(let i=n*6;i<PMAX*6;i++)pX[i*3+2]=0;for(const a of['position','aCol','aX'])pG.attributes[a].needsUpdate=true}
/* rain falls around the camera */
const rain=(()=>{const P=[],X=[];for(let i=0;i<900;i++){const x=rnd(i,1)*36,y=rnd(i,2)*18,z=rnd(i,3)*36;for(const[a,b]of[[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){P.push(x,y,z);X.push(a,b,0)}}const m=mesh(geom({position:P,aX:X}),new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`attribute vec3 aX;uniform float uT;varying float vA;void main(){vec3 p=position;vec3 c=cameraPosition;p.y-=uT*17.;p.x-=uT*2.5;p=mod(p-c,vec3(36.,18.,36.))-vec3(18.,9.,18.)+c;vA=aX.y;p.y+=aX.y*.75;p.x+=aX.y*.11;vec4 q=viewMatrix*vec4(p,1.);q.x+=aX.x*.009;gl_Position=projectionMatrix*q;}`,fragmentShader:`varying float vA;void main(){gl_FragColor=vec4(.75,.88,.95,.32*vA);}`}));m.visible=false;m.renderOrder=4;scene.add(m);noShadow.push(m);return m})();

/* moods: the light of each hour */
const MOODS={
 noon:{top:'#1f7fc0',hor:'#bfe6ef',sun:[.5,.8,.45],sc:[1.1,1,.8],amb:'#83abc4',gnd:'#6a7a5c',fog:.0062,disc:[.5,.8,.45],dc:'#ffffff',ds:.05,star:0,cl:'#ffffff',cw:.55,sa:'#6fe6d2',sb:'#0b6f8c'},
 /* the same light as gold, dawn and night, with the sun or moon over the bay as seen from the cliff */
 goldC:{as:'gold',disc:[.95,.150,.2]},dawnC:{as:'dawn',sun:[-.62,.5,.5],disc:[.95,.1,.18]},nightC:{as:'night',sun:[-.6,.62,.35],disc:[.94,.330,.1]},
 gold:{top:'#3f7fa6',hor:'#ffc88f',sun:[-.72,.5,.42],sc:[1.35,.92,.55],amb:'#a9a6c8',gnd:'#8a6f62',fog:.0075,disc:[-.8,.17,-.5],dc:'#fff2c8',ds:.075,star:0,cl:'#ffd9b8',cw:.6,sa:'#7fe0c8',sb:'#136a7e'},
 dusk:{top:'#1f3f6e',hor:'#ff9a78',sun:[-.72,.42,.36],sc:[.95,.5,.42],amb:'#7f86b8',gnd:'#5a4a62',fog:.009,disc:[-.8,.07,-.5],dc:'#ffd9a0',ds:.085,star:.35,cl:'#e88a8c',cw:.6,sa:'#5fbab8',sb:'#154a68'},
 storm:{top:'#2a2440',hor:'#8d5a74',sun:[-.5,.7,.3],sc:[.5,.36,.42],amb:'#7a749a',gnd:'#4c4458',fog:.015,disc:[-.8,-.3,-.5],dc:'#000000',ds:.01,star:0,cl:'#5a3f5e',cw:1.05,sa:'#4a8a96',sb:'#1b3a52'},
 night:{top:'#07142c',hor:'#28506e',sun:[.45,.75,-.35],sc:[.3,.4,.58],amb:'#4a6494',gnd:'#28344c',fog:.0115,disc:[.42,.42,-.8],dc:'#fff6e0',ds:.045,star:1,cl:'#2c466a',cw:.5,sa:'#2f7f94',sb:'#0b2c46'},
 dawn:{top:'#35659a',hor:'#ffb08c',sun:[.3,.42,.8],sc:[1.25,.8,.58],amb:'#a99cc4',gnd:'#80686a',fog:.008,disc:[.12,.13,1],dc:'#fff0c4',ds:.09,star:.12,cl:'#ffc2b0',cw:.6,sa:'#86dccb',sb:'#1b6680'}};
for(const k in MOODS)if(MOODS[k].as){const{as,...o}=MOODS[k];MOODS[k]={...MOODS[as],...o}}
for(const m of Object.values(MOODS))for(const k in m)if(typeof m[k]=='string')m[k]=rgb(m[k]);
const now=JSON.parse(JSON.stringify(MOODS.gold));let moodName='gold',moodSpeed=.7;
function light(dt,snap){const m=MOODS[moodName],q=snap?1:1-exp(-dt*moodSpeed);for(const k in now)now[k]=Array.isArray(now[k])?mix(now[k],m[k],q):lerp(now[k],m[k],q);const n=now,l=hypot(...n.sun);U.uSun.value=n.sun.map(v=>v/l);U.uSunC.value=n.sc;U.uAmb.value=n.amb;U.uGnd.value=n.gnd;U.uTop.value=n.top;U.uHor.value=n.hor;U.uFog.value=n.fog;U.uDisc.value=n.disc;U.uDiscC.value=[...n.dc,n.ds];U.uStar.value=n.star;U.uCloud.value=[...n.cl,n.cw];U.uSeaA.value=mix([0,0,0],n.sa,.55+.45*cl(n.sc[0]));U.uSeaB.value=n.sb;
 const s=U.uSun.value,r=[s[2],0,-s[0]],k=hypot(...r)||1;r.forEach((v,i)=>r[i]=v/k);U.uR.value=r;U.uU.value=[s[1]*r[2]-s[2]*r[1],s[2]*r[0]-s[0]*r[2],s[0]*r[1]-s[1]*r[0]]}
const setMood=(m,sp=.7,snap)=>{moodName=m;moodSpeed=sp;if(snap)light(0,1)};

/* height and grass cover as a picture the graphics card can read */
let HT={value:null};
/* renderer with one soft shadow picture around the player */
let film=true,A0,B0,B1,beat=0;const QG=geom({position:[-1,-1,0,3,-1,0,-1,3,0]}),QS=new T.Scene(),QV=`varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,quad=(u,f)=>{const m=new T.ShaderMaterial({uniforms:u,vertexShader:QV,fragmentShader:f,depthTest:false,depthWrite:false});return m},QM=new T.Mesh(QG,null);QM.frustumCulled=false;QS.add(QM);
const mBright=quad({tA:{value:null},uP:{value:[0,0,0]}},`uniform sampler2D tA;uniform vec3 uP;varying vec2 vU;vec3 s(vec2 o){vec3 c=texture2D(tA,vU+o*uP.xy).rgb;float l=max(c.r,max(c.g,c.b));return c*smoothstep(.8,1.05,l);}void main(){gl_FragColor=vec4((s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.)))*.25,1.);}`),
mBlur=quad({tA:{value:null},uP:{value:[0,0,0]}},`uniform sampler2D tA;uniform vec3 uP;varying vec2 vU;void main(){vec3 c=texture2D(tA,vU).rgb*.196;vec2 d=uP.xy;c+=(texture2D(tA,vU+d*1.41).rgb+texture2D(tA,vU-d*1.41).rgb)*.297;c+=(texture2D(tA,vU+d*3.29).rgb+texture2D(tA,vU-d*3.29).rgb)*.095;c+=(texture2D(tA,vU+d*5.18).rgb+texture2D(tA,vU-d*5.18).rgb)*.01;gl_FragColor=vec4(c,1.);}`),
mFilm=quad({tA:{value:null},tB:{value:null},uP:{value:[0,0,0]},uS:{value:[.5,.5,0]},uSunC:U.uSunC,uT:U.uT},`uniform sampler2D tA,tB;uniform vec3 uP,uS,uSunC;uniform float uT;varying vec2 vU;void main(){vec3 c=texture2D(tA,vU).rgb;vec3 n=texture2D(tA,vU+vec2(uP.x,0.)).rgb+texture2D(tA,vU-vec2(uP.x,0.)).rgb+texture2D(tA,vU+vec2(0.,uP.y)).rgb+texture2D(tA,vU-vec2(0.,uP.y)).rgb;c+=clamp(c-n*.25,-.08,.08)*.45;
vec3 b=texture2D(tB,vU).rgb,r=vec3(0.);vec2 d=(uS.xy-vU)*.075,p=vU;float w=1.;if(uS.z>.01)for(int i=0;i<12;i++){p+=d;r+=texture2D(tB,p).rgb*w;w*=.9;}c=1.-(1.-clamp(c,0.,1.))*(1.-clamp(b*.34,0.,1.));c+=r*uSunC*.02*uS.z*(1.-.6*dot(c,vec3(.33)));
c=mix(c,c*c*(3.-2.*c),.32);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c+=mix(vec3(-.012,.004,.022),vec3(.02,.008,-.014),smoothstep(.1,.8,l));vec2 q=vU-.5;c*=1.-dot(q,q)*.52;c+=(fract(sin(dot(vU+fract(uT),vec2(12.9,78.2)))*43758.5)-.5)/200.;gl_FragColor=vec4(c,1.);}`);
const pass=(m,to)=>{QM.material=m;ren.setRenderTarget(to);ren.render(QS,cam)};
const canvas=$('view'),ren=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});let RT,quality=2,ratio=1;
const blank=new T.WebGLRenderTarget(4,4);
/* Sharpness is never traded away: the picture always has as many dots as the screen has (big phone screens stop at 1.75-2).
   A slower device gives up things the eye misses instead: shadow detail, how often shadows refresh, some grass, glow */
const CAP=[1.5,1.75,2];let px=null;
function setQuality(q){quality=q;const n=q>1?2048:1024;U.uSh.value=1;if(!RT||RT.width!=n){if(RT)RT.dispose();U.uGrain.value=n;RT=new T.WebGLRenderTarget(n,n,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false})}U.uFine.value=q>0?1:0;film=true;beat=0;resize()}
function resize(){const w=innerWidth,h=innerHeight,dpr=devicePixelRatio||1;ratio=dpr<=1.5?dpr:max(1.5,min(dpr,CAP[quality]));let a=Math.round(w*ratio),b=Math.round(h*ratio);if(ratio==dpr&&px&&abs(px[0]-a)<4&&abs(px[1]-b)<4)[a,b]=px;
 ren.setPixelRatio(1);ren.setSize(a,b,false);cam.aspect=w/h;cam.fov=w<h?64:52;cam.updateProjectionMatrix();const o={minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false};for(const t of[A0,B0,B1])if(t)t.dispose();A0=new(T.WebGLMultisampleRenderTarget||T.WebGLRenderTarget)(a,b,o);A0.samples=quality?4:2;B0=new T.WebGLRenderTarget(max(2,a>>2),max(2,b>>2),o);B1=new T.WebGLRenderTarget(max(2,a>>2),max(2,b>>2),o)}
/* the screen's own count of dots, exact even at 125% scaling */
try{new ResizeObserver(e=>{const s=e[0].devicePixelContentBoxSize?.[0];if(!s)return;const n=[s.inlineSize,s.blockSize];if(px&&px[0]==n[0]&&px[1]==n[1])return;px=n;if(RT&&(canvas.width!=n[0]||canvas.height!=n[1])&&ratio==(devicePixelRatio||1))resize()}).observe(canvas,{box:'device-pixel-content-box'})}catch{}
/* watch the pace over two seconds at a time; the busy first moments do not count */
let pT=0,pN=0,pSkip=4;function pace(real,go){if(real>.4){pSkip=1.5;pT=pN=0;return}if(pSkip>0){pSkip-=real;return}pT+=real;pN++;if(pT<2)return;const avg=pT/pN;pT=pN=0;if(avg>.031&&quality>0&&go){setQuality(quality-1);pSkip=2}}
const freshShadow=()=>{beat=0};
function render(cx,cy,cz){pump(cx,cz,beat<4?45:4);
 if(U.uSh.value&&beat++%(quality?2:3)==0){for(const c of chunks)if(c.m){c.m.frustumCulled=c.f.frustumCulled=false;c.f.visible=false;c.m.visible=hypot(c.x-cx,c.z-cz)<50}const vis=noShadow.map(o=>o.visible),g=56/(quality>1?2048:1024),R=U.uR.value,V=U.uU.value,S=U.uSun.value,c=[cx,cy,cz],a=Math.round((c[0]*R[0]+c[1]*R[1]+c[2]*R[2])/g)*g,b=Math.round((c[0]*V[0]+c[1]*V[1]+c[2]*V[2])/g)*g,d=c[0]*S[0]+c[1]*S[1]+c[2]*S[2];U.uC.value=[0,1,2].map(i=>R[i]*a+V[i]*b+S[i]*d);
  noShadow.forEach(o=>o.visible=false);U.uDepth.value=1;U.uShadow.value=blank.texture;ren.setClearColor(0xffffff,1);ren.setRenderTarget(RT);ren.clear();ren.render(scene,cam);ren.setRenderTarget(null);U.uDepth.value=0;U.uShadow.value=RT.texture;noShadow.forEach((o,i)=>o.visible=vis[i])}for(const c of chunks)if(c.m){const d=hypot(cam.position.x-c.x,cam.position.z-c.z,cam.position.y*.6);c.far=d>(c.far?21:24);c.m.frustumCulled=c.f.frustumCulled=true;c.m.visible=!c.far;c.f.visible=c.far}
 if(!film)return ren.render(scene,cam);
 ren.setRenderTarget(A0);ren.render(scene,cam);const w=1/A0.width,h=1/A0.height;mBright.uniforms.tA.value=A0.texture;mBright.uniforms.uP.value=[w*1.500,h*1.500,0];pass(mBright,B0);
 for(const k of[1,2.200]){mBlur.uniforms.tA.value=B0.texture;mBlur.uniforms.uP.value=[4*w*k,0,0];pass(mBlur,B1);mBlur.uniforms.tA.value=B1.texture;mBlur.uniforms.uP.value=[0,4*h*k,0];pass(mBlur,B0)}
 const D=U.uDisc.value,l=hypot(...D);SV.set(cam.position.x+D[0]/l*500,cam.position.y+D[1]/l*500,cam.position.z+D[2]/l*500).project(cam);const on=SV.z<1?cl(1.500-max(abs(SV.x),abs(SV.y))*.7):0;mFilm.uniforms.uS.value=[SV.x*.5+.5,SV.y*.5+.5,on];mFilm.uniforms.tA.value=A0.texture;mFilm.uniforms.tB.value=B0.texture;mFilm.uniforms.uP.value=[w,h,0];pass(mFilm,null)}
const SV=new T.Vector3();
