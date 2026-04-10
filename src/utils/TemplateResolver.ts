export interface TemplateResolveData {
  prefix: string;
  fileName: string;
  line: number;
  variable: string;
}

export interface TemplateResolveOptions {
  includeFileName: boolean;
  includeLineNumber: boolean;
}

export function resolveTemplate(
  template: string,
  data: TemplateResolveData,
  options: TemplateResolveOptions
): string {
  const { prefix, fileName, line, variable } = data;
  const metadata = buildMetadataLabel(fileName, line, options);

  return template
    .replace(/%p/g, prefix)
    .replace(/%m/g, metadata)
    .replace(/%f/g, options.includeFileName ? fileName : '')
    .replace(/%l/g, options.includeLineNumber ? line.toString() : '')
    .replace(/%v/g, variable);
}

function buildMetadataLabel(
  fileName: string,
  line: number,
  options: TemplateResolveOptions
): string {
  if (options.includeFileName && options.includeLineNumber) {
    return ` ${fileName}:${line}`;
  }

  if (options.includeFileName) {
    return ` ${fileName}`;
  }

  if (options.includeLineNumber) {
    return ` line ${line}`;
  }

  return '';
}
