# Change Log

## [0.1.0] - 2026-12-14

Forked from [zhangfisher/json_comments_extension](https://github.com/zhangfisher/json_comments_extension) at `0.0.4`. The full list of differences is in the [README](./README.md).

- Changed: extension id is `json-inline-comments` (publisher `coder-xiaomo`), commands and settings are `jsonInlineComments.*`, so this fork can be installed next to the upstream extension without conflicts
- Changed: settings section renamed from `JsonComments` to `JsonInlineComments`
- Changed: comments are now stored in the commented JSON file itself under `json-inline-comments`, one level keyed by JSON path; the workspace root `package.json` is no longer touched
- Changed: comment text is patched into the file, so the rest of the document keeps its indentation, line endings and layout
- Removed: the tip is no longer written into the JSON as a `tips` property; a CodeLens above the comment key describes the extension and links here instead of asking to install it
- Changed: the hover link is labelled `Add In-File Comment` (`添加文件内注释`), so it stays distinguishable from the upstream `Add Comment` when both extensions are installed
- Fixed: the add-comment command title referenced a missing nls key (`%jsonComments.command.addComment.title%`), which made `@vscode/vsce` 4 refuse to package the extension
- Changed: replaced the upstream extension icon with a new one (a speech bubble with `JSON`, source in `json.svg`), since the Marketplace rejects icons that are too similar to an existing extension's
- Removed: file rename listener and the `onFileSystemRenameFile` activation event — comments travel with the file

## [0.0.4] - 2023-12-1

- Added: use `editor.tabSize` when saving JSON comment content

## [0.0.3] - 2023-11-29

- Added: Automatically update comment information when moving or renaming JSON files to ensure that the comment information is not lost.