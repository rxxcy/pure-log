import { ConfigHelper } from './ConfigHelper';

export class TemplateManager {
  private static readonly DEFAULT_TEMPLATES: Record<string, string> = {
    'javascript': "console.log('%p %f:%l ~ %v:', %v);",
    'typescript': "console.log('%p %f:%l ~ %v:', %v);",
    'javascriptreact': "console.log('%p %f:%l ~ %v:', %v);",
    'typescriptreact': "console.log('%p %f:%l ~ %v:', %v);",
    'vue': "console.log('%p %f:%l ~ %v:', %v);",
    'svelte': "console.log('%p %f:%l ~ %v:', %v);",
    'astro': "console.log('%p %f:%l ~ %v:', %v);",
    'python': "print('%p %f:%l ~ %v:', %v)",
    'go': 'fmt.Printf("%p %f:%l ~ %v: %+v\\n", %v)'
  };

  static getTemplate(languageId: string, isSpecialBlock: boolean = false): string {
    const customTemplates = ConfigHelper.getCustomTemplates();
    if (customTemplates[languageId]) {
      return customTemplates[languageId];
    }
    // 如果在非脚本块中，返回空字符串
    if (['vue', 'svelte', 'astro'].includes(languageId) && !isSpecialBlock) {
      return ''; 
    }
    return this.DEFAULT_TEMPLATES[languageId] || "console.log('%v:', %v);";
  }

  static resolve(
    template: string,
    data: { prefix: string; fileName: string; line: number; variable: string }
  ): string {
    const { prefix, fileName, line, variable } = data;
    const includeFile = ConfigHelper.shouldIncludeFileName();
    const includeLine = ConfigHelper.shouldIncludeLineNumber();

    return template
      .replace(/%p/g, prefix)
      .replace(/%f/g, includeFile ? fileName : '')
      .replace(/%l/g, includeLine ? line.toString() : '')
      .replace(/%v/g, variable)
      .replace(/\s{2,}/g, ' ')
      .trim();
  }
}
