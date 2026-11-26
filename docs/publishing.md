# 发布资源

首轮提供本地工具，不自动上传、建远程仓库或发布。

1. 审核内容、来源、许可和依赖；修改内容时提升资源版本。
2. 制作并核对真实预览，关联当前内容摘要。
3. 运行 pnpm validate、pnpm test、pnpm build。
4. 整理包使用 pnpm run pack。公开包将状态设为 published 后使用 pnpm run pack --release；许可未知或预览过期会失败。
5. 将固定版本 ZIP 上传 GitHub Releases，核验大小和 SHA-256，再部署 catalog.json 与 source.json。正式下载地址应替换为已核验的附件 URL，最后切换目录入口。

同一个输出目录内已有的同版本包禁止改变。跨设备发布仍须由发行流程核对远端同版本摘要；本工具不连接远端判断是否已发布。导出版本是草案，不作为 Core 正式公共契约。

静态导出需先 build，再 pnpm export。可用任意静态 HTTP 服务打开 dist/export；不能直接 file:// 打开。所有链接均相对导出目录，可以部署在域名子路径。
