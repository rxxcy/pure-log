export interface TextEdit {
  start: number;
  end: number;
  newText: string;
}

export function getFmtImportEdit(text: string): TextEdit | null {
  if (hasNamedImport(text, 'fmt')) {
    return null;
  }

  const eol = detectEol(text);
  const importBlockMatch = text.match(/^import\s*\(([\s\S]*?)^\)/m);
  if (importBlockMatch && importBlockMatch.index !== undefined) {
    const insertAt = importBlockMatch.index + importBlockMatch[0].lastIndexOf(')');
    return {
      start: insertAt,
      end: insertAt,
      newText: `\t"fmt"${eol}`
    };
  }

  const singleImportMatch = text.match(/^import\s+(?:[\w.]+\s+)?"[^"]+"[ \t]*$/m);
  if (singleImportMatch && singleImportMatch.index !== undefined) {
    const insertAt = singleImportMatch.index + singleImportMatch[0].length;
    return {
      start: insertAt,
      end: insertAt,
      newText: `${eol}import "fmt"`
    };
  }

  const packageMatch = text.match(/^package\s+\w+/m);
  if (packageMatch && packageMatch.index !== undefined) {
    const insertAt = packageMatch.index + packageMatch[0].length;
    return {
      start: insertAt,
      end: insertAt,
      newText: `${eol}${eol}import "fmt"`
    };
  }

  return null;
}

function hasNamedImport(text: string, packageName: string): boolean {
  const blockImports = text.match(/^import\s*\(([\s\S]*?)^\)/gm) ?? [];
  for (const blockImport of blockImports) {
    if (blockImport.includes(`"${packageName}"`)) {
      return true;
    }
  }

  const singleImportPattern = /^import\s+(?:[\w.]+\s+)?"([^"]+)"[ \t]*$/gm;
  let match: RegExpExecArray | null;
  while ((match = singleImportPattern.exec(text)) !== null) {
    if (match[1] === packageName) {
      return true;
    }
  }

  return false;
}

function detectEol(text: string): string {
  return text.includes('\r\n') ? '\r\n' : '\n';
}
