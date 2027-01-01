const {app,BrowserWindow,Tray,Menu,screen,ipcMain,globalShortcut,nativeImage}=require('electron');
const fs=require('fs'),path=require('path'),os=require('os');
const WIN=process.platform==='win32',HOTKEY='Control+Alt+M';
const COATS={black:'Black cat',orange:'Orange cat',calico:'Calico',tux:'Tuxedo cat',grey:'Gray cat',white:'White cat',tabby:'Tabby',siamese:'Siamese',cow:'Cow cat',blue:'Blue cat',fold:'Scottish Fold',leopard:'Bengal'};
const TRICKS={ball:'Ball',swat:'Swat',roll:'Roll',purr:'Purr',dizzy:'Dizzy',meow:'Meow',hiss:'Hiss',startle:'Startle',sad:'Sad',tilt:'Tilt',scratch:'Scratch',mill:'Jog',knead:'Knead',tug:'Tug',groom:'Groom',stretch:'Stretch',nuzzle:'Nuzzle',gift:'Present',butterfly:'Butterfly',box:'Cardboard box',fireworks:'Fireworks'};
const PARTS=['b','s','p1','p2','w','pt','eye','ring'];
const LENGTHS=[15,25,50]; // focus time, in minutes
const SIZES={0.7:'Mini',1:'Small',1.3:'Medium',1.7:'Large',2:'Extra large'};
// what a cat may wear; must match the lists in the cat code (npm test checks)
const LOOKS={ears:['own','point','round','fold','one'],face:['own','grumpy','sleepy','blep','fang'],
  hat:['','bow','party','crown','beanie','daisy','sprout','egg','straw','frog','mushroom','orange','witch','halo','phones','prop','chef','santa','chick','antler','boba','newyear'],
  neck:['','bell','scarf','tie','bandana','pearls','lei','medal','camera','necktie'],
  specs:['','round','shades','patch','tache','hearts','nose','mask','monocle','plaster'],
  back:['','knit','tang','cape','wings','pack','shell','sushi','jet','balloon','spikes'],
  tip:['','ribbon','rings','pom','jingle','lantern']};
const SHAPE=['tall','fat','len','head','ear','tail','fluff','cute'],DYES=['hatc','neckc','specsc','backc','tipc'],HEX=/^#[0-9a-f]{6}$/i;
let taking=false,overlay,panel,maker,wanted='',tray,file,hotkey=false,home=null,timer=null,last={x:NaN,y:NaN},down=false,clicked={t:0,x:0,y:0},from=null,pulling=false,away=false,seen=0,focus=0;
const st={coats:['black','orange'],size:1,sound:false,ball:true,rest:false,noshot:true,react:true,full:true,party:true,polite:true,fun:true,night:true,names:{},bond:{},focusMin:25,tint:{},look:{}};

