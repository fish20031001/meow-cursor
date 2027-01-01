const cat=catCursor({coats:[],ball:false});cat.pause(true); // only used to draw portraits
let s=null,room=null,late=0,next=null,size=1;
const push=()=>{late=0;meow.send('change',next)};
addEventListener('beforeunload',()=>{if(late){clearTimeout(late);push()}});
meow.on('state',n=>{s=n;size=n.size;
  if(!room){cat.set({tint:n.tint,look:n.look});
    room=catMaker(document.getElementById('make'),{cat,nameOf:k=>s.names[k],pick:n.pick||n.coats[0],look:n.look,tint:n.tint,title:'Make your own cat',hint:'Drag the big cat to turn it. Every cat you change comes out on your desktop.',
      save(k,look,tint){cat.set({tint,look});next={look,tint,coats:s.coats.includes(k)?s.coats:[...s.coats,k]};if(!late)late=setTimeout(push,120)}});
    const see=()=>room.seen(!document.hidden);document.addEventListener('visibilitychange',see);see();return}
  if(late){if(n.pick)room.update({pick:n.pick});return}
  cat.set({tint:n.tint,look:n.look});room.update({pick:n.pick||undefined,look:n.look,tint:n.tint});
});
// tell the cats where to wait while the pointer is on the controls
let told=false;const stay=v=>{if(!v&&!told)return;told=v;if(!v)return meow.send('stay',null);
  const r=room.stage.getBoundingClientRect(),m=40*size,t=r.top+r.height*.6;meow.send('stay',[r.left+m,t,Math.max(r.left+m,r.right-m),Math.max(t,r.bottom-118)])};
addEventListener('pointermove',e=>{const v=!!room&&room.panel.contains(e.target);if(v!==told)stay(v)});
document.documentElement.addEventListener('pointerleave',()=>stay(false));addEventListener('resize',()=>{if(told)stay(true)});
meow.send('ready');
