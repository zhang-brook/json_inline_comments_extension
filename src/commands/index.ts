import * as vscode from 'vscode';
import { addComments } from './addComments'
import { clearComments } from './clearComments'
import { editComments } from './editComments'


export default (context: vscode.ExtensionContext) => { 
	context.subscriptions.push(...[
		vscode.commands.registerCommand('jsonInlineComments.addComments',addComments(context)),
		vscode.commands.registerCommand('jsonInlineComments.clearComments',clearComments(context)),   
		vscode.commands.registerCommand('jsonInlineComments.editComments',editComments(context))   
	])
}
