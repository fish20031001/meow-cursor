const {app,BrowserWindow,Tray,Menu,screen,ipcMain,globalShortcut,nativeImage}=require('electron');
const fs=require('fs'),path=require('path'),os=require('os');
const WIN=process.platform==='win32',HOTKEY='Control+Alt+M';
const COATS={black:'Black cat',orange:'Orange cat',calico:'Calico',tux:'Tuxedo cat',grey:'Gray cat',white:'White cat',tabby:'Tabby',siamese:'Siamese',cow:'Cow cat',blue:'Blue cat',fold:'Scottish Fold',leopard:'Bengal'};
const TRICKS={ball:'Ball',swat:'Swat',roll:'Roll',purr:'Purr',dizzy:'Dizzy',meow:'Meow',hiss:'Hiss',startle:'Startle',sad:'Sad',tilt:'Tilt',scratch:'Scratch',mill:'Jog',knead:'Knead',tug:'Tug',groom:'Groom',stretch:'Stretch'};
const PARTS=['b','s','p1','p2','w','pt','eye','ring'];
const SIZES={0.7:'Mini',1:'Small',1.3:'Medium',1.7:'Large',2:'Extra large'};
let taking=false,overlay,panel,tray,file,hotkey=false,home=null,timer=null,last={x:NaN,y:NaN},down=false,clicked={t:0,x:0,y:0},from=null,pulling=false,away=false,seen=0;
const st={coats:['black','orange'],size:1,sound:false,ball:true,rest:false,noshot:true,react:true,full:true,tint:{}};

function clean(n){
  const r={};
  if(Array.isArray(n.coats)){const c=Object.keys(COATS).filter(k=>n.coats.includes(k));if(c.length)r.coats=c}
  if(Number.isFinite(n.size))r.size=Math.min(2,Math.max(.7,n.size));
  for(const k of['sound','ball','rest','noshot','react','full'])if(typeof n[k]==='boolean')r[k]=n[k];
  if(n.tint&&typeof n.tint==='object'){r.tint={};for(const k of Object.keys(COATS)){const v=n.tint[k];if(!v||typeof v!=='object')continue;const c=Object.entries(v).filter(([p,x])=>PARTS.includes(p)&&typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x));if(c.length)r.tint[k]=Object.fromEntries(c)}}
  return r;
}
// up to 1.6 the app had a Chinese name, and Windows kept its settings in a folder of that name
const OLD=()=>path.join(app.getPath('appData'),'喵標','settings.json');
const load=()=>{try{Object.assign(st,clean(JSON.parse(fs.readFileSync(fs.existsSync(file)?file:OLD(),'utf8'))),{rest:false})}catch{}};
const save=()=>{try{fs.writeFileSync(file,JSON.stringify(st))}catch{}};
const autoOn=()=>WIN&&app.isPackaged&&app.getLoginItemSettings({args:['--quiet']}).openAtLogin;
const setAuto=v=>{if(WIN&&app.isPackaged)app.setLoginItemSettings({openAtLogin:v,args:['--quiet']})};