function clean(n){
  const r={};
  if(Array.isArray(n.coats)){const c=Object.keys(COATS).filter(k=>n.coats.includes(k));if(c.length)r.coats=c}
  if(Number.isFinite(n.size))r.size=Math.min(2,Math.max(.7,n.size));
  for(const k of['sound','ball','rest','noshot','react','full','party','polite','fun','night'])if(typeof n[k]==='boolean')r[k]=n[k];
  if(LENGTHS.includes(n.focusMin))r.focusMin=n.focusMin;
  if(n.names&&typeof n.names==='object'){r.names={};for(const k of Object.keys(COATS)){const v=n.names[k];if(typeof v!=='string')continue;const c=[...v.replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/gu,'')].slice(0,16).join('').trim();if(c)r.names[k]=c}}
  if(n.bond&&typeof n.bond==='object'){r.bond={};for(const k of Object.keys(COATS)){const v=n.bond[k];if(!v||!Number.isFinite(v.love)||!Number.isFinite(v.at))continue;const b=r.bond[k]={love:Math.max(0,Math.min(100,v.love)),at:Math.min(v.at,Date.now())};if(Number.isFinite(v.d))b.d=v.d;if(Number.isFinite(v.got))b.got=v.got;if(typeof v.day==='string')b.day=v.day.slice(0,24)}}
  if(n.tint&&typeof n.tint==='object'){r.tint={};for(const k of Object.keys(COATS)){const v=n.tint[k];if(!v||typeof v!=='object')continue;const c=Object.entries(v).filter(([p,x])=>PARTS.includes(p)&&typeof x==='string'&&HEX.test(x));if(c.length)r.tint[k]=Object.fromEntries(c)}}
  if(n.look&&typeof n.look==='object'){r.look={};for(const k of Object.keys(COATS)){const v=n.look[k];if(!v||typeof v!=='object')continue;
    const c=Object.entries(v).map(([p,x])=>SHAPE.includes(p)?Number.isFinite(x)&&[p,Math.max(-1,Math.min(1,x))]:Object.hasOwn(LOOKS,p)?LOOKS[p].includes(x)&&[p,x]:DYES.includes(p)&&typeof x==='string'&&HEX.test(x)&&[p,x]).filter(Boolean);
    if(c.length)r.look[k]=Object.fromEntries(c)}}
  return r;
}
// up to 1.6 the app had a Chinese name, and Windows kept its settings in a folder of that name
const OLD=()=>path.join(app.getPath('appData'),'喵標','settings.json');
function readSettings(){
  let data;
  try{data=fs.readFileSync(file,'utf8')}
  catch(e){if(e.code==='ENOENT')return;throw e}
  try{return {data,value:JSON.parse(data)}}
  catch{fs.renameSync(file,file+'.corrupt')}
}
function load(){
  try{
    const current=readSettings();
    if(current){Object.assign(st,clean(current.value),{rest:false});return}
  }catch(e){console.error('Cannot read or preserve settings',e)}
  for(const src of [file+'.bak',OLD()]){
    try{Object.assign(st,clean(JSON.parse(fs.readFileSync(src,'utf8'))),{rest:false});return}
    catch(e){if(e.code!=='ENOENT')console.error('Cannot load',src,e)}
  }
}
function save(){
  const tmp=file+'.tmp';
  try{
    fs.writeFileSync(tmp,JSON.stringify(st));
    const old=readSettings();
    if(old)fs.writeFileSync(file+'.bak',old.data);
    fs.renameSync(tmp,file);
  }catch(e){
    console.error('Cannot save settings',e);
    try{fs.rmSync(tmp,{force:true})}catch(err){console.error('Cannot remove settings temp file',err)}
  }
}
const autoOn=()=>WIN&&app.isPackaged&&app.getLoginItemSettings({args:['--quiet']}).openAtLogin;
const setAuto=v=>{if(WIN&&app.isPackaged)app.setLoginItemSettings({openAtLogin:v,args:['--quiet']})};

/* ---------- mouse: is the main button down right now, and how far has the wheel turned since last time ---------- */
let isDown=()=>false,wheel=()=>0,wheelOn=()=>{},wheelOff=()=>{},isFull=()=>false,onText=()=>false,lastInput=()=>0;
if(WIN)try{
  const native=require('./button.node');
  if(typeof native.isDown==='function')isDown=native.isDown;
  if(typeof native.wheel==='function')wheel=native.wheel;
  if(typeof native.wheelOn==='function')wheelOn=native.wheelOn;
  if(typeof native.wheelOff==='function')wheelOff=native.wheelOff;
  if(typeof native.full==='function')isFull=native.full;
  if(typeof native.onText==='function')onText=native.onText;
  if(typeof native.lastInput==='function')lastInput=native.lastInput;
}catch(e){console.error('mouse button unavailable',e)}

/* ---------- leave the cats out of screenshots ---------- */
// Windows 10 2004 (build 19041) and later can drop a window from captures; older ones would paint it black, so leave them alone
const canHide=WIN&&+os.release().split('.')[2]>=19041;
const guard=()=>{if(canHide&&overlay&&!overlay.isDestroyed())overlay.setContentProtection(st.noshot)};
const reveal=()=>{overlay.showInactive();guard()}; // again after every show, because hiding a window can clear it

