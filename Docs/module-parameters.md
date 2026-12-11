# 春风与 IQOO 模块参数

在 Surge 的模块参数编辑界面修改参数并保存。两个 cron 均引用中文参数，未把时间硬编码到脚本行；沿用原捕获超时（春风 60 秒、IQOO 30 秒）和定时任务超时（360 秒），每日 cron 增加 `wake-system=true`。

## 春风摩托

| 参数 | 默认值 | 用法 |
| --- | --- | --- |
| 定时任务 | `50 4 * * *` | 每日 04:50；可改为其它五段 cron 表达式。 |
| 禁用获取Cookie | `否` | `否` 开启捕获；`是` 跳过捕获。仅控制 `$request` 分支，不清空已存 Cookie，不影响定时任务。 |
| mitm_field | `hostname` | `hostname` 追加本模块解密域名；改为单个 `#` 停止本模块追加。 |

捕获行把中文参数传入 `argument="disable_cookie={{{禁用获取Cookie}}}"`。自托管的 `Scripts/cfmoto-surge.js` 直接包含原作者 Leiyiyan 的脚本，保留作者署名、存储键 `cfmoto_data` 和原任务逻辑；只新增来源说明、参数解析及捕获分支判断，没有下载后执行的加载器。`disable_cookie` 也接受 `true/false`；不填时保持捕获开启。

原模块的两条 Quantumult X `reject-dict` 规则已改为 Surge `[Map Local]`，返回 HTTP 200、`Content-Type: application/json`、正文 `{}`，保留原 URL 匹配范围。

## IQOO 社区

| 参数 | 默认值 | 用法 |
| --- | --- | --- |
| 定时签到 | `55 4 * * *` | 每日 04:55；可编辑 cron，安排在春风之后。 |
| 获取Token开关 | `true` | `false` 跳过捕获并直接结束，不下载上游脚本；定时任务不受影响。 |
| mitm_field | `hostname` | `hostname` 追加本模块解密域名；单个 `#` 停止本模块追加。 |
| 发帖任务 | `true` | 映射到 `$argument` 的 `thread`；`false` 关闭。 |
| 抽奖任务 | `true` | 映射到 `draw`；`false` 关闭。 |
| 评论任务 | `true` | 映射到 `comment`；`false` 关闭；开启时沿用每天一次“666”评论任务。 |
| 浏览文章数量 | `26` | 映射到 `browse_count`；填 1–26。 |

以上默认值保留已确认的实际行为 `thread=true&draw=true&comment=true&browse_count=26`，捕获默认 `capture=true`。模块捕获行传入 `capture={{{获取Token开关}}}`；cron 行传入四个任务参数。现有 `Scripts/iqoo-surge.js` 已正确解析这些参数，本次无需修改。该脚本仍沿用既有上游 Gist 和补丁执行方式，依赖上游锚点可匹配。

## MITM 参数迁移

Surge 的 `{{{参数名}}}` 是文本替换，不能根据“是/否”计算条件。旧中文字段“禁用MITM”没有接线，本次改为新字段 `mitm_field`，避免升级时继续继承旧的“是/否”而生成无效键名：

- 默认 `hostname`：渲染成 `hostname = %APPEND% 域名`。
- 填单个 `#`：渲染成 `# = %APPEND% 域名`，整行是注释。

两个模块始终使用 `%APPEND%`，不会覆盖其他模块或主配置的 hostname 列表。`#` 只取消本模块的域名声明，不会全局禁止该域名被解密；如果别处仍声明同域，解密仍可能发生。若需要停止捕获，应同时关闭本模块的捕获参数。取消春风的解密声明也可能使 HTTPS 广告 Map Local 失效。MITM 功能仍需要 Surge 的全局开关及受信任证书。

升级时检查已保存的参数：Surge 保留的旧值可能覆盖新默认值，尤其是旧定时时间及旧 IQOO 任务值；新字段 mitm_field 不继承旧无效字段。确认春风 `50 4 * * *`，IQOO `55 4 * * *`；需要保持已确认行为时，IQOO 使用 `true/true/true/26`。

## 验证范围

- 两个 JS 均通过 `node --check`。
- Node VM 隔离验证通过 106 项断言：模块默认及编辑后的 cron、MITM 追加/注释渲染、两条空 JSON 映射、春风捕获开关及 cron 分支、IQOO 参数映射和范围限制。
- 春风禁用捕获时，mock 验证网络请求、存储写入及通知均为 0；启用捕获仅写入 mock 账户。禁用捕获下的 cron 验证使用任务入口计数器替代真实任务。
- IQOO 上游脚本仅作为静态测试样本下载，补丁结果只截获并编译；未执行上游代码。关闭捕获时 mock 验证无下载、无存储写入、无通知；任务参数默认及编辑值均进入补丁代码。

未在 Surge 实机导入、执行签到或验证真实任务结果；未运行真实发帖、评论、抽奖、付费或对外消息。本文档只说明这两个模块，本次未修改当前生效的 Surge 配置。
