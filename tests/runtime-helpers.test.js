const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

const originalTsLoader = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020
    },
    fileName: filename
  });

  module._compile(outputText, filename);
};

const {
  appendManagementMarker,
  hasManagementMarker,
  isSupportedLanguage,
  toggleManagedLineComment
} = require('../src/utils/LanguageSupport.ts');
const { resolveTemplate } = require('../src/utils/TemplateResolver.ts');
const {
  getAstroFrontmatterRange,
  isOffsetInsideAstroFrontmatter
} = require('../src/utils/AstroFrontmatter.ts');
const { getFmtImportEdit } = require('../src/utils/GoImportHelper.ts');

test('supported language detection rejects unsupported editors', () => {
  assert.equal(isSupportedLanguage('typescript'), true);
  assert.equal(isSupportedLanguage('json'), false);
});

test('template resolution preserves custom spacing', () => {
  const output = resolveTemplate(
    "console.log('%p  %v', %v);",
    { prefix: 'DBG', fileName: 'demo.ts', line: 7, variable: 'value' },
    { includeFileName: true, includeLineNumber: true }
  );

  assert.equal(output, "console.log('DBG  value', value);");
});

test('managed marker is appended and toggle only changes the leading comment', () => {
  const managed = appendManagementMarker('console.log(value);', 'javascript');
  assert.equal(managed, 'console.log(value); // pure-log-managed');
  assert.equal(hasManagementMarker(managed, 'javascript'), true);

  const commented = toggleManagedLineComment(`  ${managed}`, 'javascript');
  assert.equal(commented, '  // console.log(value); // pure-log-managed');

  const uncommented = toggleManagedLineComment(commented, 'javascript');
  assert.equal(uncommented, `  ${managed}`);
});

test('astro frontmatter is only detected at file start', () => {
  const astro = `---\nconst name = 'demo';\n---\n<div />`;
  const range = getAstroFrontmatterRange(astro);

  assert.deepEqual(range, { start: 0, end: astro.indexOf('\n<div') });
  assert.equal(isOffsetInsideAstroFrontmatter(astro, 10), true);
  assert.equal(isOffsetInsideAstroFrontmatter(astro, astro.length - 1), false);

  const notFrontmatter = `const x = 1;\n---\nnot frontmatter\n---`;
  assert.equal(getAstroFrontmatterRange(notFrontmatter), null);
});

test('go fmt import edit handles empty imports, single imports, and import blocks', () => {
  const noImport = 'package main\n\nfunc main() {}\n';
  assert.deepEqual(getFmtImportEdit('package main\n\nfunc main() {}\n'), {
    start: noImport.indexOf('\n\nfunc'),
    end: noImport.indexOf('\n\nfunc'),
    newText: '\n\nimport "fmt"'
  });

  const singleImport = 'package main\n\nimport "os"\n\nfunc main() {}\n';
  assert.deepEqual(getFmtImportEdit(singleImport), {
    start: singleImport.indexOf('\n\nfunc'),
    end: singleImport.indexOf('\n\nfunc'),
    newText: '\nimport "fmt"'
  });

  const importBlock = 'package main\n\nimport (\n\t"os"\n)\n\nfunc main() {}\n';
  assert.deepEqual(getFmtImportEdit(importBlock), {
    start: importBlock.indexOf('\n)\n') + 1,
    end: importBlock.indexOf('\n)\n') + 1,
    newText: '\t"fmt"\n'
  });

  assert.equal(getFmtImportEdit('package main\n\nimport "fmt"\n'), null);
});

if (originalTsLoader) {
  require.extensions['.ts'] = originalTsLoader;
} else {
  delete require.extensions['.ts'];
}
