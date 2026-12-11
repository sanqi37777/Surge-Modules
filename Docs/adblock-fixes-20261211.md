# 广告合集保守修复（2026-12-11）

基线 main / 6025eae；开始时 git status 干净。本项仅修改 `Surge/blockAds-no-meituan.sgmodule`，新增本文及 `Scripts/adblock/12306.js`；未提交、推送、删除文件或调用 Surge/外部账号。并行任务后来产生的其他文件差异不属于本项。

- `#!raw-url` 指向本仓库 `main/Surge/blockAds-no-meituan.sgmodule`，避免更新覆盖去美团定制。
- MITM 仅加 `%APPEND%`；原 952 个主机名逐项、顺序完全一致。
- 注释 7 条实际 safebrowsing REJECT：Apple proxy/token/后缀、applimg、腾讯，以及 Google 两处重复项。其余广告策略及同段百度/UC规则不改；不能据此声称其他模块也已放行安全浏览。
- 彩云 wrapper `/v1/activity?` 的 1 条远程映射改为 `data-type=text data="{}"`，原正则、200 与 JSON 响应头保持。原 `Keywos/rule/main/mocks/caiyun.json` 及仓库公开页均 404，CDN亦未取回原正文，因此不能证明字节等价。原规则作用于活动接口，同段 api.caiyunapp.com activity 已返回 `{}`；这是依据既有去活动语义的本地空对象替代，客户端效果待实测。合集现行上游已删除 wrapper 这一行，并非改成空 JSON。
- 网易云原 `wyres.js` 404。现行上游六条已改用 `Scripts/wyy/wyy.js`（HTTP 200），静态核对发现 `oe()` 将会员等级改为7、到期时间改为2e12，并在 batch 分支调用。未采用此候选。保留原六条全文并注释；这些净化功能暂不执行，不能称已恢复。旧审查 ready=true 仅证明当时存在缓存。本次未另造替代实现。
- 保留 `12306_enable:true`。原脚本不读取 `$argument`；现接到本仓库参数适配脚本。默认/true保留原三种广告响应，false通过 `$done({})` 原样放行；仅控制该脚本，不删除MITM主机名。

核验：限定路径 git diff --check 通过；raw diff 为19行增加、18行移除（18处原行替换及1条说明）；952主机名逐项比较通过；新增12306脚本语法检查与28组离线对照通过（默认/true三种placement、两种运行环境及false放行）。未连接业务接口，Surge导入、参数开关、彩云显示、安全浏览实际规则归属待用户导入后验证。未改定时、DPI、系统、全局证书或QUIC。

参考：

- https://raw.githubusercontent.com/fmz200/wool_scripts/main/Surge/module/blockAds.module
- https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/wyy/wyy.js
- https://raw.githubusercontent.com/kokoryh/Script/master/js/12306.js
- https://raw.githubusercontent.com/Keywos/rule/main/mocks/caiyun.json
- https://raw.githubusercontent.com/Keywos/rule/main/script/wy/js/wyres.js
- https://manual.nssurge.com/profile/module.html
- https://manual.nssurge.com/http/map-local.html
- https://manual.nssurge.com/scripting/http-request.html

以上远程来源仅用于只读核对，未整体覆盖模块；引用 main 分支内容日后可能变化。

## 整体发布补充核验

后续总体验证又处理：Spotify同源404规则保留注释；声明并接通per_filter_video_thread/logLevel/purifyComment/displayUpList/sponsorBlock，按当前上游分别使用query参数与JSON对象，不再传未定义占位符或数组。默认值按上游现有行为设定。正文规则中crunchyroll的两个含双引号token补单引号包裹，保持其原正则和替换内容；未增加新功能。最终整份公开广告配置通过Surge官方解析器，客户端效果仍需观察。
