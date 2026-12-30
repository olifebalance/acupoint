/* 미모 스튜디오 종이 용(영상결 제작). three.js r128 필요. #dragonBack, #dragonFront 두 캔버스와 assets/dragon/ 의 dragon.bin, paper.jpg, grain.jpg를 쓴다.
   사이트에 옮기며 바꾼 곳(코드결). 용의 모양과 비행은 그대로다.
   1) 캔버스 이름  2) 파일 자리(BASE)  3) 셔터가 올라갈 때까지 기다리기(window.DRAGON_HOLD)
   4) 떠다니는 전단지 46장을 뺐다(미모 지시, 2026-12-30)
   8) data-dragon-hold 가 붙은 칸(「미모가 만들어 드리는 것」)이 지나가는 동안에는 용이 나아가지 않는다. 칸을 새로 넣어도
      그 아래 글과 용이 만나는 자리가 전과 같게 하려는 것이다(영상결 요청, 2026-12-30). 길과 멈추는 자리 값은 그대로다
   7) 커서 반응(마우스를 쓰는 화면에서만, 미모 지시 2026-12-30): 전단지 한 장이 커서를 따라다니고(fine, fl),
      용이 머리를 커서 쪽으로 조금 내밀며(rc) 가까우면 입을 벌린다(nr). 전단지는 첫 화면에서만 나온다(30% 넘게 내리면 빠르게 사라진다). 글, 단추 위에서는 숨는다.
      터치와 '움직임 줄이기'에서는 꺼진다. 비행 길과 멈추는 자리는 그대로다
   5) 그리기 쉬기: 용이 나오기 전(셔터가 닫힌 동안)과 window.DRAGON_PAUSE 가 참인 동안(영상을 크게 볼 때)은 그리지 않는다
   6) 미리 준비(warm): 셔터 뒤에서 한 번 그려 셰이더와 그림을 올려 둔다. 셔터가 열리는 순간에 몰리던 일을 앞으로 당긴 것이다 */
(()=>{
const BASE='assets/dragon/';
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),still=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=!still&&matchMedia('(hover:hover) and (pointer:fine)').matches;
const col=h=>new T.Color(h).convertSRGBToLinear();
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const PAL=['#e6d8c2','#dccbb2','#eadfcb','#d8c6ac','#e3d4bd','#93bfa2','#e2b85c','#dd8070','#e6d8c2','#93bfa2','#e2b85c','#dd8070','#dccbb2'].map(col);

/* 종이 무늬 */
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
const fibre=(g,w,h)=>{for(let i=0;i<w*h/70;i++){g.fillStyle=`rgba(${rnd()>.5?'255,255,255':'70,50,20'},${rnd()*.09})`;g.fillRect(rnd()*w,rnd()*h,rnd()*5+1,1)}};
const crease=(g,w,h,n,a)=>{for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h,z=w*(.12+rnd()*.3);g.fillStyle=`rgba(${rnd()>.5?'255,250,238':'96,66,36'},${a*rnd()})`;g.beginPath();for(let k=0;k<3;k++){const t=rnd()*6.28;g.lineTo(x+Math.cos(t)*z,y+Math.sin(t)*z)}g.fill()}};
const paper=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h);crease(g,w,h,34,.13);fibre(g,w,h)};
const wrapT=tex(256,256,(g,w,h)=>paper(g,w,h,'#e8dac4'));wrapT.wrapS=wrapT.wrapT=T.RepeatWrapping;
const mat=o=>new T.MeshStandardMaterial(Object.assign({roughness:.86,metalness:0,side:T.DoubleSide,flatShading:true},o));

const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.1,60);cam.position.z=10;
scene.add(new T.HemisphereLight('#fff3e0','#4a3834',.5));
const key=new T.DirectionalLight('#ffe9c6',.86);key.position.set(3,6,7);scene.add(key);
const rim=new T.DirectionalLight('#3ff5d0',.5);rim.position.set(-6,2,-5);scene.add(rim);

const inst=(g,m,n)=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;scene.add(o);return o};
const sheet=new T.PlaneGeometry(1,1,2,3);{const a=sheet.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,.22*Math.sin((a.getY(i)+.5)*2.6));sheet.computeVertexNormals()}
/* 커서를 따라다니는 전단지 한 장 */
const drift=inst(sheet,mat({map:wrapT}),1);drift.setColorAt(0,col('#efe3cc'));drift.visible=fine;const fl={x:0,y:0,vx:0,vy:0,s:0};

