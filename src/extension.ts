import * as vscode from 'vscode';
import type MarkdownIt from 'markdown-it';
import { addMermaidFences } from './fences';

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(vscode.commands.registerCommand('mermaidPreview.openExample', async () => {
    const example = vscode.Uri.joinPath(context.extensionUri, 'examples', 'sample.md');
    const content = new TextDecoder().decode(await vscode.workspace.fs.readFile(example));
    const document = await vscode.workspace.openTextDocument({ language: 'markdown', content });
    await vscode.window.showTextDocument(document);
    await vscode.commands.executeCommand('markdown.showPreviewToSide', document.uri);
  }));

  return {
    extendMarkdownIt(md: MarkdownIt) {
      // The native renderer and its Marketplace predecessor already own Mermaid fences.
      const providers = ['vscode.mermaid-markdown-features', 'bierner.markdown-mermaid'];
      return providers.some(id => vscode.extensions.getExtension(id)) ? md : addMermaidFences(md);
    },
  };
}
