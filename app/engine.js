'use strict';
// Glassload engine: multi-part downloads, resume, queue, scheduler, speed limit, shutdown, yt-dlp, music library
const http=require('http'),https=require('https'),fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const UA='Mozilla/5.0 Glassload',AUD=['.mp3','.m4a','.ogg','.wav','.flac','.aac','.opus'];
module.exports=function(o){
const F=path.join(o.dataDir,'data.json');
const S={dir:path.join(os.homedir(),'Downloads','Glassload'),parts:8,limit:0,concurrent:3,shutdown:false};let D={};const X={},PR={},PB={};
try{const j=JSON.parse(fs.readFileSync(F,'utf8'));Object.assign(S,j.S);D=j.D;for(const d of Object.values(D))if(d.status=='downloading')d.status='paused'}catch(e){}
function writeJson(file,value){
 fs.mkdirSync(o.dataDir,{recursive:true});
 const temporary=file+'.tmp';
 fs.writeFileSync(temporary,JSON.stringify(value));
 fs.renameSync(temporary,file);
}
const KVF=path.join(o.dataDir,'kv.json');let KV={};try{KV=JSON.parse(fs.readFileSync(KVF,'utf8'))}catch(x){}let kvT;const kvSave=()=>{clearTimeout(kvT);kvT=setTimeout(()=>{try{writeJson(KVF,KV)}catch(x){}},150)};
const save=()=>{try{writeJson(F,{S,D})}catch(e){}};
const mdir=()=>{const p=path.join(S.dir,'Music');fs.mkdirSync(p,{recursive:true});return p};
let nt=Date.now();const lim=n=>{const l=S.limit*1024;if(!l)return 0;nt=Math.max(nt,Date.now())+n/l*1000;return Math.max(0,nt-Date.now())};
const get=(u,h,r=8)=>new Promise((ok,no)=>{const m=u.startsWith('https')?https:http;const q=m.get(u,{headers:{'User-Agent':UA,...h}},res=>{
 if([301,302,303,307,308].includes(res.statusCode)&&res.headers.location&&r){res.resume();return get(new URL(res.headers.location,u).href,h,r-1).then(ok,no)}ok(res)});
 q.on('error',no);q.setTimeout(30000,()=>q.destroy(new Error('timeout')))});
const clean=n=>(n.replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').slice(0,180))||'file';
function fname(res,url){const m=/filename\*?=(?:UTF-8'')?"?([^";]+)/i.exec(res.headers['content-disposition']||'');let n;try{n=m?decodeURIComponent(m[1]):decodeURIComponent(path.basename(new URL(url).pathname))}catch(e){n=path.basename(new URL(url).pathname)}return clean(n)}
function uniq(dir,n){let x=n,i=1;const e=path.extname(n),b=path.basename(n,e);while(fs.existsSync(path.join(dir,x)))x=`${b} (${i++})${e}`;return x}
async function probe(d){const r=await get(d.url,{Range:'bytes=0-0'});if(r.statusCode>=400){r.resume();throw new Error('HTTP '+r.statusCode)}
 const cr=r.headers['content-range'];d.rng=r.statusCode==206&&!!cr;d.size=(cr?+cr.split('/').pop():+(r.headers['content-length']||0))||0;
 fs.mkdirSync(d.dir,{recursive:true});d.name=d.name||uniq(d.dir,fname(r,d.url));r.destroy();d.n=d.rng&&d.size>1<<20?Math.max(1,S.parts):1;d.probed=1}
function part(id,k,a,b,fn){return new Promise(res=>{const d=D[id],p=`${fn}.part${k}`;try{
 if(!d.rng&&fs.existsSync(p))fs.unlinkSync(p);const have=fs.existsSync(p)?fs.statSync(p).size:0;PB[id][k]=have;if(b>=0&&a+have>b)return res();
 const h={};if(d.rng&&b>=0)h.Range=`bytes=${a+have}-${b}`;
 get(d.url,h).then(r=>{if(r.statusCode>=400){d.err='HTTP '+r.statusCode;r.resume();return res()}const ws=fs.createWriteStream(p,{flags:'a'});let e=0;const fin=()=>{if(!e++)ws.end(()=>res())};
  r.on('data',c=>{ws.write(c);PB[id][k]+=c.length;const w=lim(c.length);if(w>4){r.pause();setTimeout(()=>r.resume(),w)}if(X[id])r.destroy()});
  r.on('end',fin);r.on('close',fin);r.on('error',x=>{d.err=x.message;fin()})}).catch(x=>{d.err=x.message;res()})}catch(x){d.err=x.message;res()}})}
