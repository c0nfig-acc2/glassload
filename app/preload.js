const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('native',{win:a=>ipcRenderer.send('win',a),pickDir:()=>ipcRenderer.invoke('pickDir'),open:(d,n)=>ipcRenderer.send('open',d,n),show:(d,n)=>ipcRenderer.send('show',d,n),
 getPrefs:()=>ipcRenderer.invoke('prefs:get'),setPrefs:p=>ipcRenderer.invoke('prefs:set',p),onLink:cb=>ipcRenderer.on('link',(_,u)=>cb(u))});
