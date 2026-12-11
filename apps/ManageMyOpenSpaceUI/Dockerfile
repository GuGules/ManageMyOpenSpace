FROM node:24.22.3-trixie as builder

WORKDIR /build

COPY . .

RUN npm ci

RUN npm run build

FROM nginx:latest

WORKDIR /usr/share/nginx/html

COPY --from=builder /build/dist . 