/**
 * 以文本补丁的方式修改 JSON 文本，保留原有缩进与排版。
 *
 * 注释保存在被注释的 JSON 文件自身里，如果把整个文档重新序列化一遍，
 * 文件其余部分的排版会被一起改掉，所以这里只在目标位置插入/替换/删除字符。
 *
 * 容器路径指目标对象的位置：`[]` 是根对象，`["json-inline-comments"]` 是根对象下的同名属性。
 * 所有函数在 JSON 无法解析或容器节点不存在时抛错，由调用方决定如何提示。
 */

import astParser, { ObjectNode } from 'json-to-ast'

/**
 * 取指定偏移所在行的缩进
 */
function getLineIndent(text: string, offset: number): string {
	const lineStart = text.lastIndexOf('\n', offset - 1) + 1
	const match = /^[ \t]*/.exec(text.slice(lineStart))
	return match ? match[0] : ''
}

/**
 * 取文档使用的换行符，插入时保持一致，避免整个文件行尾混乱
 */
function getLineBreak(text: string): string {
	const index = text.indexOf('\n')
	return index > 0 && text[index - 1] === '\r' ? '\r\n' : '\n'
}

function parseObject(text: string): ObjectNode {
	const ast = astParser(text, { loc: true })
	if (ast.type !== 'Object') throw new Error('JSON root is not an object')
	return ast as ObjectNode
}

/**
 * 按容器路径找到对象节点，找不到时返回 undefined
 */
function findObject(text: string, containerPath: string[]): ObjectNode | undefined {
	let node = parseObject(text)
	for (const key of containerPath) {
		const property = node.children.find(child => child.key.value === key)
		if (!property || property.value.type !== 'Object') return undefined
		node = property.value as ObjectNode
	}
	return node
}

/**
 * 在对象末尾插入属性，返回新的文本
 *
 * @param valueLiteral 已经序列化好的值，例如 `"注释"` 或 `{}`
 * @param indentUnit 一个缩进层级使用的字符
 */
function insertProperty(text: string, container: ObjectNode, key: string, valueLiteral: string, indentUnit: string): string {
	const open = container.loc!.start.offset
	const close = container.loc!.end.offset - 1			// 右括号的位置
	const parentIndent = getLineIndent(text, open)
	const childIndent = parentIndent + indentUnit
	const nl = getLineBreak(text)
	const entry = `${JSON.stringify(key)}: ${valueLiteral}`

	if (container.children.length === 0) {
		return text.slice(0, open + 1) + `${nl}${childIndent}${entry}${nl}${parentIndent}` + text.slice(close)
	}

	const lastChild = container.children[container.children.length - 1]
	const lastEnd = lastChild.loc!.end.offset
	// 右括号已经独占一行时直接追加，否则顺带把右括号换行对齐
	const tail = text.slice(lastEnd, close).includes('\n')
		? text.slice(lastEnd)
		: `${nl}${parentIndent}` + text.slice(close)
	return text.slice(0, lastEnd) + `,${nl}${childIndent}${entry}` + tail
}

/**
 * 删除对象中第 index 个属性，返回新的文本
 */
function removePropertyAt(text: string, container: ObjectNode, index: number): string {
	const children = container.children
	if (children.length === 1) {
		const open = container.loc!.start.offset
		const close = container.loc!.end.offset - 1
		return text.slice(0, open + 1) + text.slice(close)
	}
	// 删除到下一个属性之前，顺便带走后面的逗号
	if (index < children.length - 1) {
		const start = children[index].loc!.start.offset
		const nextStart = children[index + 1].loc!.start.offset
		return text.slice(0, start) + text.slice(nextStart)
	}
	// 最后一个属性，删除到自己的结束位置，顺便带走前面的逗号
	const prevEnd = children[index - 1].loc!.end.offset
	const end = children[index].loc!.end.offset
	return text.slice(0, prevEnd) + text.slice(end)
}

/**
 * 推断文档使用的缩进单位，例如 4 个空格或 1 个制表符
 */
export function detectIndentUnit(text: string): string | undefined {
	const match = /\n([ \t]+)"/.exec(text)
	return match ? match[1] : undefined
}

/**
 * 把字符串属性写入指定容器对象，不存在则追加，存在则原地替换
 */
export function setStringProperty(text: string, containerPath: string[], key: string, value: string, indentUnit: string): string {
	const container = findObject(text, containerPath)
	if (!container) throw new Error(`JSON object not found: ${containerPath.join('.')}`)
	const property = container.children.find(child => child.key.value === key)
	if (!property) return insertProperty(text, container, key, JSON.stringify(value), indentUnit)

	return text.slice(0, property.value.loc!.start.offset) + JSON.stringify(value) + text.slice(property.value.loc!.end.offset)
}

/**
 * 删除指定容器对象中的属性，不存在时原样返回
 */
export function removeProperty(text: string, containerPath: string[], key: string): string {
	const container = findObject(text, containerPath)
	if (!container) return text
	const index = container.children.findIndex(child => child.key.value === key)
	if (index < 0) return text
	return removePropertyAt(text, container, index)
}

/**
 * 确保指定容器存在一个对象属性，例如把 `"json-inline-comments": {}` 建出来
 */
export function ensureObjectProperty(text: string, key: string, indentUnit: string): string {
	const root = parseObject(text)
	const property = root.children.find(child => child.key.value === key)
	if (!property) return insertProperty(text, root, key, '{}', indentUnit)
	if (property.value.type === 'Object') return text
	// 已有同名属性但不是对象，替换成对象，避免写出重复键
	return text.slice(0, property.value.loc!.start.offset) + '{}' + text.slice(property.value.loc!.end.offset)
}

/**
 * 判断指定容器对象是否为空，容器不存在时也视为空
 */
export function isObjectEmpty(text: string, containerPath: string[]): boolean {
	const container = findObject(text, containerPath)
	return !container || container.children.length === 0
}
