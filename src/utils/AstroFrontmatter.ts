export interface TextRange {
  start: number;
  end: number;
}

export function getAstroFrontmatterRange(text: string): TextRange | null {
  const match = text.match(/^---(?:\r?\n|\r)([\s\S]*?)(?:\r?\n|\r)---/);
  if (!match) {
    return null;
  }

  return {
    start: 0,
    end: match[0].length
  };
}

export function isOffsetInsideAstroFrontmatter(text: string, offset: number): boolean {
  const range = getAstroFrontmatterRange(text);
  return Boolean(range && offset >= range.start && offset <= range.end);
}
