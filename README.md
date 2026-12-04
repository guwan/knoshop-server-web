# knoshop-server-web

knoshop-server 中台的运营后台（四个仓库之一），Vite 7 + React 19 + antd 6 + ProComponents。

页面：中台总览、OS 矩阵、软件与版本、服务包编排、脚本管理、解析测试台、审计日志。

## 开发

```bash
pnpm install
pnpm dev          # http://localhost:5174，/api/v1 代理到 http://localhost:8081
```

默认账号来自 knoshop-server 的 `KSHOP_ADMIN_USER/KSHOP_ADMIN_PASSWORD`。

## 构建

```bash
pnpm build        # tsc --noEmit && vite build → dist/
```

## License

Apache-2.0
