# GeoTrack
### 基于美团接口的IP定位系统，使用CFWorker部署
![image](https://github.com/user-attachments/assets/a5418f61-acf1-4e65-a2f1-5f69c8fbffba)

## 项目结构
```
├── src/
│   ├── worker.ts          # Cloudflare Worker 主入口文件
│   └── site/              # 前端静态资源
│       ├── index.html     # 主页面
│       ├── main.ts        # 前端逻辑
│       └── styles.css     # 样式文件
├── wrangler.toml          # Cloudflare Worker 配置
└── README.md              # 项目说明
```

## 实现原理（接口来源于美团）
### IP查经纬度
https://apimobile.meituan.com/locate/v2/ip/loc?rgeo=true&ip=123.123.123.123

### 经纬度查地址
https://apimobile.meituan.com/group/v1/city/latlng/39.9042,116.4074?tag=0

## 部署说明
1. 安装依赖：`npm install`
2. 本地开发：`npm run dev`
3. 部署到 Cloudflare Workers：`npm run deploy`
4. 部署前预览：`npm run dry-run`

**注意**：首次部署可能需要运行 `npx wrangler login` 进行身份验证。

## API 接口
- `POST /api/query` - 查询IP地理位置信息
- `GET /api/clientip` - 获取客户端IP地址  
- `GET /?ip=xxx.xxx.xxx.xxx` - 通过URL参数查询IP
- `GET /` - 管理界面

## 技术栈
- **后端**: Cloudflare Workers (TypeScript)
- **前端**: Vanilla TypeScript + CSS3
- **地图**: 百度地图API
- **样式**: CSS Grid + Flexbox + CSS动画
