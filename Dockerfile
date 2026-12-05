# ---------- 构建阶段 ----------
# 两个基础镜像都可覆盖，便于在受限网络下改用镜像加速地址
ARG NODE_IMAGE=node:22-alpine
ARG NGINX_IMAGE=nginx:alpine

FROM ${NODE_IMAGE} AS builder

WORKDIR /app

# 先只拷贝依赖清单，利用层缓存：源码变动不会重新安装依赖
COPY package.json package-lock.json ./
RUN npm ci

# 拷贝构建所需源码（node_modules / dist 由 .dockerignore 排除）
COPY . .

# 仓库不含真实内容。默认回退到脱敏示例 content.example/；
# 要发布真实内容，把 content/ 从 .dockerignore 里放行并在构建上下文里提供：
#   docker build --build-context ... 或临时注释 .dockerignore 中的 content/
# 也可以通过 --build-arg WITH_CONTENT=1 并在上下文中带上 content/
RUN if [ -f content/resume.json ]; then \
      echo "using provided content/"; \
    else \
      echo "content/ not found, falling back to content.example/"; \
      cp -r content.example content; \
    fi

# VITE_SITE_URL 参与 sitemap / robots / feed / JSON-LD / OG 图的生成，
# 必须在构建期注入（Vite 会把 import.meta.env 内联进产物）
ARG VITE_SITE_URL=http://localhost:8080
ARG VITE_DATA_SOURCE=local
ARG VITE_SITE_NAME=
ARG VITE_SITE_DESCRIPTION=
ARG VITE_FOOTER_TEXT=
ENV VITE_SITE_URL=$VITE_SITE_URL
ENV VITE_DATA_SOURCE=$VITE_DATA_SOURCE
ENV VITE_SITE_NAME=$VITE_SITE_NAME
ENV VITE_SITE_DESCRIPTION=$VITE_SITE_DESCRIPTION
ENV VITE_FOOTER_TEXT=$VITE_FOOTER_TEXT

RUN npm run build

# ---------- 运行阶段 ----------
FROM ${NGINX_IMAGE}

# 静态站点配置：目录 index 解析 + 404 兜底 + 资源缓存
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

# 只搬运构建产物
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

# 用 127.0.0.1 而非 localhost：容器内 localhost 可能解析到 ::1，而 nginx 只监听 IPv4
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/ || exit 1
