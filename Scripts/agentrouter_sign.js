// AgentRouter 每日签到 (Surge cron)
// 机制 (官方 FAQ + 签到脚本仓库实测): 本站没有独立签到接口,
// 「退出后重新登录」本身就是签到, 登录成功当日发 $25 Credit。
// 本脚本每天用抓取脚本存下的账密调一次 POST /api/user/login,
// 读响应中的 checked_in 与 quota 汇报结果。
// 账密由 agentrouter_capture.js 抓包存入 $persistentStore (key: ar_cred)。
// 额度换算: 500000 quota = $1。
// 域名回退 (2026-12-08 排障后加入): 主域名 agentrouter.org 在用户网络下
// 走 DIRECT 时连接超时 (实测 DNS 解析到的地址直连不通), 备用域名
// ps.air-outer.com 同一后端且直连可达。故主域名请求失败/响应不可解析时,
// 自动改用备用域名重试一次。

var STORE_KEY = "ar_cred";
var LOGIN_URLS = [
  "https://agentrouter.org/api/user/login",
  "https://ps.air-outer.com/api/user/login",
];
var QUOTA_PER_DOLLAR = 500000;

function notify(subtitle, body) {
  $notification.post("AgentRouter 签到", subtitle, body);
}

function fail(msg) {
  notify("签到失败 ❌", msg);
  $done();
}

function money(quota) {
  return "$" + (Number(quota || 0) / QUOTA_PER_DOLLAR).toFixed(2);
}

function attempt(idx, cred) {
  var url = LOGIN_URLS[idx];
  var hasNext = idx + 1 < LOGIN_URLS.length;
  $httpClient.post(
    {
      url: url,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Mobile/15E148 Safari/604.1",
      },
      body: JSON.stringify({ username: cred.username, password: cred.password }),
      timeout: 30,
    },
    function (error, response, data) {
      if (error) {
        if (hasNext) {
          console.log("[ar-sign] " + url + " 请求失败 (" + error + "), 回退备用域名");
          attempt(idx + 1, cred);
        } else {
          fail("登录请求失败: " + error + "。请检查网络/Surge 状态后重试。");
        }
        return;
      }
      var res = null;
      try { res = JSON.parse(data || ""); } catch (e) {}
      if (!res) {
        // 只有主域名真正不可用(网络错误或服务端 5xx/408/429)才把账密投递到备用域名;
        // HTTP 200 但响应非 JSON(如被劫持/拦成页面)不再重发账密, 直接报失败。
        var st = response && response.status;
        if (hasNext && (st >= 500 || st === 408 || st === 429)) {
          console.log("[ar-sign] " + url + " 响应不可用 (HTTP " + st + "), 回退备用域名");
          attempt(idx + 1, cred);
          return;
        }
        fail("登录响应无法解析 (HTTP " + st + "), 可能被站点拦截, 稍后再试。");
        return;
      }
      if (!res.success) {
        fail("登录被拒绝: " + (res.message || "未知错误") + "。若已改密码, 请手动重新登录一次刷新账密。");
        return;
      }
      var u = res.data || {};
      var bal = money(u.quota);
      var via = idx > 0 ? " (经备用域名)" : "";
      if (u.checked_in) {
        notify("签到成功 ✅ +$25", "今日登录签到完成, 当前余额 " + bal + "。" + via);
      } else {
        notify("今日已签到", "本次登录未重复发奖 (同一天只算一次), 当前余额 " + bal + "。" + via);
      }
      $done();
    }
  );
}

var raw = $persistentStore.read(STORE_KEY);
if (!raw) {
  fail("还没抓到账密。请在 Safari 打开 agentrouter.org, 退出后用邮箱 + 密码手动登录一次, 模块抓到账密后即可自动签到。");
} else {
  var cred = null;
  try { cred = JSON.parse(raw); } catch (e) {}
  if (!cred || !cred.username || !cred.password) {
    fail("本地账密数据损坏。请重新用邮箱 + 密码手动登录一次刷新。");
  } else {
    attempt(0, cred);
  }
}