/* 포르테가 만든 용: 곧게 편 몸을 꼭짓점마다 비행 경로에 얹어 휜다 */
const META=[{"n":"body","t":[0,0,0],"m":0,"q":8,"p":[0,192840],"o":[385680,192840],"g":[578520,257120],"u":[835640,128560],"c":[1092760,257120],"i":[1349880,196050],"k":[1741980,257120]},{"n":"jaw","t":[0.0,-0.122,0.208],"m":0,"q":1,"p":[2256220,3024],"o":[2262268,3024],"g":[2265292,4032],"u":[2269324,2016],"c":[2273356,4032],"i":[2277388,1008]},{"n":"eye_L","t":[0.13872175184895374,0.005391319110392728,0.2096474140159888],"m":1,"q":1,"p":[2279404,2142],"o":[2283688,2142],"g":[2285832,2856],"u":[2288688,1428],"c":[2291544,2856],"i":[2294400,3648]},{"n":"eye_R","t":[-0.13872175184895374,0.005391319110392728,0.2096474140159888],"m":1,"q":1,"p":[2301696,2142],"o":[2305980,2142],"g":[2308124,2856],"u":[2310980,1428],"c":[2313836,2856],"i":[2316692,3648]},{"n":"whisker_L","t":[0.144,-0.167,0.928],"m":0,"q":1,"p":[2323988,3795],"o":[2331580,3795],"g":[2335376,5060],"u":[2340436,2530],"c":[2345496,5060],"i":[2350556,6780]},{"n":"whisker_R","t":[-0.144,-0.167,0.928],"m":0,"q":1,"p":[2364116,3795],"o":[2371708,3795],"g":[2375504,5060],"u":[2380564,2530],"c":[2385624,5060],"i":[2390684,6780]}];
const NS=96,BL=7,pd=new Float32Array(NS*3*4),path=new T.DataTexture(pd,NS,3,T.RGBAFormat,T.FloatType);path.minFilter=path.magFilter=T.NearestFilter;
const uni={path:{value:path},T1:{value:0},U:{value:1},pop:{value:0},HW:{value:1}};
const BEND=`uniform highp sampler2D path;uniform float T1,U,pop,HW;attribute vec4 ctr;
void at(float s,out vec3 O,out mat3 F){float f=clamp(s/7.,0.,1.)*95.;int i=int(min(floor(f),94.));float k=f-float(i);
O=mix(texelFetch(path,ivec2(i,0),0).xyz,texelFetch(path,ivec2(i+1,0),0).xyz,k);vec3 x=normalize(mix(texelFetch(path,ivec2(i,1),0).xyz,texelFetch(path,ivec2(i+1,1),0).xyz,k)),y=normalize(mix(texelFetch(path,ivec2(i,2),0).xyz,texelFetch(path,ivec2(i+1,2),0).xyz,k));F=mat3(x,y,cross(x,y));}
void dragon(vec3 p,out vec3 W,out mat3 F){vec3 O;vec4 c=vec4(ctr.xyz*8.,ctr.w);float up=max(0.,p.z);
if(c.w>=0.){float tip=max(0.,c.z-p.z);p+=vec3(normalize(p.xy+1e-4),0.)*tip*(.1+.14*sin(T1*2.7+c.w*6.3+c.z*2.2));}
if(c.w>-.75&&c.w<0.){at(0.,O,F);W=O+F*(p*U*pop);return;}
at(-p.z,O,F);float g=c.w<0.?smoothstep(0.,1.,(T1-1.25-max(0.,-p.z)*.1)/.6):1.;W=O+F*vec3(p.xy*g,up)*U;
if(c.w>=0.){float o=1.-smoothstep(0.,1.,(T1-c.w*.6-max(0.,-c.z)*.1)/1.1);if(o>0.){vec3 C;mat3 G;at(-c.z,C,G);C+=G*vec3(c.xy,max(0.,c.z))*U;float a=c.w*40.+T1*1.6-o*3.;
vec3 fly=vec3(cos(a)*(2.+c.w*4.)*HW*.4,(fract(c.w*17.)-.5)*5.+sin(a)*.8,-4.+fract(c.w*31.)*6.+sin(a)*1.5);float t=o*(fract(c.w*7.)*12.-6.),u=o*(fract(c.w*13.)*8.-4.);
mat3 R=mat3(cos(t),0.,sin(t),0.,1.,0.,-sin(t),0.,cos(t))*mat3(1.,0.,0.,0.,cos(u),sin(u),0.,-sin(u),cos(u));W=mix(W,mix(C,fly,o)+R*G*(p-c.xyz)*U,min(1.,o*6.));}}}
void main() {vec3 W;mat3 F;dragon(position,W,F);`;
const bend=(m,also)=>{m.onBeforeCompile=q=>{Object.assign(q.uniforms,uni);q.vertexShader=q.vertexShader.replace('void main() {',BEND).replace('#include <beginnormal_vertex>',`vec3 objectNormal=F*normal;
#ifdef USE_TANGENT
vec3 objectTangent=F*tangent.xyz;
#endif`).replace('#include <begin_vertex>','vec3 transformed=W;');also&&also(q)};return m};
const TL=new T.TextureLoader(),tx=(f,srgb)=>{const t=TL.load(f);t.flipY=false;t.anisotropy=4;if(srgb)t.encoding=T.sRGBEncoding;return t};
const paperT=tx(BASE+'paper.jpg',1),grainT=tx(BASE+'grain.jpg'),skin=(rough,k)=>new T.MeshStandardMaterial({map:paperT,normalMap:grainT,normalScale:new T.Vector2(k,k),roughness:rough,metalness:0,vertexColors:true,vertexTangents:true,side:T.DoubleSide});
const flesh=skin(.88,.85),ink=skin(.62,.4),bodyM=bend(skin(.88,.85));
const head=new T.Group(),part={};scene.add(head);let ready=0;
const build=B=>{for(const m of META){const g=new T.BufferGeometry(),A=(k,Y,n,norm=true)=>new T.BufferAttribute(new Y(B,m[k][0],m[k][1]),n,norm);
  const f=new Float32Array(m.p[1]),src=new Int16Array(B,m.p[0],m.p[1]);for(let i=0;i<f.length;i++)f[i]=src[i]/32767*m.q;
  g.setAttribute('position',new T.BufferAttribute(f,3));g.setAttribute('normal',A('o',Int8Array,3));g.setAttribute('tangent',A('g',Int8Array,4));g.setAttribute('uv',A('u',Uint16Array,2));g.setAttribute('color',A('c',Uint8Array,4));if(m.k)g.setAttribute('ctr',A('k',Int16Array,4));g.setIndex(A('i',Uint16Array,1,false));
  const o=new T.Mesh(g,m.n==='body'?bodyM:m.m?ink:flesh);o.frustumCulled=false;o.position.set(...m.t);(m.n==='body'?scene:head).add(o);part[m.n]=o;o.live=o.material}};

