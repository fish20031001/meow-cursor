// 由 tools/make-cat.js 產生，貓的造型與動作和網頁版相同
function catCursor(o){
  o=Object.assign({coats:['black'],size:1,sound:false,ball:true,react:true,tint:{}},o);
  const TAU=Math.PI*2,{sin,cos,abs,min,max,PI,hypot,atan2,random}=Math,SP=.42,CP=.907;
  const W=250,H=240,OX=125,OY=172;
  const mix=(a,b,u)=>a+(b-a)*u,clamp=(v,a,b)=>max(a,min(b,v)),ease=u=>u*u*(3-2*u),turn=(a,b)=>atan2(sin(a-b),cos(a-b));
  const seg=(p,a,b)=>ease(clamp((p-a)/(b-a),0,1));
  const COATS={
    black:{n:'黑貓',b:'#0b0a0c',l:'#3d3b41',ring:'#f0b429'},
    orange:{n:'橘貓',b:'#f08f33',l:'#c4640f',s:'#c4600f',eye:'#fff8e6',m:'#4a2409'},
    calico:{n:'三花貓',b:'#fffaf0',l:'#cdbfa8',rim:'#dccfb9',p1:'#f08f33',p2:'#1d1a1e',eye:'#f4c64a',m:'#4a3326'},
    tux:{n:'賓士貓',b:'#16151b',l:'#4a4852',w:'#fff',ring:'#8fd14a',rim:'#16151b'},
    grey:{n:'灰貓',b:'#8b95a6',l:'#667184',s:'#667184',eye:'#fff3cf',m:'#2c3340'},
    white:{n:'白貓',b:'#fff',l:'#c9c8d2',rim:'#cfced8',eye:'#7cc7f5',m:'#5b5866'},
    tabby:{n:'虎斑貓',b:'#a88460',l:'#6d4d31',s:'#533a25',eye:'#d9ec9a',m:'#33210f'},
    siamese:{n:'暹羅貓',b:'#f5e9d4',l:'#cdb997',rim:'#ddcdb0',pt:'#4b372b',eye:'#8fd0ff',m:'#e8d8bd'},
    cow:{n:'乳牛貓',b:'#fff',l:'#c9c8d2',rim:'#cfced8',p1:'#1d1a1e',p2:'#1d1a1e',eye:'#bfe07a',m:'#8f8b96'},
    blue:{n:'藍貓',b:'#5f6e86',l:'#45526a',eye:'#f6b04a',m:'#1d2430'},
    fold:{n:'摺耳貓',b:'#f7dfba',l:'#d3b181',rim:'#e2c9a0',eye:'#fff8e6',m:'#5a3d20'},
    leopard:{n:'豹貓',b:'#dfa65a',l:'#a8702c',s:'#5a3413',spots:1,eye:'#e6f0a0',m:'#3a210b'}};
  // which colours can be changed, and the ones that follow from them
  const NAMES={b:'毛色',s:'花紋',p1:'花紋',p2:'第二色',w:'白毛',pt:'深色處',eye:'眼睛',ring:'眼睛'};
  for(const n in COATS){const C=COATS[n];C.parts=Object.keys(NAMES).filter(k=>C[k]&&!(n=='cow'&&k=='p2')).map(k=>[k,NAMES[k],C[k]])}
  const rgb=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),full=v=>v.length==4?'#'+[...v.slice(1)].map(x=>x+x).join(''):v,lum=v=>{const[r,g,b]=rgb(v);return(r*.3+g*.59+b*.11)/255},toward=(v,w,u)=>'#'+rgb(v).map((x,i)=>Math.round(x+(rgb(w)[i]-x)*u).toString(16).padStart(2,'0')).join('');
  for(const n in COATS)for(const q of COATS[n].parts)q[2]=full(q[2]);
  const skins={};
  function skin(n){const C=COATS[n],d=o.tint&&o.tint[n];if(!d)return C;const key=JSON.stringify(d);if(skins[n]&&skins[n].key==key)return skins[n].C;
    const r=Object.assign({},C);for(const[k]of C.parts)if(/^#[0-9a-f]{6}$/i.test(d[k]))r[k]=d[k];
    if(r.b!=C.b){const y=lum(r.b);r.l=y<.22?toward(r.b,'#ffffff',.24):toward(r.b,'#000000',.24);r.rim=C.w?r.b:y>.8?toward(r.b,'#000000',.13):undefined;r.fold=toward(r.b,'#000000',.13)}
    if(n=='cow')r.p2=r.p1;if(C.m){const f=full(r.pt||r.b);if(f!=full(C.pt||C.b))r.m=lum(f)<.4?toward(f,'#ffffff',.72):toward(f,'#000000',.68)}
    skins[n]={key,C:r};return r}
  // build: z size, leg, fat, ear length, tail length, tail thickness
  const BUILD={black:{},orange:{z:1.06,fat:2.2,tl:.95},calico:{z:.95,ear:.95},tux:{leg:1.5,tl:1.08},grey:{z:.97},white:{z:.92,ear:1.06,tl:1.1,tw:1},tabby:{z:1.02,fat:.8},siamese:{leg:4,fat:-1.6,ear:1.14,tl:1.18,tw:-.5},cow:{z:.98,leg:1},blue:{z:1.08,leg:-1.5,fat:3.4,ear:.78,tl:.82,tw:1.2},fold:{z:.94,leg:-3.5,fat:2,fold:1,tl:.85,tw:.8},leopard:{z:1.05,leg:2.5,fat:-.8,ear:.9,tl:1.12,tw:.6}};
  /* temper: how each one moves and what it does when nobody bothers it
     top speed, acc grip, wait before setting off, from: how far the pointer must get, r: how close it sits, path, gait, f/wf stride length, seat, idle, nap,
     wh: what it does while the wheel turns, fuse: how many pokes before it gets cross, keen: how likely it joins a ball game, soc: what it does with another cat */
  const TEMPER={
    black:{wh:'scratch',fuse:4,keen:0.9,soc:['box','chase'],d:'衝第一，直直跑過去',top:1080,acc:8,wait:0,from:26,r:[52,75],gait:'gallop',f:17,wf:7.2,seat:['sit','sit','side'],idle:['stretch','meow','groom','chase'],nap:12},
    orange:{wh:'mill',fuse:6,keen:0.9,soc:['greet','box'],d:'一蹦一蹦，常常煞不住',top:900,acc:3,wait:.12,from:40,r:[55,90],gait:'bound',f:25,wf:7.5,seat:['side','sit','loaf'],idle:['roll','roll','meow','stroll'],nap:7},
    calico:{wh:'scratch',fuse:2,keen:0.6,soc:['box'],d:'愛繞一大圈再過來',top:880,acc:7,wait:.2,from:45,r:[70,115],path:'arc',gait:'gallop',f:15,wf:6.6,seat:['sit','loaf'],idle:['groom','groom','stroll','meow'],nap:11},
    tux:{wh:'scratch',fuse:4,keen:0.5,soc:['greet'],d:'小跑步，尾巴翹高高',top:600,acc:6,wait:.3,from:50,r:[60,100],gait:'trot',f:14,wf:7.4,seat:['sit'],idle:['groom','stretch','stroll'],nap:15},
    grey:{wh:'mill',fuse:3,keen:0.9,soc:['box','chase'],d:'先趴低扭屁股，再撲過來',top:1250,acc:10,wait:.1,from:80,r:[58,95],path:'stalk',gait:'gallop',f:19,wf:6,seat:['side','sit'],idle:['crouch','groom','chase'],nap:10},
    white:{wh:'knead',fuse:3,keen:0.35,soc:['cuddle','greet'],d:'怕生，躲遠遠地看',top:700,acc:6,wait:.45,from:80,r:[150,210],path:'arc',gait:'scurry',f:9,wf:6,seat:['sit','loaf'],idle:['groom','stroll','groom'],nap:13},
    tabby:{wh:'scratch',fuse:4,keen:0.9,soc:['box','chase'],d:'左閃右閃，走 S 形',top:940,acc:7,wait:.08,from:36,r:[60,105],path:'zig',gait:'gallop',f:16,wf:7,seat:['sit','side'],idle:['chase','stretch','roll'],nap:9},
    siamese:{wh:'mill',fuse:3,keen:0.7,soc:['greet','greet','box'],d:'跑跑停停，話很多',top:1000,acc:11,wait:.05,from:40,r:[55,90],path:'dash',gait:'trot',f:18,wf:8.6,seat:['sit'],idle:['meow','meow','stroll','meow','stretch'],nap:16},
    cow:{wh:'mill',fuse:5,keen:1,soc:['box','chase'],d:'有點瘋，說衝就衝',top:1120,acc:4,wait:0,from:36,r:[75,135],path:'zig',gait:'bound',f:27,wf:7,seat:['sit','side'],idle:['zoom','roll','chase','zoom'],nap:14},
    blue:{lids:1,wh:'knead',fuse:3,keen:0.2,soc:['cuddle'],d:'懶得動，叫很久才來',top:330,acc:4,wait:.9,from:170,r:[80,140],gait:'trot',f:12,wf:7.6,seat:['loaf','loaf','side'],idle:['groom','stretch'],nap:4},
    fold:{wh:'knead',fuse:7,keen:0.8,soc:['cuddle','greet'],d:'短腿碎步，拼命追',top:520,acc:6,wait:.2,from:40,r:[55,100],gait:'scurry',f:7.5,wf:5,seat:['loaf','sit'],idle:['roll','stroll','purr'],nap:8},
    leopard:{wh:'scratch',fuse:3,keen:0.9,soc:['chase','box'],d:'大步飛奔，跑弧線',top:1200,acc:9,wait:.15,from:60,r:[90,150],path:'arc',gait:'gallop',f:22,wf:8.4,seat:['side','sit'],idle:['stroll','crouch','zoom'],nap:12}};

  /* ---------- poses: joints in the cat's own space, [forward, side, up] ---------- */
  const R0={hip:[-15,0,23],chest:[12,0,24],head:[22,0,43],look:[0,0,0],fl:[13,6,5],fr:[13,-6,5],hl:[-16,7,5],hr:[-16,-7,5],tail:[1.15,.12,0],roll:0,lift:0,arch:0,eyes:1,mouth:0,yaw:0,fat:0,ears:0,puff:0};
  const P={
    stand:t=>({head:[22,0,43+sin(t*2.4)*.7],tail:[1.2,.1,sin(t*2.2)*.12]}),
    walk(t,p,h,g){const s=sin(h),c=cos(h),k=(a,x)=>x+9*cos(a),u=a=>5+max(0,-sin(a))*6;return{hip:[-15,s*1.2,23+cos(h*2)*1.1],chest:[12,-s*1.2,24-cos(h*2)*1.1],head:[23,-s*.8,43+sin(h*2)*1.4],look:[0,sin(h*2)*.05,s*.05],fl:[k(h,13),6,u(h)],fr:[k(h+PI,13),-6,u(h+PI)],hl:[k(h+PI*.75+PI,-16),7,u(h+PI*.75+PI)],hr:[k(h+PI*.75,-16),-7,u(h+PI*.75)],tail:[1,.13,s*.12]}},
    run(t,p,h,g){const q0=g&&g.gait;
      if(q0=='bound'){const a=cos(h),b=sin(h),up=max(0,b);return{hip:[-14-4*a,0,21+4*a],chest:[11+4*a,0,25-5*a],head:[23+4*a,0,43-5*a],look:[0,-.1+a*.16,0],arch:-4*a,lift:up*17,fl:[14+15*a,6,5+up*3],fr:[13+15*a,-6,5+up*3],hl:[-15-13*a+up*4,7,5+up*2],hr:[-16-13*a+up*4,-7,5+up*2],tail:[.7-a*.35,.12,sin(h*.5)*.1]}}
      if(q0=='trot'){const s=sin(h),c2=cos(h*2),k=(q,x)=>x+13*cos(q),u=q=>5+max(0,-sin(q))*9;return{hip:[-15,s*1.4,24+c2*1.4],chest:[12,-s*1.4,26-c2*1.2],head:[22,0,46+c2*1.3],look:[0,.04,0],lift:abs(s)*2.5,fl:[k(h,13),6,u(h)],fr:[k(h+PI,13),-6,u(h+PI)],hl:[k(h+PI,-16),7,u(h+PI)],hr:[k(h,-16),-7,u(h)],tail:[1.45,.02,s*.09]}}
      if(q0=='scurry'){const s=sin(h),k=(q,x)=>x+8*cos(q),u=q=>5+max(0,-sin(q))*5;return{hip:[-15,s*2.2,20+abs(s)],chest:[12,-s*1.6,20+abs(s)],head:[24,-s*1.2,37+abs(s)],look:[0,-.04,s*.08],fl:[k(h,13),6,u(h)],fr:[k(h+PI,13),-6,u(h+PI)],hl:[k(h+PI,-16),7,u(h+PI)],hr:[k(h,-16),-7,u(h)],tail:[1.1,.1,s*.16]}}
      const a=cos(h),b=sin(h),F=(q,x)=>x+19*cos(q),U=q=>5+max(0,-sin(q))*10,B=(q,x)=>x-19*cos(q),V=q=>5+max(0,sin(q))*10;
      return{hip:[-14-6*a,0,22+5*b],chest:[11+7*a,0,24-4*b],head:[23+8*a,0,40-3*b],look:[0,-.05+b*.12,0],arch:-7*a+1,lift:max(0,a)*8+max(0,-a)*3,fl:[F(h+.3,13),6,U(h+.3)],fr:[F(h-.2,13),-6,U(h-.2)],hl:[B(h+.25,-14),7,V(h+.25)],hr:[B(h-.2,-14),-7,V(h-.2)],tail:[.25+b*.3,.09-b*.07,sin(h*.5)*.06]}},
    sit:t=>({hip:[-10,0,14],chest:[3,0,28+sin(t*2)*.5],head:[8,0,51+sin(t*2)*.8],fl:[12,5,5],fr:[12,-5,5],hl:[4,12,5],hr:[4,-12,5],tail:[-.8,.14,.26+sin(t*1.6)*.1],fat:4}),
    loaf:t=>({hip:[-12,0,12.5+sin(t*1.8)*.3],chest:[5,0,14+sin(t*1.8)*.4],head:[14,0,34+sin(t*1.8)*.6],fl:[11,4,6],fr:[11,-4,6],hl:[-9,7,5],hr:[-9,-7,5],tail:[-.5,.06,.36+sin(t*1.1)*.05],fat:3.5}),
    side:t=>({hip:[-16,-5,12.5+sin(t*1.7)*.4],chest:[3,-4,16],head:[13,-1,37+sin(t*1.7)*.5],yaw:-.4,fl:[21,3,4],fr:[18,-7,4],hl:[-5,10,4],hr:[-10,-11,4],tail:[-.1,.02,.2+sin(t*2.3)*.2],fat:2}),
    crouch(t,p){const w=sin(t*17)*2.4*seg(p,.25,.5);return{hip:[-15,w,21],chest:[12,w*.2,13.5],head:[25,0,25],look:[0,.05,0],fl:[21,6,5],fr:[18,-6,5],hl:[-15,7,5],hr:[-17,-7,5],tail:[.25,.03,sin(t*11)*.14]}},
    swat(t,p){const up=seg(p,0,.28),hit=seg(p,.28,.42),back=seg(p,.68,1),q=(a,b,c)=>mix(mix(mix(a,b,up),c,hit),a,back);
      return{hip:[q(-15,-17,-13),0,q(23,20,25)],chest:[q(12,8,17),0,q(24,30,20)],head:[q(22,15,27),0,q(43,51,38)],look:[q(0,.1,.1),q(0,.1,-.35),q(0,-.12,.12)],fl:[q(13,24,38),q(6,9,4),q(5,46,5)],fr:[q(13,12,15),-7,5],tail:[q(1.15,.5,1.5),.14,q(0,.2,-.2)]}},
    meow(t,p){const m=sin(clamp(p/.8,0,1)*PI),v=m>.2?sin(t*42)*.4:0;return{hip:[-15,0,22],chest:[11,0,25+m*2],head:[20-m*2,v,45+m*3],look:[0,m*.35,0],mouth:m,eyes:1-min(1,m*3),tail:[1.5,.02+m*.05,sin(t*9)*.05]}},
    nap(t){const u=sin(t*1.7);return{hip:[-17,-5,13+u*.6],chest:[3,-6,13+u*.8],head:[13,9,17+u*.4],look:[1.05,-.02,.12],yaw:-.75,fl:[17,3,4],fr:[14,-6,4],hl:[-8,8,4],hr:[-14,-10,4],tail:[-.3,.05,.42],eyes:0,fat:3}},
    roll(t,p){const g=seg(p,.02,.28)*PI+seg(p,.76,1)*PI,w=sin(clamp((p-.25)/.5,0,1)*PI),k=(i)=>sin(t*11+i*1.7)*5*w;return{hip:[-13,0,15],chest:[11,0,15],head:[25,0,17],look:[sin(t*5)*.25*w,-.1,0],roll:g+sin(t*6)*.22*w,fl:[13+k(0),7,-5+k(1)*.7-w*2],fr:[11+k(2),-7,-5+k(3)*.7-w*2],hl:[-17+k(1),8,-3+k(0)*.6],hr:[-15+k(3),-8,-3+k(2)*.6],eyes:1-w,mouth:w*.45,tail:[.15,.03,sin(t*7)*.25]}},
    groom(t,p){const e=sin(clamp(p,0,1)*PI)>.25?1:0,m=min(1,sin(clamp(p,0,1)*PI)*4),r=sin(t*8);const s=P.sit(t);return Object.assign(s,{fl:[mix(12,21,m),mix(5,5+r*1.5,m),mix(5,43+r*5,m)],look:[.12*m,-.22*m+r*.14*m,.22*m],eyes:1-m,mouth:.18*m*max(0,r)})},
    // back up, fur up, ears flat
    hiss(t,p){const a=seg(p,.02,.16)*(1-seg(p,.86,1)),j=sin(t*46)*.5*a,m=seg(p,.14,.24)*(1-seg(p,.7,.84));return{hip:[-14+2*a,j,23+5*a],chest:[12-2*a,j,24+3*a],head:[22-3*a,j,43-7*a],arch:9*a,look:[.55*a,-.05,0],fl:[13-2*a,6,5],fr:[13-2*a,-6,5],hl:[-16+3*a,7,5],hr:[-16+3*a,-7,5],tail:[mix(1.15,1.62,a),mix(.12,-.03,a),sin(t*30)*.04],mouth:m*.8,ears:a,puff:a,mood:'angry'}},
    startle(t,p){const u=clamp(p/.42,0,1),a=1-seg(p,.7,1),l=sin(u*PI);return{hip:[-15,0,23+3*a],chest:[12,0,25+3*a],head:[21,0,45+2*a],arch:6*a,lift:l*24,fl:[13+6*l,6+3*l,5],fr:[13+6*l,-6-3*l,5],hl:[-16-6*l,7+3*l,5],hr:[-16-6*l,-7-3*l,5],tail:[1.55,0,sin(t*40)*.05*a],puff:a,mood:'shock'}},
    sad:(t,p)=>({hip:[-10,0,13],chest:[2,0,24],head:[9,0,42+sin(t*3)*.6],look:[.1*sin(t*.9),-.3,0],fl:[11,5,5],fr:[11,-5,5],hl:[4,12,5],hr:[4,-12,5],tail:[-.7,.05,.1],fat:4,ears:.62,mood:'sad'}),
    // turns its back and slaps the floor with its tail
    sulk:(t,p)=>({hip:[-10,0,14],chest:[2,0,27],head:[6,0,48],look:[-.5*seg(p,.45,.55)*(1-seg(p,.75,.85)),-.05,0],yaw:-2.5*seg(p,0,.12)*(1-seg(p,.9,1)),fl:[11,5,5],fr:[11,-5,5],hl:[4,12,5],hr:[4,-12,5],tail:[-.5,.12+max(0,sin(t*7))*.1,sin(t*7)*.22],fat:4,ears:.55,mood:'angry'}),
    tilt(t,p){const a=seg(p,.05,.2)*(1-seg(p,.85,1)),d=p<.5?1:-1,w=seg(p,.42,.58);return{hip:[-10,0,14],chest:[3,0,28],head:[9,mix(2,-2,w)*a,50],look:[0,.05,mix(.5,-.5,w)*a],fl:[12,5,5],fr:[12,-5,5],hl:[4,12,5],hr:[4,-12,5],tail:[-.8,.14,.26+sin(t*2.6)*.16],fat:4,mood:'curious'}},
    yawn(t,p){const m=sin(clamp((p-.1)/.75,0,1)*PI);return{hip:[-10,0,14],chest:[3,0,28+m*2],head:[8-m*2,0,50+m*2],look:[0,m*.4,0],fl:[12,5,5],fr:[12,-5,5],hl:[4,12,5],hr:[4,-12,5],tail:[-.8,.14,.26],fat:4,mouth:m,eyes:1-min(1,m*2.2),ears:m*.35,mood:'lid'}},
    // up on its hind legs, claws going down one after the other
    scratch(t){const w=sin(t*9),v=cos(t*9);return{hip:[-7,w*.8,17],chest:[2,-w*1.4,36],head:[1,-w*1.2,58+abs(w)],look:[w*.12,.2,w*.1],fl:[32+2*max(0,v),7,48+12*w],fr:[32+2*max(0,-v),-7,48-12*w],hl:[-5,10,5],hr:[-5,-10,5],tail:[-.55,.16,sin(t*4.5)*.14],fat:2,ears:.18}},
    // running on the spot, as if the page were a treadmill
    mill(t,p,h,g){const r=P.run(t,p,t*12,g);r.lift=(r.lift||0)*.6;return r},
    knead(t){const w=sin(t*7);return{hip:[-13,w*1.2,13.5],chest:[5,-w*1.8,19],head:[14,-w*1.4,39+cos(t*14)*.7],look:[0,-.08,w*.13],fl:[17+w*2,6,5+max(0,w)*8],fr:[17-w*2,-6,5+max(0,-w)*8],hl:[-7,9,5],hr:[-7,-9,5],tail:[-.3,.1,.2+sin(t*3)*.12],eyes:.1,fat:3}},
    // hanging on to a thread; u is how hard it is being towed
    tug(t,p,u){u=clamp(u||0,0,1);const w=sin(t*8)*(1-u),q=(a,b)=>mix(a,b,u);return{hip:[q(-15,-19)-w*2,0,q(13,12)],chest:[q(1,7)-w*2.4,0,q(20,13.5)],head:[q(6,18)-w*3,w*.8,q(38,28)],look:[0,q(.12,.1),w*.08],fl:[q(23,33)-w*2,3.5,q(19,15)],fr:[q(23,33)-w*2,-3.5,q(16,13)],hl:[q(0,-37),q(10,6),5],hr:[q(0,-37),q(-10,-6),5],tail:[q(.5,.12),q(.12,.01),sin(t*(8+u*12))*.12],ears:q(.35,.75),mood:u>.72?'shock':null}},
    stretch(t,p){const m=sin(clamp(p,0,1)*PI),q=(a,b)=>mix(a,b,min(1,m*1.5));return{hip:[q(-15,-17),0,q(23,30)],chest:[q(12,12),0,q(24,13)],head:[q(22,27),0,q(43,27)],look:[0,q(0,.35),0],fl:[q(13,33),6,5],fr:[q(13,33),-6,5],eyes:1-min(1,m*2),mouth:m*.9,arch:-m*5,tail:[q(1.15,1.75),.12,sin(t*14)*.08*m]}},
    purr(t){const w=sin(t*5);return{hip:[-15,w*1.5,23],chest:[12,-w*1.5+sin(t*50)*.4,25],head:[21,w*2,45],look:[w*.3,.12,w*.22],yaw:t*3.1,eyes:0,tail:[1.55,-.06,w*.1]}},
    dizzy(t,p){const f=seg(p,.55,.68);return{yaw:(1-(1-min(1,p/.55))**2)*TAU*3,roll:f*1.35*(1-seg(p,.92,1)),hip:[-14,0,mix(23,14,f)],chest:[12,0,mix(24,14,f)],head:[23,sin(t*8)*2,mix(43,20,f)],look:[sin(t*6)*.2,0,sin(t*7)*.25],eyes:2,fl:[16,6,5],fr:[16,-6,5],tail:[.6,.05,sin(t*5)*.2]}}
  };
  for(const n in COATS){COATS[n].z=BUILD[n];COATS[n].d=TEMPER[n].d}
  const KEYS=Object.keys(R0),pose=(n,t,p,h,g)=>Object.assign({},R0,P[n](t,p,h,g));
  const flip=k=>{const r={};for(const n of KEYS){const v=k[n];r[n]=n=='look'?[-v[0],v[1],-v[2]]:n=='tail'?[v[0],v[1],-v[2]]:n=='roll'||n=='yaw'?-v:Array.isArray(v)?[v[0],-v[1],v[2]]:v}[r.fl,r.fr,r.hl,r.hr]=[r.fr,r.fl,r.hr,r.hl];return r},SAME={walk:1,run:1,purr:1,dizzy:1,mill:1,tug:1},WHEEL={scratch:1,mill:1,knead:1};
  const blend=(a,b,u)=>{const r={};for(const k of KEYS)r[k]=k=='eyes'&&b.eyes==2?2:Array.isArray(a[k])?a[k].map((v,i)=>mix(v,b[k][i],u)):mix(min(k=='eyes'?1:1e9,a[k]),b[k],u);return r};

  /* ---------- drawing: a small 3D skeleton, projected and inked flat ---------- */
  // smooth-merged outline of capsule groups (marching squares), so limbs flow into the body like one inked shape
  const GS=2.5,GW=W/GS|0,GH=H/GS|0,GF=new Float32Array(GW*GH),GN=new Int32Array(GW*GH*2);
  const TB=[,[3,0],[0,1],[3,1],[1,2],[3,0,1,2],[0,2],[3,2],[2,3],[2,0],[0,1,2,3],[2,1],[1,3],[1,0],[0,3]];
  function outline(groups,K){
    GF.fill(99);
    for(const g of groups){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const m=K+GS*2;for(const[a,b]of g)for(const q of[a,b]){x0=min(x0,q[0]-q[2]-m);x1=max(x1,q[0]+q[2]+m);y0=min(y0,q[1]-q[2]-m);y1=max(y1,q[1]+q[2]+m)}
      const cs=g.map(([a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1];return[a[0],a[1],a[2],dx,dy,b[2]-a[2],1/(dx*dx+dy*dy+1e-6)]});
      const i0=max(1,(x0+OX)/GS|0),i1=min(GW-2,(x1+OX)/GS|0),j0=max(1,(y0+OY)/GS|0),j1=min(GH-2,(y1+OY)/GS|0);
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i*GS-OX,y=j*GS-OY;let d=99;for(const s of cs){const px=x-s[0],py=y-s[1];let u=(px*s[3]+py*s[4])*s[6];u=u<0?0:u>1?1:u;const ex=px-s[3]*u,ey=py-s[4]*u,e=Math.sqrt(ex*ex+ey*ey)-s[2]-s[5]*u;if(e<d)d=e}
        const n=j*GW+i,o2=GF[n],z=K-abs(o2-d);GF[n]=(o2<d?o2:d)-(z>0?z*z/K*.25:0)}}
    GN.fill(-1);const st=[];
    for(let j=0;j<GH-1;j++)for(let i=0;i<GW-1;i++){const n=j*GW+i,q=(GF[n]<0?1:0)|(GF[n+1]<0?2:0)|(GF[n+GW+1]<0?4:0)|(GF[n+GW]<0?8:0);if(!q||q==15)continue;const E=[n*2,n*2+3,(n+GW)*2,n*2+1],t=TB[q];for(let u=0;u<t.length;u+=2){GN[E[t[u]]]=E[t[u+1]];st.push(E[t[u]])}}
    const P2=e=>{const n=e>>1,i=n%GW,j=n/GW|0,v=e&1,a=GF[n],b=GF[v?n+GW:n+1],u=a/(a-b);return[(i+(v?0:u))*GS-OX,(j+(v?u:0))*GS-OY]};
    const p=new Path2D;for(const s of st){if(GN[s]<0)continue;const l=[];let e=s;while(e>=0&&GN[e]>=0){l.push(P2(e));const n=GN[e];GN[e]=-1;e=n}if(l.length<5)continue;for(let r=0;r<2;r++){const m=l.length,o2=l.slice();for(let i=0;i<m;i++){const a=o2[(i+m-1)%m],b=o2[(i+1)%m];l[i]=[o2[i][0]*.5+(a[0]+b[0])*.25,o2[i][1]*.5+(a[1]+b[1])*.25]}}
      const md=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let a=md(l[l.length-1],l[0]);p.moveTo(...a);l.forEach((q,i)=>{const n=md(q,l[(i+1)%l.length]);p.quadraticCurveTo(q[0],q[1],n[0],n[1])});p.closePath()}
    return p}
  function body(c,k,h,C,t,lag,s0){
    const Q=C.z||{};{const up=(v,e)=>[v[0],v[1],v[2]+e],L=(Q.leg||0)*(k.roll?0:clamp((k.hip[2]-13)/9,.15,1));k=Object.assign({},k,{hip:up(k.hip,L),chest:up(k.chest,L),head:up(k.head,L*1.15),fat:k.fat+(Q.fat||0)})}
    h+=k.yaw;const ch=cos(h),sh=sin(h),cr=cos(k.roll),sr=sin(k.roll);
    const dir=v=>{const s=v[1]*cr-v[2]*sr,y=v[1]*sr+v[2]*cr;return[v[0]*ch-s*sh,y,v[0]*sh+s*ch]};
    const pt=v=>{const q=dir([v[0],v[1],v[2]-14]);q[1]+=14+k.lift;return q};
    const pr=(q,r)=>[q[0],-q[1]*CP+q[2]*SP,r||0],dep=q=>q[1]*SP+q[2]*CP;
    const cap=(p,a,b)=>{const d=hypot(b[0]-a[0],b[1]-a[1]),g=atan2(b[1]-a[1],b[0]-a[0]);if(d<=abs(a[2]-b[2])+.01){const m=a[2]>b[2]?a:b;p.moveTo(m[0]+m[2],m[1]);p.arc(m[0],m[1],m[2],0,TAU);p.closePath();return}
      const q=Math.acos((a[2]-b[2])/d);p.moveTo(b[0]+cos(g-q)*b[2],b[1]+sin(g-q)*b[2]);p.arc(b[0],b[1],b[2],g-q,g+q);p.arc(a[0],a[1],a[2],g+q,g-q+TAU);p.closePath()};
    const parts=[],groups=[],shade=new Path2D,gp=(q,r)=>[q[0]+q[1]*.5,(q[2]-q[1]*.35),r];
    const chain=(pts,name)=>{const p=new Path2D,g=[];for(let i=0;i<pts.length-1;i++){const a=pr(...pts[i]),b=pr(...pts[i+1]);cap(p,a,b);g.push([a,b]);cap(shade,gp(pts[i][0],pts[i][1]*.92),gp(pts[i+1][0],pts[i+1][1]*.92))}
      groups.push(g);const q={p,z:dep(pts[pts.length>>1][0]),n:name,pts};parts.push(q);return q};
    // spine, smoothed through hip, arch, chest and neck
    const mid=[0,1,2].map(i=>(k.hip[i]+k.chest[i])/2);mid[2]+=k.arch;const neck=[0,1,2].map(i=>mix(k.chest[i],k.head[i],.55));
    const ctl=[[k.hip,12.6+k.fat],[mid,11.4+k.fat*.7],[k.chest,12+k.fat*.4],[neck,8.8]],sp=[];
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){const u=j/4,a=ctl[max(0,i-1)],b=ctl[i],d=ctl[i+1],e=ctl[min(3,i+2)];const cr3=(p,q,r,s)=>.5*(2*q+(r-p)*u+(2*p-5*q+4*r-s)*u*u+(3*q-p-3*r+s)*u*u*u);sp.push([[0,1,2].map(n=>cr3(a[0][n],b[0][n],d[0][n],e[0][n])),mix(b[1],d[1],u)])}
    sp.push([neck,8.8]);const B=chain(sp.map(s=>[pt(s[0]),s[1]]),'body');B.z=dep(pt(mid));B.sp=sp;
    // legs: short, thick, rounded
    for(const[n,j,sd,hind]of[['fl',k.chest,1],['fr',k.chest,-1],['hl',k.hip,1,1],['hr',k.hip,-1,1]]){
      const a=[j[0]+(hind?0:1),j[1]+sd*(hind?4.6:5),j[2]-2],f=[k[n][0],k[n][1]+sd*1.2,k[n][2]],m=[(a[0]+f[0])/2+(hind?3:-1),(a[1]+f[1])/2,(a[2]+f[2])/2-(hind?1:0)];
      const e=chain([[pt(a),hind?10+k.fat*.6:7.8],[pt(m),hind?7.4+k.fat*.5:6.4],[pt(f),4.9],[pt([f[0]+3,f[1],f[2]-.2]),4.8]],'leg');e.z=dep(pt([m[0],f[1]*1.7,m[2]]))}
    // tail: thick at the root, fine at the tip, always a beat late
    {let q=[k.hip[0]-9-k.fat*.5,k.hip[1],k.hip[2]+4],e=k.tail[0],y=0;const ps=[[pt(q),6]];for(let i=0;i<8;i++){const L=6.7*(Q.tl||1),yy=y+(lag?lag[i]:0);q=[q[0]-cos(e)*cos(yy)*L,q[1]+cos(e)*sin(yy)*L,q[2]+sin(e)*L];if(!k.roll)q[2]=max(3,q[2]);ps.push([pt(q),4.9-i*.36+(Q.tw||0)*min(1,i/2)+k.puff*2.9*sin((i+1)/9*PI)]);e+=k.tail[1];y+=k.tail[2]}
      const T=chain(ps,'tail');T.z=dep(ps[3][0])}
    // head: the sides run straight up into the ears
    const[yw,pc,rl]=k.look,cp=cos(pc),spc=sin(pc);let F=[cp,0,spc],U=[-spc*cos(rl),-sin(rl),cp*cos(rl)],S=[-spc*sin(rl),cos(rl),cp*sin(rl)];
    const yaw=v=>[v[0]*cos(yw)-v[1]*sin(yw),v[0]*sin(yw)+v[1]*cos(yw),v[2]];F=dir(yaw(F));S=dir(yaw(S));U=dir(yaw(U));
    const HS=1.13,hc=pt(k.head),hp=(a,b,u)=>[0,1,2].map(i=>hc[i]+(F[i]*a+S[i]*b+U[i]*u)*HS);
    const hd=new Path2D,hg=[];for(const[a,b,u,r]of[[0,0,1,15.8],[1.5,6.5,-1,12.2],[1.5,-6.5,-1,12.2],[5.5,0,-4,11]]){const g=pr(hp(a,b,u),r*HS);hg.push([g,g]);cap(hd,g,g);const s=gp(hp(a,b,u),r*.95);cap(shade,s,s)}groups.push(hg);
    const ears=[1,-1].map(s=>{const p=new Path2D,e0=Q.ear||1,l=Q.fold?[[hp(.5,s*8.4,4),11.4],[hp(1,s*12,15),6],[hp(9,s*16,12.5),2.4]]:[[hp(.5,s*8.4,4),11.4],[hp(-.8,s*11.4,4+11.5*e0),6.6],[hp(-2.2,s*13.8,4+26*e0),1.8+(e0<.85?1.2:0)]];if(k.ears){const e=k.ears,f=Q.fold?.35:1;l[1][0]=hp(mix(Q.fold?1:-.8,-4,e*f),s*mix(Q.fold?12:11.4,16.2,e*f),mix(Q.fold?15:4+11.5*e0,9.5,e*f));l[2][0]=hp(mix(Q.fold?9:-2.2,-9,e*f),s*mix(Q.fold?16:13.8,24.5,e*f),mix(Q.fold?12.5:4+26*e0,12,e*f))}const v=l.map(q=>pr(...q));cap(p,v[0],v[1]);cap(p,v[1],v[2]);groups.push([[v[0],v[1]],[v[1],v[2]]]);cap(shade,gp(...l[0]),gp(...l[1]));cap(shade,gp(...l[1]),gp(...l[2]));return{p,v,z:dep(l[1][0]),s}}).sort((a,b)=>a.z-b.z);
    parts.push({n:'head',p:hd,z:dep(hc)+7});
    // shadow, white sticker edge, then the flat silhouette everything else is clipped to
    c.save();c.shadowColor='rgba(40,38,34,.2)';c.shadowBlur=6*s0;c.shadowOffsetX=4000;c.translate(-4000/s0,0);c.scale(1,SP);c.fillStyle='#000';c.fill(shade);c.restore();
    const sil=outline(groups,4.5);c.lineJoin=c.lineCap='round';c.strokeStyle='#fff';c.lineWidth=5.6;c.stroke(sil);
    if(C.rim){c.strokeStyle=C.rim;c.lineWidth=1.5;c.stroke(sil)}
    c.fillStyle=C.b;c.fill(sil);c.save();c.clip(sil);
    parts.sort((a,b)=>a.z-b.z);
    const cam=v=>v[1]*SP+v[2]*CP;
    const inside=(q,f)=>{c.save();c.clip(q.p);f();c.restore()};
    // brush stroke that swells in the middle and thins to a point
    const brush=(ps,w,col,u0,u1)=>{if(ps.length<2)return;const L=[],R=[],n=ps.length-1;ps.forEach((q,i)=>{const a=ps[max(0,i-1)],b=ps[min(n,i+1)],d=hypot(b[0]-a[0],b[1]-a[1])||1,u=mix(u0||0,u1==null?1:u1,i/n),r=w/2*sin(clamp(u,.03,.97)*PI)**.7,x=-(b[1]-a[1])/d*r,y=(b[0]-a[0])/d*r;L.push([q[0]+x,q[1]+y]);R.unshift([q[0]-x,q[1]-y])});c.fillStyle=col;c.beginPath();for(const q of L.concat(R))c.lineTo(q[0],q[1]);c.closePath();c.fill()};
    // a flat sticker laid on the head's surface, so faces turn properly
    const decal=(d,r,f,need)=>{const l=hypot(...d),n=d.map(v=>v/l),N=[0,1,2].map(i=>F[i]*n[0]+S[i]*n[1]+U[i]*n[2]);if(cam(N)<(need||.04))return;let u=[0,1,2].map(i=>S[i]-N[i]*n[1]);const ul=hypot(...u)||1;u=u.map(v=>v/ul);const v=[u[1]*N[2]-u[2]*N[1],u[2]*N[0]-u[0]*N[2],u[0]*N[1]-u[1]*N[0]],a=pr(u),b0=pr(v),down=v[0]*U[0]+v[1]*U[1]+v[2]*U[2]>0?-1:1,o3=pr(hp(n[0]*r,n[1]*r,n[2]*r));c.save();c.transform(a[0],a[1],b0[0]*down,b0[1]*down,o3[0],o3[1]);f();c.restore()};
    const el=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
    const ring=(q,i,a0,a1,w,col)=>{const s=q.sp[i],n=q.sp[min(q.sp.length-1,i+1)],m=q.sp[max(0,i-1)];let T=[0,1,2].map(j=>n[0][j]-m[0][j]);const tl=hypot(...T);T=T.map(v=>v/tl);const up=[-T[2],0,T[0]];let ps=[],j0=0;const N=14,out=j=>{brush(ps,w,col,j0/N,j/N);ps=[]};for(let j=0;j<=N;j++){const a=mix(a0,a1,j/N),v=[up[0]*sin(a),cos(a),up[2]*sin(a)];if(cam(dir(v))>-.05){if(!ps.length)j0=j;ps.push(pr(pt([0,1,2].map(x=>s[0][x]+v[x]*s[1]))))}else if(ps.length)out(j-1)}out(N)};
    const spot=(q,i,a,r,col)=>{const s=q.sp[i],v=[0,cos(a),sin(a)],z=cam(dir(v));if(z<-.25)return;const g=pr(pt([s[0][0],s[0][1]+v[1]*s[1]*.8,s[0][2]+v[2]*s[1]*.8]));el(g[0],g[1],r*max(.5,abs(ch)),r,col)};
    const bz=B.z,hs=pr(hc);
    const line=(x,y,r,a,w)=>{c.strokeStyle=C.l;c.lineWidth=.9;c.beginPath();c.arc(x,y,r,a-w,a+w);c.stroke()};
    for(const q of parts){
      if(q.n=='leg'){c.fillStyle=C.b;c.fill(q.p);const r=pr(...q.pts[0]),a=pr(...q.pts[1]),f=pr(...q.pts[2]),g=pr(...q.pts[3]);
        if(C.w||C.pt){const p=new Path2D,u=C.pt?.35:.7;cap(p,[mix(a[0],f[0],u),mix(a[1],f[1],u),5.8],f);cap(p,f,g);c.fillStyle=C.w||C.pt;c.fill(p)}
        if(q.z>bz){if(C.s)inside(q,()=>{const n=atan2(f[1]-a[1],f[0]-a[0])+PI/2,e=ch<0?-1:1;for(const u of[.15,.7]){const x=mix(a[0],f[0],u),y=mix(a[1],f[1],u),w=mix(a[2],f[2],u)+1;brush([0,1,2,3,4].map(i=>{const v=mix(e*w,-e*w*.35,i/4);return[x+cos(n)*v,y+sin(n)*v+(i-2)**2*-.25]}),2.7,C.s,.35,1)}});
          else{const n=atan2(f[1]-r[1],f[0]-r[0]);line(mix(r[0],a[0],.4),mix(r[1],a[1],.4),r[2]*.86,n+(ch<0?-1.25:1.25),.45)}}
      }else if(q.n=='tail'){c.fillStyle=C.p2||C.pt||C.b;c.fill(q.p);if(C.s)for(let i=2;i<9;i+=1.5){const j=i|0,e=i-j,A=pr(...q.pts[j-1]),D=pr(...q.pts[j]),x=mix(A[0],D[0],e),y=mix(A[1],D[1],e),n=atan2(D[1]-A[1],D[0]-A[0]),w=D[2]+1;c.strokeStyle=C.s;c.lineWidth=2.3;c.beginPath();c.moveTo(x-sin(n)*w,y+cos(n)*w);c.quadraticCurveTo(x+cos(n)*1.6,y+sin(n)*1.6,x+sin(n)*w,y-cos(n)*w);c.stroke()}
        if(C.w){const p=new Path2D;cap(p,pr(...q.pts[6]),pr(...q.pts[7]));cap(p,pr(...q.pts[7]),pr(...q.pts[8]));c.fillStyle=C.w;c.fill(p)}
      }else if(q.n=='body'){c.fillStyle=C.b;c.fill(q.p);inside(q,()=>{
          if(C.spots)for(let i=0;i<11;i+=2)for(let j=0;j<4;j++)spot(q,i,.1+j*.85+(i%4?.42:0),1.9,C.s);
          else if(C.s)for(const i of[1,2.6,4.2,5.8])ring(q,Math.round(i),.1,PI-.1,4.2,C.s);
          if(C.p1){spot(q,1,1.9,11,C.p1);spot(q,1,.7,9,C.p1);spot(q,6,1.5,8.5,C.p2)}
          if(C.w){const g=pt([k.chest[0]+7,k.chest[1],k.chest[2]-1]);if(cam(dir([1,0,.1]))>.35){const r=pr(g);el(r[0],r[1],8,12,C.w)}}})
      }else{
        const ear=e=>{c.fillStyle=C.p1?(e.s>0?C.p1:C.p2):C.pt||C.b;c.fill(e.p);if(Q.fold){const w=new Path2D;cap(w,[e.v[1][0],e.v[1][1],4.6],e.v[2]);c.fillStyle=C.fold||'#e6bd84';c.fill(w)}};
        for(const e of ears)if(e.z<q.z-6)ear(e);
        c.fillStyle=C.b;c.fill(q.p);for(const e of ears)if(e.z>=q.z-6)ear(e);
        // one thin line where the head overlaps the body
        const bp=pr(pt(k.chest)),ba=atan2(bp[1]-hs[1],bp[0]-hs[0]);if(q.z>bz-6)line(hs[0]-cos(ba)*.5,hs[1],18.4,ba-(ch<0?1:-1)*.75*(sh>-.2?1:0),.5);
        if(C.p1){const both=new Path2D(q.p);for(const e of ears)both.addPath(e.p);inside({p:both},()=>{decal([.3,.8,.65],16,()=>el(0,0,11,12,C.p1),-.35);decal([.35,-.8,.55],16,()=>el(0,0,11.5,13,C.p2),-.35)})}
        inside(q,()=>{
          if(C.pt)decal([1,0,-.12],16,()=>{const g=c.createRadialGradient(0,1,5,0,1,14);g.addColorStop(0,C.pt);g.addColorStop(.72,C.pt);g.addColorStop(1,C.pt+'00');el(0,1,14,14,g)},.02);
          if(C.w)decal([1,0,.1],16,()=>{c.fillStyle=C.w;c.beginPath();c.moveTo(0,-12);c.quadraticCurveTo(3,3,11,7);c.lineTo(13,24);c.lineTo(-13,24);c.lineTo(-11,7);c.quadraticCurveTo(-3,3,0,-12);c.fill()},.12);
          if(C.s){const st=(l,w)=>{const ps=[];for(let i=0;i<=6;i++){const u=i/6,d=[0,1,2].map(j=>(1-u)**2*l[0][j]+2*u*(1-u)*l[1][j]+u*u*l[2][j]),m=hypot(...d),v=d.map(x=>x/m);if(cam([0,1,2].map(i=>F[i]*v[0]+S[i]*v[1]+U[i]*v[2]))>-.02)ps.push(pr(hp(v[0]*16.4,v[1]*16.8,v[2]*16.4+1)))}brush(ps,w||3,C.s)};
            for(const b of[-.34,0,.34])st([[.86,b*.9,.55],[.7,b,.85],[.38,b*1.05,1]],3.2);for(const b of[-1,1]){st([[.42,b*.95,-.05],[.15,b,-.12],[-.12,b,-.02]],2.6);st([[.42,b*.9,-.36],[.15,b,-.44],[-.1,b,-.34]],2.4)}for(const b of[-.55,0,.55])st([[-.6,b,.8],[-.8,b,.5],[-.9,b,.1]],3)}
        });
        face()}
    }
    c.restore();
    function face(){
      const blink=(t%3.7)<.12||(t%8.1)>7.98,M=k.mood,open=k.eyes==2?2:blink&&k.eyes>.5&&M!='shock'?0:k.eyes,E=C.ring||C.m;
      for(const s of[-1,1])decal([.9,s*.43,.02],16.8,()=>{
        if(open==2){c.lineWidth=1.6;c.strokeStyle=E;c.beginPath();for(let i=0;i<24;i++){const a=i*.5+t*9*s,r=i*.21;c.lineTo(cos(a)*r,sin(a)*r)}c.stroke();return}
        if(open<.3){c.lineWidth=1.9;c.strokeStyle=E;c.beginPath();if(k.mouth>.1||k.yaw&&k.fat<1){c.moveTo(-4.4,1.6);c.quadraticCurveTo(0,-4,4.4,1.6)}else{c.moveTo(-4.4,-.6);c.quadraticCurveTo(0,4,4.4,-.6)}c.stroke();return}
        const lx=clamp(k.lx||0,-1,1),ly=clamp(k.ly||0,-1,1),w=k.pup?1.12:1;
        // the same plain eyes; feelings come from the lids, the pupils and nothing else
        const heart=(z,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,z);c.bezierCurveTo(-z*1.9,-z*.35,-z*.9,-z*1.6,0,-z*.55);c.bezierCurveTo(z*.9,-z*1.6,z*1.9,-z*.35,0,z);c.fill()};
        if(M=='love'){const z=4.6+sin(t*9)*.45;if(C.ring||C.pt)heart(z+1.3,C.ring?C.b:C.pt);heart(z,'#ff5c7a');return}
        const L=M=='angry'?[-1.5,-.52*s]:M=='sad'?[-2.6,.72*s]:M=='lid'||M=='smug'?[-.9,0]:null;c.save();
        if(L){c.beginPath();c.moveTo(-10,L[0]-10*L[1]);c.lineTo(10,L[0]+10*L[1]);c.lineTo(10,14);c.lineTo(-10,14);c.clip()}
        const big=M=='shock'?1.22:M=='star'||M=='sad'?1.1:1,px=M=='smug'?1.7:lx*1.1;
        if(C.ring){const wide=M=='shock';c.lineWidth=1.6;c.strokeStyle=C.ring;c.fillStyle=wide?C.ring:'#050506';c.beginPath();c.ellipse(lx*.6,ly*.5,5*w*big,5.4*w*open*big,0,0,TAU);c.fill();c.stroke();if(wide)el(0,0,1.5,1.7,'#050506');else if(M=='smug')el(px,-.2,1.3,1.3,C.ring)}
        else{el(0,0,5.4*w*big,6*w*open*big,C.eye);M=='shock'?el(0,0,1.6,1.8,'#17130f'):el(px,ly*.9,(M=='angry'?1.7:M=='star'?3.9:3)*w,(M=='star'?5:4.5)*w*open,'#17130f')}
        if(M=='star'){c.fillStyle='#fff';const z=2.9+sin(t*8+s)*.5;c.beginPath();for(let i=0;i<8;i++){const r=i%2?z*.36:z;c.lineTo(sin(i*PI/4)*r,-.6-cos(i*PI/4)*r)}c.fill();el(1.9,2.6,.8,.8,'#fff')}
        if(M=='sad')el(-1.3,1.9,1.5,1.2,'#ffffffd0');
        c.restore();if(L){c.lineWidth=M=='angry'?2.2:1.7;c.strokeStyle=E;c.beginPath();c.moveTo(-5.6,L[0]-5.6*L[1]);c.lineTo(5.6,L[0]+5.6*L[1]);c.stroke()}
        if(M=='sad'){const u=(t*.55+(s>0?.5:0))%1,y=5+u*11;c.fillStyle='#6cc5f4';c.strokeStyle='#fff';c.lineWidth=.8;c.globalAlpha=1-u**3;c.beginPath();c.moveTo(s*1.5,y-3.6);c.quadraticCurveTo(s*1.5+2.9,y+.6,s*1.5,y+2);c.quadraticCurveTo(s*1.5-2.9,y+.6,s*1.5,y-3.6);c.stroke();c.fill();c.globalAlpha=1}});
      if(k.mouth>.08)decal([1,0,-.42],16.4,()=>{const m=k.mouth;c.fillStyle='#a32638';c.beginPath();c.moveTo(-5.2,-1.6);c.quadraticCurveTo(0,.4,5.2,-1.6);c.quadraticCurveTo(5,3+m*6,0,3+m*6);c.quadraticCurveTo(-5,3+m*6,-5.2,-1.6);c.fill();el(0,1.4+m*5,2.8,m*2.3,'#ff8f8f');c.fillStyle='#fff';c.beginPath();c.moveTo(-4,-1.1);c.lineTo(-3,2);c.lineTo(-1.6,-.5);c.moveTo(4,-1.1);c.lineTo(3,2);c.lineTo(1.6,-.5);c.fill()});
    }
  }
  const FONT='Huninn,"PingFang TC","Microsoft JhengHei",sans-serif',INK='#222026';
  function draw(cv,st,s){const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(s,0,0,s,OX*s,OY*s);
    const z=(COATS[st.coat].z||{}).z||1;c.scale(z,z);body(c,st.k,st.h,skin(st.coat),st.t,st.lag,s*z);fx(c,st)}
  function fx(c,st){const{n,t,p}=st,k=st.k,h=st.h+k.yaw,hx=k.head[0]*cos(h)-k.head[1]*sin(h),hy=-k.head[2]*CP+(k.head[0]*sin(h))*SP;c.lineCap=c.lineJoin='round';
    const T=(s,x,y,z,a,r)=>{c.save();c.globalAlpha=clamp(a,0,1);c.translate(x,y);c.rotate(r||0);c.font=z+'px '+FONT;c.textAlign='center';c.lineWidth=5;c.strokeStyle='#fff';c.strokeText(s,0,0);c.fillStyle=INK;c.fillText(s,0,0);c.restore()};
    if(n=='meow'){const a=seg(p,.04,.16)*(1-seg(p,.88,1));if(a>.02){const w=Math.floor(t*9)%3;c.save();c.translate(hx,hy-50);c.scale(a,a);c.rotate(-.05+w*.025);c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=2.4;
        for(const[x,y,r]of[[3,25,2.6],[-1,18.5,4]]){c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke()}
        c.beginPath();for(let i=0;i<=24;i++){const g=i/24*TAU,r=1+sin(g*3+w*2)*.025;c.lineTo(cos(g)*34*r,-3+sin(g)*17*r)}c.closePath();c.fill();c.stroke();c.fillStyle=INK;c.font='21px '+FONT;c.textAlign='center';c.fillText('喵嗚！',3,5);c.restore()}}
    const M=k.mood,age=st.mt==null?1:st.mt,pop=min(1,age*7)*(1+max(0,.35-age)*1.2),side=cos(h)<0?-1:1;
    if(M=='angry'&&n!='hiss'||n=='hiss'&&p>.05){const z=(1+sin(t*13)*.1)*pop,x=hx-side*17,y=hy-27;c.save();c.translate(x,y);c.scale(z,z);for(const[w,col]of[[6,'#fff'],[2.9,'#e8364f']]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();for(let i=0;i<4;i++){const a=i*PI/2+.2,ca=cos(a),sa=sin(a),q=(u,v)=>[u*ca-v*sa,u*sa+v*ca];c.moveTo(...q(2.4,8.4));c.quadraticCurveTo(...q(2.6,2.6),...q(8.4,2.4))}c.stroke()}c.restore()}
    if(n=='hiss'){const a=seg(p,.14,.24)*(1-seg(p,.76,.9));if(a>.02){c.save();c.translate(hx+side*33,hy-36);c.scale(a,a);c.rotate(sin(t*40)*.035);c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=2.4;c.beginPath();for(let i=0;i<22;i++){const g=i/22*TAU,r=i%2?.76:1.08;c.lineTo(cos(g)*31*r,sin(g)*20*r)}c.closePath();c.fill();c.stroke();c.fillStyle='#e8364f';c.font='21px '+FONT;c.textAlign='center';c.fillText('哈！',3,7);c.restore()}}
    if(M=='shock')T('！',hx+side*4,hy-34-6*max(0,1-age*4),27*pop,1.5,side*.12);
    if(M=='curious')T('？',hx+side*20,hy-30+sin(t*4)*1.5,24*pop,1.5,side*.2);
    if(M=='smug')T('哼',hx-side*24,hy-26+sin(t*3),15*pop,1.5,-side*.16);
    if(M=='star')for(let i=0;i<3;i++){const u=(t*.9+i/3)%1,z=5*sin(u*PI);c.fillStyle='#ffc21a';c.strokeStyle='#fff';c.lineWidth=1.6;c.beginPath();for(let j=0;j<8;j++){const r=j%2?z*.34:z;c.lineTo(hx+[-25,3,27][i]+sin(j*PI/4)*r,hy-[20,36,18][i]-cos(j*PI/4)*r)}c.closePath();c.stroke();c.fill()}
    if(n=='scratch'){const e=st.h,X=cos(e)*45,Y=sin(e)*45*SP;for(const q of[1,-1]){const w=sin(t*9)*q,v=cos(t*9)*q;c.globalAlpha=v<0?.85:.85*max(0,1-v*2.2);c.strokeStyle='#fff';for(const lw of[4.6,2]){c.lineWidth=lw;if(lw==2)c.strokeStyle='#8a8790';for(let i=-1;i<2;i++){const x=X-sin(e)*q*7+i*4.2,y=Y-42;c.beginPath();c.moveTo(x,y-10);c.lineTo(x-1.5,y-10+(1-w)*10+1);c.stroke()}}}c.globalAlpha=1}
    if(n=='tug'){const a=(k.fl[0]+k.fr[0])/2+3,y0=(k.fl[1]+k.fr[1])/2,z0=(k.fl[2]+k.fr[2])/2,x=a*cos(h)-y0*sin(h),y=(a*sin(h)+y0*cos(h))*SP-z0*CP,[rx,ry]=st.rope||[x+cos(h)*34,y+sin(h)*34*SP-6],sag=max(0,34-hypot(rx-x,ry-y))*.5+2,mx=(x+rx)/2,my=(y+ry)/2+sag;
      for(const[w,col]of[[5.4,'#fff'],[2.6,'#ff5c7a']]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(rx,ry);c.quadraticCurveTo(mx,my,x,y);c.quadraticCurveTo(x-cos(h)*5,y+10,x-cos(h)*2+sin(t*9)*2,y+17);c.stroke();c.beginPath();c.arc(x,y,2.4,0,TAU);c.stroke()}}
    if(n=='nap')for(let i=0;i<3;i++){const u=(t*.38+i/3)%1;T('z',hx+12+sin(u*5)*4+u*14,hy-24-u*44,11+u*13,sin(u*PI)*1.5,sin(u*6)*.2)}
    if(n=='purr'||M=='love'){c.strokeStyle='#8a8790';c.lineWidth=2;if(n=='purr'){const v=sin(t*40)*1.2;for(const s of[-1,1])for(const r of[40,46]){c.beginPath();c.arc(v,-28,r,s>0?-.25:PI-.25,s>0?.25:PI+.25);c.stroke()}}
      for(let i=0;i<4;i++){const u=(t*.7+i/4)%1,x=sin(i*2.4)*24+sin(u*6+i)*4,y=-58-u*46,z=(3+i%2*1.4)*sin(u*PI)**.5;if(z<1)continue;c.save();c.translate(x,y);c.scale(z,z);c.fillStyle='#ff5c7a';c.strokeStyle='#fff';c.lineWidth=.8;c.beginPath();c.moveTo(0,1.6);c.bezierCurveTo(-3,-.6,-1.4,-2.6,0,-1);c.bezierCurveTo(1.4,-2.6,3,-.6,0,1.6);c.stroke();c.fill();c.restore()}}
    if(n=='dizzy'&&p>.5)for(let i=0;i<4;i++){const a=t*5+i*TAU/4,x=hx+cos(a)*24,y=hy-22+sin(a)*7;c.fillStyle='#ffc21a';c.strokeStyle=INK;c.lineWidth=1.4;c.beginPath();for(let j=0;j<10;j++){const r=j%2?2.6:6;c.lineTo(x+cos(j*PI/5-PI/2)*r,y+sin(j*PI/5-PI/2)*r)}c.closePath();c.fill();c.stroke()}
    if(n=='swat'&&p>.4&&p<.68){const g=st.h,u=(p-.4)/.28,m=k.fl[0]>k.fr[0]?k.fl:k.fr,x=(m[0]+4)*cos(g)-m[1]*sin(g),y=((m[0]+4)*sin(g)+m[1]*cos(g))*SP;c.strokeStyle=INK;c.lineWidth=2.6;for(let i=0;i<5;i++){const a=(cos(g)<0?PI:0)+(i-2)*.55*(1)+.25*(cos(g)<0?-1:1),r=11+u*5;c.beginPath();c.moveTo(x+cos(a)*r,y+sin(a)*r);c.lineTo(x+cos(a)*(r+7*(1-u)),y+sin(a)*(r+7*(1-u)));c.stroke()}}
    if(st.dust)for(const d of st.dust){c.globalAlpha=(1-d.a)*.5;c.fillStyle='#b9b2a6';c.beginPath();c.arc(d.x,d.y,2+d.a*6,0,TAU);c.fill();c.globalAlpha=1}}

  /* ---------- sound, synthesised ---------- */
  let ac;function voice(kind,j){if(!o.sound)return;try{ac=ac||new(window.AudioContext||webkitAudioContext);ac.resume();if(kind=='hiss'){const l=ac.sampleRate*.75|0,f=ac.createBuffer(1,l,ac.sampleRate),q=f.getChannelData(0);for(let i=0;i<l;i++)q[i]=(random()*2-1)*min(1,i/l*9)*(1-i/l);const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=f;b.type='highpass';b.frequency.value=2600*j;g.gain.value=.16;s.connect(b);b.connect(g);g.connect(ac.destination);s.start();return}const n=ac.currentTime,g=ac.createGain(),s=ac.createOscillator(),b=ac.createBiquadFilter();s.connect(b);b.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(0,n);
    if(kind=='meow'){s.type='sawtooth';b.type='bandpass';b.Q.value=2.2;s.frequency.setValueAtTime(470*j,n);s.frequency.linearRampToValueAtTime(790*j,n+.15);s.frequency.linearRampToValueAtTime(420*j,n+.6);b.frequency.setValueAtTime(700,n);b.frequency.linearRampToValueAtTime(2000,n+.2);b.frequency.linearRampToValueAtTime(800,n+.6);g.gain.linearRampToValueAtTime(.24,n+.08);g.gain.linearRampToValueAtTime(.18,n+.35);g.gain.linearRampToValueAtTime(0,n+.64);s.start(n);s.stop(n+.7)}
    else if(kind=='purr'){s.type='sawtooth';b.type='lowpass';b.frequency.value=240;s.frequency.value=27*j;g.gain.linearRampToValueAtTime(.5,n+.2);g.gain.linearRampToValueAtTime(0,n+2);s.start(n);s.stop(n+2.1)}
    else{s.type='triangle';b.type='lowpass';b.frequency.value=900;s.frequency.setValueAtTime(260*j,n);s.frequency.exponentialRampToValueAtTime(80,n+.09);g.gain.linearRampToValueAtTime(.3,n+.008);g.gain.linearRampToValueAtTime(0,n+.12);s.start(n);s.stop(n+.14)}}catch(e){}}

  /* ---------- behaviour ---------- */
  const DUR={swat:.5,meow:1.5,roll:2.6,groom:3.2,stretch:1.7,purr:2.05,dizzy:2.9,crouch:.75,hiss:1.7,startle:.95,sad:3.2,sulk:4.2,tilt:2.2,yawn:1.7,scratch:2.1,mill:1.9,knead:2.4,tug:2.2},REST={sit:1,loaf:1,side:1};
  const Z=2147483000,mouse={x:null,y:0,at:0},layer='position:fixed;left:0;top:0;pointer-events:none;will-change:transform;';
  let now=0,cats=[],dpr=1,off=false,raf=0,prev=0;
  class Cat{
    constructor(coat,i,x,y){Object.assign(this,{coat,i,x,y,vx:0,vy:0,h:i%2?PI*.72:PI*.28,ph:0,t:i*1.7,n:'sit',nt:0,act:null,from:null,w:1,lag:Array(8).fill(0),lh:Array(8).fill(0),dust:[],rest:0,next:1.5+random()*4,cool:0,g:TEMPER[coat],seat:'sit',q:[0,0],bend:1,v:.8+random()*.5+(coat=='siamese'?.15:coat=='blue'?-.2:0)});this.settle();this.spot();this.lh.fill(this.h);
      const c=this.c=document.createElement('canvas');c.setAttribute('aria-hidden','true');c.style.cssText=layer;document.body.append(c);this.fit()}
    fit(){const s=o.size;this.c.width=W*s*dpr;this.c.height=H*s*dpr;this.c.style.width=W*s+'px';this.c.style.height=H*s+'px'}
    go(n){if(this.act&&this.act.n=='dizzy'&&n!='dizzy')return;this.act={n,t:0};this.rest=0;if(n=='meow')voice('meow',this.v);if(n=='purr')voice('purr',this.v);if(n=='hiss')voice('hiss',this.v);if(n=='swat')setTimeout(()=>voice('tap',this.v),150)}
    // pick a place near the pointer that suits this cat and that nobody else has taken
    spot(){const[a,b]=this.g.r,more=1+max(0,cats.length-4)*.12;let best=-1;for(let j=0;j<14;j++){const w=random()*TAU,r=mix(a,b,random())*more,q=[cos(w)*r,sin(w)*r*(sin(w)>0?.8:.62)+6];let m=1e9;for(const c of cats)if(c!=this)m=min(m,hypot(c.q[0]-q[0],(c.q[1]-q[1])*1.4));m-=random()*12;if(abs(q[0])<44&&q[1]>-22&&q[1]<60)m-=400; // never sit on top of what is being pointed at
      if(m>best){best=m;this.q=q}}}
    feel(m,sec){this.mood=m;this.mt=0;this.mu=sec}
    // the pointer keeps bothering this one: it runs out of patience
    poke(){this.pokes=(this.pokes||0)+1;if(this.pokes>=this.g.fuse){this.pokes=0;this.go('hiss');this.then=random()<.6?'sulk':null;return true}}
    settle(){const l=this.g.seat;this.seat=l[random()*l.length|0];this.nap=this.g.nap*(1.6+random()*1.8);this.dream=12+random()*30}
    // small outings while the pointer is still: a stroll, laps, or chasing a neighbour
    outing(n){const w0=random()*TAU,t0=now,sp=(n=='stroll'?0:3.1)*(random()<.5?-1:1),R=(n=='stroll'?110+random()*120:130+random()*50)*o.size,x=mouse.x==null?this.x:mouse.x,y=mouse.y||this.y,lap=b=>()=>[clamp(x+cos(w0+(now-t0-b)*sp)*R,30,innerWidth-30),clamp(y+sin(w0+(now-t0-b)*sp)*R*.6,70,innerHeight-12)],mk=(b,l)=>({at:lap(b),until:now+l,x,y,fast:n!='stroll'});
      const l=n=='stroll'?5:2.4+random()*1.4;this.way=mk(0,l);if(n=='chase'){const f=cats.filter(c=>c!=this&&!c.act&&!c.moving&&!c.way&&c.g.top>450);if(f.length)f[random()*f.length|0].way=mk(.28,l)}}
    // two cats meet halfway: box, say hello, or curl up beside a sleeper
    pair(n){const s=o.size,free=cats.filter(c=>c!=this&&!c.moving&&!c.way&&hypot(c.x-this.x,c.y-this.y)<420*s&&(n=='cuddle'?c.n=='nap':!c.act&&c.n!='nap'));if(!free.length)return false;
      const f=free.sort((a,b)=>hypot(a.x-this.x,a.y-this.y)-hypot(b.x-this.x,b.y-this.y))[random()*min(3,free.length)|0],k=this.x<f.x?-1:1,x=mouse.x==null?this.x:mouse.x,y=mouse.y||this.y,L=n=='box'?5:n=='greet'?4.6:4;
      const mk=(p,w,z)=>({at:()=>[p[0]+w*z*s,p[1]],until:now+L+(n=='box'?2.5:0),x,y,face:null,kind:n,beat:.2});
      if(n=='cuddle'){this.way=mk([f.x,f.y+5*s],k,42);this.way.face=f;return true}
      const m=[clamp((this.x+f.x)/2,60*s,innerWidth-60*s),clamp((this.y+f.y)/2,80*s,innerHeight-14)];
      this.way=mk(m,k,33);f.way=mk(m,-k,33);this.way.face=f;f.way.face=this;this.way.lead=true;f.rest=0;return true}
    meet(dt){const w=this.way,f=w.face;if(!cats.includes(f)){this.way=null;return}this.rest=min(this.rest,.9);
      if(w.kind=='cuddle'){this.q=[(this.x-(mouse.x==null?this.x:mouse.x))/o.size,(this.y-(mouse.x==null?this.y:mouse.y))/o.size-20];this.rest=this.nap+.01;this.dream=max(8,f.nap+f.dream-f.rest);this.way=null;return}
      if(!f.way||f.way.face!=this){this.way=null;return}
      if(!w.lead||f.moving||(w.beat-=dt)>0)return;w.turn=(w.turn||0)+1;
      if(w.kind=='box'){w.beat=.42+random()*.3;if(w.turn==1){w.beat=1.75;this.go('hiss');f.feel('angry',4);return}this.feel('angry',2);(w.turn%2?this:f).go('swat');if(w.turn>6){const l=random()<.5?this:f,v=l==this?f:this;this.way=f.way=null;v.feel('smug',3);l.feel('sad',3);if(random()<.6)l.outing('zoom');else l.go('roll')}}
      else{w.beat=9;const l=random()<.5?this:f;l.go('purr');(l==this?f:this).feel('love',3)}}
    step(dt){
      const s=o.size;this.t+=dt;this.nt+=dt;this.pokes=max(0,(this.pokes||0)-dt*.25);if(this.mood){this.mt+=dt;if(this.mt>this.mu)this.mood=null}let tx=null,ty=0,game=ball.on&&ball.hits>0&&!ball.held,toy=game&&ball.team.has(this),mine=toy&&ball.own==this;
      if(mine){if(!this.flee||hypot(this.flee[0]-this.x,this.flee[1]-this.y)<70*s){let best=-1;for(let j=0;j<10;j++){const q=[clamp(this.x+(random()-.5)*1100*s,50*s,innerWidth-50*s),clamp(this.y+(random()-.5)*760*s,90*s,innerHeight-24)];let m=hypot(q[0]-this.x,q[1]-this.y)*.4;for(const c of ball.team)if(c!=this)m=min(m,hypot(c.x-q[0],c.y-q[1]));if(m>best){best=m;this.flee=q}}}[tx,ty]=this.flee}
      else if(toy){const a=atan2(this.y-ball.y,this.x-ball.x)+sin(this.i*2.4+this.t*.8)*.5,r=now<this.cool?78:36;tx=ball.x+ball.vx*.16+cos(a)*r*s;ty=ball.y+ball.vy*.16+sin(a)*r*.6*s+8*s;tx=clamp(tx,24*s,innerWidth-24*s);ty=clamp(ty,60*s,innerHeight-8)}
      else if(this.way&&(now>this.way.until||mouse.x!=null&&hypot(mouse.x-this.way.x,mouse.y-this.way.y)>90))this.way=null;
      const way=toy?null:this.way;
      if(way)[tx,ty]=way.at();
      else if(!toy&&mouse.x!=null){tx=mouse.x+this.q[0]*s;ty=mouse.y+this.q[1]*s+20*s;tx=clamp(tx,34*s,innerWidth-34*s);ty=clamp(ty,74*s,innerHeight-10)}
      if(this.out){tx=this.out[0];ty=this.out[1]}
      const tg=tug.c==this,seek=tg&&!tug.hold,L=52*s;
      if(tg&&(this.act&&this.act.n!='tug'&&this.act.n!='swat'||toy)){tug.c=null}
      else if(seek){const a=atan2(this.y-mouse.y,this.x-mouse.x);tx=mouse.x+cos(a)*L*.8;ty=mouse.y+sin(a)*L*.8+14*s;this.rest=0;if(hypot(tx-this.x,ty-this.y)<46*s){tug.hold=true;tug.t=now;this.act={n:'tug',t:0};this.moving=false}}
      if(tug.c==this&&tug.hold&&!(this.act&&this.act.n=='tug')){tug.c=null;tug.hold=false}
      const held=tug.c==this&&tug.hold;
      const G=this.g;if(this.act&&this.act.idle&&tx!=null&&hypot(tx-this.x,ty-this.y)>max(260,G.from*1.5)*s)this.act=null;
      const busy=this.act&&this.act.n!='swat';let d=0;
      if(tx!=null&&!busy){let ex=tx-this.x,ey=ty-this.y;d=hypot(ex,ey);
        if(!this.moving){if(d>(this.act&&!seek?1e9:(toy||way||seek?26:G.from)*s)){if(this.hold==null)this.hold=toy||way||seek?0:G.wait*(.6+random()*.8);
              if((this.hold-=dt)<=0){this.hold=null;this.moving=true;this.bend=random()<.5?-1:1;if(!toy&&!way&&!seek&&!this.out)this.spot();
                if(this.n=='nap'&&!toy&&d<420){this.moving=false;this.go(random()<.4?'startle':'stretch')}else if(G.path=='stalk'&&!toy&&!way&&!seek&&d>120*s)this.go('crouch')}}
            else this.hold=null}
        if(d<(G.acc<5?13:5)*s)this.moving=false;
        const top=(mine?clamp(G.top*.62,330,620):toy?clamp(G.top*.85,430,900):way&&!seek?(way.fast?min(G.top,560):120):seek?max(G.top,820):G.top)*Math.sqrt(s),far=clamp((d-60*s)/(220*s),0,1);let v=this.moving?min(top,50+d*4.6):0,bend=0;
        if(!toy&&!way&&!seek&&this.x>0&&this.x<innerWidth&&this.y>40&&this.y<innerHeight){if(G.path=='arc')bend=.8*this.bend*far;else if(G.path=='zig')bend=sin(this.t*5.2+this.i)*.85*far;else if(G.path=='dash'&&d>150*s&&(this.t*.95)%1>.7)v=0}
        if(bend){const a=atan2(ey,ex)+bend;ex=cos(a)*d;ey=sin(a)*d}
        const g=1-Math.exp(-dt*(v?(way||toy||seek?8:G.acc):13));this.vx+=((d?ex/d*v:0)-this.vx)*g;this.vy+=((d?ey/d*v:0)-this.vy)*g}
      else{const g=1-Math.exp(-dt*12);this.vx-=this.vx*g;this.vy-=this.vy*g}
      if(held){ // towed along by the pointer, like the far end of a rope
        const mx=mouse.x,my=mouse.y+14*s,x=this.x-mx,y=(this.y-my)/.72,r=hypot(x,y)||1,want=L*(1+max(0,y/r)*.55),g=r>want?1-Math.exp(-dt*22):1-Math.exp(-dt*3),nx=this.x+(mx+x/r*want-this.x)*g,ny=this.y+(my+y/r*want*.72-this.y)*g;
        this.vx=clamp((nx-this.x)/max(dt,.004),-1600*s,1600*s);this.vy=clamp((ny-this.y)/max(dt,.004),-1600*s,1600*s);this.tow=(this.tow||0)+(clamp((hypot(this.vx,this.vy)/s-60)/420,0,1)-(this.tow||0))*min(1,dt*7);this.act.t=min(this.act.t,.5)}
      this.x+=this.vx*dt;this.y+=this.vy*dt;const sp=hypot(this.vx,this.vy)/s;
      const fc=way&&way.face,see=toy&&!mine||game&&!way,fx=see?ball.x:fc?fc.x:mouse.x,fy=see?ball.y:fc?fc.y-30*s:mouse.y;if(fc&&!this.moving&&d<32*s)this.meet(dt);let goal,rate=9;
      if(sp>30)goal=atan2(this.vy/.62,this.vx);else{const right=fx==null?this.i%2==0:fx>this.x;goal=toy?atan2((fy-this.y)/.5,fx-this.x):right?.95:PI-.95;rate=6}
      if(held){goal=atan2((mouse.y+14*s-this.y)/.62,mouse.x-this.x);rate=14}
      this.h+=clamp(turn(goal,this.h),-1,1)*min(1,dt*rate)*(abs(turn(goal,this.h))>2?1.5:1);
      let n='sit',p=0;
      if(this.act){const a=this.act;a.t+=dt;if(WHEEL[a.n]){if(a.wh)a.t=now-wheel.at<.32?min(a.t,.5):max(a.t,DUR[a.n]-.4);this.turn=(this.turn||0)+dt*(a.wh?wheel.v:1)}p=a.t/DUR[a.n];if(p>=1){this.act=null;p=0;if(a.n=='dizzy'&&random()<.45)this.then='hiss';if(this.then){const q=this.then;this.then=null;this.go(q);n=q}}else n=a.n}
      if(!this.act){if(sp>215)n='run';else if(sp>14)n='walk';else{this.rest+=dt;n=this.rest<.35?'stand':this.seat;
          if(this.rest>this.nap+this.dream){this.rest=0;this.settle();this.go('stretch');n='stretch';p=0}else if(this.rest>this.nap)n='nap';else if(this.rest>1&&(this.next-=dt)<0){this.next=3+random()*7;const l=G.idle,a=l[random()*l.length|0];if(cats.length>1&&random()<.36&&(e=>e=='chase'?(this.outing(e),true):this.pair(e))(G.soc[random()*G.soc.length|0]));else if(a=='stroll'||a=='zoom'||a=='chase')this.outing(a);else{const r=this.rest;this.go(random()<.24?(random()<.7?'tilt':'yawn'):a);this.act.idle=1;this.rest=r;n=this.act.n;p=0}}}}
      if(sp>14&&this.rest){this.rest=0;this.settle()}
      this.ph+=sp*dt/(n=='run'?G.f:G.wf);
      if(n!=this.n){this.mir=!SAME[n]&&cos(goal)<0;this.from=this.k;this.w=0;this.n=n;this.nt=0}
      this.w=min(1,this.w+dt/(n=='run'||n=='walk'||n=='swat'?.12:.26));
      const key=n=='purr'?this.act.t:WHEEL[n]?this.turn:this.t;let k=pose(n,key,p,n=='tug'?(held?this.tow:0):this.ph,G);const pm=k.mood;if(this.mir)k=flip(k);if(this.from&&this.w<1){const f=Object.assign({},this.from);if(f.yaw)f.yaw=turn(f.yaw,0);f.roll=turn(f.roll,0);k=blend(f,k,ease(this.w))}
      if((REST[n]||n=='crouch'||n=='stand'||n=='walk'||n=='run'||n=='swat')&&fx!=null){const g=atan2((fy-this.y+30*s)/.6,fx-this.x),want=sp>30?clamp(turn(PI/2,this.h),-.45,.45):clamp(turn(g,this.h),-.75,.75);this.hy=(this.hy||0)+(want-(this.hy||0))*min(1,dt*9);k.look=[k.look[0]+this.hy,k.look[1]+(sp>30?0:clamp((this.y-55*s-fy)/300,-.25,.3)),k.look[2]];k.lx=(fx-this.x)/60;k.ly=(fy-this.y+50*s)/60;if(toy||n=='run'||n=='crouch')k.pup=4.3}
      const md=pm||this.mood||(n=='purr'||n=='nap'?null:G.lids&&REST[n]||n!='run'&&!this.act&&this.rest>this.nap-3&&REST[n]?'lid':null);if(!this.mood&&pm&&this.pm!=pm)this.pt=0;this.pm=pm;this.pt=(this.pt||0)+dt;k.mood=md;
      const ew=pm?0:md=='angry'?.7:md=='sad'?.6:md=='shock'?.15:0;this.ew=(this.ew||0)+(ew-(this.ew||0))*min(1,dt*10);k.ears=max(k.ears,this.ew);if(this.ew<.01&&!pm&&k.ears<.01)k.ears=0;
      this.k=k;let ref=this.h+k.yaw;for(let i=0;i<8;i++){this.lh[i]+=turn(ref,this.lh[i])*min(1,dt*(15-i*1.1));this.lag[i]=clamp(turn(ref,this.lh[i])*-1,-1.2,1.2);ref=this.lh[i]}
      if((n=='run'||n=='tug'&&sp>90||n=='mill'&&abs(wheel.v)>.5)&&random()<dt*14)this.dust.push({x:-cos(this.h)*22,y:2+random()*3,a:0});for(const q of this.dust){q.a+=dt*2.4;q.x-=this.vx*dt/s;q.y-=this.vy*dt/s}this.dust=this.dust.filter(q=>q.a<1);
      if(toy&&!mine&&!this.act&&now>this.cool&&hypot(ball.x-this.x,(ball.y-this.y)*1.3)<62*s&&ball.fast<560){
        const mates=[...ball.team].filter(c=>c!=this),w=ball.own;this.cool=now+.55+random()*.7;
        const bat=(x,y)=>{this.go('swat');setTimeout(()=>{if(!ball.team.size||ball.held||ball.own&&ball.own!=w)return;ball.own=null;ball.kick(x,y);ball.hits--},190)};
        if(w){if(now-ball.got<.5)this.cool=now+.15;else{const a=random()*TAU;bat(cos(a)*(300+random()*260),sin(a)*(220+random()*160));w.cool=now+1.1;const u=random();setTimeout(()=>{if(ball.own==w)return;if(u<.34)w.go('hiss');else if(u<.5)w.go('roll');else w.feel(u<.75?'sad':'angry',2.5)},230);this.feel('smug',1.6)}} // steal it
        else if(mates.length&&random()<.42){ball.own=this;ball.got=now;this.flee=null} // grab it and run
        else{const m=mates.length&&random()<.5?mates[random()*mates.length|0]:null,a=(m?atan2(m.y-ball.y,m.x-ball.x):atan2(ball.y-this.y,ball.x-this.x))+(random()-.5)*1.1,v=330+random()*300;bat(cos(a)*v,sin(a)*v*.75)}}
      const zz=(COATS[this.coat].z||{}).z||1;draw(this.c,{coat:this.coat,k,h:this.h,t:n=='scratch'?this.turn:this.t,rope:held?[(mouse.x-this.x)/s/zz,(mouse.y-this.y)/s/zz]:null,lag:this.lag,n,p,dust:this.dust,mt:pm?this.pt:this.mt},s*dpr);
      this.c.style.transform=`translate(${this.x-OX*s}px,${this.y-OY*s}px)`;this.c.style.zIndex=Z+Math.round(this.y)+(held?innerHeight:0)}
  }
  /* ---------- the ball of yarn: drag it and let go ---------- */
  const ball={on:o.ball,x:innerWidth*.3,y:innerHeight*.78,vx:0,vy:0,r:0,hits:0,fast:0,team:new Set,own:null,got:0,until:0,held:false,kick(x,y){this.vx=x;this.vy=y;this.fast=hypot(x,y)}};
  if(o.ball){const b=ball.c=document.createElement('canvas');b.width=b.height=168;b.style.cssText=layer+'width:56px;height:56px;pointer-events:auto;touch-action:none;cursor:grab;border-radius:50%';b.title='拖一下，丟出去';document.body.append(b);
    b.addEventListener('pointerdown',e=>{if(e.button)return;try{b.setPointerCapture(e.pointerId)}catch(x){}if(!ball.held)ball.seen=false;grab(e.clientX,e.clientY);e.stopPropagation();e.preventDefault()});
    b.addEventListener('pointermove',e=>{if(!ball.held)return;if(e.buttons&1)carry(e.clientX,e.clientY);else if(!ball.seen)letFall()});
    for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{if(!ball.seen)letFall()})}
  function grab(x,y){if(ball.held||!ball.on||off)return;ball.held=true;ball.own=null;ball.vx=ball.vy=ball.fast=0;ball.at=[ball.x-x,ball.y-y];ball.was=[ball.x,ball.y];ball.c.style.cursor='grabbing'}
  function carry(x,y){if(ball.held){ball.x=x+ball.at[0];ball.y=y+ball.at[1]}}
  function letFall(quiet){if(!ball.held)return;ball.held=false;ball.c.style.cursor='grab';if(quiet){ball.kick(0,0);return}const f=hypot(ball.vx,ball.vy),m=f>1500?1500/f:1;ball.kick(ball.vx*m,ball.vy*m);throwIt()}
  // who plays: the nearest cat always, the rest if they feel like it
  function play(n){if(tug.c){if(tug.c.act&&tug.c.act.n=='tug')tug.c.act=null;tug.c=null;tug.hold=false}const near=cats.slice().sort((a,b)=>hypot(a.x-ball.x,a.y-ball.y)-hypot(b.x-ball.x,b.y-ball.y));ball.team=new Set(near.filter((c,i)=>i<2||random()<c.g.keen).slice(0,7));ball.own=null;ball.hits=n+ball.team.size;ball.until=now+16;for(const c of ball.team){c.way=null;c.cool=now+random()*.3;c.rest=0;if(c.act&&c.act.n!='dizzy')c.act=null}}
  function throwIt(){play(9)}
  function gameOver(){const l=ball.own||[...ball.team].filter(c=>cats.includes(c)).sort((a,b)=>hypot(a.x-ball.x,a.y-ball.y)-hypot(b.x-ball.x,b.y-ball.y))[0],lost=[...ball.team];ball.own=null;ball.hits=0;ball.team=new Set;if(l){for(const c of lost)if(c!=l&&cats.includes(c)){const u=random();if(u<.18)c.go('sad');else if(u<.34)c.go('sulk');else if(u<.55)c.feel('angry',3)}l.go('meow');l.feel('star',4)}}
  function rollBall(dt){
    if(![ball.x,ball.y,ball.vx,ball.vy,ball.r].every(isFinite)){ball.x=innerWidth/2;ball.y=innerHeight/2;ball.r=0;ball.kick(0,0);ball.held=false}
    if(ball.held&&dt>0){const u=1-Math.exp(-dt*28);ball.vx+=((ball.x-ball.was[0])/dt-ball.vx)*u;ball.vy+=((ball.y-ball.was[1])/dt-ball.vy)*u;ball.r+=(ball.x-ball.was[0])/22;ball.was=[ball.x,ball.y]}
    const w=ball.own;if(w&&!cats.includes(w))ball.own=null;
    if(ball.team.size&&!ball.held&&(ball.hits<=0||now>ball.until))gameOver();
    if(ball.own){const s=o.size;ball.x=w.x+cos(w.h)*25*s;ball.y=w.y+sin(w.h)*11*s-17*s;ball.vx=ball.vy=ball.fast=0;ball.r=cos(w.h)*.5+sin(w.ph)*.12;if(now-ball.got>2.2+w.i%3*.5){ball.own=null;ball.y=w.y;ball.hits--;w.cool=now+.8;ball.kick(cos(w.h)*300,sin(w.h)*220)}}
    else if(!ball.held){ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.r+=ball.vx*dt/22;const f=Math.exp(-dt*1.5);ball.vx*=f;ball.vy*=f;const m=28;if(ball.x<m&&ball.vx<0||ball.x>innerWidth-m&&ball.vx>0)ball.vx*=-.8;if(ball.y<m+60&&ball.vy<0||ball.y>innerHeight-m&&ball.vy>0)ball.vy*=-.8;ball.x=clamp(ball.x,m,innerWidth-m);ball.y=clamp(ball.y,m+60,innerHeight-m);ball.fast=hypot(ball.vx,ball.vy)}
    const c=ball.c.getContext('2d');c.setTransform(3,0,0,3,84,84);c.clearRect(-28,-28,56,56);c.fillStyle='rgba(30,25,40,.13)';c.beginPath();c.ellipse(5,19,20,6,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(0,0,22.5,0,TAU);c.fill();c.save();c.rotate(ball.r);c.beginPath();c.arc(0,0,19.5,0,TAU);c.fillStyle='#ff5c7a';c.fill();c.clip();c.lineWidth=2;c.strokeStyle='#c93456';for(const[g,l]of[[.3,4],[1.9,4],[-.8,3]]){c.save();c.rotate(g);for(let i=0;i<l;i++){c.beginPath();c.ellipse(0,-34+i*7,26,24,0,.5,PI-.5);c.stroke()}c.restore()}c.restore();
    ball.c.style.transform=`translate(${ball.x-28}px,${ball.y-28}px)`;ball.c.style.zIndex=Z+Math.round(ball.own?ball.own.y+(sin(ball.own.h)>-.35?1:-1):ball.y)}
  /* ---------- pointer ---------- */
  let flips=[],sx=0,lastx=0;
  // the cat the pointer is really on, front one first
  const under=()=>cats.filter(c=>hypot((c.x-mouse.x)/42,(c.y-34*o.size-mouse.y)/47)<o.size).sort((a,b)=>b.y-a.y)[0];
  let onCat=false;
  // the wheel: cats sitting nearby join in, each in its own way, at the speed of the scrolling. n is notches, down is positive
  const wheel={at:-9,v:0,who:new Set};
  function scroll(n){if(off||!o.react||!n||tug.c)return;
    if(now-wheel.at>.7){wheel.v=0;const l=cats.slice().sort((a,b)=>hypot(a.x-mouse.x,a.y-mouse.y)-hypot(b.x-mouse.x,b.y-mouse.y));wheel.who=new Set(l.filter((c,i)=>!i||random()<.85))}
    wheel.at=now;wheel.v=clamp(wheel.v+clamp(n,-3,3)*.42,-2,2);
    for(const c of wheel.who)if(cats.includes(c)&&!c.moving&&!ball.team.has(c)&&c.n!='nap'&&!(c.way&&c.way.face)&&(!c.act||c.act.idle)){c.act={n:c.g.wh,t:0,wh:1};c.rest=0}}
  // dragging something: the keenest cat nearby grabs a thread and hangs on until you let go
  const tug={c:null,hold:false,t:0};
  function drag(v){
    if(v){if(off||!o.react||ball.held||tug.c)return;const d=c=>hypot(c.x-mouse.x,c.y-mouse.y)-c.g.keen*220;tug.c=cats.filter(c=>!ball.team.has(c)&&!(c.act&&!c.act.idle&&!WHEEL[c.act.n]&&c.act.n!='swat')).sort((a,b)=>d(a)-d(b))[0]||null;tug.hold=false;if(tug.c){const c=tug.c;c.way=null;if(c.act&&c.act.n!='swat')c.act=null;c.tow=0;if(c.n=='nap')c.rest=0}return}
    const c=tug.c,was=tug.hold;tug.c=null;tug.hold=false;if(!c||!cats.includes(c)||!was)return;if(c.act&&c.act.n=='tug')c.act=null;c.spot();c.rest=0;if(now-tug.t>.5){const u=random();if(u<.4)c.go('roll');else c.feel(u<.75?'smug':'star',2.4)}}
  const poked=c=>{if(c.act&&/dizzy|hiss|sulk/.test(c.act.n))return;if(ball.team.has(c)){c.poke();return}if(hypot(c.x-mouse.x,c.y-28*o.size-mouse.y)<95*o.size&&c.poke())return;c.go('swat')};
  function point(e){mouse.x=e.clientX;mouse.y=e.clientY;mouse.at=now;if(ball.held)return;if(tug.c){flips=[];lastx=e.clientX;return}const d=e.clientX-lastx;if(abs(d)>5){const g=Math.sign(d);if(g!=sx){flips.push(e.timeStamp);sx=g}lastx=e.clientX}flips=flips.filter(f=>e.timeStamp-f<900);
    if(flips.length>=5){const hard=flips.length>=9;for(const c of cats)if(hard?!(c.act&&c.act.n=='dizzy'):!c.act||c.act.n!='purr'&&c.act.n!='dizzy')c.go(hard?'dizzy':'purr');if(hard)flips=[]}}
  // desktop: the main process reports the system-wide pointer
  const near=()=>cats.filter(c=>!ball.team.has(c)).sort((a,b)=>hypot(a.x-mouse.x,a.y-mouse.y)-hypot(b.x-mouse.x,b.y-mouse.y))[0];
  const overBall=()=>ball.on&&!off&&(ball.held||hypot(mouse.x-ball.x,mouse.y-ball.y)<28);
  let odd=0;
  function frame(ms){raf=requestAnimationFrame(frame);
    // half rate while everyone is sitting still, to go easy on the battery
    if((odd^=1)&&!ball.held&&ball.fast<5&&cats.every(c=>!c.act&&!c.moving&&!c.way&&!c.mood&&(c.n=='sit'||c.n=='loaf'||c.n=='side'||c.n=='nap')&&c.w>=1))return;const dt=min(.04,(ms-prev)/1000||0);prev=ms;now+=dt;wheel.v*=Math.exp(-dt*(now-wheel.at<.12?.6:4));
    if(ball.on){rollBall(dt);if(!ball.hits&&!ball.held&&cats.length&&now-mouse.at>5&&random()<dt/14){play(3)}}
    for(const c of cats)c.step(dt)}
  function fit(){dpr=min(2,devicePixelRatio||1);for(const c of cats)c.fit()}
  const api={all:COATS,cats,ball,overBall,
    // down: the main button, as the system reports it. The ball is carried by this, so a click the window never got still counts
    point(x,y,t,down){if(ball.held){if(down)ball.seen=true;if(down||!ball.seen)carry(x,y);else letFall()}point({clientX:x,clientY:y,timeStamp:t})},
    press(double){if(off)return;if(overBall()){ball.seen=true;grab(mouse.x,mouse.y);return}const u=under();if(double&&!u){for(const q of cats)q.go('roll');return}const c=u||near();if(c)poked(c)},
    // the pointer went to another screen: keep everyone where they were on the desktop, so they run in from that side
    shift(dx,dy){for(const c of cats){c.x+=dx;c.y+=dy;c.way=null}letFall(true);ball.own=null;ball.team=new Set;lastx+=dx;flips=[];ball.vx=ball.vy=0;ball.hits=0;ball.x=innerWidth*.8;ball.y=innerHeight*.8},
    toy(v){ball.on=v;ball.held=false;ball.hits=0;ball.own=null;ball.team=new Set;ball.c.style.display=v&&!off?'':'none'},scroll,drag,
    set(n){Object.assign(o,n);fit();
      if(n.coats){const keep=cats.filter(c=>n.coats.includes(c.coat));for(const c of cats)if(!keep.includes(c))c.c.remove();for(const k of n.coats)if(!keep.some(c=>c.coat==k)){const i=[...Array(12).keys()].find(j=>!keep.some(c=>c.i==j)),a=n.at&&n.at[k];const c=new Cat(k,i,a?a[0]:i%2?innerWidth+60:-60,a?a[1]:innerHeight*.7);keep.push(c);if(!a&&mouse.x==null){c.out=[innerWidth*(.14+.065*c.i),innerHeight*(.5+random()*.38)];setTimeout(()=>c.out=null,2500)}}
        cats.length=0;cats.push(...keep)}},
    play,run(n){for(const c of cats)if(c!=tug.c)c.go(n)},go(x,y){mouse.x=x;mouse.y=y},
    portrait(cv,n,t,coat,h,s,m){const d=DUR[n]||1,p=n=='purr'?0:(t%(d+.6))/d,q=p>1?'stand':n,r=pose(q,t,min(1,p),n=='tug'?0:t*(n=='run'?13:8),TEMPER[coat]),k=!SAME[q]&&cos(h)<0?flip(r):r;k.mood=m||r.mood;draw(cv,{coat,k,h,t,lag:null,n:q,p:min(1,p)},s)},
    pause(v){if(v){drag(false);letFall(true)}off=v;cancelAnimationFrame(raf);for(const c of cats)c.c.style.display=v?'none':'';if(ball.c)ball.c.style.display=v||!ball.on?'none':'';if(!v){prev=performance.now();raf=requestAnimationFrame(frame)}}};
  if(document.fonts)document.fonts.load('20px Huninn','喵嗚！');
  addEventListener('resize',fit);fit();api.set({coats:o.coats,at:o.at});api.pause(false);return api;
}
