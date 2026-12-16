// 美团安全数据 dataReport 捕获 v2：只存内容供解析，请求原样放行，不拦截不改。
// v1 的问题：body 只存前 200000 字符（今晚那包 204KB，尾巴会被切掉，JSON 解析不了），
// 且没存 content-type/encoding，拿到手不知道是什么格式。
// v2：存完整 body（上限 150 万字符，远超今晚的包）、只存 ct/ce/cl 三个头
// （不存 cookie/token 类头）、只留最近 2 包，免得 persistentStore 膨胀。
const KEY = 'datareport_capture';
const MAX_STORE = 1500000;

let log = [];
try { log = JSON.parse($persistentStore.read(KEY) || '[]'); } catch (e) {}

const body = $request.body ? String($request.body) : '';
const headers = {};
const rawHeaders = $request.headers || {};
for (const k in rawHeaders) headers[String(k).toLowerCase()] = rawHeaders[k];

log.push({
  t: new Date().toISOString(),
  url: $request.url,
  ct: String(headers['content-type'] || ''),
  ce: String(headers['content-encoding'] || ''),
  cl: String(headers['content-length'] || ''),
  len: body.length,
  truncated: body.length > MAX_STORE,
  body: body.slice(0, MAX_STORE)
});
if (log.length > 2) log = log.slice(-2);
$persistentStore.write(JSON.stringify(log), KEY);
$notification.post('安全数据已捕获', 'dataReport', Math.round(body.length / 1024) + 'KB');
$done({});
