// 美团录音上传盯梢 v2：只记录+通知，请求原样放行，不拦截。
// 不读 body（模块里也不开 requires-body）：靠 Content-Length 判断大小，
// 避免大文件上传被 max-size 断连，也省内存/电。
const KEY = 's3plus_watch_log';
const THRESHOLD = 51200; // 50KB；录音再短也远超日常小请求，监控日志靠排除名单过滤
const NOISE_HOST = /(peisongappmon|appsec|dreport|logan|catfront|shark)/i;
const NOISE_URL = /(uploadPic|dataReport|queryDyeingIds|uploadImage)/i;

const method = String($request.method || '').toUpperCase();
const url = String($request.url || '');
const host = (url.match(/^https?:\/\/([^\/:?#]+)/i) || [])[1] || '';

const headers = {};
const rawHeaders = $request.headers || {};
for (const k in rawHeaders) headers[String(k).toLowerCase()] = rawHeaders[k];

const contentLength = parseInt(headers['content-length'], 10);
const size = isNaN(contentLength) ? -1 : contentLength;
const contentType = String(headers['content-type'] || '');
const chunked = /chunked/i.test(String(headers['transfer-encoding'] || ''));

const isWrite = method === 'POST' || method === 'PUT';
const isNoise = NOISE_HOST.test(host) || NOISE_URL.test(url);
// s3plus 是对象存储，写入请求哪怕没带 Content-Length（分块上传）也值得记
const candidate = isWrite && !isNoise && (size > THRESHOLD || (chunked && /s3plus/i.test(host)));

if (candidate) {
  let log = [];
  try { log = JSON.parse($persistentStore.read(KEY) || '[]'); } catch (e) {}
  // 本地键若被写成非数组，push 会抛异常导致 $done 不执行、上传请求卡住。
  if (!Array.isArray(log)) log = [];
  const entry = {
    t: new Date().toISOString(),
    method: method,
    url: url,
    ct: contentType,
    bodyLen: size,
    chunked: chunked
  };
  log.push(entry);
  if (log.length > 500) log = log.slice(-500);
  $persistentStore.write(JSON.stringify(log), KEY);
  const sizeText = size >= 0 ? Math.round(size / 1024) + 'KB' : '分块上传大小未知';
  $notification.post('美团大文件上传', '疑似录音', method + ' ' + sizeText + ' ' + url.slice(0, 100));
}

$done({});
