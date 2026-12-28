const $=i=>document.getElementById(i);
const cat=catCursor({coats:[],ball:false});cat.pause(true); // only used to draw portraits
const TRICKS=[['ball','搶球'],['swat','出掌'],['roll','打滾'],['purr','呼嚕'],['dizzy','暈倒'],['meow','喵嗚'],['hiss','生氣'],['startle','嚇一跳'],['sad','難過'],['tilt','歪頭'],['groom','洗臉'],['stretch','伸懶腰']];
let s=null,play='sit',from=0;
for(const[k,c]of Object.entries(cat.all)){
  const b=document.createElement('button'),v=document.createElement('canvas'),t=document.createElement('canvas');b.dataset.k=k;b.title=c.n+'：'+c.d;b.setAttribute('aria-label',c.n);v.width=v.height=216;t.width=1000;t.height=960;
  cat.portrait(t,'sit',1,k,1.2,4);v.getContext('2d').drawImage(t,385,k==='fold'?375:325,262,262,0,0,216,216);b.append(v);$('coats').append(b);
  b.onclick=()=>{const has=s.coats.includes(k),n=has?s.coats.filter(x=>x!==k):[...s.coats,k];if(n.length)meow.send('change',{coats:n});front=has?front:k};
}
let front=null;
const who=()=>{const k=s.coats.includes(front)?front:s.coats[0];$('who').textContent=cat.all[k].n+'，'+cat.all[k].d};
for(const[k,l]of TRICKS){const b=document.createElement('button');b.textContent=l;b.onclick=()=>{meow.send('trick',k);play=k==='ball'?'swat':k;from=performance.now()};$('tricks').append(b)}
$('size').oninput=e=>meow.send('change',{size:+e.target.value});
for(const b of document.querySelectorAll('[data-t]'))b.onclick=()=>meow.send('change',{[b.dataset.t]:!s[b.dataset.t]});
$('rest').onclick=()=>meow.send('change',{rest:!s.rest});$('quit').onclick=()=>meow.send('quit');
meow.on('state',n=>{s=n;
  for(const b of $('coats').children)b.setAttribute('aria-pressed',s.coats.includes(b.dataset.k));
  for(const b of document.querySelectorAll('[data-t]'))b.setAttribute('aria-pressed',!!s[b.dataset.t]);
  document.querySelector('[data-t=auto]').disabled=!s.canAuto;
  {const b=document.querySelector('[data-t=noshot]');b.disabled=!s.canHide;if(!s.canHide){b.setAttribute('aria-pressed',false);b.title='需要 Windows 10 2004 以上的版本'}}
  if(document.activeElement!==$('size'))$('size').value=s.size;
  who();
  $('rest').textContent=s.rest?'叫貓回來':'讓貓休息';
  $('note').textContent='關掉這個視窗，貓會繼續跑。要再打開，點右下角工作列的貓咪圖示。'+(s.hotkey?'按 Ctrl + Alt + M 可以讓貓休息或回來。':'')});
const LEN={swat:.5,meow:1.5,roll:2.6,groom:3.2,stretch:1.7,purr:2.05,dizzy:2.9,hiss:1.7,startle:.95,sad:3.2,tilt:2.2};
(function loop(n){requestAnimationFrame(loop);if(!s||document.hidden)return;const t=(n-from)/1000;if(play!=='sit'&&t>LEN[play])play='sit';
  cat.portrait($('show'),play,play==='sit'?n/1000:t,s.coats.includes(front)?front:s.coats[0],2.2+Math.sin(n/2600)*.35,3)})(0);
meow.send('ready');
