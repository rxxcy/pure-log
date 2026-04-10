export const PURE_LOG_MARKER = 'pure-log-managed';

export interface LanguageDefinition {
  readonly template: string;
  readonly commentPrefix: '//' | '#';
  readonly requiresSpecialBlock?: boolean;
}

export const LANGUAGE_DEFINITIONS: Record<string, LanguageDefinition> = {
  javascript: { template: "console.log('%p%m ~ %v:', %v);", commentPrefix: '//' },
  typescript: { template: "console.log('%p%m ~ %v:', %v);", commentPrefix: '//' },
  javascriptreact: { template: "console.log('%p%m ~ %v:', %v);", commentPrefix: '//' },
  typescriptreact: { template: "console.log('%p%m ~ %v:', %v);", commentPrefix: '//' },
  vue: {
    template: "console.log('%p%m ~ %v:', %v);",
    commentPrefix: '//',
    requiresSpecialBlock: true
  },
  svelte: {
    template: "console.log('%p%m ~ %v:', %v);",
    commentPrefix: '//',
    requiresSpecialBlock: true
  },
  astro: {
    template: "console.log('%p%m ~ %v:', %v);",
    commentPrefix: '//',
    requiresSpecialBlock: true
  },
  python: { template: "print('%p%m ~ %v:', %v)", commentPrefix: '#' },
  go: { template: 'fmt.Printf("%p%m ~ %v: %+v\\n", %v)', commentPrefix: '//' }
};

export function getLanguageDefinition(languageId: string): LanguageDefinition | undefined {
  return LANGUAGE_DEFINITIONS[languageId];
}

export function isSupportedLanguage(languageId: string): boolean {
  return Object.prototype.hasOwnProperty.call(LANGUAGE_DEFINITIONS, languageId);
}

export function requiresSpecialBlock(languageId: string): boolean {
  return Boolean(getLanguageDefinition(languageId)?.requiresSpecialBlock);
}

export function getManagementComment(languageId: string): string | undefined {
  const definition = getLanguageDefinition(languageId);
  if (!definition) {
    return undefined;
  }

  return `${definition.commentPrefix} ${PURE_LOG_MARKER}`;
}

export function appendManagementMarker(logContent: string, languageId: string): string {
  const managementComment = getManagementComment(languageId);
  if (!managementComment) {
    return logContent;
  }

  return `${logContent.trimEnd()} ${managementComment}`;
}

export function hasManagementMarker(lineText: string, languageId: string): boolean {
  const managementComment = getManagementComment(languageId);
  if (!managementComment) {
    return false;
  }

  return lineText.includes(managementComment);
}

export function toggleManagedLineComment(lineText: string, languageId: string): string {
  const definition = getLanguageDefinition(languageId);
  if (!definition || !hasManagementMarker(lineText, languageId)) {
    return lineText;
  }

  const escapedPrefix = escapeRegExp(definition.commentPrefix);
  const uncommentPattern = new RegExp(`^(\\s*)${escapedPrefix}\\s?`);

  if (uncommentPattern.test(lineText)) {
    return lineText.replace(uncommentPattern, '$1');
  }

  return lineText.replace(/^(\s*)/, `$1${definition.commentPrefix} `);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