/* 그림자: 화면 앞에 있는 부분만 카드 위로 떨어진다 */
const drop=q=>{q.vertexShader=q.vertexShader.replace('void main() {','varying float vZ;void main() {').replace('#include <project_vertex>',`vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
wp=modelMatrix*wp;vZ=wp.z;wp.xy+=vec2(.1,-.2)*(wp.z+.5);wp.z=.01;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;gl_Position.z=.5*gl_Position.w;`);
q.fragmentShader=q.fragmentShader.replace('void main() {','varying float vZ;void main() {if(vZ<.05)discard;')};
const dark=()=>new T.MeshBasicMaterial({color:0,transparent:true,opacity:.4,side:T.DoubleSide,depthFunc:T.LessDepth});
const shadeH=dark(),shadeD=dark(),shadeB=bend(dark(),drop);shadeH.onBeforeCompile=q=>drop(q);shadeD.onBeforeCompile=q=>drop(q);drift.live=drift.material;drift.dark=new T.MeshBasicMaterial({visible:false});
const swap=k=>{for(const o of[drift,...Object.values(part)])o.material=k?(o.dark||(o===part.body?shadeB:shadeH)):o.live};

const R=['dragonBack','dragonFront'].map((id,i)=>{const r=new T.WebGLRenderer({canvas:document.getElementById(id),alpha:true,antialias:true,powerPreference:'high-performance'});r.outputEncoding=T.sRGBEncoding;r.autoClear=false;r.clippingPlanes=[new T.Plane(V(0,0,i?1:-1),0)];return r});

