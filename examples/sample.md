# Mermaid Preview 示例

修改下方的节点文字，右侧预览会同步更新。

## 流程图

```mermaid
flowchart LR
    A[编写 Markdown] --> B{预览正确吗？}
    B -->|是| C[保存文档]
    B -->|否| A
```

## 时序图

```mermaid
sequenceDiagram
    participant U as 作者
    participant V as VS Code
    U->>V: 打开 Markdown 预览
    V-->>U: 显示 Mermaid 图
```
