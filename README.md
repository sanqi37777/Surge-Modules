# Surge-Modules

个人模块与自动化脚本（Surge / Loon 两套并存）。

## 目录结构

| 目录 | 内容 |
|---|---|
| `Surge/` | Surge 模块（.sgmodule） |
| `Loon/` | Loon 插件（.plugin），安装说明见 `Loon/README.md` |
| `Scripts/` | 两套共用的脚本（.js）及 QX 探针片段 |

## Surge 模块安装链接

| 模块 | 链接 |
|---|---|
| 春风摩托 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Surge/CFMOTO.sgmodule |
| IQOO社区 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Surge/IQOO%E7%A4%BE%E5%8C%BA%E4%BB%BB%E5%8A%A1.sgmodule |
| Rokid | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Surge/Rokid.sgmodule |
| 彩云天气 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Surge/caiyun.sgmodule |
| 网盘追剧直连 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Surge/PanVod.sgmodule |
| 美团去广告 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Surge/meituan-adblock.sgmodule |
| 蜂鸟探针 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Surge/fengniao.sgmodule |
| 中国移动自动签到（全功能） | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Surge/cmcc_auto.sgmodule |

### 中国移动自动签到（全功能）

签到 + 累计/连签领奖、AI豆任务与兑换、周三充值日拼图/秒杀、评价有礼、AI豆苗养成记、假期限时秒杀、流量余量提醒、话费余额、辽宁充值领券。

凭证不用手填：装好模块后**打开一次中国移动 App 的签到页**，模块里的 `http-request` 脚本会捕获 `autoLogin` 请求、解密后存进 Surge 本地存储，收到「凭证已自动导入」通知即可用。模板约 30 天到期（或在 App 内重新登录后失效），届时再打开一次签到页刷新。

需要 MITM：`client.app.coc.10086.cn`、`clientaccess.10086.cn`（模块里已 `%APPEND%`）。与 `Surge/cmcc_checkin.sgmodule` 二选一，别同时开两套定时任务。

## Loon 插件安装链接

安装说明、凭证重抓步骤、定时表见 `Loon/README.md`。一个模块只能在一边跑：先停用 Surge 里对应的模块，再启用 Loon 插件，不要两边同时开。

| 插件 | 链接 |
|---|---|
| 中国移动自动签到 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/cmcc_checkin.plugin |
| 中国联通首页签到 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/unicom_checkin.plugin |
| 蜂鸟众包自动签到 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/fengniao_checkin.plugin |
| 蜂鸟商城话费红包抢购 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/fengniao_mall_rush.plugin |
| PingMe 签到 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/pingme.plugin |
| IQOO社区签到 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/IQOO%E7%A4%BE%E5%8C%BA%E4%BB%BB%E5%8A%A1.plugin |
| 春风摩托每日任务 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/CFMOTO.plugin |
| Rokid每日任务 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/Rokid.plugin |
| 百度贴吧签到 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/%E7%99%BE%E5%BA%A6%E8%B4%B4%E5%90%A7%E7%AD%BE%E5%88%B0.plugin |
| 彩云天气去广告 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/caiyun.plugin |
| 美团App去广告 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/meituan-adblock.plugin |
| 网盘追剧 & 玩偶资源站直连 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/PanVod.plugin |
| Emby 公益服直连 | https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/emby-direct.plugin |

Loon 主配置（全自动版）：https://raw.githubusercontent.com/sanqi37777/Surge-Modules/main/Loon/sanqi-loon-20261106.conf
