import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/extension.ts'],
  format: ['cjs'],
  external: ['vscode'],
  clean: true,
  minify: process.env.NODE_ENV === 'production',
  sourcemap: true,
  treeshake: true,
  // VS Code 插件需要 commonjs 格式且 output 为单文件
  bundle: true,
  outDir: 'dist',
});
