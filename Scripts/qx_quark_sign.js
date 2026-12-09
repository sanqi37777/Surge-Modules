// 夸克网盘每日签到 (Quantumult X task_local, cron: 5 9 * * *)
// 移植自 Surge 版 quark_sign.js (源: LDP924/auto-checkin 的 quark_sign.py, V2 移动端接口, 无签名算法):
//   1. GET  https://drive-m.quark.cn/1/clouddrive/capacity/growth/info?pr=ucpro&fr=android&kps=..&sign=..&vcode=..
//   2. 若今日未签: POST https://drive-m.quark.cn/1/clouddrive/capacity/growth/sign?<同上参数>, body {"sign_cyclic": true}
// QX 适配: $httpClient -> $task.fetch (Promise), $persistentStore -> $prefs, $notification.post -> $notify
// 凭证由 qx_quark_capture.js 抓包存入 $prefs (key: quark_cred)。凭证无自动续期, 过期只能重新抓包。

var STORE_KEY = "quark_cred";
var BASE = "https://drive-m.quark.cn";

function convertBytes(b) {
  var units = ["B", "KB", "MB", "GB", "TB", "PB"];
  var i = 0;
  var n = Number(b) || 0;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return n.toFixed(2) + " " + units[i];
}

function notify(subtitle, body) {
  $notify("夸克网盘签到", subtitle, body);
}

function buildQs(cred) {
  return "pr=ucpro&fr=android"
    + "&kps=" + encodeURIComponent(cred.kps)
    + "&sign=" + encodeURIComponent(cred.sign)
    + "&vcode=" + encodeURIComponent(cred.vcode);
}

// 返回 Promise<parsed JSON>; 非 200 或解析失败时 reject(Error), 错误信息带响应体片段便于定性
function requestJson(options) {
  var req = {
    url: options.url,
    method: options.method || "GET",
    headers: { "User-Agent": "Mozilla/5.0" }
  };
  if (options.body !== undefined) {
    req.body = JSON.stringify(options.body);
    req.headers["Content-Type"] = "application/json";
  }
  return $task.fetch(req).then(function (response) {
    if (response.statusCode !== 200) {
      throw new Error("HTTP " + response.statusCode + ": " + String(response.body || "").slice(0, 300));
    }
    try { return JSON.parse(response.body); }
    catch (e) { throw new Error("响应不是 JSON: " + String(response.body || "").slice(0, 200)); }
  }, function (reason) {
    throw new Error(String((reason && reason.error) || reason || "网络错误"));
  });
}

function fail(msg) {
  notify("签到失败 ❌", msg);
  $done();
}

function main() {
  var raw = $prefs.valueForKey(STORE_KEY);
  if (!raw) {
    fail("还没有凭证。请先开着 Quantumult X 打开夸克网盘 App, 进入签到领空间/抽奖页面, 让抓取脚本拿到 kps/sign/vcode 后再试。");
    return;
  }
  var cred;
  try { cred = JSON.parse(raw); } catch (e) { cred = null; }
  if (!cred || !cred.kps || !cred.sign || !cred.vcode) {
    fail("本地凭证不完整。请重新打开夸克网盘 App 的签到领空间页面抓一次凭证。");
    return;
  }
  var qs = buildQs(cred);

  requestJson({ url: BASE + "/1/clouddrive/capacity/growth/info?" + qs }).then(function (r) {
    var info = r && r.data;
    if (!info) {
      fail("获取成长信息失败 (返回无 data" + (r && r.message ? ": " + r.message : "") + ")。凭证可能已过期, 请重新抓包。");
      return null;
    }
    var vip = info["88VIP"] ? "88VIP" : "普通用户";
    var total = convertBytes(info.total_capacity);
    var signCap = info.cap_composition ? (info.cap_composition.sign_reward || 0) : 0;
    var cap = info.cap_sign || {};
    var head = vip + "\n💾 总容量 " + total + ", 签到累计 " + convertBytes(signCap);

    if (cap.sign_daily) {
      notify("今日已签到 ✅",
        head + "\n今日奖励 " + convertBytes(cap.sign_daily_reward) + " 已计入容量, 连签 (" + cap.sign_progress + "/" + cap.sign_target + ")");
      $done();
      return null;
    }

    return requestJson({
      method: "POST",
      url: BASE + "/1/clouddrive/capacity/growth/sign?" + qs,
      body: { sign_cyclic: true }
    }).then(function (r2) {
      if (!r2 || !r2.data) {
        fail("签到异常: " + ((r2 && r2.message) || "未知错误"));
        return null;
      }
      var reward = r2.data.sign_daily_reward;
      var body = head + "\n✅ 签到 +" + convertBytes(reward) + ", 连签 (" + ((cap.sign_progress || 0) + 1) + "/" + cap.sign_target + ")";
      // 回读一次最新容量, 让通知里的累计数字是签到后的
      return requestJson({ url: BASE + "/1/clouddrive/capacity/growth/info?" + qs }).then(function (r3) {
        if (r3 && r3.data) {
          var newSignCap = r3.data.cap_composition ? (r3.data.cap_composition.sign_reward || 0) : signCap;
          body = vip + "\n💾 总容量 " + convertBytes(r3.data.total_capacity) + ", 签到累计 " + convertBytes(newSignCap)
            + "\n✅ 本次签到 +" + convertBytes(reward) + ", 连签 (" + ((cap.sign_progress || 0) + 1) + "/" + cap.sign_target + ")";
        }
        notify("签到成功 ✅", body);
        $done();
      }, function () {
        notify("签到成功 ✅", body);
        $done();
      });
    }, function (err2) {
      fail("签到请求失败: " + err2.message + "\n凭证可能已过期, 请重新抓包。");
      return null;
    });
  }, function (err) {
    fail("获取成长信息失败: " + err.message + "\n凭证可能已过期, 请重新打开夸克 App 签到页抓包刷新。");
  });
}

main();
