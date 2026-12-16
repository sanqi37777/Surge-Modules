const KEY='s3plus_watch_log';
let log=[];
try{log=JSON.parse($persistentStore.read(KEY)||'[]')}catch(e){}
const h=$request.headers||{};
const isPost=$request.method!=='GET'&&$request.method!=='HEAD';
const entry={t:new Date().toISOString(),method:$request.method,url:$request.url,headers:h,bodyLen:($request.body?String($request.body).length:0),bodyHead:($request.body?String($request.body).slice(0,200):'')};
log.push(entry);
if(log.length>100)log=log.slice(-100);
$persistentStore.write(JSON.stringify(log),KEY);
if(isPost)$notification.post('美团上传请求','疑似录音/文件上传',entry.method+' '+entry.url.slice(0,120));
$done({});
