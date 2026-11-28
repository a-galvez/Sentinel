FROM node:24-alpine AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .

# Vite inyecta las VITE_* en build, no en runtime.
ARG VITE_API_URL=http://localhost:5186/api/v1
ENV VITE_API_URL=$VITE_API_URL

RUN pnpm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