/* ---------- mouse: is the main button down right now, and how far has the wheel turned since last time ---------- */
let isDown=()=>false,wheel=()=>0,wheelOn=()=>{},wheelOff=()=>{},isFull=()=>false;
if(WIN)try{({isDown,wheel,wheelOn,wheelOff,full:isFull}=require('./button.node'));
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
function place(d){home=d;overlay.setBounds(area(d));overlay.setBounds(area(d));overlay.setAlwaysOnTop(true,'screen-saver')} // twice: the first call can still use the old screen's scale
function makeOverlay(){
  home=screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  overlay=new BrowserWindow({...area(home),transparent:true,backgroundColor:'#00000000',frame:false,thickFrame:false,hasShadow:false,resizable:false,movable:false,minimizable:false,maximizable:false,focusable:false,skipTaskbar:true,show:false,title:'Meow Cursor',
    webPreferences:{preload:path.join(__dirname,'preload.js'),backgroundThrottling:false,autoplayPolicy:'no-user-gesture-required'}});
  overlay.setIgnoreMouseEvents(true);
  overlay.loadFile(path.join(__dirname,'overlay.html'));
  overlay.once('ready-to-show',()=>{guard();place(home);if(!off())reveal()});
  overlay.webContents.on('render-process-gone',()=>setTimeout(()=>{if(!overlay.isDestroyed()){taking=false;overlay.setIgnoreMouseEvents(true);overlay.reload()}},1000));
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
  if(turned)send(overlay,'wheel',-turned/120);
}
function watch(on){clearInterval(timer);timer=on?setInterval(tick,8):null;if(on&&st.react)wheelOn();else wheelOff();if(pulling&&!(on&&st.react)){pulling=false;send(overlay,'drag',false)}from=null}

/* ---------- out of the way while a video, game or slide show fills the screen ---------- */
const off=()=>st.rest||away;
function hideAway(v){seen=0;if(away===v)return;away=v;apply()}
// two looks in a row must agree, so a window that only flashes by changes nothing
setInterval(()=>{if(!overlay||st.rest)return;const v=st.full&&isFull();if(v===away)seen=0;else if(!st.full||++seen>1)hideAway(v)},300);

/* ---------- settings ---------- */
const view=()=>({...st,auto:autoOn(),canAuto:WIN&&app.isPackaged,canFull:WIN,hotkey,canHide});
function apply(n,first){
  if(n){if(typeof n.auto==='boolean')setAuto(n.auto);Object.assign(st,clean(n));save()}
  send(overlay,'state',{...st,rest:off()});send(panel,'state',view());menu();
  if(!first){if(off()){taking=false;overlay.setIgnoreMouseEvents(true);overlay.hide()}else if(!overlay.isVisible()){place(screen.getDisplayNearestPoint(screen.getCursorScreenPoint()));reveal()}guard()}
  watch(!off());
}
function trick(n){if(!Object.hasOwn(TRICKS,n))return;if(st.rest||n==='ball'&&!st.ball)apply(n==='ball'?{rest:false,ball:true}:{rest:false});send(overlay,'trick',n)}
function menu(){
  if(!tray)return;
  const flip=k=>COATS[k]&&(()=>{const has=st.coats.includes(k),c=has?st.coats.filter(x=>x!==k):[...st.coats,k];apply(c.length?{coats:c}:{})});
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:'Open settings',click:openPanel},
    {label:'Rest the cats',type:'checkbox',checked:st.rest,accelerator:hotkey?HOTKEY:undefined,registerAccelerator:false,click:()=>apply({rest:!st.rest})},
    {type:'separator'},
    {label:'Cats',submenu:Object.entries(COATS).map(([k,l])=>({label:l,type:'checkbox',checked:st.coats.includes(k),click:flip(k)}))},
    {label:'Size',submenu:Object.entries(SIZES).map(([v,l])=>({label:l,type:'radio',checked:Math.abs(st.size-v)<.05,click:()=>apply({size:+v})}))},
    {label:'Tricks',submenu:Object.entries(TRICKS).map(([k,l])=>({label:l,click:()=>trick(k)}))},
    {label:'Sound',type:'checkbox',checked:st.sound,click:()=>apply({sound:!st.sound})},
    {label:'Yarn ball',type:'checkbox',checked:st.ball,click:()=>apply({ball:!st.ball})},
    {label:'React to scroll and drag',type:'checkbox',checked:st.react,click:()=>apply({react:!st.react})},
    {label:'Hide in full screen',type:'checkbox',checked:st.full&&WIN,enabled:WIN,click:()=>apply({full:!st.full})},
    {label:'Hide from screenshots',type:'checkbox',checked:st.noshot&&canHide,enabled:canHide,click:()=>apply({noshot:!st.noshot})},
    {type:'separator'},
    {label:'Quit Meow Cursor',click:()=>app.quit()}
  ]));
}
function openPanel(){
  if(panel&&!panel.isDestroyed()){if(panel.isMinimized())panel.restore();panel.show();panel.focus();return}
  panel=new BrowserWindow({width:620,height:Math.min(746,screen.getPrimaryDisplay().workArea.height-48),useContentSize:true,resizable:false,maximizable:false,fullscreenable:false,autoHideMenuBar:true,show:false,title:'Meow Cursor',icon:path.join(__dirname,'icon.png'),
    webPreferences:{preload:path.join(__dirname,'preload.js')}});
  panel.removeMenu();panel.loadFile(path.join(__dirname,'panel.html'));
  panel.once('ready-to-show',()=>panel.show());panel.on('closed',()=>panel=null);
}

/* ---------- start ---------- */
if(!app.requestSingleInstanceLock())app.quit();
else{
  app.setAppUserModelId('app.meowcursor.desktop');
  app.on('second-instance',()=>{if(overlay)openPanel()});
  app.on('window-all-closed',()=>{});
  app.on('will-quit',()=>{wheelOff();globalShortcut.unregisterAll()});
  app.on('web-contents-created',(_,w)=>{w.on('will-navigate',e=>e.preventDefault());w.setWindowOpenHandler(()=>({action:'deny'}))});
  ipcMain.on('ready',e=>{if(overlay&&e.sender===overlay.webContents)apply(null,true);else send(panel,'state',view())});
  ipcMain.on('over-ball',(_,v)=>{if(overlay.isDestroyed()||v&&off()||!v&&!taking||v&&taking&&down)return;const was=taking;taking=!!v;overlay.setIgnoreMouseEvents(!v);if(was!==taking)guard()});
  ipcMain.on('change',(_,n)=>{if(n&&typeof n==='object')apply(n)});
  ipcMain.on('trick',(_,n)=>trick(n));
  ipcMain.on('quit',()=>app.quit());
  app.whenReady().then(()=>{
    file=path.join(app.getPath('userData'),'settings.json');load();
    try{hotkey=globalShortcut.register(HOTKEY,()=>apply({rest:!st.rest}))}catch{}
    tray=new Tray(nativeImage.createFromPath(path.join(__dirname,'tray.png')));tray.setToolTip('Meow Cursor');tray.on('click',openPanel);
    menu();makeOverlay();
    screen.on('display-metrics-changed',(_,d)=>{if(d.id===home.id)place(d)});
    screen.on('display-removed',()=>place(screen.getDisplayNearestPoint(screen.getCursorScreenPoint())));
    if(!process.argv.includes('--quiet'))openPanel();
  });
}