/* ---------- the see-through window the cats live in ---------- */
const send=(w,c,v)=>{if(w&&!w.isDestroyed())w.webContents.send(c,v)};
// one pixel short of the screen, so Windows does not take it for a full-screen app
const area=d=>({x:d.bounds.x,y:d.bounds.y,width:d.bounds.width,height:d.bounds.height-1});
const inside=()=>{const b=home.bounds,w=home.workArea;send(overlay,'room',[w.x-b.x,w.y-b.y,w.x-b.x+w.width,w.y-b.y+w.height])}; // the part of the screen that is not taskbar
function place(d){home=d;inside();overlay.setBounds(area(d));overlay.setBounds(area(d));overlay.setAlwaysOnTop(true,'screen-saver')} // twice: the first call can still use the old screen's scale
let captureTimeout;
function releaseMouse(){
  clearTimeout(captureTimeout);
  if(!taking)return;
  taking=false;
  if(!overlay.isDestroyed()){overlay.setIgnoreMouseEvents(true);guard()}
}
function makeOverlay(){
  home=screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  overlay=new BrowserWindow({...area(home),transparent:true,backgroundColor:'#00000000',frame:false,thickFrame:false,hasShadow:false,resizable:false,movable:false,minimizable:false,maximizable:false,focusable:false,skipTaskbar:true,show:false,title:'Meow Cursor',
    webPreferences:{preload:path.join(__dirname,'preload.js'),backgroundThrottling:false,autoplayPolicy:'no-user-gesture-required'}});
  overlay.setIgnoreMouseEvents(true);
  overlay.on('hide',releaseMouse);
  overlay.on('closed',releaseMouse);
  overlay.webContents.on('unresponsive',releaseMouse);
  overlay.webContents.on('did-start-navigation',releaseMouse);
  overlay.loadFile(path.join(__dirname,'overlay.html'));
  overlay.once('ready-to-show',()=>{guard();place(home);if(!off())reveal()});
  overlay.webContents.on('render-process-gone',()=>{releaseMouse();setTimeout(()=>{if(!overlay.isDestroyed())overlay.reload()},1000)});
}
function tick(){
  const p=screen.getCursorScreenPoint(),now=Date.now(),d=screen.getDisplayNearestPoint(p);let press=0;
  const b=isDown();if(b&&!down){const two=now-clicked.t<450&&Math.hypot(p.x-clicked.x,p.y-clicked.y)<6;press=two?2:1;clicked=two?{t:0,x:0,y:0}:{t:now,x:p.x,y:p.y}}
  const held=b,freed=down&&!b;
  if(b&&!down)from=p;else if(b&&from&&!pulling&&st.react&&Math.hypot(p.x-from.x,p.y-from.y)>14)send(overlay,'drag',pulling=true);else if(!b){from=null;if(pulling)send(overlay,'drag',pulling=false)}
  down=b;
  const turned=wheel();
  if(d.id!==home.id&&!held){if(st.full&&isFull())return hideAway(true);const o=home.bounds;place(d);send(overlay,'shift',{x:o.x-d.bounds.x,y:o.y-d.bounds.y})}
  if(press||freed||p.x!==last.x||p.y!==last.y){last=p;send(overlay,'pointer',{x:p.x-home.bounds.x,y:p.y-home.bounds.y,t:now,press,down:b})}
  if(turned)rolled=now;
  if(turned)send(overlay,'wheel',-turned/120);
}
/* ---------- keep clear of text: is the pointer resting on text, or is somebody typing? ----------
   Windows only says when the last input was, not what it was. Three new inputs in a row with the mouse still,
   its button up and its wheel quiet can only be typing. No key is ever read. */
