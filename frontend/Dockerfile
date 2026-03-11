# 构建阶段
FROM node:20-alpine AS builder

WORKDIR /app

# 启用 pnpm（corepack 内置于 Node 16+）
RUN corepack enable && corepack prepare pnpm@latest --activate

# 配置淘宝镜像加速
RUN pnpm config set registry https://registry.npmmirror.com

# 先复制 package.json，利用 Docker 缓存层
COPY package.json ./

# 安装依赖
RUN pnpm install

# 复制源码并构建
COPY . .
RUN pnpm run build

# 生产阶段：Nginx 静态服务
FROM nginx:alpine

# 复制 nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 复制构建产物
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
