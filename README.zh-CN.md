# Pure Log (纯净日志)

**Pure Log** 是一款高性能、无广告、纯净的 VS Code 扩展。专为跨多语言开发设计，帮助开发者轻松插入、管理和清理调试日志。

---

## 🚀 核心特性

- **多语言深度支持**: 完美支持 JavaScript, TypeScript, React (JSX/TSX), Vue, Svelte, Astro, Python, 和 Go。
- **智能区块识别**: 
  - 在 **Vue/Svelte** 中，仅在 `<script>` 块内插入。
  - 在 **Astro** 中，仅在顶部的 Frontmatter 脚本区插入。
  - 在 **Go** 中，自动检查并静默引入 `import "fmt"`。
- **变量智能检测**: 自动识别光标下的变量名，或根据当前选中的文本生成日志。
- **一键清理**: 快速删除所有由本插件生成的日志，绝不误删您的手动日志。
- **注释切换**: 通过快捷键快速批量注释或取消注释所有调试日志。
- **高度可定制**: 自定义前缀（支持 Emoji）、文件名、行号以及多语言自定义模板。

## ⌨️ 默认快捷键

| 命令 | Windows/Linux | macOS |
| --- | --- | --- |
| **插入日志 (Insert)** | `Shift + Alt + L` | `Shift + Alt + L` |
| **删除所有日志 (Delete)** | `Ctrl + Alt + D` | `Cmd + Alt + D` |
| **切换日志注释 (Toggle)** | `Ctrl + Alt + T` | `Cmd + Alt + T` |

## ⚙️ 配置项 (Settings)

您可以在 VS Code 的 `settings.json` 中自定义以下行为：

- `pure-log.prefix`: 日志前缀（默认：`🚀`）。
- `pure-log.includeFileName`: 是否包含文件名（默认：`true`）。
- `pure-log.includeLineNumber`: 是否包含行号（默认：`true`）。
- `pure-log.templates`: 为特定语言定义自定义模板。
  - 占位符：%p (前缀), %f (文件名), %l (行号), %v (变量名)。

## 🛠️ 支持的语言与模板

- **JavaScript / TypeScript**: 使用 `console.log()`
- **Vue / Svelte / Astro**: 具备区块识别的 `console.log()`
- **Python**: 使用 `print()`
- **Go**: 使用 `fmt.Printf()` (支持自动包导入)

---

## 📄 许可证

MIT © [rxxcy](https://github.com/rxxcy)
