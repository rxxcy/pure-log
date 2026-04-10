import * as vscode from 'vscode';
import {
  hasManagementMarker,
  toggleManagedLineComment
} from '../utils/LanguageSupport';

export class LogCleaner {
  async deleteAllLogs() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const document = editor.document;
    const ranges: vscode.Range[] = [];
    const languageId = document.languageId;

    for (let line = 0; line < document.lineCount; line++) {
      const lineRange = document.lineAt(line).rangeIncludingLineBreak;
      if (hasManagementMarker(document.lineAt(line).text, languageId)) {
        ranges.push(lineRange);
      }
    }

    if (ranges.length === 0) {
      vscode.window.showInformationMessage('PureLog: No logs found to delete.');
      return;
    }

    await editor.edit((editBuilder) => {
      ranges.forEach((range) => {
        editBuilder.delete(range);
      });
    });

    vscode.window.showInformationMessage(`PureLog: Deleted ${ranges.length} logs.`);
  }

  async toggleLogs() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const document = editor.document;
    const languageId = document.languageId;
    
    await editor.edit((editBuilder) => {
      for (let line = 0; line < document.lineCount; line++) {
        const currentLine = document.lineAt(line);
        if (!hasManagementMarker(currentLine.text, languageId)) {
          continue;
        }

        editBuilder.replace(currentLine.range, toggleManagedLineComment(currentLine.text, languageId));
      }
    });
  }
}
