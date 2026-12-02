FROM node:22-alpine AS build
WORKDIR /workspace
RUN corepack enable
COPY package.json pnpm-workspace.yaml ./
COPY apps/orders-service/package.json apps/orders-service/package.json
COPY packages/eventing/package.json packages/eventing/package.json
RUN pnpm install --no-frozen-lockfile
COPY tsconfig.base.json tsconfig.base.json
COPY apps/orders-service apps/orders-service
COPY packages/eventing packages/eventing
RUN pnpm --filter @aol/orders-service build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable
COPY --from=build /workspace/package.json /workspace/pnpm-workspace.yaml ./
COPY --from=build /workspace/apps/orders-service/package.json apps/orders-service/package.json
COPY --from=build /workspace/packages/eventing/package.json packages/eventing/package.json
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/apps/orders-service/node_modules apps/orders-service/node_modules
COPY --from=build /workspace/packages/eventing/node_modules packages/eventing/node_modules
COPY --from=build /workspace/apps/orders-service/dist apps/orders-service/dist
COPY --from=build /workspace/packages/eventing/dist packages/eventing/dist
WORKDIR /app/apps/orders-service
EXPOSE 3000
CMD ["node", "dist/server.js"]
