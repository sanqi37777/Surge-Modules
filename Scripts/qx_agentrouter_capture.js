// AgentRouter 每日签到 - 账密抓取脚本 (Quantumult X script-request-body)
// 移植自 Surge 版 agentrouter_capture.js
// 机制: AgentRouter (New API 系) 没有独立签到接口, 「重新登录」本身即签到,
// 登录成功当日发 $25 Credit。本脚本在用户手动用「邮箱/用户名 + 密码」登录时,
// 把账密存入 $prefs (key: ar_cred), 供 qx_agentrouter_sign.js 每天自动重登。
// 账密只存 QX 本机, 不外发。GitHub OAuth 登录不经过这个接口, 不会被抓到,
// 这是有意的: OAuth 流程无法被脚本复现, 自动化只能走账密登录。
// QX 适配: $persistentStore -> $prefs, $notification.post -> $notify, $done({}) 放行原请求

var STORE_KEY = "ar_cred";

try {
  var body = $request.body || "";
  var data = null;
  try { data = JSON.parse(body); } catch (e) {}
  if (data && data.username && data.password) {
    var cred = { username: String(data.username), password: String(data.password) };
    var oldRaw = $prefs.valueForKey(STORE_KEY);
    var changed = true;
    if (oldRaw) {
      try {
        var old = JSON.parse(oldRaw);
        if (old.username === cred.username && old.password === cred.password) changed = false;
      } catch (e) {}
    }
    $prefs.setValueForKey(JSON.stringify(cred), STORE_KEY);
    if (changed) {
      $notify(
        "AgentRouter 签到",
        "账密已保存 ✅",
        "已抓到登录账密, 之后每天 08:05 自动重新登录签到领 $25。改密码后重新手动登录一次即可刷新。"
      );
      console.log("[ar-capture-qx] credential saved");
    }
  }
} catch (e) {
  console.log("[ar-capture-qx] error: " + e);
}

$done({});
