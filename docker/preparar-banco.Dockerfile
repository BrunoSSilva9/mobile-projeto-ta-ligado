# Imagem de uso único que prepara o banco: aplica as migrations e roda os seeds.
# Usada pelo serviço `preparar-banco` do docker-compose.yml (contexto = raiz do repositório).
FROM node:22-bookworm-slim

# O Prisma precisa do OpenSSL.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Só as dependências da API (o npm ci de workspace exige os package.json dos outros apps).
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/painel/package.json apps/painel/
COPY apps/mobile/package.json apps/mobile/
RUN npm ci -w apps/api --ignore-scripts

# Migrations, seeds e o domínio que o seed de demonstração importa.
COPY apps/api/tsconfig.json apps/api/
COPY apps/api/prisma apps/api/prisma
COPY apps/api/src/domain apps/api/src/domain

WORKDIR /app/apps/api
RUN npx prisma generate
