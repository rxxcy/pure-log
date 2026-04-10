import * as vscode from 'vscode';

export interface CustomTemplates {
  [languageId: string]: string;
}

export class ConfigHelper {
  private static get config() {
    return vscode.workspace.getConfiguration('pure-log');
  }

  static getPrefix(): string {
    return this.config.get<string>('prefix', '🚀');
  }

  static getCustomTemplates(): CustomTemplates {
    return this.config.get<CustomTemplates>('templates', {});
  }

  static shouldIncludeFileName(): boolean {
    return this.config.get<boolean>('includeFileName', true);
  }

  static shouldIncludeLineNumber(): boolean {
    return this.config.get<boolean>('includeLineNumber', true);
  }
}
