const KEY='datareport_capture';
let log=[];
try{log=JSON.parse($persistentStore.read(KEY)||'[]')}catch(e){}
const body=$request.body?String($request.body):'';
log.push({t:new Date().toISOString(),url:$request.url,len:body.length,body:body.slice(0,200000)});
if(log.length>5)log=log.slice(-5);
$persistentStore.write(JSON.stringify(log),KEY);
$notification.post('安全数据已捕获','dataReport',Math.round(body.length/1024)+'KB');
$done({});
