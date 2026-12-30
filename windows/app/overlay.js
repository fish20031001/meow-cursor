let cat,over=false,stay=null; // stay: where to wait while the pointer is on the dressing-room controls
meow.on('state',s=>{
  const at={};s.coats.forEach((k,i)=>at[k]=[innerWidth+80+i*90,innerHeight*.75]);
  if(!cat){cat=catCursor({coats:s.coats.slice(),size:s.size,sound:s.sound,react:s.react,tint:s.tint,look:s.look,keep:()=>stay,ball:true,at});cat.ball.x=innerWidth*.8;cat.ball.y=innerHeight*.8}
  else cat.set({coats:s.coats.slice(),size:s.size,sound:s.sound,react:s.react,tint:s.tint,look:s.look});
  if(s.ball!==cat.ball.on)cat.toy(s.ball);
  cat.pause(s.rest);
});
// said again now and then, in case the window and this page ever disagree
let said=0;
const hover=()=>{const v=!!cat&&cat.overBall(),t=performance.now();if(v!==over||t-said>700){said=t;meow.send('over-ball',over=v)}};
meow.on('pointer',p=>{if(!cat)return;cat.point(p.x,p.y,p.t,p.down);if(p.press)cat.press(p.press===2);hover()});
meow.on('stay',r=>{stay=r});
meow.on('drag',v=>cat&&cat.drag(v&&!cat.overBall()));
meow.on('wheel',n=>cat&&cat.scroll(n));
meow.on('shift',d=>cat&&cat.shift(d.x,d.y));
meow.on('trick',n=>{if(!cat)return;if(n!=='ball')return cat.run(n);const b=cat.ball;b.kick(b.x<innerWidth/2?700:-700,-260);cat.play(9)});
// the ball can also roll under, or away from, a pointer that is not moving
setInterval(hover,60);
meow.send('ready');
