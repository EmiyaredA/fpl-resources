# 编写资源

按类型放置资源，每个目录包含 resource.yaml。可参考现有四个样例。当前 YAML 也接受 JSON 语法。

必填：id、name、type、version、description、license、status、format、entry、files。files 是精确相对文件清单，entry 必须列入；不接受绝对路径、上级路径、符号链接、环境文件和密钥。首版单个内容文件最多 64 MiB。

可选：tags、targets、origin、dependencies（id 和固定 version）、previews（kind、path、label）。类型：skill、workflow、template、preset、asset、integration、bundle。预览类型：image、pdf、video、audio。所有引用限资源目录内；前端不执行文件内容。

Skill 保留 SKILL.md 和原附件；复制前保留来源和许可。LicenseRef-Unknown 只能作为草稿。第三方素材必须逐项说明授权。MCP/API 配方使用占位符，不含真实凭据、本机路径和个人运行配置。

制作预览后，从 `/api/resources/<id>` 读取 content_sha256，写入 preview_content_sha256。先实际核对预览再更新摘要；不能仅为了消除过期提示更新字段。修改 files 中的文件会标记预览过期。

PPT 样例保留 deck.json 和可编辑 PPTX，预览来自实际 PPTX 渲染。工作流样例是说明格式，尚无执行器，不得宣称可运行或有生成效果。
