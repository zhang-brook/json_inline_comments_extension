# JsonInlineComments

[中文](./README_CN.md) | [English](./README.md)

Add comments to any JSON file, with the comments stored **inside that JSON file**.

![](./preview.gif)

![](./preview2.gif)

*(Screenshots come from the upstream project; the hover menu and CodeLens rendering are unchanged.)*

## This is a fork

This repository is a fork of [zhangfisher/json_comments_extension](https://github.com/zhangfisher/json_comments_extension) — the `JsonComments` extension, MIT licensed, © 2023 zhangfisher. Upstream stopped receiving updates at the end of 2023, so this fork continues it with a few changes to the comment storage model.

The original idea and almost all of the implementation belong to [zhangfisher](https://github.com/zhangfisher): the hover command, CodeLens rendering, JSON path traversal and the i18n scaffolding are still his code. This fork reworks where comments are persisted, renames the extension identity, and drops the file rename listener that the new storage model made unnecessary.

- Upstream repository: <https://github.com/zhangfisher/json_comments_extension>
- Upstream Marketplace page: <https://marketplace.visualstudio.com/items?itemName=wxzhang.json-comments>
- This fork: <https://github.com/zhang-brook/json_inline_comments_extension>

If you only need the original behaviour, or upstream becomes active again, use the upstream extension — it is the more mature project.

## What this fork changes

| | Upstream `JsonComments` | This fork `JsonInlineComments` |
| --- | --- | --- |
| Extension id | `wxzhang.json-comments` | `coder-xiaomo.json-inline-comments` |
| Comment location | a shared `json-comments` section in the **workspace root** `package.json` | a `json-inline-comments` section inside the **commented JSON file itself** |
| Comment shape | `file path` → `jsonpath` → comment (two levels) | `jsonpath` → comment (one level) |
| Tip line | stored as a `tips` property in the JSON | a CodeLens above the `json-inline-comments` key that describes the extension and links here, never persisted |
| Settings / commands | `json-comments.*` | `jsonInlineComments.*` |
| `saveFile` setting | supported | removed — the commented document is always the storage file |

Because the extension id, the entry key, the command ids and the settings all differ, this fork can be installed alongside the upstream extension on the same machine without either one interfering with the other. The tooltip link is labelled `Add In-File Comment` (upstream uses `Add Comment`), so when both extensions are installed you can tell which one you are about to click.

Two consequences worth knowing before you install:

- Writing a comment now edits the commented JSON file, so `json-inline-comments` shows up in the file and in your diffs. The rest of the file keeps its indentation and layout — comments are patched into the text, the document is not re-serialised.
- Comments written by the upstream extension are not migrated. They stay where they are; this fork simply does not read them.

## Install

Not published on the Marketplace yet. Build a `.vsix` and install it:

```bash
pnpm install
pnpm run package:vsix
code --install-extension json-inline-comments-0.1.0.vsix
```

Or press <kbd>F5</kbd> in the repository to launch an Extension Development Host.

## Usage

- **Add a comment** — hover any key in a JSON file and click `Add In-File Comment` in the tooltip, then type the comment. It is displayed as a CodeLens above the key.

- **Edit or delete a comment** — click the comment text, then pick `Edit This Comment` or `Delete This Comment`.

- **Clear all comments in the current document** — <kbd>Ctrl+Shift+P</kbd>, run `Clear All Comments`. This removes the whole `json-inline-comments` section from the file.

## Storage format

Comments are keyed by JSON path, one level deep, in the file they annotate:

```jsonc
{
  "scripts": {
    "core:sync": "download project dependencies to local",
    "package:dedupe": "docs: https://pnpm.io/zh/cli/dedupe"
  },
  "json-inline-comments": {
    "scripts.core:sync": "下载项目依赖 dll 至本地",
    "scripts.package:dedupe": "docs: https://pnpm.io/zh/cli/dedupe"
  }
}
```

The section is always appended to the root object. Keys inside it are skipped by the extension, so a comment cannot reference another comment.

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| `jsonInlineComments.enable` | `true` | Show comments as CodeLens |
| `jsonInlineComments.entryKey` | `json-inline-comments` | Key under which comments are stored in each JSON file |

## FAQ

- **Does it modify the original JSON file?**

  Yes. That is the main difference from upstream: the comment lives in the file it belongs to, so it moves, gets copied and gets committed together with the file. If a JSON file is consumed by a strict schema validator that rejects unknown keys, do not annotate it with this extension.

- **Will comments be lost when the file is edited?**

  No, as long as the JSON path of the commented key does not change. Comments are keyed by JSON path, so renaming a key orphans its comment and moving a key shifts it.

- **Will comments be lost when the file is moved or renamed?**

  No. Comments travel with the file, which is why the file rename listener of the upstream extension is gone.

- **Do other team members see the comments?**

  Yes, in the raw file. Without the extension they see the `json-inline-comments` section as plain JSON; with it they see the comments as CodeLens.

- **Why is `tsconfig.json` not supported?**

  `tsconfig.json` is JSONC. It already accepts real comments and is not parseable by `JSON.parse`, so this extension does not activate on it.

## Credits

Upstream `JsonComments` by [zhangfisher](https://github.com/zhangfisher), MIT License. See [LICENSE](./LICENSE) for the full text, which retains the original copyright notice.

## License

MIT
