import * as vscode from 'vscode';
import * as path from 'path';
import { ConfigHelper } from '../utils/ConfigHelper';
import { TemplateManager } from '../utils/TemplateManager';

export class LogInserter {
  async insertLog() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const { document, selection } = editor;
    const lineIndex = selection.active.line;
    const lineText = document.lineAt(lineIndex).text;
    const languageId = document.languageId;
    // 调试用：显示当前识别到的语言
    vscode.window.showInformationMessage(`PureLog: Detected language is "${languageId}"`);

    let variable = document.getText(selection).trim();
    if (!variable) {
      const range = document.getWordRangeAtPosition(selection.active);
      if (range) {
        variable = document.getText(range);
      }
    }
    if (!variable) variable = 'log';

    if (['vue', 'svelte', 'astro'].includes(languageId)) {
      if (!this.isInsideScriptBlock(document, selection.active, languageId)) {
        vscode.window.showInformationMessage(`PureLog: Please insert inside ${languageId === 'astro' ? 'Frontmatter' : '<script>'} block.`);
        return;
      }
    }

    const prefix = ConfigHelper.getPrefix();
    const fileName = path.basename(document.fileName);
    const template = TemplateManager.getTemplate(languageId, true);
    
    const logContent = TemplateManager.resolve(template, {
      prefix,
      fileName,
      line: lineIndex + 2,
      variable
    });

    const indentation = lineText.match(/^\s*/)?.[0] || '';
    const insertText = `\n${indentation}${logContent}`;

    await editor.edit((editBuilder) => {
      const endOfLine = document.lineAt(lineIndex).range.end;
      editBuilder.insert(endOfLine, insertText);
    });

    if (languageId === 'go') {
      await this.checkAndImportFmt(document);
    }
  }

  private isInsideScriptBlock(document: vscode.TextDocument, position: vscode.Position, languageId: string): boolean {
    const text = document.getText();
    const offset = document.offsetAt(position);

    if (languageId === 'astro') {
      // Astro 识别顶部的 --- ... --- 区域
      const astroRegex = /^---([\s\S]*?)---/m;
      const match = astroRegex.exec(text);
      if (match) {
        const start = match.index;
        const end = start + match[0].length;
        return offset >= start && offset <= end;
      }
      return false;
    }

    // Vue 和 Svelte 统一识别 <script> 块
    const scriptRegex = /<(script)[^>]*>([\s\S]*?)<\/script>/gi;
    let match;
    while ((match = scriptRegex.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      if (offset >= start && offset <= end) {
        return true;
      }
    }
    return false;
  }

  private async checkAndImportFmt(document: vscode.TextDocument) {
    const text = document.getText();
    if (/\bimport\s+([^{}\n]*\b"fmt"|(?=[^]*?\b"fmt")\([^)]+\))/g.test(text)) {
      return;
    }

    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    await editor.edit((editBuilder) => {
      const packageMatch = text.match(/^package\s+\w+/m);
      if (packageMatch && packageMatch.index !== undefined) {
        const insertPos = document.positionAt(packageMatch.index + packageMatch[0].length);
        editBuilder.insert(insertPos, '\n\nimport "fmt"');
      }
    });
  }
}
