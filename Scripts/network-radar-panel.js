// 网络诊断雷达 Panel for Surge (generic script)
// 数据: $httpAPI traffic/active/policy_groups + 出口IP + 常用服务连通性
var SERVICES = [
  ["ChatGPT", "https://chatgpt.com/"],
  ["Claude", "https://claude.ai/"],
  ["Gemini", "https://gemini.google.com/"],
  ["DeepSeek", "https://chat.deepseek.com/"],
  ["YouTube", "https://www.youtube.com/"],
  ["Spotify", "https://open.spotify.com/"],
  ["Telegram", "https://telegram.org/"],
  ["GitHub", "https://github.com/"],
  ["巴哈姆特", "https://ani.gamer.com.tw/"]
];
var GROUPS = ["节点选择", "智能助理", "Muse", "电报信息", "油管视频", "Spotify", "谷歌服务"];

function fmtBytes(n) {
  if (!n) return "0 B";
  var u = ["B", "KB", "MB", "GB", "TB"], i = 0;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return (i === 0 ? n : n.toFixed(n >= 100 ? 0 : 1)) + " " + u[i];
}
function pad(s) { return s < 10 ? "0" + s : "" + s; }

var out = { trafficIn: 0, trafficOut: 0, active: null, groups: {}, exit: null, svc: {}, done: 0 };
var total = 3 + SERVICES.length; // traffic, active, groups+exit counted below
total = 3 + GROUPS.length + SERVICES.length;

var finished=false;
function finish(force) {
  if (finished) return;
  if (!force && ++out.done < total) return;
  finished=true;
  var now = new Date();
  var lines = [];
  lines.push("↓ " + fmtBytes(out.trafficIn) + "   ↑ " + fmtBytes(out.trafficOut) +
    (out.active !== null ? "   活跃 " + out.active : ""));
  if (out.exit) lines.push("出口 " + out.exit);
  var short = { "节点选择": "节点", "智能助理": "AI组", "Muse": "Muse", "电报信息": "电报", "油管视频": "YouTube", "Spotify": "Spotify", "谷歌服务": "谷歌" };
  var g1 = [], g2 = [];
  GROUPS.forEach(function (name, i) {
    if (out.groups[name]) (i < 3 ? g1 : g2).push(short[name] + "→" + out.groups[name]);
  });
  if (g1.length) lines.push(g1.join("  "));
  if (g2.length) lines.push(g2.join("  "));
  var ai = [], media = [];
  SERVICES.forEach(function (s, i) {
    var mark = out.svc[s[0]] === 2 ? "●" : (out.svc[s[0]] === 1 ? "◐" : "○");
    (i < 4 ? ai : media).push(mark + s[0]);
  });
  lines.push("━━━━━━━━━━━━━━");
  lines.push("AI " + ai.join("  "));
  lines.push("常用 " + media.join("  "));
  var okCount = SERVICES.filter(function (s) { return out.svc[s[0]] === 2; }).length;
  $done({
    title: "网络诊断雷达 " + pad(now.getHours()) + ":" + pad(now.getMinutes()) + " · " + okCount + "/" + SERVICES.length,
    content: lines.join("\n"),
    icon: "waveform.path.ecg",
    "icon-color": okCount === SERVICES.length ? "#30D158" : (okCount >= 5 ? "#FF9F0A" : "#FF453A")
  });
}

$httpAPI("GET", "/v1/traffic", null, function (a) {
  try {
    var c = (a && a.connector) || {};
    Object.keys(c).forEach(function (k) {
      out.trafficIn += c[k].in || 0;
      out.trafficOut += c[k].out || 0;
    });
  } catch (e) {}
  finish();
});
$httpAPI("GET", "/v1/requests/active", null, function (a) {
  try { out.active = (a && a.requests) ? a.requests.length : null; } catch (e) {}
  finish();
});
GROUPS.forEach(function (name) {
  $httpAPI("GET", "/v1/policy_groups/select", { group_name: name }, function (a) {
    try { if (a && a.policy) out.groups[name] = a.policy; } catch (e) {}
    finish();
  });
});
$httpClient.get({ url: "https://api.ipquery.io/?format=json", timeout: 8, policy: "节点选择" }, function (err, resp, data) {
  try {
    if (!err && data) {
      var j = JSON.parse(data);
      out.exit = [j.location && j.location.country_code, j.location && j.location.city,
        j.isp && j.isp.asn].filter(Boolean).join(" · ");
    }
  } catch (e) {}
  finish();
});
SERVICES.forEach(function (s) {
  var t0 = Date.now();
  $httpClient.get({ url: s[1], timeout: 8 }, function (err, resp) {
    out.svc[s[0]] = err ? 1 : (resp && resp.status < 500 ? 2 : 0);
    finish();
  });
});

