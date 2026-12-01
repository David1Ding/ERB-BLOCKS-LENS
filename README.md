# ERB Block Lens 0.3.0

面向 `*.java.erb` 的 Java ERB 语言模式。Java 片段复用 VS Code 自带的 Java TextMate 语法，行首 `%`（可带缩进）及 `<% ... %>`、`<%= ... %>` 内部复用 Ruby 语法。`<%# ... %>` 显示为 ERB 注释。插件不会修改或执行模板。

## 安装和验证

在 VS Code 桌面版 1.74 或更高版本打开命令面板，选择 `Extensions: Install from VSIX...`，然后选择 VSIX。打开 `demo.java.erb`，确认右下角语言模式为 `Java ERB`。如果之前配置过 `*.erb` 文件关联，可添加更具体的 `"*.java.erb": "java-erb"`。确认内置 Java Language Basics 和 Ruby Language Basics 已启用。

光标放到 Ruby 控制行，查看块配对高亮。命令 `ERB Block Lens: Jump to Matching Block Boundary` 在配对位置跳转。使用 `Developer: Inspect Editor Tokens and Scopes` 可检查 Java 和 Ruby 的语法 scopes。

## 源码

按 F5 启动扩展开发窗口。`node test.js` 运行纯 JavaScript 块配对测试。可用 `npx.cmd --yes @vscode/vsce package --allow-missing-repository --skip-license` 在 Windows 重新打包（需要 Node.js 22+）。

这是语法高亮和只读导航，不提供 Java/Ruby 语言服务器的自动补全、类型检查或混合格式化。复杂 Ruby 语法的块跳转仍为启发式。例子包含 Java 字符串里的 ERB 表达式，主题实际颜色由 VS Code 决定。

## 区域配色

Java 区域使用冷蓝底色，Ruby/ERB 使用暖橙底色。行内标签按边界分色，不覆盖 TextMate 前景色。可通过 `erbBlockLens.regionTints` 关闭。主题颜色 `erbBlockLens.javaBackground` 和 `erbBlockLens.rubyBackground` 可在 `workbench.colorCustomizations` 调整。