/* 날아다니는 길: 가로·세로는 화면 비율, 세 번째는 앞(+) 뒤(−) */
const P=[[-2.6,.1,-4],[-1.1,.95,-3],[0,.35,-2],[1,.8,-1.6],[1.15,0,-1.2],[.3,-.12,-1.7],[-.7,.2,-1.6],[-1.15,-.35,-.6],[-.55,-.88,.5],[.3,-.86,1.1],[.62,-.45,1.4],
[.05,-.5,2.0,'H'],[-.8,-.35,1.9],[-1.35,.35,.5],[-.6,.85,-1.2],[.6,.55,-1.4],[1.2,.0,.1],
[.5,-.5,1.7,'H'],[-.5,-1,1.1],[-1.25,-.3,-.7],[-.4,.7,-1.4],[.5,.2,-1.2],[1.25,.45,.2],
[.5,.62,1.7,'H'],[-.5,.85,1.3],[-1.3,.1,.1],[-.7,-.7,-1.2],[.4,-.35,-1.5],[1.25,-.6,0],
[.45,-.72,1.7,'H'],[-.6,-.85,1.2],[-1.3,-.1,0],[-.5,.75,-1.3],[.7,.5,-1.2],[1.25,-.3,-.3],[.4,-1,-.9],[-.9,-.85,-.7],[-1.15,.05,0],[-.62,.72,.8],
[.0,.5,1.7,'H'],[.6,.5,1.6],[1.6,.6,1]];
let PR=innerWidth<700?1.75:1.6,HW,HH,S,tab,stops,LEN,STEP;const TN=2400;
const size=()=>{const w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.updateProjectionMatrix();HH=Math.tan(17.5*Math.PI/180)*10;HW=HH*w/h;S=Math.min(1.12,Math.max(.62,HW/3.4));
  for(const r of R){r.setPixelRatio(Math.min(devicePixelRatio||1,PR));r.setSize(w,h,false)}
  const c=new T.CatmullRomCurve3(P.map((p,i)=>{const k=(10-p[2])/10;return V((i===11&&w>h?.5:p[0])*HW*k,p[1]*HH*k,p[2])}),false,'centripetal');c.arcLengthDivisions=1600;LEN=c.getLength();STEP=LEN/TN;tab=c.getSpacedPoints(TN);
  const L=c.getLengths();stops=P.map((p,i)=>p[3]?L[Math.round(i/(P.length-1)*1600)]:-1).filter(v=>v>=0)};
const at=(s,o)=>{const f=Math.min(TN-1.001,Math.max(0,s/STEP)),i=f|0;return o.copy(tab[i]).lerp(tab[i+1],f-i)};
addEventListener('resize',()=>{if(Math.abs(innerWidth-last)>1||matchMedia('(pointer:fine)').matches){last=innerWidth;size()}});let last=innerWidth;size();

const ptr={x:0,y:0,t:-9,m:0,on:0};for(const k of['pointermove','pointerdown'])addEventListener(k,e=>{ptr.x=e.clientX/innerWidth*2-1;ptr.y=1-e.clientY/innerHeight*2;ptr.t=performance.now()/1e3;
  ptr.m=fine&&e.pointerType==='mouse';ptr.on=!(e.target.closest&&e.target.closest('a,button,input,textarea,select,label,dialog,h1,h2,h3,p,ul,ol,dl,form,article,video,img,.est,.flyer'))},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{ptr.t=-9});const rc={x:0,y:0};let nr=0;
const ez=x=>x<0?0:x>1?1:x*x*(3-2*x),bk=x=>{x=Math.min(1,Math.max(0,x))-1;return 1+2.2*x*x*x+1.2*x*x};
const hold=document.querySelector('[data-dragon-hold]');
const goal=()=>{let m=document.documentElement.scrollHeight-innerHeight,y=scrollY;if(hold){const h=hold.offsetHeight,a=Math.max(0,hold.getBoundingClientRect().top+scrollY-innerHeight);y-=Math.min(h,Math.max(0,y-a));m-=h}
  const p=m>0?Math.min(1,Math.max(0,y/m)):0,k=p*(stops.length-1),i=Math.min(stops.length-2,k|0);return stops[i]+(stops[i+1]-stops[i])*(.25*(k-i)+.75*ez(k-i))};
