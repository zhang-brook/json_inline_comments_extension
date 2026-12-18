# JsonInlineComments

[中文](./README_CN.md) | [English](./README.md)

为任意 JSON 文件添加注释，注释就存在**这个 JSON 文件自己**里面。

![](./preview.gif)

![](./preview2.gif)

*（截图来自上游项目，悬浮菜单和 CodeLens 展示方式没有改动。）*

## 这是一个 fork

本仓库 fork 自 [zhangfisher/json_comments_extension](https://github.com/zhangfisher/json_comments_extension)（即 `JsonComments` 扩展，MIT 协议，© 2023 zhangfisher）。上游从 2023 年底起没有再更新，这个 fork 在它的基础上继续维护，主要改动了注释的存放方式。

最初的思路和绝大部分实现都是 [zhangfisher](https://github.com/zhangfisher) 的工作：悬浮菜单、CodeLens 渲染、JSON path 遍历、多语言脚手架都还是他的代码。这个 fork 重做了「注释存在哪里」这一层，换掉了扩展自身的标识，并删掉了新存储方式下不再需要的文件更名监听。

- 上游仓库：<https://github.com/zhangfisher/json_comments_extension>
- 上游 Marketplace 页面：<https://marketplace.visualstudio.com/items?itemName=wxzhang.json-comments>
- 本仓库：<https://github.com/zhang-brook/json_inline_comments_extension>

如果你只需要原有的行为，或者上游恢复更新了，请用上游扩展——它更成熟。

## 这个 fork 改了什么

| | 上游 `JsonComments` | 本 fork `JsonInlineComments` |
| --- | --- | --- |
| 扩展标识 | `wxzhang.json-comments` | `coder-xiaomo.json-inline-comments` |
| 注释位置 | 工作区**根目录** `package.json` 里共用的 `json-comments` 段 | 被注释的 **JSON 文件自身**里的 `json-inline-comments` 段 |
| 注释结构 | `文件路径` → `jsonpath` → 注释（两层） | `jsonpath` → 注释（一层） |
| 提示行 | 作为一个 `tips` 字段存在 JSON 里 | 渲染成 `json-inline-comments` 这一行上方的 CodeLens，说明扩展用途并链到本仓库，不再落盘 |
| 配置项 / 命令 | `json-comments.*` | `jsonInlineComments.*` |
| `saveFile` 配置 | 支持 | 移除，注释固定存在被注释的文档里 |

扩展标识、入口键名、命令 id、配置节全都不同，所以本 fork 可以和上游扩展同时装在一台机器上，互不干扰。悬停提示里的链接文案是 `Add In-File Comment`（上游是 `Add Comment`），两个扩展都装时能分清点的是哪一个。

安装前需要知道两个副作用：

- 添加注释会修改被注释的 JSON 文件，`json-inline-comments` 会出现在文件里，也会出现在 diff 里。文件其余部分的缩进和排版保持不变——注释是定点插进文本的，不是把整个文档重新序列化。
- 上游扩展写下的注释不会自动迁移，它们留在原处，本扩展不读取。

## 安装

暂未发布到 Marketplace，构建 `.vsix` 安装：

```bash
pnpm install
pnpm run package:vsix
code --install-extension json-inline-comments-0.1.0.vsix
```

或者在仓库里按 <kbd>F5</kbd> 启动扩展开发宿主。

## 使用方法

- **添加注释** —— 在 JSON 文件的任意键上悬停，点击提示里的 `Add In-File Comment`（添加文件内注释），输入注释。注释会以 CodeLens 的形式显示在键的上方。

- **编辑 / 删除注释** —— 点击注释内容，选择 `Edit This Comment` 或 `Delete This Comment`。

- **清空当前文档的注释** —— <kbd>Ctrl+Shift+P</kbd>，执行 `Clear All Comments`，会把整个 `json-inline-comments` 段从文件里删掉。

## 存储格式

注释以 JSON path 为键，一层平铺在它所注释的文件里：

```jsonc
{
  "scripts": {
    "core:sync": "下载项目依赖 dll 至本地",
    "package:dedupe": "docs: https://pnpm.io/zh/cli/dedupe"
  },
  "json-inline-comments": {
    "scripts.core:sync": "下载项目依赖 dll 至本地",
    "scripts.package:dedupe": "docs: https://pnpm.io/zh/cli/dedupe"
  }
}
```

这个段总是追加到根对象末尾。段内的键扩展会跳过，所以注释不能注释另一条注释。

## 配置项

| 配置 | 默认值 | 说明 |
| --- | --- | --- |
| `jsonInlineComments.enable` | `true` | 是否把注释显示为 CodeLens |
| `jsonInlineComments.entryKey` | `json-inline-comments` | 注释在 JSON 文件中存放的键名 |

## 常见问题

- **会修改原始 JSON 文件吗？**

  会。这正是和上游最大的区别：注释跟着文件走，移动、复制、提交都和文件在一起。如果某个 JSON 文件被严格的 schema 校验器消费、不接受未知键，就不要用这个扩展给它加注释。

- **文件被编辑后注释会丢失吗？**

  只要被注释键的 JSON path 没变就不会丢。注释以 JSON path 为键，改键名会让旧注释失去关联，移动键的位置会让注释错位。

- **文件移动或改名后注释会丢失吗？**

  不会，注释本来就存在文件里。上游那个文件更名监听因此被删掉了。

- **团队其他人能看到注释吗？**

  能。没装扩展的人看到的是普通的 `json-inline-comments` JSON 段，装了扩展的人看到的是 CodeLens。

- **为什么不支持 `tsconfig.json`？**

  `tsconfig.json` 属于 JSONC，本身就能写注释，而且 `JSON.parse` 解析不了，所以扩展不会在它上面激活。

## 致谢

上游 `JsonComments` 由 [zhangfisher](https://github.com/zhangfisher) 编写，MIT 协议。[LICENSE](./LICENSE) 保留了原始版权声明。

## License

MIT
