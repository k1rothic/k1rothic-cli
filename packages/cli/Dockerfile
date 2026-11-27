FROM alpine AS base

ARG BUN_RUNTIME_TRANSPILER_CACHE_PATH=0
ENV BUN_RUNTIME_TRANSPILER_CACHE_PATH=${BUN_RUNTIME_TRANSPILER_CACHE_PATH}
RUN apk add --no-cache libgcc libstdc++ ripgrep

FROM base AS build-amd64
COPY dist/cli-linux-x64-baseline-musl/bin/k1rothic /usr/local/bin/k1rothic

FROM base AS build-arm64
COPY dist/cli-linux-arm64-musl/bin/k1rothic /usr/local/bin/k1rothic

ARG TARGETARCH
FROM build-${TARGETARCH}
RUN ln -s k1rothic /usr/local/bin/k1rothic2 && k1rothic --version && k1rothic2 --version
ENTRYPOINT ["k1rothic"]
