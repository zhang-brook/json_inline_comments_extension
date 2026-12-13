/**
 * 注释存储层。
 *
 * 注释保存在被注释的 JSON 文件自身的注释键（默认 `json-inline-comments`）下，
 * 以 JSON path 为键平铺一层：
 *
 * {
 *   "scripts": { "build": "tsc" },
 *   "json-inline-comments": { "scripts.build": "构建入口" }
 * }
 *
 * 写入走文本补丁，只改动注释键相关的位置，文件其余部分的排版保持不变。
 */

import { Position, Range, TextDocument, WorkspaceEdit, l10n, window, workspace } from 'vscode'
import { DEFAULT_ENTRY_KEY } from '../consts'
import { JsonComments, JsonCommentsConfigs } from '../types'
import { getConfig } from './getConfig'
import { getIndentUnit } from './getIndentUnit'
import { detectIndentUnit, ensureObjectProperty, isObjectEmpty, removeProperty, setStringProperty } from './jsonTextPatch'

/**
 * 注释在 JSON 文件中存放的键名
 */
export function getEntryKey(): string {
    const entryKey = getConfig<string>(JsonCommentsConfigs.EntryKey) || DEFAULT_ENTRY_KEY
    return entryKey.trim() || DEFAULT_ENTRY_KEY
}

/**
 * 判断 JSON path 是否就是注释键本身，或落在注释键内部
 */
export function isCommentPath(jsonpath: string, entryKey: string = getEntryKey()): boolean {
    return jsonpath === entryKey || jsonpath.startsWith(`${entryKey}.`) || jsonpath.startsWith(`${entryKey}[`)
}

/**
 * 读取文档中保存的所有注释，没有注释或 JSON 无法解析时返回空对象
 */
export function getDocumentComments(document: TextDocument): JsonComments {
    const json = tryParse(document)
    const comments = json ? json[getEntryKey()] : undefined
    if (!comments || typeof comments !== 'object' || Array.isArray(comments)) return {}
    return comments as JsonComments
}

/**
 * 读取指定 JSON path 的注释
 */
export function getJsonKeyComment(document: TextDocument, jsonpath: string): string | undefined {
    return getDocumentComments(document)[jsonpath]
}

/**
 * 写入指定 JSON path 的注释，没有注释键时先建出来
 */
export async function setJsonKeyComment(document: TextDocument, jsonpath: string, comment: string): Promise<boolean> {
    const text = document.getText()
    const entryKey = getEntryKey()
    const indentUnit = detectIndentUnit(text) || getIndentUnit()
    try {
        const patched = setStringProperty(ensureObjectProperty(text, entryKey, indentUnit), [entryKey], jsonpath, comment, indentUnit)
        return applyText(document, patched)
    } catch (e) {
        showParseError(e)
        return false
    }
}

/**
 * 删除指定 JSON path 的注释，删空后把注释键一起去掉
 */
export async function deleteJsonKeyComment(document: TextDocument, jsonpath: string): Promise<boolean> {
    const text = document.getText()
    const entryKey = getEntryKey()
    try {
        let patched = removeProperty(text, [entryKey], jsonpath)
        if (isObjectEmpty(patched, [entryKey])) patched = removeProperty(patched, [], entryKey)
        return applyText(document, patched)
    } catch (e) {
        showParseError(e)
        return false
    }
}

/**
 * 清空当前文档的所有注释
 */
export async function clearDocumentComments(document: TextDocument): Promise<boolean> {
    try {
        return applyText(document, removeProperty(document.getText(), [], getEntryKey()))
    } catch (e) {
        showParseError(e)
        return false
    }
}

function tryParse(document: TextDocument): Record<string, any> | undefined {
    try {
        return JSON.parse(document.getText())
    } catch (e) {
        return undefined
    }
}

function showParseError(error: unknown) {
    console.error(error)
    window.showErrorMessage(l10n.t('Cannot update comments: the JSON file must be a parseable JSON object.'))
}

/**
 * 用新的全文内容替换文档并保存
 */
async function applyText(document: TextDocument, newText: string): Promise<boolean> {
    if (newText === document.getText()) return false
    const edit = new WorkspaceEdit()
    edit.replace(document.uri, new Range(new Position(0, 0), document.positionAt(document.getText().length)), newText)
    const applied = await workspace.applyEdit(edit)
    // 未命名文档或其他虚拟文档交给用户自己保存
    if (applied && document.uri.scheme === 'file') await document.save()
    return applied
}
