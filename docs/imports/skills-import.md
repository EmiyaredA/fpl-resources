# 现有 Skills 整理导入

本次读取 Codex 用户目录、Agents 用户目录，以及链接来源 FPL 自动化技能包。系统自带 `.system` 和插件缓存不作为用户维护资源导入。未修改安装源，也未执行 Skill 脚本。

45 个来源条目按有效文件内容合并为 43 个 Skill 条目；仓库另有 PPT 模板和工作流示例，总计 45 个资源。FPL 自动化总包和其 28 个子 Skill 保持原嵌套结构，各自可浏览、下载，父包与子 Skill 在仓库中共用原件。未将子 Skill 移出原位置，原相对引用保持可用。总包下载保留原始整个技能包，子 Skill 下载仅含其自身完整文件。

## 合并依据

- `research-to-document`：`codex/research-to-document`、`fpl-automation/skills/thought-workshop/research-to-document` → `skills/future-props-lab-automation/skills/thought-workshop/research-to-document`。
- `visual-character-replacement`：`codex/visual-character-replacement`、`fpl-automation/skills/visual-workshop/visual-character-replacement` → `skills/future-props-lab-automation/skills/visual-workshop/visual-character-replacement`。

同名资源只有在相对文件名、字节大小和 SHA-256 全部一致时才合并。原仓库已有的两个 Skill 样例直接复用，不生成副本。人物替换的来源差异仅为 Python 缓存；7 条缓存排除记录已保存在台账中。缓存、`.git` 和系统目录信息不属于有效 Skill 内容。

## 文件与许可

仓库共保存 523 份有效原件。累计完成 609 次来源文件 SHA-256 核对（含父包及重复来源核对），文件内容原样复制，保留可执行权限。附件、说明、依赖清单和原始许可证一起保存。

43 个 Skill 均保持草稿。anatomy 和 whiteboard-teacher-video 有根级 MIT 声明，保留原版权和第三方归属说明；其他 41 项标记 LicenseRef-Unknown。第三方依赖的 LICENSE 不视为整个 Skill 的许可。未自动改写任何原 Skill 的授权文字，也不因导入而公开发布。

完整文件哈希、来源别名、排除项和目标路径见 [机器台账](skills-inventory.json)。该台账保留初次导入基线，不改写为后续修订内容。修订资源的原版包和当前文件摘要见 [修订台账](skill-revisions.json)；`pnpm test` 分别复核原版包与导入基线，以及当前文件与登记修订，未修订资源继续逐字节核对原件。发布前仍须逐项确认来源许可和应用兼容性。

2026-11-30：`research-to-document` 升至 0.2.1，加入四类研究来源、影响力快照、原文／PDF 图文证据、逐篇报告和总报告；包含其内容的 `future-props-lab-automation` 同步升至 0.2.1。0.2.1 根据实机入口核对兼容工坊原生工具和外部 CLI，避免旧 CLI 失效阻断可用入口。两者均保留 0.1.0 原版 ZIP 和原始导入摘要，许可与草稿状态不变。下表文件数和验收结果描述初次导入快照，当前版本以修订台账为准。

修订台账也补记本任务之前已提交的 `visual-canvas-editing`、`visual-generation-tasks`、`visual-project-assets` 三项内容变化及其提交来源；本次不改动这些资源及版本。原版快照从初次导入提交恢复并核对原始 SHA-256，避免把既有维护内容误当成初次导入原件。

| Skill | 文件数 | 许可 | 状态 |
| --- | ---: | --- | --- |
| anatomy | 173 | MIT | 草稿 |
| audio-annotation-project-and-document | 1 | LicenseRef-Unknown | 草稿 |
| audio-annotation-segment-transcription | 1 | LicenseRef-Unknown | 草稿 |
| call-logs-readonly | 1 | LicenseRef-Unknown | 草稿 |
| character-three-view-sheet | 3 | LicenseRef-Unknown | 草稿 |
| code-architecture | 129 | LicenseRef-Unknown | 草稿 |
| director-project-library | 1 | LicenseRef-Unknown | 草稿 |
| director-scene-tools | 1 | LicenseRef-Unknown | 草稿 |
| files-library | 1 | LicenseRef-Unknown | 草稿 |
| fpl-connect | 1 | LicenseRef-Unknown | 草稿 |
| fpl-contracts | 1 | LicenseRef-Unknown | 草稿 |
| future-props-lab-automation | 59 | LicenseRef-Unknown | 草稿 |
| galgame-export-handoff | 1 | LicenseRef-Unknown | 草稿 |
| galgame-project-assets | 1 | LicenseRef-Unknown | 草稿 |
| galgame-story-editing | 1 | LicenseRef-Unknown | 草稿 |
| galgame-transcription-asr | 1 | LicenseRef-Unknown | 草稿 |
| h3-prompt-writing | 4 | LicenseRef-Unknown | 草稿 |
| integrations-admin | 1 | LicenseRef-Unknown | 草稿 |
| model-inference | 1 | LicenseRef-Unknown | 草稿 |
| paint-mv-animate | 5 | LicenseRef-Unknown | 草稿 |
| paint-mv-storyboard | 1 | LicenseRef-Unknown | 草稿 |
| ppt-authoring | 4 | LicenseRef-Unknown | 草稿 |
| presentation-pptx-export | 1 | LicenseRef-Unknown | 草稿 |
| presentation-slides-editing | 1 | LicenseRef-Unknown | 草稿 |
| remotion-captions | 6 | LicenseRef-Unknown | 草稿 |
| remotion-markup | 66 | LicenseRef-Unknown | 草稿 |
| research-to-document | 11 | LicenseRef-Unknown | 草稿 |
| resume-bullet-writer | 1 | LicenseRef-Unknown | 草稿 |
| scene-multiview-sheet | 8 | LicenseRef-Unknown | 草稿 |
| test-with-proof | 2 | LicenseRef-Unknown | 草稿 |
| thought-knowledge-library | 1 | LicenseRef-Unknown | 草稿 |
| thought-note-editing | 1 | LicenseRef-Unknown | 草稿 |
| thought-writing-assistant | 1 | LicenseRef-Unknown | 草稿 |
| video-analysis | 2 | LicenseRef-Unknown | 草稿 |
| video-media-assets | 1 | LicenseRef-Unknown | 草稿 |
| video-render-export | 1 | LicenseRef-Unknown | 草稿 |
| video-timeline-editing | 1 | LicenseRef-Unknown | 草稿 |
| visual-canvas-editing | 1 | LicenseRef-Unknown | 草稿 |
| visual-character-replacement | 19 | LicenseRef-Unknown | 草稿 |
| visual-generation-tasks | 1 | LicenseRef-Unknown | 草稿 |
| visual-project-assets | 1 | LicenseRef-Unknown | 草稿 |
| whiteboard-teacher-video | 60 | MIT | 草稿 |
| workshop-project-library | 1 | LicenseRef-Unknown | 草稿 |

2026-11-30：调研子 Skill 与总包升至 0.2.2，加入 MDX 逐篇／综合报告模板、图／公式／结果表逐项原文截图规范、无相关图表的解释分支和原生标题去重；保留 0.2.1 包及摘要，原始 0.1.0 导入基线不变。预览仅展示模板，不把占位文字当成调研证据。

## 验收结果

资源校验无错误；5 项测试通过；43 个 Skill 分发包共 579 次包内原件哈希检查通过。浏览器已复测 45 个资源列表、43 项 Skill 集成列表、附件读取、模板预览、下载、手机布局和静态子路径导出。证据位于忽略目录 `.local/qa/`。
