# Mermaid Preview (Keta)

在 VS Code 的 Markdown 预览中查看 Mermaid 流程图、时序图等图表。

打开 Markdown 文件，按 `Ctrl+Shift+V` 预览。按 `Ctrl+K V` 可在侧边预览，编辑代码块时图表会同步刷新。在 macOS 上使用 `Cmd` 代替 `Ctrl`。

```mermaid
flowchart LR
    A[编写 Markdown] --> B[预览图表]
```

在命令面板运行 **Mermaid Preview: 打开示例**，可并排查看和修改一份含流程图、时序图的示例副本。

支持 VS Code 1.96 及以上版本。已启用 VS Code 内置 Mermaid 扩展或 Markdown Preview Mermaid Support 时，沿用该扩展的渲染及设置。其他情况下使用 VSIX 内的 Mermaid，离线渲染代码块，并在有语法错误的图旁显示错误信息。

## 开发与安装

使用 Node.js 22.12 或以上版本。

```sh
npm ci
npm run check
npm test
npm run package
npm run test:ui
code --install-extension keta-mermaid-preview-0.1.0.vsix
```

界面测试会在独立配置中安装 VSIX 并启动 VS Code 1.96.4。可用 `VSCODE_EXECUTABLE_PATH` 指定已有的测试版 VS Code 可执行文件。
