const KEY='s3plus_watch_log';
let log=[];
try{log=JSON.parse($persistentStore.read(KEY)||'[]')}catch(e){}
const h=$request.headers||{};
const ct=String(h['Content-Type']||h['content-type']||'');
const bodyLen=$request.body?String($request.body).length:0;
const isUpload=($request.method==='POST'||$request.method==='PUT')&&(bodyLen>51200||/multipart|audio|octet-stream/i.test(ct));
const entry={t:new Date().toISOString(),method:$request.method,url:$request.url,ct:ct,bodyLen:bodyLen};
log.push(entry);
if(log.length>100)log=log.slice(-100);
$persistentStore.write(JSON.stringify(log),KEY);
if(isUpload)$notification.post('美团大文件上传','疑似录音',entry.method+' '+Math.round(bodyLen/1024)+'KB '+entry.url.slice(0,100));
$done({});