let cur=goal(),spd=0,t0=performance.now()/1e3,pt=t0;const Q=new T.Quaternion(),m4=new T.Matrix4(),q1=new T.Quaternion(),e1=new T.Euler();
const RN=NS*2,C=Array.from({length:RN+1},()=>V()),a=V(),b=V(),tn=V(),up=V(),sd=V(),pos=V(),x=V(),y=V(),z=V(),sc=V(),hz=V(),smp=Array.from({length:NS},()=>V());let hx={x:0,y:0};
let first=true,t9=0,slow=0,cnt=0;
const frame=now=>{now/=1e3;const dt=Math.min(.05,now-pt);pt=now;if(!ready)t0=now;const t=now-t0,T1=still?9:t,g=goal(),old=cur;cur+=(g-cur)*(1-Math.exp(-dt*3.2));spd+=(Math.abs(cur-old)/Math.max(dt,.004)-spd)*.12;
  const fast=Math.min(1,spd/7),h=cur+Math.sin(t*.55)*.12*S,U=S*1.82;
  /* 머리 */
  at(h,head.position);head.position.y+=Math.sin(t*1.5)*.05*S;head.position.x+=Math.sin(t*.8)*.04*S;
  at(h+.3,a);tn.copy(a).sub(at(h-.3,b)).normalize();
  const look=now-ptr.t<4,lx=look?ptr.x:Math.sin(t*.5)*.25,ly=look?ptr.y:-.05+Math.sin(t*.37)*.12;
  /* 커서 쪽으로 머리 내밀기: 길에서 벗어나는 거리에 한계를 둔다. 빨리 내릴 때는 길을 따른다. 첫 화면에서만 내민다. 그 아래(글과 카드가 있는 곳)에서는 고개와 눈만 돌린다 */
  if(fine){const kz=(10-head.position.z)/10,dx=ptr.x*HW*kz-head.position.x,dy=ptr.y*HH*kz-head.position.y,dl=Math.hypot(dx,dy)||1,on=look&&ptr.m&&T1>2.6&&scrollY<innerHeight*.5,m=on?Math.min(dl*.42,.95*S)*(1-fast)*(1-ez(Math.abs(cur-stops[0])/(.25*(stops[1]-stops[0])))):0,e=1-Math.exp(-dt*2.6);
    rc.x+=(dx/dl*m-rc.x)*e;rc.y+=(dy/dl*m-rc.y)*e;head.position.x+=rc.x;head.position.y+=rc.y;nr+=((on?ez((2.7*S-(dl-m))/(1.3*S)):0)-nr)*(1-Math.exp(-dt*5))}
  a.set(lx*HW*.9,ly*HH*.9,8.5).sub(head.position).normalize();z.copy(tn).multiplyScalar(.12+.75*fast).addScaledVector(a,.88-.45*fast).normalize();
  x.set(0,1,0).cross(z).normalize();y.copy(z).cross(x);m4.makeBasis(x,y,z);q1.setFromRotationMatrix(m4);e1.set(.1,0,Math.sin(t*.9)*.07-tn.x*.22*fast);q1.multiply(Q.setFromEuler(e1));if(first){head.quaternion.copy(q1);first=false}else head.quaternion.slerp(q1,1-Math.exp(-dt*7));
  const pop=Math.max(.0001,bk((T1-1.1)/.55));head.scale.setScalar(U*pop);head.visible=T1>1.1;
  hx.x+=((look?lx:Math.sin(t*.6)*.5)-hx.x)*.12;hx.y+=((look?ly:0)-hx.y)*.12;
  if(ready){for(const k of['eye_L','eye_R']){part[k].rotation.set(.07-hx.y*.16,hx.x*.2,0);part[k].visible=T1>1.1}
    part.jaw.rotation.x=.02+.02*Math.sin(t*1.4)+.1*fast+.26*nr+.2*Math.max(0,Math.sin(Math.min(Math.PI,Math.max(0,(T1-2.1)*2.4))));
    for(const[k,s]of[['whisker_L',1],['whisker_R',-1]])part[k].rotation.set(Math.sin(t*1.9+s)*.1,s*(.55*fast+.2*nr+Math.sin(t*1.3)*.07),Math.sin(t*1.6+s*2)*.09)}
  /* 등뼈: 머리 뒤로 곧게 나와서 부드럽게 비행 경로로 들어간다 */
  hz.set(0,0,1).applyQuaternion(head.quaternion);const ds=BL*U*1.12/RN;
  for(let i=0;i<=RN;i++){const s=i*ds,w=ez(s/(2.1*U)),k=s/U;at(h-s,a);a.y+=Math.sin(t*1.7-k*1.35)*S*.14*w;a.x+=Math.cos(t*1.2-k*1.05)*S*.1*w;a.z+=Math.sin(t*1.3-k*.8)*S*.08*w;C[i].copy(head.position).addScaledVector(hz,-s).lerp(a,w)}
  let j=0,acc=0,seg=C[0].distanceTo(C[1]);const st=BL*U/(NS-1);
  for(let i=0;i<NS;i++){const d=i*st;while(j<RN-1&&acc+seg<d){acc+=seg;j++;seg=C[j].distanceTo(C[j+1])}smp[i].copy(C[j]).lerp(C[j+1],(d-acc)/Math.max(seg,1e-5))}
  up.set(0,1,0).applyQuaternion(head.quaternion);
  for(let i=0;i<NS;i++){if(i)tn.copy(smp[i-1]).sub(smp[Math.min(NS-1,i+1)]).normalize();else tn.copy(hz);up.addScaledVector(tn,-up.dot(tn)).normalize();
    if(i){b.set(0,.72,.7);b.addScaledVector(tn,-b.dot(tn));up.addScaledVector(b,.12*Math.min(1,i/12)).normalize()}sd.copy(up).cross(tn);
    pd.set([smp[i].x,smp[i].y,smp[i].z,1],i*4);pd.set([sd.x,sd.y,sd.z,0],(NS+i)*4);pd.set([up.x,up.y,up.z,0],(NS*2+i)*4)}
  path.needsUpdate=true;uni.T1.value=T1;uni.U.value=U;uni.pop.value=T1>1.1?pop:0;uni.HW.value=HW;
  if(drift.visible){const zf=4.6,k=(10-zf)/10,tx=ptr.x*HW*k+.22*S,ty=ptr.y*HH*k-.26*S,e=1-Math.exp(-dt*9),ox=fl.x,oy=fl.y;
    if(fl.s<.02&&!(look&&ptr.m)){fl.x=tx;fl.y=ty}else{fl.x+=(tx-fl.x)*e;fl.y+=(ty-fl.y)*e}
    fl.vx+=((fl.x-ox)/Math.max(dt,.004)-fl.vx)*.2;fl.vy+=((fl.y-oy)/Math.max(dt,.004)-fl.vy)*.2;const top1=scrollY<innerHeight*.3;fl.s+=((top1&&look&&ptr.m&&ptr.on&&T1>2.6?1:0)-fl.s)*(1-Math.exp(-dt*(top1?7:20)));
    const w=.22+.5*Math.min(1,Math.hypot(fl.vx,fl.vy)/5),vx=Math.max(-1,Math.min(1,fl.vx/6)),vy=Math.max(-1,Math.min(1,fl.vy/6));
    pos.set(fl.x,fl.y+Math.sin(t*2.3)*.025*S,zf);e1.set(-.35+vy*.5+Math.sin(t*4.3)*w*.5,Math.sin(t*3.1+1)*w+vx*.7,-.2-vx*.45+Math.sin(t*2.7)*w*.3);
    m4.compose(pos,q1.setFromEuler(e1),sc.setScalar(Math.max(.0001,S*.25*fl.s)));drift.setMatrixAt(0,m4);drift.instanceMatrix.needsUpdate=true}
  R.forEach((r,i)=>{r.clear();if(i){swap(1);r.render(scene,cam);swap(0);r.clearDepth()}r.render(scene,cam)})};
