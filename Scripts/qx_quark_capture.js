// 夸克网盘签到 - 凭证抓取脚本 (Quantumult X script-request-header)
// 移植自 Surge 版 quark_capture.js (源: LDP924/auto-checkin 的抓包说明)
// QX 适配: $persistentStore -> $prefs, $notification.post -> $notify, $done({}) = 不改请求放行
// 凭证是 URL 查询参数 kps / sign / vcode 三件套, 出现在 drive-m.quark.cn 的 clouddrive 请求里。
// 凭证只存 QX 本地 $prefs, 不外发。注意: QX 的 $prefs 与 Surge 的 $persistentStore 不互通, 需在 QX 里重新抓一次。

var STORE_KEY = "quark_cred";

function parseQuery(url) {
  var out = {};
  var qIndex = url.indexOf("?");
  if (qIndex < 0) return out;
  var qs = url.slice(qIndex + 1).split("#")[0];
  var pairs = qs.split("&");
  for (var i = 0; i < pairs.length; i++) {
    var eq = pairs[i].indexOf("=");
    if (eq < 0) continue;
    var k = pairs[i].slice(0, eq);
    var v = pairs[i].slice(eq + 1);
    try { v = decodeURIComponent(v); } catch (e) {}
    out[k] = v;
  }
  return out;
}

try {
  var params = parseQuery($request.url || "");
  if (params.kps && params.sign && params.vcode) {
    var cred = { kps: params.kps, sign: params.sign, vcode: params.vcode };
    var oldRaw = $prefs.valueForKey(STORE_KEY);
    var isNewIdentity = true;
    if (oldRaw) {
      try {
        var old = JSON.parse(oldRaw);
        // vcode 几乎每个请求都变, 只按 kps (会话身份) 判断新旧, 避免重复通知 (Surge 版实测教训)
        if (old.kps === cred.kps) isNewIdentity = false;
      } catch (e) {}
    }
    $prefs.setValueForKey(JSON.stringify(cred), STORE_KEY);
    if (isNewIdentity) {
      $notify(
        "夸克网盘签到",
        "凭证已抓取 ✅",
        "kps/sign/vcode 已存入本地, 之后每天 09:05 自动签到领空间。凭证失效时重新打开夸克 App 的签到/领空间页面即可刷新。"
      );
      console.log("[quark-capture-qx] credential saved from: " + ($request.url || "").split("?")[0]);
    }
  }
} catch (e) {
  console.log("[quark-capture-qx] error: " + e);
}

$done({});
