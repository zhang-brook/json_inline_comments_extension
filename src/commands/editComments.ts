/**
 * 
 * 增加注释
 * 
 */
import * as vscode from 'vscode';
import { l10n } from "vscode"
import { deleteJsonKeyComment, getJsonKeyComment, setJsonKeyComment } from '../utils/documentComments';

export interface EditCommentsParams{
	jsonpath:string
	document:string      // 文档 uri
}

/**
 * 编辑或删除指定注释
 */
export function editComments(context: vscode.ExtensionContext) {
    return async ({jsonpath,document}:EditCommentsParams) => { 
		const doc = await vscode.workspace.openTextDocument(vscode.Uri.parse(document))
		const options = [l10n.t('Edit This Comment'), l10n.t('Delete This Comment')];  
		const selectedOption = await vscode.window.showQuickPick(options,{
			placeHolder: l10n.t('Select Operate'),
			title: l10n.t('Select How to Handle This Comment')
		})
	  	if (selectedOption ===options[0]) {
			const comments =await  vscode.window.showInputBox({ 
				prompt:l10n.t('Enter Comment Content for <{0}>:',jsonpath),
				placeHolder: l10n.t('Enter Comment'),
				value: getJsonKeyComment(doc,jsonpath)
			});
			if(!comments) return
			await setJsonKeyComment(doc,jsonpath,comments)
		}else if (selectedOption === options[1]) {
			await deleteJsonKeyComment(doc,jsonpath)
		}
	}
}
