const $=i=>document.getElementById(i);
const cat=catCursor({coats:[],ball:false});cat.pause(true); // only used to draw portraits
const TRICKS=[['ball','Ball'],['swat','Swat'],['roll','Roll'],['purr','Purr'],['dizzy','Dizzy'],['meow','Meow'],['hiss','Hiss'],['startle','Startle'],['sad','Sad'],['tilt','Tilt'],['scratch','Scratch'],['mill','Jog'],['knead','Knead'],['tug','Tug'],['groom','Groom'],['stretch','Stretch']];
let s=null,play='sit',from=0,mine={};const icons={},big=document.createElement('canvas');big.width=1000;big.height=960;
const icon=k=>{const g=icons[k].getContext('2d');cat.portrait(big,'sit',1,k,1.2,4);g.clearRect(0,0,216,216);g.drawImage(big,385,k==='fold'?375:325,262,262,0,0,216,216)};
for(const[k,c]of Object.entries(cat.all)){
  const b=document.createElement('button'),v=document.createElement('canvas');b.dataset.k=k;b.title=c.n+': '+c.d;b.setAttribute('aria-label',c.n);v.width=v.height=216;icons[k]=v;icon(k);b.append(v);$('coats').append(b);
  b.onclick=()=>{const has=s.coats.includes(k),n=has?s.coats.filter(x=>x!==k):[...s.coats,k];if(n.length)meow.send('change',{coats:n});front=has?front:k};
}
let front=null;
const now=()=>s.coats.includes(front)?front:s.coats[0];
// colours of the cat shown at the top
let shown='',late=0;
const val=(k,p,v)=>(mine[k]||{})[p]||v;
function tint(){const k=now(),c=cat.all[k],T=$('tint');$('next').hidden=s.coats.length<2;
  if(shown!==k){shown=k;T.replaceChildren(...c.parts.map(([p,l,v])=>{const e=document.createElement('label'),i=document.createElement('input');i.type='color';i.dataset.p=p;i.dataset.v=v;i.setAttribute('aria-label',c.n+': '+l);e.append(l,i);return e}),Object.assign(document.createElement('button'),{textContent:'Reset',title:'Reset colors: '+c.n}))}
  for(const i of T.querySelectorAll('input'))if(!late)i.value=val(k,i.dataset.p,i.dataset.v);T.querySelector('button').hidden=!mine[k]}
const paint=k=>{cat.set({tint:mine});icon(k);clearTimeout(late);late=setTimeout(()=>{late=0;meow.send('change',{tint:mine})},120)};
$('tint').oninput=e=>{const k=now();mine={...mine,[k]:{...mine[k],[e.target.dataset.p]:e.target.value}};paint(k);tint()};
$('tint').onclick=e=>{if(e.target.tagName!=='BUTTON')return;const k=now(),{[k]:_,...r}=mine;mine=r;paint(k);for(const i of $('tint').querySelectorAll('input'))i.value=i.dataset.v;e.target.hidden=true};
$('next').onclick=()=>{front=s.coats[(s.coats.indexOf(now())+1)%s.coats.length];who();tint()};
const who=()=>{const k=now();$('who').textContent=cat.all[k].n+': '+cat.all[k].d};
for(const[k,l]of TRICKS){const b=document.createElement('button');b.textContent=l;b.onclick=()=>{meow.send('trick',k);play=k==='ball'?'swat':k;from=performance.now()};$('tricks').append(b)}
$('size').oninput=e=>meow.send('change',{size:+e.target.value});
for(const b of document.querySelectorAll('[data-t]'))b.onclick=()=>meow.send('change',{[b.dataset.t]:!s[b.dataset.t]});
$('rest').onclick=()=>meow.send('change',{rest:!s.rest});$('quit').onclick=()=>meow.send('quit');
meow.on('state',n=>{s=n;
  if(!late&&JSON.stringify(s.tint)!==JSON.stringify(mine)){mine=s.tint||{};cat.set({tint:mine});Object.keys(icons).forEach(icon)}
  for(const b of $('coats').children)b.setAttribute('aria-pressed',s.coats.includes(b.dataset.k));
  for(const b of document.querySelectorAll('[data-t]'))b.setAttribute('aria-pressed',!!s[b.dataset.t]);
  document.querySelector('[data-t=auto]').disabled=!s.canAuto;
  document.querySelector('[data-t=full]').disabled=!s.canFull;
  {const b=document.querySelector('[data-t=noshot]');b.disabled=!s.canHide;if(!s.canHide){b.setAttribute('aria-pressed',false);b.title='Needs Windows 10 version 2004 or later'}}
  if(document.activeElement!==$('size'))$('size').value=s.size;
  who();tint();
  $('rest').textContent=s.rest?'Call them back':'Rest the cats';
  $('note').textContent='The cats keep running after you close this window. Reopen it from the cat icon on the taskbar. '+(s.hotkey?'Ctrl + Alt + M rests them or calls them back.':'')});
const LEN={swat:.5,meow:1.5,roll:2.6,groom:3.2,stretch:1.7,purr:2.05,dizzy:2.9,hiss:1.7,startle:.95,sad:3.2,tilt:2.2,scratch:2.1,mill:1.9,knead:2.4,tug:2.2};
(function loop(n){requestAnimationFrame(loop);if(!s||document.hidden)return;const t=(n-from)/1000;if(play!=='sit'&&t>LEN[play])play='sit';
  cat.portrait($('show'),play,play==='sit'?n/1000:t,now(),2.2+Math.sin(n/2600)*.35,3)})(0);
meow.send('ready');
