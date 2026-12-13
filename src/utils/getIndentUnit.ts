import { window, workspace } from "vscode";

/**
 * 取编辑器当前使用的缩进单位，文档本身没有可参考的缩进时使用
 */
export function getIndentUnit(): string {
    const options = window.activeTextEditor?.options
    const insertSpaces = options ? options.insertSpaces : workspace.getConfiguration('editor').get<boolean>('insertSpaces', true)
    const tabSize = Number(options ? options.tabSize : workspace.getConfiguration('editor').get<number>('tabSize', 2)) || 2
    return insertSpaces ? ' '.repeat(tabSize) : '\t'
}
