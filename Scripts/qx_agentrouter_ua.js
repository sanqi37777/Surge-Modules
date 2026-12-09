// AgentRouter 客户端标识改写 (Quantumult X script-request-header)
// 移植自 Surge 版 agentrouter_ua.js
// AgentRouter 只放行编程客户端: 非白名单客户端的 API 请求会被拒 (unauthorized client detected)。
// 实测放行组合 (2026-12-08, VM curl 验证): User-Agent: claude-cli/2.0.0 (external, cli) + 请求头 x-app: cli
// 本脚本把发往 agentrouter.org/v1/ 的请求头改成这组标识。只改这两个头, 其余原样透传。
// QX 适配: script-request-header 用 $done({headers}) 整体替换请求头 (与 Surge 语义一致)。

try {
  var src = $request.headers || {};
  var out = {};
  for (var k in src) {
    var lk = String(k).toLowerCase();
    if (lk === "user-agent" || lk === "x-app") continue;
    out[k] = src[k];
  }
  out["User-Agent"] = "claude-cli/2.0.0 (external, cli)";
  out["x-app"] = "cli";
  $done({ headers: out });
} catch (e) {
  console.log("[ar-ua-qx] error: " + e);
  $done({});
}
