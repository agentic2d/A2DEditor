# 启动 Research Build

需要 Node.js 22。发布包已包含前端构建产物和 Relay，无需 Git 子模组初始化或重新构建。

在发布包目录执行：

```sh
npm --prefix HttpWsRelay ci
export SIGNING_SECRET="$(openssl rand -hex 32)"
npm --prefix HttpWsRelay run dev:node
```

打开 `http://localhost:8798/` 编辑器与 MCP 使用同源连接，无需另启前端服务。

Relay 通过相对路径 `../dist` 加载前端。请保留发布包目录结构。


## CLI Agent：创建并启动浏览器 MCP 会话

**Agent 必须把返回的 `url` 原样回显给用户，让用户点击打开，并明确提醒：保持该浏览器页面打开。** 模型编辑实际在该页面中执行；未打开或关闭页面时不能操作。链接和 Authorization 都是访问凭据，请勿公开或写入共享日志。

```bash
BASE='https://你的部署域名'
curl --fail-with-body -sS -X POST "$BASE/api/launch" \
  -H 'Content-Type: application/json' \
  --data '{"expiresInSeconds":3600}' > launch.json
python3 - <<'PY'
import json
x=json.load(open('launch.json'))
print('请打开以下链接，并保持浏览器页面打开：\n'+x['url'])
PY
```

成功 HTTP 201，返回：

- `url`：编辑器启动链接，fragment 参数包含 `uuid`、`Authorization`、`relay`。页面读取后清除地址栏参数，自动恢复同一用户并连接 WS，不会另建用户。也兼容同名 query 参数，但不建议使用 query，因为可能进入服务器日志。
- `uuid`：会话用户 UUID。UUID 本身不是授权凭据。
- `authorization` / `headers.Authorization`：后续 HTTP 请求必须原样携带的 Bearer 凭据。
- `mcpEndpoint`：实际 MCP HTTP 地址，通常是 `/api/mcp`。不是 `url` 字段（后者是给用户点击的 UI 链接）。
- `wsEndpoint`：编辑器使用的 WS 地址。
- `expiresAt`：凭据过期时间，Unix 秒。默认一小时，`expiresInSeconds` 可为 60 至 31536000。

`/api` 是默认转发前缀；自定义 `FORWARD_PREFIX` 时，启动接口为 `<FORWARD_PREFIX>/launch`，以返回的 `mcpEndpoint` 为准。未连接时请求返回 502；未授权 401；过期或无效凭据不能自动退回创建另一个身份。同一身份不能同时在两个活动页面连接。

### 不支持 MCP 客户端的 Agent：用 curl 发 JSON-RPC

等待用户打开页面后，提取地址和 header（安全保存 launch.json）：

```bash
ENDPOINT=$(python3 -c 'import json; print(json.load(open("launch.json"))["mcpEndpoint"])')
AUTH=$(python3 -c 'import json; print(json.load(open("launch.json"))["authorization"])')
curl --fail-with-body -sS "$ENDPOINT" \
  -H "Authorization: $AUTH" -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

按 tools/list 返回的工具名和 inputSchema 调用，不要猜测工具参数：

```bash
curl --fail-with-body -sS "$ENDPOINT" \
  -H "Authorization: $AUTH" -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"实际工具名","arguments":{}}}'
```

先 inspect/query 再修改，并使用工具要求的最新 revision/state。HTTP 200 仍需检查 JSON-RPC `error` 及工具结果 `isError`。工具结果在 `result.content` 中。不要把 Authorization 发往别的域名。

当前启动接口是匿名创建签名身份，不是账号登录。公网部署需在入口层配置限流/访问控制。链接内是有效期内的 Bearer 凭据，不是一次性兑换票据；任何持有链接的人都拥有该身份的权限。

### 免责声明

该项目仅为动画研究目的发布。请遵照所在国家和（或）地区的法律使用。

本项目使用了AI编程技术。受限于目前的技术条件，AI无法保证其产生的代码自动避开现有的一切专利技术和专有代码。

如果您认为本项目侵犯了您的著作权或专利权，请在Issue中指出。
