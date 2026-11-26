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

完整文件哈希、来源别名、排除项和目标路径见 [机器台账](skills-inventory.json)。运行 `pnpm test` 会复核导入文件内容与权限；发布前仍须逐项确认来源许可和应用兼容性。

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

## 验收结果

资源校验无错误；5 项测试通过；43 个 Skill 分发包共 579 次包内原件哈希检查通过。浏览器已复测 45 个资源列表、43 项 Skill 集成列表、附件读取、模板预览、下载、手机布局和静态子路径导出。证据位于忽略目录 `.local/qa/`。
