// 從網頁版 index.html 取出貓的程式，換成桌面版的輸入方式，產生 app/cat.js
const fs=require('fs'),src=fs.readFileSync(process.argv[2],'utf8');
let s=src.slice(src.indexOf('function catCursor(o){'),src.indexOf('</script>',src.indexOf('function catCursor(o){')));
const rep=(a,b)=>{if(s.split(a).length!==2)throw Error('expected exactly one match: '+a.slice(0,60));s=s.replace(a,()=>b)};
const cut=(a,b,c)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('missing '+a);s=s.slice(0,i)+c+s.slice(j)};
cut("  addEventListener('pointermove',point","  function frame(ms)",`  // desktop: the main process reports the system-wide pointer
  const near=()=>cats.filter(c=>!ball.team.has(c)).sort((a,b)=>hypot(a.x-mouse.x,a.y-mouse.y)-hypot(b.x-mouse.x,b.y-mouse.y))[0];
  const overBall=()=>ball.on&&!off&&(ball.held||hypot(mouse.x-ball.x,mouse.y-ball.y)<28);
  let odd=0;
`);
rep("function frame(ms){raf=requestAnimationFrame(frame);","function frame(ms){raf=requestAnimationFrame(frame);\n    // half rate while everyone is sitting still, to go easy on the battery\n    if((odd^=1)&&!ball.held&&ball.fast<5&&cats.every(c=>!c.act&&!c.moving&&!c.way&&!c.mood&&(c.n=='sit'||c.n=='loaf'||c.n=='side'||c.n=='nap')&&c.w>=1))return;");
rep("grab(e.clientX,e.clientY);e.stop","if(!ball.held)ball.seen=false;grab(e.clientX,e.clientY);e.stop");
rep("else letFall()});","else if(!ball.seen)letFall()});");
rep("addEventListener(n,()=>letFall())","addEventListener(n,()=>{if(!ball.seen)letFall()})");
rep("const api={all:COATS,cats,ball,","const api={all:COATS,cats,ball,overBall,\n    // down: the main button, as the system reports it. The ball is carried by this, so a click the window never got still counts\n    point(x,y,t,down){if(ball.held){if(down)ball.seen=true;if(down||!ball.seen)carry(x,y);else letFall()}point({clientX:x,clientY:y,timeStamp:t})},\n    press(double){if(off)return;if(overBall()){ball.seen=true;grab(mouse.x,mouse.y);return}const u=under();if(double&&!u){for(const q of cats)q.go('roll');return}const c=u||near();if(c)poked(c)},\n    // the pointer went to another screen: keep everyone where they were on the desktop, so they run in from that side\n    shift(dx,dy){for(const c of cats){c.x+=dx;c.y+=dy;c.way=null}letFall(true);ball.own=null;ball.team=new Set;lastx+=dx;flips=[];ball.vx=ball.vy=0;ball.hits=0;ball.x=innerWidth*.8;ball.y=innerHeight*.8},\n    toy(v){ball.on=v;ball.held=false;ball.hits=0;ball.own=null;ball.team=new Set;ball.c.style.display=v&&!off?'':'none'},");
rep("if(ball.c)ball.c.style.display=v?'none':''","if(ball.c)ball.c.style.display=v||!ball.on?'none':''");
fs.writeFileSync(process.argv[3],'// 由 tools/make-cat.js 產生，貓的造型與動作和網頁版相同\n'+s.trim()+'\n');