/* 느린 휴대폰이면 선명도를 한 단계씩 낮춘다 */
const pace=dt=>{slow+=dt;if(++cnt===50){if(slow/cnt>.03&&PR>.9){PR*=.82;size()}slow=cnt=0}};
const warm=()=>{const n=performance.now();ready=1;t0=n/1e3-9;pt=n/1e3-.016;frame(n);ready=0;first=true;R.forEach(r=>r.clear())};
fetch(BASE+'dragon.bin').then(r=>r.arrayBuffer()).then(b=>{build(b);let warmed=0;const go=()=>{if(paperT.image&&grainT.image){if(!window.DRAGON_HOLD)return ready=1;if(!warmed){warmed=1;warm()}}setTimeout(go,60)};go()});
if(still){const w=setInterval(()=>{if(ready){clearInterval(w);for(let i=0;i<60;i++)frame(pt*1e3+50)}},100);addEventListener('scroll',()=>{for(let i=0;i<40;i++)frame(pt*1e3+50)},{passive:true})}else{let off=1;const loop=n=>{if(document.hidden||window.DRAGON_PAUSE||!ready){off=1;if(!ready)t0=pt=n/1e3}else{if(off){off=0;pt=n/1e3-.016}const p=pt;frame(n);if(n/1e3-t0>4)pace(Math.min(.2,n/1e3-p))}requestAnimationFrame(loop)};requestAnimationFrame(loop)}

})();