let mind={at:{x:0,y:0},input:0,hits:0,when:0,text:false,said:0},rolled=0;
function listen(){
  if(off()||!st.polite||focus)return;
  const now=Date.now(),p=last,i=lastInput(),t=onText(),m=mind,still=p.x===m.at.x&&p.y===m.at.y;
  if(!still||down||now-rolled<400)m.hits=0;else if(i!==m.input){m.hits=now-m.when<1500?m.hits+1:1;m.when=now;if(m.hits>2){m.said=now;send(overlay,'mind',{typed:true})}}
  m.at={x:p.x,y:p.y};m.input=i;
  if(t!==m.text){m.text=t;send(overlay,'mind',{text:t})}
}
setInterval(listen,90);

/* ---------- focus time. The clock lives here, so it goes on while the cats are hidden ---------- */
function setFocus(min){focus=min?Date.now()+min*60000:0;apply(min&&st.rest?{rest:false}:null)}

function watch(on){clearInterval(timer);timer=on?setInterval(tick,8):null;if(on&&st.react)wheelOn();else wheelOff();if(pulling&&!(on&&st.react)){pulling=false;send(overlay,'drag',false)}from=null}

/* ---------- out of the way while a video, game or slide show fills the screen ---------- */
const off=()=>st.rest||away;
function hideAway(v){seen=0;if(away===v)return;away=v;apply()}
// two looks in a row must agree, so a window that only flashes by changes nothing
setInterval(()=>{if(!overlay||st.rest)return;const v=st.full&&isFull();if(v===away)seen=0;else if(!st.full||++seen>1)hideAway(v)},300);

/* ---------- New Year: hats and a midnight show, Dec 26 to Jan 3. The cat code keeps the same dates ---------- */
const season=(d=new Date())=>{const m=d.getMonth(),n=d.getDate();return m===11&&n>25||m===0&&n<4};
const LUNAR=[20270206,20280126,20290213,20300203,20310123,20320211,20330131,20340219,20350208,20360128,20370215,20380204];
const holiday=(d=new Date())=>season(d)?'newyear':LUNAR.some(v=>{const q=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(v/1e4|0,(v/100|0)%100-1,v%100))/864e5);return q>-4&&q<8})?'spring':'';
let wasSeason=holiday();setInterval(()=>{if(holiday()!==wasSeason){wasSeason=holiday();if(overlay)apply()}},60000);

