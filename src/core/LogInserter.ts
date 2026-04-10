import * as vscode from 'vscode';
import * as path from 'path';
import { ConfigHelper } from '../utils/ConfigHelper';
import { TemplateManager } from '../utils/TemplateManager';
import {
  appendManagementMarker,
  isSupportedLanguage,
  requiresSpecialBlock
} from '../utils/LanguageSupport';
import { isOffsetInsideAstroFrontmatter } from '../utils/AstroFrontmatter';
import { getFmtImportEdit } from '../utils/GoImportHelper';

export class LogInserter {
  async insertLog() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const { document, selection } = editor;
    const lineIndex = selection.active.line;
    const lineText = document.lineAt(lineIndex).text;
    const languageId = document.languageId;

    if (!isSupportedLanguage(languageId)) {
      vscode.window.showInformationMessage(`PureLog: Language "${languageId}" is not supported.`);
      return;
    }

    let variable = document.getText(selection).trim();
    if (!variable) {
      const range = document.getWordRangeAtPosition(selection.active);
      if (range) {
        variable = document.getText(range);
      }
    }
    if (!variable) variable = 'log';

    if (requiresSpecialBlock(languageId)) {
      if (!this.isInsideScriptBlock(document, selection.active, languageId)) {
        vscode.window.showInformationMessage(`PureLog: Please insert inside ${languageId === 'astro' ? 'Frontmatter' : '<script>'} block.`);
        return;
      }
    }

    const prefix = ConfigHelper.getPrefix();
    const fileName = path.basename(document.fileName);
    const template = TemplateManager.getTemplate(languageId, true);
    if (!template) {
      vscode.window.showInformationMessage(`PureLog: Language "${languageId}" is not supported.`);
      return;
    }

    const logContent = TemplateManager.resolve(template, {
      prefix,
      fileName,
      line: lineIndex + 2,
      variable
    });
    const managedLogContent = appendManagementMarker(logContent, languageId);

    const indentation = lineText.match(/^\s*/)?.[0] || '';
    const insertText = `\n${indentation}${managedLogContent}`;

    await editor.edit((editBuilder) => {
      const endOfLine = document.lineAt(lineIndex).range.end;
      editBuilder.insert(endOfLine, insertText);
    });

    if (languageId === 'go') {
      await this.checkAndImportFmt(editor);
    }
  }

  private isInsideScriptBlock(document: vscode.TextDocument, position: vscode.Position, languageId: string): boolean {
    const text = document.getText();
    const offset = document.offsetAt(position);

    if (languageId === 'astro') {
      return isOffsetInsideAstroFrontmatter(text, offset);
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

  private async checkAndImportFmt(editor: vscode.TextEditor) {
    const document = editor.document;
    const text = document.getText();
    const edit = getFmtImportEdit(text);
    if (!edit) {
      return;
    }

    await editor.edit((editBuilder) => {
      editBuilder.replace(
        new vscode.Range(document.positionAt(edit.start), document.positionAt(edit.end)),
        edit.newText
      );
    });
  }
}
