# Build stage: install everything and build the client.
FROM node:26-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/engine/package.json packages/engine/
COPY packages/server/package.json packages/server/
COPY packages/client/package.json packages/client/
RUN npm ci
COPY packages packages
RUN npm run build

# Runtime stage: production dependencies, TypeScript sources run by Node directly, and the built client.
FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production PORT=2567
COPY package.json package-lock.json ./
COPY packages/engine/package.json packages/engine/
COPY packages/server/package.json packages/server/
COPY packages/client/package.json packages/client/
RUN npm ci --omit=dev && npm cache clean --force
COPY packages/engine/src packages/engine/src
COPY packages/server/src packages/server/src
COPY --from=build /app/packages/client/dist packages/client/dist
EXPOSE 2567
USER node
CMD ["node", "packages/server/src/index.ts"]
