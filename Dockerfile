FROM node:24-alpine

WORKDIR /app

# Copiar manifiestos para aprovechar la caché de capas de Docker
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copiar el código fuente de la aplicación (secretos excluidos vía .dockerignore)
COPY . .

# Compilar los archivos estáticos en dist/ y asignar permisos al usuario no-root
RUN npm run build && chown -R node:node /app

USER node

# HOST=0.0.0.0 es necesario para aceptar conexiones externas al contenedor
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

EXPOSE 3000

CMD ["node", "server/local.mjs"]
