const {app,BrowserWindow,Tray,Menu,ipcMain,dialog,shell,clipboard,Notification,nativeImage}=require('electron'),path=require('path'),fs=require('fs');
if(!app.requestSingleInstanceLock()){app.quit();process.exit(0)}
app.setAppUserModelId('com.glassload.app');
const ICON=path.join(__dirname,'icon.png');let win,tray,eng,quitting=false,prefs={tray:true,boot:false,clip:true};
const PF=()=>path.join(app.getPath('userData'),'prefs.json'),savePf=()=>{try{fs.writeFileSync(PF(),JSON.stringify(prefs))}catch(e){}};
try{Object.assign(prefs,JSON.parse(fs.readFileSync(PF(),'utf8')))}catch(e){}
const boot=()=>{try{app.setLoginItemSettings({openAtLogin:!!prefs.boot,args:['--hidden']})}catch(e){}};
const show=()=>{if(!win)return;win.show();win.restore();win.focus()};
const ffm=()=>null;
const wanted=t=>/\.(zip|rar|7z|tar|gz|bz2|xz|exe|msi|iso|dmg|apk|pkg|deb|mp4|mkv|avi|mov|webm|mp3|flac|wav|m4a|ogg|pdf|bin|img)(\?|#|$)/i.test(t)||/youtu\.?be/i.test(t);
const addLink=u=>/youtu\.?be/i.test(u)?eng.add([u],'yt',{fmt:'mp4',q:'1080'}):eng.add([u]);
app.on('second-instance',show);
app.on('before-quit',()=>{quitting=true});
app.on('window-all-closed',()=>{if(!prefs.tray)app.quit()});
app.whenReady().then(async()=>{
 Menu.setApplicationMenu(null);
 eng=require('./engine')({dataDir:app.getPath('userData'),uiDir:path.join(__dirname,'ui'),ffmpeg:ffm(),
  onDone:d=>{const n=new Notification({title:'Download complete',body:d.name||d.url});n.on('click',()=>{try{shell.showItemInFolder(path.join(d.dir,d.name))}catch(e){}});n.show()}});
 const port=await eng.start(),URL_=`http://127.0.0.1:${port}/`;
 win=new BrowserWindow({width:1440,height:880,minWidth:1100,minHeight:700,frame:false,backgroundColor:'#080a12',show:false,icon:ICON,title:'Glassload',
  webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false}});
 win.loadURL(URL_+(process.env.GLASSLOAD_NOGL?'?nogl':''));
 win.once('ready-to-show',()=>{if(!process.argv.includes('--hidden'))win.show()});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 win.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith(URL_))e.preventDefault()});
 win.on('close',e=>{if(!quitting&&prefs.tray){e.preventDefault();win.hide()}});
 tray=new Tray(nativeImage.createFromPath(ICON).resize({width:16,height:16}));tray.setToolTip('Glassload');tray.on('click',show);
 tray.setContextMenu(Menu.buildFromTemplate([{label:'Open Glassload',click:show},{label:'Pause all',click:()=>eng.pauseAll()},{label:'Resume all',click:()=>eng.resumeAll()},{type:'separator'},{label:'Quit',click:()=>{quitting=true;app.quit()}}]));
 boot();
 ipcMain.on('win',(_,a)=>{if(a=='min')win.minimize();else if(a=='max')win.isMaximized()?win.unmaximize():win.maximize();else if(a=='close')win.close()});
 ipcMain.handle('pickDir',async()=>{const r=await dialog.showOpenDialog(win,{properties:['openDirectory','createDirectory']});return r.canceled?null:r.filePaths[0]});
 ipcMain.on('open',(_,d,n)=>shell.openPath(path.join(d,n)));ipcMain.on('show',(_,d,n)=>shell.showItemInFolder(path.join(d,n)));
 ipcMain.handle('prefs:get',()=>prefs);ipcMain.handle('prefs:set',(_,p)=>{Object.assign(prefs,{tray:!!p.tray,boot:!!p.boot,clip:!!p.clip});savePf();boot();return prefs});
 let last=clipboard.readText();
 setInterval(()=>{if(!prefs.clip)return;const t=clipboard.readText().trim();if(t===last)return;last=t;if(!/^https?:\/\/\S+$/.test(t)||!wanted(t))return;
  if(win.isVisible()&&!win.isMinimized())win.webContents.send('link',t);
  else{const n=new Notification({title:'Link copied',body:t.slice(0,90)+'\nClick to download'});n.on('click',()=>{addLink(t);show()});n.show()}},1000);
});
