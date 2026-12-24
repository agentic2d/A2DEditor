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


## 动作约束

在编辑器顶部选择 **动作约束**。苹果兔正面骨架会按网格和骨骼绑定自动识别，默认检查手掌与脸部重叠、手掌高于肩部这两种情况。其他角色默认关闭。使用相似骨架时，可以展开「网格与骨骼绑定」，选择脸、每个手掌网格以及对应的肩骨和直接子骨骼。换手贴图有独立网格时需分别绑定。

- 选择一个动作，点「检查当前动作」或「检查所选动作」查看违规时间和峰值。手动检查使用对话框中当前设置，不会改动动作。
- 点「保存约束」将设置写入工程历史，可撤销。再把工程另存为 `.a2dw` 即可带走规则。旧编辑器可能不认识 `authoring.motionConstraints`，请保留原工程。运行时导出不包含编辑器的校验逻辑。
- AI 可从 MCP 的 `inspect` 工具读取 `project` 或 `settings` 范围的 `motionConstraints`。启用后，新增或更改动作须在提交前通过检查。违规时整个事务回滚，版本号保持不变。工具返回 `MOTION_CONSTRAINT` 和原因，若有违规明细，`report.violations` 会给出网格、规则、首次、末次和峰值时间。请根据反馈调整关键帧和插值后重新提交。编辑器不会替生成器改写动作。
- 手工编辑与打开现有工程保留原动作。检查不涉及未更改的旧动作。首次载入的工程可以包含历史违规，后续受保护的 MCP 写入无法关闭规则。

每条动作按每秒至少 60 次或动画帧率的两倍采样，取较大值，同时检查所有关键帧和首尾。检查器根据骨骼、混合形状和纹理透明度计算轮廓，默认把手臂末端 40% 视为手掌。看不见的备用手掌跳过，绘制在脸后面的手掌仍然参与检查。报告中的高度采用配置指定的模型像素比例。极短的采样间隔内仍可能漏检。使用物理模拟、部分变形器或裁剪蒙版等暂不支持的绑定时，受保护的动作提交会返回错误。

在仓库根目录使用 Node.js 22 运行测试和构建。

```sh
npm ci
npx vitest run --root . tests
npm run build
```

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
