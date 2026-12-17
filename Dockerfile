# ---- build stage: produces the static site in /app/out ----
FROM node:22-alpine AS build
RUN apk add --no-cache libc6-compat git python3 make g++ libusb-dev eudev-dev linux-headers
WORKDIR /app

# NEXT_PUBLIC_* values are inlined into the JS bundle at build time,
# so they must be passed as build args (changing them requires a rebuild).
ARG NEXT_PUBLIC_IS_PRODUCTION=true
ARG NEXT_PUBLIC_SAFE_VERSION
ARG NEXT_PUBLIC_WC_PROJECT_ID
ARG NEXT_PUBLIC_BRAND_NAME
ARG NEXT_PUBLIC_PROD_GA_TRACKING_ID
ARG NEXT_PUBLIC_TEST_GA_TRACKING_ID
ARG NEXT_PUBLIC_GA_COOKIE_EXPIRES_SECONDS
ARG NEXT_PUBLIC_TERMS_LINK
ARG NEXT_PUBLIC_PRIVACY_POLICY_LINK
ARG NEXT_PUBLIC_COOKIE_LINK
ARG NEXT_PUBLIC_IMPRINT_LINK
ARG NEXT_PUBLIC_ENABLE_CUSTOM_CHAINS

ENV NEXT_TELEMETRY_DISABLED=1

# Fix arm64 timeouts
RUN yarn config set network-timeout 300000 && yarn global add node-gyp

# postinstall runs typechain over node_modules, so the full source is copied first
COPY . .
RUN yarn install --frozen-lockfile
RUN yarn build

# ---- runtime stage: plain static file server ----
FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 8080
