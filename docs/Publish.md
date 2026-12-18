# 扩展发布

推送与 `package.json` 版本一致的 tag 后，[Publish 工作流](../.github/workflows/publish.yml) 会自动构建、发布到 Visual Studio Marketplace，并创建 GitHub Release 附上 `.vsix`；也可以在 Actions 页面手动运行 `Publish` 并填入 tag。

## 首次准备

### 1. 发布者

`package.json` 的 `publisher` 是 `coder-xiaomo`，这个发布者已经存在（显示名 Brook Zhang，下面有 Variable Conversion），无需再创建。可以在 <https://marketplace.visualstudio.com/manage/publishers/coder-xiaomo> 确认。

### 2. 创建 VSCE_PAT

1. 用能管理该发布者的 Microsoft 账号登录 <https://dev.azure.com>。
2. 右上角 **User settings** → **Personal access tokens** → **New Token**。
3. **Organization** 选 **All accessible organizations**。
4. **Scopes** 展开 **Marketplace** → 勾选 **Manage**（勾 **Full access** 也可以，但权限过大）。
5. **Expiration** 按需设置，到期前需要轮换。
6. 创建后立即复制 token，页面关闭后无法再次查看。

### 3. 写入 GitHub Secret

在 <https://github.com/zhang-brook/json_inline_comments_extension> 的 **Settings** → **Secrets and variables** → **Actions** → **New repository secret**，Name 填 `VSCE_PAT`，值粘贴上一步的 token。

命令行方式（需要已登录 `gh`）：

```bash
gh secret set VSCE_PAT
```

Secret 名称必须与工作流里的 `secrets.VSCE_PAT` 完全一致。

## 发布一个版本

1. 改 `package.json` 的 `version`，例如 `0.1.0` → `0.1.1`。
2. 在 `CHANGELOG.md` 顶部加上这个版本的小节：

   ```markdown
   ## [0.1.1] - 2026-12-20

   - Added: ...
   ```

   工作流会用这一节作为 GitHub Release 的说明（`pnpm run changelog 0.1.1` 可以本地预览）；没有对应小节也能发布，Release 说明退回 GitHub 自动生成。

3. 提交并推送到 GitHub。
4. 打 tag 并推送：

   ```bash
   git tag v0.1.1
   git push github v0.1.1
   ```

   注意本仓库的 GitHub 远端叫 `github`（`origin` 指向自建 Git 服务），`git push origin v0.1.1` 不会触发 GitHub Actions。

## 工作流做了什么

1. 检出 tag，校验 tag（去掉可选的 `v` 前缀）与 `package.json` 的 `version` 完全一致，不一致直接失败。
2. `pnpm dlx @vscode/vsce@4 package --no-dependencies` 打包：`vscode:prepublish` 会先跑 webpack 生产构建；依赖已经打进 `dist/`，所以跳过 vsce 的依赖检查。
3. `vsce publish --skip-duplicate` 发布到 Marketplace。
4. 创建 GitHub Release（已存在则跳过创建），把 `.vsix` 作为附件上传。
5. 把 `.vsix` 上传为 Actions artifact。

## 重跑

发布步骤带 `--skip-duplicate`，已存在的版本会被跳过，所以中途失败可以直接在 Actions 页面 **Re-run jobs**，或手动 **Run workflow** 填同一个 tag。手动运行时 tag 必须已经推到 GitHub。

## 本地验证

```bash
pnpm run package:vsix
```

本地脚本用的是 devDependencies 里已废弃的 `vsce` 2.x；想和 CI 保持一致可以改用：

```bash
pnpm dlx @vscode/vsce@4 package --no-dependencies
```

后者会校验 `package.json` 里的 `%...%` 文案键是否都能在 `package.nls.*.json` 里找到。
