// AgentRouter 客户端标识改写 (Surge http-request)
// AgentRouter 只放行编程客户端: 非白名单客户端的 API 请求会被拒
// (unauthorized client detected)。实测放行组合 (2026-12-08, VM curl 验证):
//   User-Agent: claude-cli/2.0.0 (external, cli) + 请求头 x-app: cli
// 本脚本把发往 agentrouter.org/v1/ 的请求头改成这组标识,
// 让 Minis 等本地客户端也能通过校验。只改这两个头, 其余原样透传。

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
  console.log("[ar-ua] error: " + e);
  $done({});
}
