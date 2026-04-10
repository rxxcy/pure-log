import * as vscode from 'vscode';
import { ConfigHelper } from '../utils/ConfigHelper';

export class LogCleaner {
  private getRegex(): RegExp {
    const prefix = ConfigHelper.getPrefix();
    const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // 增加支持识别 print(...)
    return new RegExp(`^(\\s*)(\\/\\/\\s*|#\\s*)?(console\\.log|fmt\\.Printf|print)\\(.*${escapedPrefix}.*\\);?`, 'gm');
  }

  async deleteAllLogs() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const document = editor.document;
    const text = document.getText();
    const regex = this.getRegex();
    
    let match;
    const ranges: vscode.Range[] = [];

    while ((match = regex.exec(text)) !== null) {
      const startPos = document.positionAt(match.index);
      const lineRange = document.lineAt(startPos.line).rangeIncludingLineBreak;
      ranges.push(lineRange);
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
    const text = document.getText();
    const regex = this.getRegex();
    const isPython = document.languageId === 'python';
    const commentChar = isPython ? '#' : '//';
    
    await editor.edit((editBuilder) => {
      let match;
      while ((match = regex.exec(text)) !== null) {
        const fullMatch = match[0];
        const indentation = match[1];
        const commentPart = match[2];

        const startPos = document.positionAt(match.index);
        const endPos = document.positionAt(match.index + fullMatch.length);
        const range = new vscode.Range(startPos, endPos);

        if (commentPart) {
          const uncommented = fullMatch.replace(commentPart, '');
          editBuilder.replace(range, uncommented);
        } else {
          const commented = fullMatch.replace(indentation, `${indentation}${commentChar} `);
          editBuilder.replace(range, commented);
        }
      }
    });
  }
}
