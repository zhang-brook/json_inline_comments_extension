/**
 * 清空当前文档的所有注释
 * 
 */
import { l10n,ExtensionContext,window,workspace } from 'vscode';
import { getCurrentDocument } from '../utils/getCurrentDocument';
import { clearDocumentComments } from '../utils/documentComments';

 


export function clearComments(context: ExtensionContext) {
    return async () => {
		const doc = getCurrentDocument()
		if(!doc) return
		let result =await window.showQuickPick(['Yes', 'No'], {
			title: l10n.t('Are you sure want to clear all comments for {0}?',workspace.asRelativePath(doc.uri)),	
		})
		if(result && result === 'Yes'){
			await clearDocumentComments(doc)
		}            
	}
}


