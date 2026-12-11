FROM node:24.22.3-trixie AS builder

WORKDIR /build

COPY . . 

RUN npm install
RUN npm run build

FROM node:24.22.3-trixie AS server

WORKDIR /app

RUN adduser api
RUN chown -Rf api /app
USER api

COPY --from=builder /build/dist .
COPY --from=builder /build/package.json . 
COPY --from=builder /build/package-lock.json . 

RUN npm ci

CMD ["npm","run","start:prod"]