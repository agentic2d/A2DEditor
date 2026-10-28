# 启动发布版

需要 Node.js 22。发布包已包含前端构建产物和 Relay，无需 Git 子模组初始化或重新构建。

在发布包目录执行：

```sh
npm --prefix HttpWsRelay ci
export SIGNING_SECRET="$(openssl rand -hex 32)"
npm --prefix HttpWsRelay run dev:node
```

打开 `http://localhost:8798/` 查看 Relay 配置，或直接打开
`http://localhost:8798/editor/`。编辑器与 MCP 使用同源连接，无需另启前端服务。

Relay 通过相对路径 `../dist` 加载前端。请保留发布包目录结构。
