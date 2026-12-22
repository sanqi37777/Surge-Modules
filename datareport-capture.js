// 美团安全数据 dataReport 捕获 v3：请求原样放行，不拦截不改。
// 原始包只留最近 2 包（datareport_capture）；另存一份轻量摘要（datareport_summary，留 500 条）
// 供攒包分析路口事件：只记时间/均速/最高速/摸屏/路口事件/头盔识别结论，
// 不存照片、不存 token/cookie、不存完整轨迹坐标流水。
const KEY = 'datareport_capture';
const SKEY = 'datareport_summary';
const MAX_STORE = 1500000;

let log = [];
try { log = JSON.parse($persistentStore.read(KEY) || '[]'); } catch (e) {}
// 本地键若被写成非数组（旧版本/手工改过），push 会抛异常导致 $done 不执行、请求卡住。
if (!Array.isArray(log)) log = [];
let summary = [];
try { summary = JSON.parse($persistentStore.read(SKEY) || '[]'); } catch (e) {}
if (!Array.isArray(summary)) summary = [];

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

// 摘要提取（失败不影响放行）
let notifyText = '';
try {
  const parts = body.split('&');
  let evRaw = '';
  for (const p of parts) {
    if (p.indexOf('eventData=') === 0) { evRaw = p.slice(10); break; }
  }
  if (evRaw) {
    try { evRaw = decodeURIComponent(evRaw); } catch (e) {}
    const ev = JSON.parse(evRaw);
    const events = (ev && ev.data) || [];
    for (const e of events) {
      const c = (e && e.content) || {};
      const entry = { t: new Date().toISOString(), eventTime: e.eventTime || '', len: body.length };
      if (c.collectImage !== undefined || c.appRecognizeImageResult !== undefined) {
        entry.type = 'helmet';
        entry.sceneType = c.sceneType;
        try {
          const rec = JSON.parse(c.appRecognizeImageResult || '[]');
          const r0 = Array.isArray(rec) ? rec[0] : rec;
          if (r0) {
            entry.hasHelmet = r0.hasHelmet;
            entry.confidence = r0.confidence;
            entry.isEquipValid = r0.isEquipValid;
          }
        } catch (e2) {}
        notifyText = '头盔抽检包';
      } else if (c.coordinates !== undefined || c.junctionEvents !== undefined) {
        entry.type = 'trajectory';
        entry.beginTime = c.beginTime;
        entry.endTime = c.endTime;
        entry.timeSlice = c.timeSlice;
        entry.avgSpeed = typeof c.avgSpeed === 'number' ? Math.round(c.avgSpeed * 10) / 10 : c.avgSpeed;
        entry.touchScreenCnt = c.touchScreenCnt;
        entry.coordCount = Array.isArray(c.coordinates) ? c.coordinates.length : 0;
        entry.junction = (Array.isArray(c.junctionEvents) ? c.junctionEvents : []).map(function (j) {
          return { id: j.junctionId, action: j.action, ts: j.timestamp, lng: j.lng, lat: j.lat };
        });
        try {
          const detail = JSON.parse(c.detail || '{}');
          if (Array.isArray(detail.speedList) && detail.speedList.length) {
            entry.speedMax = Math.round(Math.max.apply(null, detail.speedList) * 10) / 10;
            entry.speedMin = Math.round(Math.min.apply(null, detail.speedList) * 10) / 10;
          }
          entry.coordMatch = detail.coordMatch;
        } catch (e3) {}
        if (entry.junction.length) {
          notifyText = '路口事件 action=' + entry.junction.map(function (j) { return j.action; }).join(',');
        }
      } else {
        entry.type = 'other';
        entry.keys = Object.keys(c);
      }
      summary.push(entry);
    }
    if (summary.length > 500) summary = summary.slice(-500);
    $persistentStore.write(JSON.stringify(summary), SKEY);
  }
} catch (e) {}

// 大哥要求长期挂着不弹通知：只静默记录摘要，不打扰跑单
$done({});
