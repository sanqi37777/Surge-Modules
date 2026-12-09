// 什么值得买签到 - 抓包试点脚本 (Quantumult X script-request-body)
// 移植自 Surge 版 smzdm_capture.js (审计依据: ~/workspace/github-scan/smzdm-audit.md)
// 试点目标与 Surge 版一致: 抓一次 App 真实签到请求, 确认
//   1. 签到请求体里带不带 sk 参数  2. 版本号 v 是多少、Cookie 是 App 态还是网页态
//   3. 存下登录 Cookie, 供下一步签到脚本使用
// 凭证只存本机 $prefs (key: smzdm_cred), 不外发; 通知里绝不带 Cookie 明文。
// QX 适配: $persistentStore -> $prefs, $notification.post -> $notify

var STORE_KEY = "smzdm_cred";

function parseForm(body) {
  var out = {};
  if (!body) return out;
  var pairs = String(body).split("&");
  for (var i = 0; i < pairs.length; i++) {
    var eq = pairs[i].indexOf("=");
    if (eq < 0) continue;
    var k = pairs[i].slice(0, eq);
    var v = pairs[i].slice(eq + 1);
    try { v = decodeURIComponent(v.replace(/\+/g, " ")); } catch (e) {}
    out[k] = v;
  }
  return out;
}

try {
  var url = $request.url || "";
  var path = url.split("?")[0];
  var endpoint = path.indexOf("user-api.smzdm.com/") >= 0
    ? path.split("user-api.smzdm.com/")[1]
    : path;
  var params = parseForm($request.body || "");
  var headers = $request.headers || {};
  var cookie = headers["Cookie"] || headers["cookie"] || "";
  var sess = "";
  var sessMatch = cookie.match(/(?:^|;\s*)sess=([^;]+)/);
  if (sessMatch) sess = sessMatch[1];

  var found = {
    cookie: cookie,
    sess: sess,
    has_sk: !!params.sk,
    sk: params.sk || "",
    v: params.v || "",
    f: params.f || "",
    endpoint: endpoint,
    time: Date.now()
  };

  var oldRaw = $prefs.valueForKey(STORE_KEY);
  var old = null;
  try { old = oldRaw ? JSON.parse(oldRaw) : null; } catch (e) {}
  var isFirst = !old;
  var skFlipped = old && (old.has_sk !== found.has_sk);

  $prefs.setValueForKey(JSON.stringify(found), STORE_KEY);

  if (isFirst || skFlipped) {
    var skText = found.has_sk ? "有 sk" : "无 sk";
    var vText = found.v ? ("v=" + found.v) : "v 未见";
    var cookieText = sess ? "Cookie 已存 ✅" : "Cookie 为空 ⚠️";
    $notify(
      "什么值得买签到",
      "抓包成功 ✅",
      cookieText + "；签到请求" + skText + "；" + vText + "。下一步我来写签到脚本，你不用再动。"
    );
    console.log("[smzdm-capture-qx] " + endpoint + " sk=" + (found.has_sk ? "yes" : "no") +
      " v=" + found.v + " sess=" + (sess ? "yes" : "no"));
  } else {
    console.log("[smzdm-capture-qx] 已静默刷新凭证: " + endpoint);
  }
} catch (e) {
  console.log("[smzdm-capture-qx] error: " + e);
}

$done({});