/* ---------- settings ---------- */
const view=()=>({...st,season:holiday(),focus,auto:autoOn(),canAuto:WIN&&app.isPackaged,canFull:WIN,hotkey,canHide});
function apply(n,first){
  if(n){if(typeof n.auto==='boolean')setAuto(n.auto);Object.assign(st,clean(n));save()}
  send(overlay,'state',{...st,focus,rest:off()});send(panel,'state',view());send(maker,'state',{...view(),pick:wanted});wanted='';menu();
  if(!first){if(off()){releaseMouse();overlay.hide()}else if(!overlay.isVisible()){place(screen.getDisplayNearestPoint(screen.getCursorScreenPoint()));reveal()}guard()}
  watch(!off());
}
function trick(n){if(!Object.hasOwn(TRICKS,n))return;if(focus)setFocus(0);if(st.rest||n==='ball'&&!st.ball)apply(n==='ball'?{rest:false,ball:true}:{rest:false});send(overlay,'trick',n)}
function menu(){
  if(!tray)return;
  const flip=k=>COATS[k]&&(()=>{const has=st.coats.includes(k),c=has?st.coats.filter(x=>x!==k):[...st.coats,k];apply(c.length?{coats:c}:{})});
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:'Open settings',click:openPanel},
    {label:'Dress up the cats',click:()=>openMaker()},
    {label:focus?'Stop focus time':'Focus time',...(focus?{click:()=>setFocus(0)}:{submenu:LENGTHS.map(m=>({label:m+' minutes',click:()=>{st.focusMin=m;save();setFocus(m)}}))})},
    {label:'Rest the cats',type:'checkbox',checked:st.rest,accelerator:hotkey?HOTKEY:undefined,registerAccelerator:false,click:()=>apply({rest:!st.rest})},
    {type:'separator'},
    {label:'Cats',submenu:Object.entries(COATS).map(([k,l])=>({label:l,type:'checkbox',checked:st.coats.includes(k),click:flip(k)}))},
    {label:'Size',submenu:Object.entries(SIZES).map(([v,l])=>({label:l,type:'radio',checked:Math.abs(st.size-v)<.05,click:()=>apply({size:+v})}))},
    {label:'Tricks',submenu:Object.entries(TRICKS).map(([k,l])=>({label:l,click:()=>trick(k)}))},
    {label:'Sound',type:'checkbox',checked:st.sound,click:()=>apply({sound:!st.sound})},
    {label:holiday()==='spring'?'New Year jackets':'New Year party',type:'checkbox',visible:!!holiday(),checked:st.party,click:()=>apply({party:!st.party})},
    {label:'Yarn ball',type:'checkbox',checked:st.ball,click:()=>apply({ball:!st.ball})},
    {label:'Keep clear of text',type:'checkbox',checked:st.polite&&WIN,enabled:WIN,click:()=>apply({polite:!st.polite})},
    {label:'Little surprises',type:'checkbox',checked:st.fun,click:()=>apply({fun:!st.fun})},
    {label:'Bedtime reminders',type:'checkbox',checked:st.night,click:()=>apply({night:!st.night})},
    {label:'React to scroll and drag',type:'checkbox',checked:st.react,click:()=>apply({react:!st.react})},
    {label:'Hide in full screen',type:'checkbox',checked:st.full&&WIN,enabled:WIN,click:()=>apply({full:!st.full})},
    {label:'Hide from screenshots',type:'checkbox',checked:st.noshot&&canHide,enabled:canHide,click:()=>apply({noshot:!st.noshot})},
    {type:'separator'},
    {label:'Quit Meow Cursor',click:()=>app.quit()}
  ]));
}
function openPanel(){
  if(panel&&!panel.isDestroyed()){if(panel.isMinimized())panel.restore();panel.show();panel.focus();return}
  panel=new BrowserWindow({width:620,height:Math.min(940,screen.getPrimaryDisplay().workArea.height-48),useContentSize:true,resizable:false,maximizable:false,fullscreenable:false,autoHideMenuBar:true,show:false,title:'Meow Cursor',icon:path.join(__dirname,'icon.png'),
    webPreferences:{preload:path.join(__dirname,'preload.js')}});
  panel.removeMenu();panel.loadFile(path.join(__dirname,'panel.html'));
  panel.once('ready-to-show',()=>panel.show());panel.on('closed',()=>panel=null);
}

/* ---------- the dressing room ---------- */
function openMaker(k){
  wanted=Object.hasOwn(COATS,k)?k:'';
  if(maker&&!maker.isDestroyed()){if(maker.isMinimized())maker.restore();maker.show();maker.focus();if(wanted){send(maker,'state',{...view(),pick:wanted});wanted=''}return}
  const a=screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea,w=Math.min(1080,a.width-40),h=Math.min(760,a.height-60);
  maker=new BrowserWindow({width:w,height:h,x:Math.round(a.x+(a.width-w)/2),y:Math.round(a.y+(a.height-h)/2),minWidth:420,minHeight:560,useContentSize:true,fullscreenable:false,autoHideMenuBar:true,show:false,title:'Dress up the cats',icon:path.join(__dirname,'icon.png'),
    webPreferences:{preload:path.join(__dirname,'preload.js')}});
  maker.removeMenu();maker.loadFile(path.join(__dirname,'dress.html'));
  maker.once('ready-to-show',()=>maker.show());for(const e of['blur','hide','minimize'])maker.on(e,()=>stay(null));maker.on('closed',()=>{maker=null;stay(null)});
}
// while the pointer is on its controls the cats wait beside the big cat, instead of standing on the buttons
function stay(r){
  if(r&&maker&&!maker.isDestroyed()&&Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)){const b=maker.getContentBounds(),o=home.bounds;send(overlay,'stay',[r[0]+b.x-o.x,r[1]+b.y-o.y,r[2]+b.x-o.x,r[3]+b.y-o.y])}
  else send(overlay,'stay',null);
}

