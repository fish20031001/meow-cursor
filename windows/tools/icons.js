// 用貓的程式畫出圖示：electron tools/icons.js
const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
app.whenReady().then(async()=>{const w=new BrowserWindow({show:false});await w.loadFile(path.join(R,'app/panel.html')).catch(()=>{});
  const f=z=>w.webContents.executeJavaScript(`(()=>{const t=document.createElement('canvas');t.width=2000;t.height=1920;cat.portrait(t,'sit',1,'orange',1.35,8);
    const g0=t.getContext('2d'),o=document.createElement('canvas');o.width=o.height=${z.px};const g=o.getContext('2d');g.imageSmoothingQuality='high';
    ${z.bg?`g.fillStyle='#ffd23f';g.beginPath();g.roundRect(0,0,${z.px},${z.px},${z.px*.22});g.fill();g.clip();`:''}
    g.drawImage(t,${z.x},${z.y},${z.w},${z.w},0,0,${z.px},${z.px});return o.toDataURL().split(',')[1]})()`).then(b=>fs.writeFileSync(path.join(R,z.out),Buffer.from(b,'base64')));
  await f({px:512,bg:1,x:740,y:640,w:560,out:'build/icon.png'});await f({px:256,bg:1,x:740,y:640,w:560,out:'app/icon.png'});
  await f({px:16,x:780,y:700,w:470,out:'app/tray.png'});await f({px:24,x:780,y:700,w:470,out:'app/tray@1.5x.png'});await f({px:32,x:780,y:700,w:470,out:'app/tray@2x.png'});await f({px:128,x:780,y:700,w:470,out:'/tray-check.png'});
  app.quit()});
