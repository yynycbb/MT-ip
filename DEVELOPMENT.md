# 开发指南

## 项目结构

```
src/
├── worker.ts          # Cloudflare Worker 主入口文件（构建生成）
├── site/              # 前端静态资源
│   ├── index.html     # 主页面模板
│   ├── main.ts        # 前端逻辑源码
│   └── styles.css     # 样式源码
├── build.js           # 构建脚本
└── worker.ts.bak      # 备份文件（可选）
```

## 开发流程

### 1. 本地开发
```bash
# 构建并启动开发服务器
npm run dev

# 或者分步执行
npm run build
npx wrangler dev --local --port 8788
```

### 2. 部署到 Cloudflare
```bash
# 构建并部署
npm run deploy

# 仅构建不部署
npm run build

# 部署前预览
npm run dry-run
```

## 构建说明

项目使用 `build.js` 脚本将模块化的源文件构建为单一的 `src/worker.ts` 文件：

1. **读取源文件**：从 `src/site/` 目录读取 HTML、CSS、JS 文件
2. **内容转义**：将文件内容转义为 JavaScript 字符串
3. **生成 Worker**：将转义后的内容内联到 worker.ts 中
4. **静态资源路由**：Worker 通过路由 `/`、`/styles.css`、`/main.js` 提供静态资源

## API 接口

- `GET /` - 主页面
- `GET /styles.css` - 样式文件
- `GET /main.js` - 前端脚本
- `POST /api/query` - IP 查询接口
- `GET /api/clientip` - 获取客户端 IP
- `GET /?ip=xxx` - 通过 URL 参数查询 IP

## 修改前端

1. **HTML**：编辑 `src/site/index.html`
2. **样式**：编辑 `src/site/styles.css`
3. **逻辑**：编辑 `src/site/main.ts`
4. **构建**：运行 `npm run build` 重新生成 worker.ts

## 修改后端

直接编辑 `src/worker.ts.bak`（如果存在）或修改 `build.js` 中的后端逻辑，然后重新构建。

## 注意事项

- Cloudflare Workers 不支持文件系统访问，所有资源必须内联
- 构建过程会覆盖 `src/worker.ts`，请勿直接修改该文件
- 开发时建议使用 `--local` 模式避免 OAuth 认证问题