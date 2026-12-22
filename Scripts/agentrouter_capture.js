// AgentRouter 每日签到 - 账密抓取脚本 (Surge http-request)
// AgentRouter (New API 系) 的签到方式是「重新登录」: 登录接口
// POST /api/user/login 的响应里带 checked_in 标记, 登录成功即发当日 $25。
// 本脚本在用户手动用「邮箱/用户名 + 密码」登录时, 把账密存入
// $persistentStore (key: ar_cred), 供 agentrouter_sign.js 每天自动重登签到。
// 账密只存本机, 不外发。GitHub OAuth 登录不经过这个接口, 不会被抓到,
// 这是有意的: OAuth 流程无法被脚本复现, 自动化只能走账密登录。

var STORE_KEY = "ar_cred";

try {
  var body = $request.body || "";
  var data = null;
  try { data = JSON.parse(body); } catch (e) {}
  if (data && data.username && data.password) {
    var cred = { username: String(data.username), password: String(data.password) };
    var oldRaw = $persistentStore.read(STORE_KEY);
    var changed = true;
    if (oldRaw) {
      try {
        var old = JSON.parse(oldRaw);
        if (old.username === cred.username && old.password === cred.password) changed = false;
      } catch (e) {}
    }
    $persistentStore.write(JSON.stringify(cred), STORE_KEY);
    if (changed) {
      $notification.post(
        "AgentRouter 签到",
        "账密已保存 ✅",
        "已抓到登录账密, 之后每天 08:05 自动重新登录签到领 $25。改密码后重新手动登录一次即可刷新。"
      );
      // 日志不打印用户名/账密（用户名常为邮箱，与 qx 版保持一致）
      console.log("[ar-capture] credential saved");
    }
  }
} catch (e) {
  console.log("[ar-capture] error: " + e);
}

$done({});
