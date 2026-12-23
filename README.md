# 百炼 Token Plan 用量小条

一个 DeepSeek Harness Web 的本地小工具：在页面右上角悬浮显示阿里云百炼 Token Plan 的套餐用量。

个人项目，非官方工具，与阿里云/百炼、DeepSeek 官方无关。

## 功能

- 在 DSH Web 右上角显示一个小型胶囊，展示当前消耗最多的配额窗口。
- 点击展开所有配额窗口：已用额度、剩余额度、额度上限（100%）、重置时间、距离重置（剩余天数）、平均每天可用（剩余额度 ÷ 向上取整的距重置天数，不足 1 天按 1 天计；已到期显示“即将重置”，无重置时间显示 `—`）、刷新状态和读取错误。
- 胶囊的 tooltip 与无障碍文本同步显示当前主导窗口的距离重置和平均每天可用。
- 每 30 秒只读轮询本机 `bl usage token-plan --output json`；Host 侧兼容 Windows 与 Linux 的 `bl` 调用。
- 若读取时遇到 `Console session is not logged in or has expired`，Host 侧自动重试一次，触发百炼 CLI 自动续期，避免周期性闪报错。
- 读取失败时保留上一次成功数据，并显示错误标记；不会把失败当成 0。
- 窄屏自动缩成图标和百分比，不占用右侧边栏。
- **折扣时段提示**：北京时间进入 DeepSeek 空闲折扣时段时，胶囊变成与百炼网页折扣标签相同的浅绿色（底色 `#DCFCE7`、文字/图标 `#016630`）。

## 折扣颜色规则

以百炼 Token Plan 个人版官方页面 2026-12-18 的规则为准：

- **DeepSeek 指定模型空闲时段 5 折**：
  - 工作日 9:00–12:00、14:00–18:00 是高峰；
  - 工作日 00:00–09:00、12:00–14:00、18:00–24:00 是空闲时段；
  - 周末（含调休补班的周末）及中国法定节假日全天是空闲时段。
- **Qwen3.8 Max / Qwen3.8 Flash**：每晚 22:00–次日 08:00 是 4 折。
- Qwen4 Max、GLM-5.3 不在当前公开的折扣名单内。

Qwen3.8 的夜间 4 折窗口包含在 DeepSeek 的空闲时段内，所以小工具统一按更宽的“DeepSeek 空闲时段”显示绿色。插件内置 2026–2027 年中国法定节假日；跨年后需要更新节假日表。

这只是视觉提醒，不是计费承诺。百炼可能调整活动和价格，实际以官方页面为准。

## 环境要求

- DeepSeek Harness Web（当前已在 `0.3.0-rc.3` 上测试）。
- 本机已安装并登录百炼 CLI `bl`，且能执行 `bl usage token-plan --output json`。
- Windows 与 Linux 均可；Windows 下会自动查找 npm 安装的 `bl.cmd` / `bl.exe` 并通过命令行解释器调用。
- 当前主要按 Token Plan 个人版测试；其他版本的返回结构如有差异，可能需要适配。

插件不会保存 API Key，不调用任何写入接口，也不会把用量数据发到 DSH 之外。

## 安装

### 方式一：DSH Plugins 页面

1. 克隆本仓库。
2. 打开 DSH Web 的 **Plugins** 页面，使用 **Add plugin** / **添加插件** 选择本地目录。
3. 安装完成后，右上角会出现“套餐用量”悬浮条；如果没出现，刷新页面或重启 DSH Web。

### 方式二：命令行

```sh
git clone https://github.com/laoying-factory/dsh-bailian-token-plan-usage.git
dsh plugin --profile web add ./dsh-bailian-token-plan-usage
```

然后启动或重启 DSH Web。命令行安装依赖 `pnpm`；不需要为本插件单独执行构建。

## 数据与隐私

- Host 侧通过本机 `bl` 读取用量，结果只通过同源的 owner-only 路由提供给当前页面。
- 用量数据保存在浏览器 localStorage 中，只用于读取失败时回退显示。
- 不读取、不转发 API Key 或其他凭据；鉴权由本机 `bl` 自行处理。
- 除本机 DSH 页面外，不连接额外服务。

## 开发

```sh
node scripts/build.mjs
```

该脚本检查入口文件、locale 元数据、`package.json` 导出和 Cordis patch 的基本合法性；没有第三方依赖。运行插件不需要先执行构建。

## 已知限制

- 只展示 `bl usage token-plan` 返回的配额窗口和比例，不推算绝对 token 数或费用。
- 折扣时间表和法定节假日为本地静态判断，需随官方规则变化更新。
- 不同版本的 DSH 或百炼 CLI 输出若有变化，可能需要适配。

## 关键词

阿里云百炼、阿里百炼、百炼、百炼大模型、Model Studio、百炼 Token Plan、Token Plan 个人版、百炼额度查询、百炼套餐用量、百炼配额监控、百炼用量、百炼 CLI、`bl usage token-plan`、通义千问、千问、Qwen、DeepSeek、DeepSeek V4.1 Flash、DeepSeek Harness、DeepSeek Harness 插件、DSH 插件、额度监控、用量监控、配额查询、空闲时段折扣、夜间折扣。

## License

MIT。见 [LICENSE](./LICENSE)。

## English

A small local plugin for DeepSeek Harness Web that shows Bailian Token Plan quota usage as a compact floating pill in the top-right corner. The popover lists each window's used, remaining, limit, reset time, days until reset, and average daily available percentage (remaining quota ÷ days to reset, with under one day counted as one day). It polls the local `bl usage token-plan --output json` command every 30 seconds, retries once when the Bailian Console session has expired so the CLI can renew it, exposes only owner-only local data, works on Windows and Linux, and turns light green during the published DeepSeek off-peak discount window. Not affiliated with Alibaba Cloud or DeepSeek.
