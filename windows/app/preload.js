const {contextBridge,ipcRenderer}=require('electron');
const IN=['state','pointer','shift','trick','drag','wheel','stay','mind','room'],OUT=['ready','over-ball','change','trick','quit','dress','stay','bond','focus','focus-done'];
contextBridge.exposeInMainWorld('meow',{
  on(c,f){if(IN.includes(c))ipcRenderer.on(c,(_,v)=>f(v))},
  send(c,v){if(OUT.includes(c))ipcRenderer.send(c,v)}
});
