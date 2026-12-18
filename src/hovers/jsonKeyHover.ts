/**
 * 
 * 注册一个Hover，当鼠标悬停在JSON的键名时位置时，显示一个提示框
 * 
 * @param context 
 * @param canLanguages 
 */


import {  ExtensionContext, Hover, languages, MarkdownString,l10n  } from "vscode";
import { getPathFromJson } from "../utils/getPathFromJson";
import { isCommentPath } from "../utils/documentComments";



export function jsonKeyHover(context: ExtensionContext) {
    let hoverProviderDisposable = languages.registerHoverProvider('json', {
        async provideHover(document, position, token) {             
             // 获取当前鼠标位置的JSON Key
			const jsonKeyRange = document.getWordRangeAtPosition(position, /(?<=")([^"]*)(?="\s*:)/);
			if (!jsonKeyRange) {
				return;
			}
			// 获取 JSON 键的文本
			const jsonKey = document.getText(jsonKeyRange);

			// 注释键自身及其内部的键不提供添加注释入口
			let jsonpath: string | undefined
			try {
				jsonpath = getPathFromJson(document.getText(), {
					line: jsonKeyRange.start.line + 1,
					column: jsonKeyRange.start.character + 1
				})
			} catch (e) {
				// 文档正在编辑、暂时不是合法JSON时不做额外判断
				jsonpath = undefined
			}
			if (jsonpath && isCommentPath(jsonpath)) {
				return;
			}
			
			const cmds = [
				`[$(keybindings-add)${l10n.t('Add In-File Comment')}](command:jsonInlineComments.addComments?${encodeURIComponent(JSON.stringify({key:jsonKey,rang:jsonKeyRange}))})`
			]

			// 根据 JSON 键返回相应的 Hover 内容
			const addComments = new MarkdownString(cmds.join(" "),true)
			addComments.isTrusted = true;
			return new Hover(addComments);
 
        }
    });
    context.subscriptions.push(hoverProviderDisposable);
}  
