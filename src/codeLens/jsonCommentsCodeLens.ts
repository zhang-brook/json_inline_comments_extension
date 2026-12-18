import * as vscode from 'vscode';
import { l10n } from 'vscode';
import { getConfig } from '../utils/getConfig';
import { JsonCommentsConfigs } from '../types';
import { getDocumentComments, getEntryKey, isCommentPath } from '../utils/documentComments';
import { traverseJson, SKIP } from '../utils/traverseJson';
import { REPOSITORY_URL } from '../consts';

/**
 * 注释键存在时显示在它上方的说明
 *
 * 这一行只在扩展已生效时才会渲染，所以文案是介绍扩展能做什么，
 * 而不是让用户去安装。
 */
const TIP_TEXT = 'JsonInlineComments provides inline comments for JSON files, see: https://github.com/zhang-brook/json_inline_comments_extension'

/**
 * CodelensProvider
 */
export class jsonCommentsCodeLensProvider implements vscode.CodeLensProvider {

	private codeLenses: vscode.CodeLens[] = [];
	private _onDidChangeCodeLenses: vscode.EventEmitter<void> = new vscode.EventEmitter<void>();
	public readonly onDidChangeCodeLenses: vscode.Event<void> = this._onDidChangeCodeLenses.event;

	constructor() {
		// 监听配置变化
		vscode.workspace.onDidChangeConfiguration((_) => {
			this._onDidChangeCodeLenses.fire();
		});
	}

	public provideCodeLenses(document: vscode.TextDocument, token: vscode.CancellationToken): vscode.CodeLens[] | Thenable<vscode.CodeLens[]> {
		if (!getConfig<Boolean>(JsonCommentsConfigs.Enable)) {
			return [];
		}
		this.codeLenses = [];
		const entryKey = getEntryKey()
		// 当前文档的注释 = {[jsonpath]:comment,...,[jsonpath]:comment}
		const comments = getDocumentComments(document)
		let tipsLine: number | undefined

		try {
			traverseJson(document.getText(), ({jsonpath,line,column}) => {
				// 注释键本身只用来显示提示，键内部不参与注释
				if (jsonpath === entryKey) {
					tipsLine = line
					return SKIP
				}
				if (isCommentPath(jsonpath, entryKey)) {
					return SKIP
				}
				const commentsText = comments[jsonpath]
				if (!commentsText) return
				const position = new vscode.Position(line-1, column-1)
				this.codeLenses.push(new vscode.CodeLens(new vscode.Range(position, position), {
					title: `$(output-view-icon)${commentsText}`,
					command: `jsonInlineComments.editComments`,			// 点击可以修改
					arguments: [{ jsonpath, document: document.uri.toString() }]
				}));
			})
		} catch (e) {
			// 文档正在编辑、暂时不是合法JSON时先不显示注释
			return []
		}

		// 提示以注释的形式显示在注释键这一行的上方
		if (tipsLine !== undefined) {
			const position = new vscode.Position(tipsLine-1, 0)
			this.codeLenses.push(new vscode.CodeLens(new vscode.Range(position, position), {
				title: `$(info) ${l10n.t(TIP_TEXT)}`,
				command: 'vscode.open',
				arguments: [vscode.Uri.parse(REPOSITORY_URL)]
			}));
		}
		return this.codeLenses;
	}

	public resolveCodeLens(codeLens: vscode.CodeLens, token: vscode.CancellationToken) {
		if (getConfig<Boolean>(JsonCommentsConfigs.Enable)) {			
			return codeLens;
		}
		return null;
	}
}
export default (context: vscode.ExtensionContext) => {
	return new jsonCommentsCodeLensProvider()
}
