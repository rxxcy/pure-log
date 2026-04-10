import * as vscode from 'vscode';
import { LogInserter } from './core/LogInserter';
import { LogCleaner } from './core/LogCleaner';

export function activate(context: vscode.ExtensionContext) {
  // 增加显式弹窗，确认插件已加载
  vscode.window.showInformationMessage('Pure Log is now active!');
  console.log('Pure Log extension is active');

  const logInserter = new LogInserter();
  const logCleaner = new LogCleaner();

  context.subscriptions.push(
    vscode.commands.registerCommand('pure-log.insertLog', async () => {
      try {
        await logInserter.insertLog();
      } catch (error) {
        vscode.window.showErrorMessage(`PureLog Error: ${error}`);
      }
    }),
    vscode.commands.registerCommand('pure-log.deleteLogs', async () => {
      try {
        await logCleaner.deleteAllLogs();
      } catch (error) {
        vscode.window.showErrorMessage(`PureLog Error: ${error}`);
      }
    }),
    vscode.commands.registerCommand('pure-log.toggleLogs', async () => {
      try {
        await logCleaner.toggleLogs();
      } catch (error) {
        vscode.window.showErrorMessage(`PureLog Error: ${error}`);
      }
    })
  );
}

export function deactivate() {}
