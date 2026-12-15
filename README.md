# FPL Resources

Future Props Lab 的开放创作资源库。独立维护 Skills、模板、工作流说明和素材，提供本地只读看板与草案分发目录。界面沿用 FPL 原风格，仅保留“创意工坊”和“集成中心”两个入口。

需要 Node.js 22+ 和 pnpm。独立检出后运行：

```sh
pnpm install
pnpm build
pnpm start
```

打开 http://127.0.0.1:9370 。指定端口：`pnpm start --port 9380`。开发模式 `pnpm dev` 使用 9370 目录服务和 9371 热更新看板。退出使用 Ctrl+C。

| 命令 | 结果 |
| --- | --- |
| `pnpm validate` | 校验资源，输出文件级诊断 |
| `pnpm test` | 资源边界、依赖、预览与打包测试 |
| `pnpm build` | 类型检查、生产看板、目录校验 |
| `pnpm run pack` | 本地整理包，输出 `dist/distribution` |
| `pnpm export` | 静态看板、预览、目录、包，输出 `dist/export` |

本地包允许包含许可待确认草稿，目录标记 local_only。公开分发需使用 `pnpm run pack --release` 或 `pnpm export --release`，要求全部资源许可明确、状态为 published、已有预览不过期。已整理导入 43 个 Skill，全部保留草稿；其中 41 项许可待核实，当前不能整库公开发布。详见 [导入清单与合并记录](docs/imports/skills-import.md)。

打包遇到同版本内容变更会失败：请提升资源版本。预览是内容快照，未提供时明确显示缺失。看板不执行 Skill 脚本、不连接 MCP、不发起模型调用。现阶段下载不等于已完成工坊导入适配。

维护指南：[编写资源](docs/authoring.md)、[发布](docs/publishing.md)、[接入草案](docs/compatibility.md)。

浏览器验收：先启动生产看板，再运行 `pnpm test:browser`（需要本机 Chrome、Python 3）。截图和结果保存到 `.local/qa/`。`pnpm run pack` 需要写出 run，避免调用 pnpm 自带的 npm 包打包命令。


目录与文件归档说明见[目录导航](.agent-workbench/structure.md)。

## 核对目录刷新与读取来源

连续点击“刷新目录”时，界面只采用最后一次刷新结果。读取实时目录失败后可使用静态导出目录；实时服务恢复后再刷新，预览和下载会一起改回实时地址。自动刷新会等待当前加载完成，避免慢目录请求被定时器反复中断。离开页面时取消尚未完成的刷新。维护入口为 `dashboard/src/catalog-loader.ts`，定时器和展示由页面持有；这不改变资源的许可、草稿和发布条件。
