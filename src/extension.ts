import * as vscode from 'vscode';
import { LogInserter } from './core/LogInserter';
import { LogCleaner } from './core/LogCleaner';

export function activate(context: vscode.ExtensionContext) {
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