// Only accept fresh installer requests in this user's profile.
function watchInstaller(){
  const dir=app.getPath('userData'),name='installer-quit.request',request=path.join(dir,name);
  try{
    fs.rmSync(request,{force:true});
    const watcher=fs.watch(dir,(_,entry)=>{
      if(entry!==name||!fs.existsSync(request))return;
      watcher.close();
      app.quit();
    });
    watcher.on('error',e=>console.error('Installer watcher failed',e));
    app.once('will-quit',()=>watcher.close());
  }catch(e){console.error('Cannot watch for installer requests',e)}
}

/* ---------- start ---------- */
if(!app.requestSingleInstanceLock())app.quit();
else{
  app.setAppUserModelId('app.meowcursor.desktop');
  app.on('second-instance',()=>{if(overlay)openPanel()});
  app.on('window-all-closed',()=>{});
  app.on('will-quit',()=>{wheelOff();globalShortcut.unregisterAll()});
  app.on('web-contents-created',(_,w)=>{w.on('will-navigate',e=>e.preventDefault());w.setWindowOpenHandler(()=>({action:'deny'}))});
  ipcMain.on('ready',e=>{if(overlay&&e.sender===overlay.webContents){inside();apply(null,true)}else if(maker&&e.sender===maker.webContents){send(maker,'state',{...view(),pick:wanted});wanted=''}else send(panel,'state',view())});
  ipcMain.on('over-ball',(e,v)=>{
    if(!overlay||overlay.isDestroyed()||e.sender!==overlay.webContents)return;
    if(!v||off()||!overlay.isVisible())return releaseMouse();
    // Renew even during a drag. A healthy renderer reports at least every ~700 ms.
    clearTimeout(captureTimeout);
    captureTimeout=setTimeout(releaseMouse,2000);
    if(taking&&down)return;
    overlay.setIgnoreMouseEvents(false);
    if(!taking){taking=true;guard()}
  });
  ipcMain.on('change',(_,n)=>{if(n&&typeof n==='object'){delete n.bond;apply(n)}});
  ipcMain.on('trick',(_,n)=>trick(n));
  ipcMain.on('focus',(_,m)=>{if(m===0)setFocus(0);else if(LENGTHS.includes(m)){st.focusMin=m;save();setFocus(m)}});
  ipcMain.on('focus-done',e=>{if(overlay&&e.sender===overlay.webContents&&focus){focus=0;apply()}});
  // how fond the cats are of you is worked out where they live, and kept in the settings file on this computer only
  ipcMain.on('bond',(e,b)=>{if(overlay&&e.sender===overlay.webContents){Object.assign(st.bond,clean({bond:b}).bond);save();send(panel,'state',view())}});
  ipcMain.on('dress',(_,k)=>openMaker(k));
  ipcMain.on('stay',(e,r)=>{if(maker&&!maker.isDestroyed()&&e.sender===maker.webContents)stay(r)});
  ipcMain.on('quit',()=>app.quit());
  app.whenReady().then(()=>{
    file=path.join(app.getPath('userData'),'settings.json');load();
    if(WIN&&app.isPackaged)watchInstaller();
    try{hotkey=globalShortcut.register(HOTKEY,()=>apply({rest:!st.rest}))}catch{}
    tray=new Tray(nativeImage.createFromPath(path.join(__dirname,'tray.png')));tray.setToolTip('Meow Cursor');tray.on('click',openPanel);
    menu();makeOverlay();
    screen.on('display-metrics-changed',(_,d)=>{if(d.id===home.id)place(d)});
    screen.on('display-removed',()=>place(screen.getDisplayNearestPoint(screen.getCursorScreenPoint())));
    if(!process.argv.includes('--quiet'))openPanel();
  });
}