const merge=(fn,n)=>new Promise((ok,no)=>{const o2=fs.createWriteStream(fn);let k=0;const nx=()=>{if(k>=n)return o2.end(ok);const p=`${fn}.part${k}`,i=fs.createReadStream(p);i.pipe(o2,{end:false});i.on('end',()=>{fs.unlinkSync(p);k++;nx()});i.on('error',no)};nx()});
async function run(id){const d=D[id];X[id]=false;d.err='';let iv;try{
 if(d.kind=='yt')return await yt(id);if(!d.probed)await probe(d);fs.mkdirSync(d.dir,{recursive:true});
 const fn=path.join(d.dir,d.name),n=d.n,sz=d.size,q=Math.floor(sz/n);const rg=sz?Array.from({length:n},(_,k)=>[k*q,k==n-1?sz-1:(k+1)*q-1]):[[0,-1]];PB[id]=rg.map(()=>0);
 let last=0,lt=Date.now();iv=setInterval(()=>{const dn=PB[id].reduce((a,b)=>a+b,0),t=Date.now(),dt=(t-lt)/1000;if(dt>0)d.speed=Math.max(0,(dn-last)/dt);last=dn;lt=t;d.done=dn},500);
 await Promise.all(rg.map((r,k)=>part(id,k,r[0],r[1],fn)));clearInterval(iv);d.speed=0;
 if(X[id]){d.status='paused';return}if(d.err)throw new Error(d.err);
 await merge(fn,rg.length);d.done=d.size||PB[id].reduce((a,b)=>a+b,0);d.status='complete';o.onDone&&o.onDone(d)
}catch(e){clearInterval(iv);d.speed=0;d.status=X[id]?'paused':'error';if(!X[id])d.err=e.message}finally{save()}}
const dl=(u,f)=>new Promise((ok,no)=>get(u,{}).then(r=>{if(r.statusCode!=200){r.resume();return no(new Error('HTTP '+r.statusCode))}const ws=fs.createWriteStream(f);r.on('error',no);ws.on('error',no);r.setTimeout(30000,()=>r.destroy(new Error('timeout')));r.pipe(ws);ws.on('finish',()=>ok())}).catch(no));
let ytP;const ytdlp=()=>ytP||(ytP=(async()=>{const w=process.platform=='win32',f=path.join(o.dataDir,'bin',w?'yt-dlp.exe':'yt-dlp');if(fs.existsSync(f)&&fs.statSync(f).size>1e6)return f;fs.mkdirSync(path.dirname(f),{recursive:true});
 let last;for(let t=0;t<3;t++){try{await dl('https://github.com/yt-dlp/yt-dlp/releases/latest/download/'+(w?'yt-dlp.exe':'yt-dlp'),f+'.tmp');fs.renameSync(f+'.tmp',f);fs.chmodSync(f,0o755);return f}catch(er){last=er;await new Promise(r=>setTimeout(r,1500))}}
 ytP=null;throw new Error('Could not download yt-dlp: '+(last&&last.message))})());
