const KEY='s3plus_watch_log';
let log=[];
try{log=JSON.parse($persistentStore.read(KEY)||'[]')}catch(e){}
const h=$request.headers||{};
const entry={t:new Date().toISOString(),method:$request.method,url:$request.url,headers:h,bodyLen:($request.body?String($request.body).length:0),bodyHead:($request.body?String($request.body).slice(0,200):'')};
log.push(entry);
if(log.length>50)log=log.slice(-50);
$persistentStore.write(JSON.stringify(log),KEY);
$notification.post('s3plus 请求','美团录音上传疑似',entry.method+' '+entry.url.slice(0,120));
$done({});
