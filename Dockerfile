FROM node:22.23.4-alpine@sha256:0e1754758c2df4cfa3e68d59e2e1b7374bb7fd9ea6328eaaacf15cc934af8202 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.31-alpine@sha256:b5047b9b76845eac124358373c6852377c52e4b05834a47647e955dd91cb8f1e
ARG RELEASE_ID
RUN test -n "${RELEASE_ID}"

ENV RELEASE_ID="${RELEASE_ID}"

LABEL org.opencontainers.image.version="${RELEASE_ID}" \
      com.montra2.release-id="${RELEASE_ID}"

COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN sed -i "s/__HELM_RELEASE_ID__/${RELEASE_ID}/g" /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO /dev/null http://localhost:8080/ || exit 1
