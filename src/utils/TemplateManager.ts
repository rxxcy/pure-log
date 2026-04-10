import { ConfigHelper } from './ConfigHelper';
import {
  getLanguageDefinition,
  requiresSpecialBlock
} from './LanguageSupport';
import {
  resolveTemplate,
  TemplateResolveData
} from './TemplateResolver';

export class TemplateManager {
  static getTemplate(languageId: string, isSpecialBlock: boolean = false): string | undefined {
    const customTemplates = ConfigHelper.getCustomTemplates();
    if (customTemplates[languageId]) {
      return customTemplates[languageId];
    }

    const definition = getLanguageDefinition(languageId);
    if (!definition) {
      return undefined;
    }

    if (requiresSpecialBlock(languageId) && !isSpecialBlock) {
      return undefined;
    }

    return definition.template;
  }

  static resolve(
    template: string,
    data: TemplateResolveData
  ): string {
    return resolveTemplate(template, data, {
      includeFileName: ConfigHelper.shouldIncludeFileName(),
      includeLineNumber: ConfigHelper.shouldIncludeLineNumber()
    });
  }
}
