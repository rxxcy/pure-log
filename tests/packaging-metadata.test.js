const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..');
const packageJson = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8')
);

test('uses explicit onCommand activation events for each contributed command', () => {
  const commands = packageJson.contributes?.commands?.map((command) => command.command) ?? [];
  const activationEvents = packageJson.activationEvents ?? [];

  assert.ok(commands.length > 0, 'expected contributed commands to exist');
  assert.ok(Array.isArray(activationEvents), 'expected activationEvents to be an array');
  assert.ok(!activationEvents.includes('*'), 'star activation should not be used');

  assert.deepEqual(
    activationEvents.slice().sort(),
    commands.map((command) => `onCommand:${command}`).sort()
  );
});

test('includes an on-disk license file for packaging', () => {
  const candidates = ['LICENSE', 'LICENSE.md', 'LICENSE.txt'];
  const found = candidates.some((candidate) =>
    fs.existsSync(path.join(repoRoot, candidate))
  );

  assert.ok(found, 'expected a LICENSE, LICENSE.md, or LICENSE.txt file');
});

test('defines a package allowlist with the files property', () => {
  const files = packageJson.files;

  assert.ok(Array.isArray(files), 'expected package.json to define a files array');
  assert.ok(files.includes('dist'), 'expected packaged files to include dist');
  assert.ok(files.includes('package.nls.json'), 'expected packaged files to include package.nls.json');
  assert.ok(
    files.includes('package.nls.zh-cn.json'),
    'expected packaged files to include package.nls.zh-cn.json'
  );
});