const zlib=require('zlib');
const dlGz=(u,f)=>new Promise((ok,no)=>get(u,{}).then(r=>{if(r.statusCode!=200){r.resume();return no(new Error('HTTP '+r.statusCode))}const ws=fs.createWriteStream(f),gz=zlib.createGunzip();r.on('error',no);gz.on('error',no);ws.on('error',no);r.setTimeout(30000,()=>r.destroy(new Error('timeout')));r.pipe(gz).pipe(ws);ws.on('finish',()=>ok())}).catch(no));
let ffP;const ffmpegBin=()=>ffP||(ffP=(async()=>{if(o.ffmpeg&&fs.existsSync(o.ffmpeg))return o.ffmpeg;const w=process.platform=='win32',f=path.join(o.dataDir,'bin',w?'ffmpeg.exe':'ffmpeg');if(fs.existsSync(f)&&fs.statSync(f).size>1e6)return f;fs.mkdirSync(path.dirname(f),{recursive:true});
 let last;for(let t=0;t<3;t++){try{await dlGz(`https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/ffmpeg-${process.platform}-${process.arch}.gz`,f+'.tmp');fs.renameSync(f+'.tmp',f);fs.chmodSync(f,0o755);return f}catch(er){last=er;await new Promise(r=>setTimeout(r,1500))}}
 ffP=null;throw new Error('Could not download ffmpeg: '+(last&&last.message))})());
async function yt(id){const d=D[id];d.name='Preparing YouTube engine…';const bin=await ytdlp();let ff=null;try{ff=await ffmpegBin()}catch(er){}d.name='';fs.mkdirSync(d.dir,{recursive:true});
 const a=['--newline','--no-playlist','-o',path.join(d.dir,'%(title)s.%(ext)s')];if(ff)a.push('--ffmpeg-location',ff);
 a.push(...(d.fmt=='mp3'?['-x','--audio-format','mp3']:['-f',`bv*[height<=${+d.q||1080}]+ba/b`,'--merge-output-format','mp4']),d.url);
 await new Promise(ok=>{const p=PR[id]=cp.spawn(bin,a,{windowsHide:true});let buf='',er='';p.stdout.on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i);buf=buf.slice(i+1);let m=/(\d+(?:\.\d+)?)%/.exec(l);if(m)d.pct=+m[1];m=/Destination: (.+)/.exec(l);if(m)d.name=path.basename(m[1].trim())}});
  p.stderr.on('data',c=>{er=(er+c).slice(-300)});p.on('error',e=>{d.status='error';d.err=e.message;ok()});
  p.on('close',c=>{if(d.status=='error')return ok();d.status=X[id]?'paused':c==0?'complete':'error';d.err=d.status=='error'?((er.split('\n').filter(l=>/ERROR/.test(l)).pop()||er.split('\n').filter(Boolean).pop()||'yt-dlp failed').replace(/^.*?ERROR:\s*(\[[^\]]*\]\s*[\w-]*:\s*)?/,'').slice(0,160)):'';ok()})});
 if(d.status=='complete')o.onDone&&o.onDone(d)}
const crypto=require('crypto');
function add(urls,kind='file',j={}){const ids=[];for(const u of urls){if(!u||!u.trim())continue;const id=crypto.randomBytes(4).toString('hex');
 D[id]={id,url:u.trim(),kind,fmt:j.fmt||'',q:j.q||'1080',name:'',size:0,done:0,speed:0,pct:0,rng:false,err:'',dir:kind=='music'?mdir():kind=='yt'?path.join(S.dir,'YouTube'):S.dir,at:j.at||0,status:j.at?'scheduled':j.hold?'paused':'queued'};ids.push(id)}save();return ids}
function act(id,a){const d=D[id];if(!d)return;if(a=='pause'||a=='delete'){X[id]=true;if(PR[id]&&!PR[id].killed)PR[id].kill();if(['queued','scheduled'].includes(d.status))d.status='paused'}
 if(a=='resume')d.status='queued';if(a=='delete'){delete D[id];setTimeout(()=>{try{for(const f of fs.readdirSync(d.dir))if(d.name&&f.startsWith(d.name+'.part'))fs.unlinkSync(path.join(d.dir,f))}catch(e){}},700)}save()}
setInterval(()=>{const now=Date.now()/1e3,V=Object.values(D);for(const d of V)if(d.status=='scheduled'&&d.at<=now)d.status='queued';
 let act=V.filter(d=>d.status=='downloading').length;for(const d of V)if(d.status=='queued'&&act<S.concurrent){d.status='downloading';act++;run(d.id)}save();
 if(S.shutdown&&!act&&V.some(d=>d.status=='complete')&&!V.some(d=>['queued','scheduled'].includes(d.status))){S.shutdown=false;save();cp.exec(process.platform=='win32'?'shutdown /s /t 60':'shutdown -h +1')}},2000);
const srv=http.createServer((q,s)=>{const u=new URL(q.url,'http://x'),p=u.pathname,J=(x,c=200)=>{s.writeHead(c,{'Content-Type':'application/json'});s.end(JSON.stringify(x))};
 if(!/^127\.0\.0\.1:\d+$/.test(q.headers.host||''))return J({},403);
 if(q.method=='GET'){
  if(p=='/api/state')return J({S,D:Object.values(D)});
  if(p=='/api/kv')return J(KV);
  if(p=='/api/music'){
   try{return J(fs.readdirSync(mdir()).filter(f=>AUD.includes(path.extname(f).toLowerCase())).sort())}
   catch(e){return J({error:'Could not read the music library'},500)}
  }
  if(p.startsWith('/media/')){const f=path.join(mdir(),path.basename(decodeURIComponent(p.slice(7))));if(!fs.existsSync(f))return J({},404);const z=fs.statSync(f).size;let a=0,b=z-1,c=200;const m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');if(m){a=+m[1];b=m[2]?+m[2]:z-1;c=206}
   const h={'Content-Type':{'.mp3':'audio/mpeg','.m4a':'audio/mp4','.ogg':'audio/ogg','.wav':'audio/wav','.flac':'audio/flac','.aac':'audio/aac','.opus':'audio/ogg'}[path.extname(f).toLowerCase()]||'audio/mpeg','Accept-Ranges':'bytes','Content-Length':b-a+1};if(c==206)h['Content-Range']=`bytes ${a}-${b}/${z}`;s.writeHead(c,h);return fs.createReadStream(f,{start:a,end:b}).pipe(s)}
  {const rel=p=='/'?'index.html':decodeURIComponent(p.slice(1)),f=path.normalize(path.join(o.uiDir,rel));if(!f.startsWith(path.normalize(o.uiDir+path.sep)))return J({},403);
  const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.css':'text/css','.txt':'text/plain'};
  return fs.readFile(f,(er,b)=>{s.writeHead(er?404:200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});s.end(b)})}}
 if(q.method!='POST'||!q.headers['x-gl'])return J({},403);const ch=[];q.on('data',c=>ch.push(c));q.on('end',()=>{const b=Buffer.concat(ch);
  try{if(p=='/api/upload'){fs.writeFileSync(path.join(mdir(),path.basename(u.searchParams.get('name')||'x')),b);return J({})}
  const j=JSON.parse(b.toString()||'{}');
  if(p=='/api/kv'){if(typeof j.k=='string'&&j.k.length<40&&typeof j.v=='string'&&j.v.length<9e6){KV[j.k]=j.v;kvSave()}}else if(p=='/api/add')add(j.urls||[],j.kind,j);else if(p=='/api/act')act(j.id,j.act);
  else if(p=='/api/settings'){for(const[k,v]of Object.entries(j)){if(['parts','limit','concurrent'].includes(k))S[k]=Math.max(0,parseInt(v)||0);else if(k=='shutdown')S[k]=!!v;else if(k=='dir'&&v)S[k]=v}}
  save();J({})}catch(e){J({error:e.message},500)}})});
return{start:(pref=47321)=>new Promise(ok=>{const t=p=>{const f=er=>{if(er.code=='EADDRINUSE'&&p)t(0)};srv.once('error',f);srv.listen(p,'127.0.0.1',()=>{srv.off('error',f);ok(srv.address().port)})};t(pref)}),stop:()=>srv.close(),add,act,state:()=>({S,D}),
 pauseAll:()=>Object.values(D).filter(d=>['downloading','queued'].includes(d.status)).forEach(d=>act(d.id,'pause')),resumeAll:()=>Object.values(D).filter(d=>['paused','error'].includes(d.status)).forEach(d=>act(d.id,'resume'))}};
