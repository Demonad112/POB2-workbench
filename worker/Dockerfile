# Two stages: the builder fetches, transpiles, checks and precompiles the PoB2 tree; the runtime
# image carries only LuaJIT, its two C/Lua libs, Python and the precompiled tree (no git, no transpiler).

FROM debian:bookworm-slim AS builder

ARG POB2_COMMIT=01b8050f86f9bb5ec4680b0e27106b343ed95b48
# PoB2 #2725 shipped the 1.0 tree in the 0_5 folder; restore v0.25.0 0_5 tree for legacy 0.5 builds.
ARG POB2_LEGACY_05_COMMIT=9a094f80853e72e5ca4a71530363dd5ea478dcb0
# Flags for `luajit -b`. -g keeps line info so PoB errors still name file:line.
ARG LUAJIT_BC_FLAGS=-g

ENV DEBIAN_FRONTEND=noninteractive \
    POB2_DIR=/opt/PathOfBuilding-PoE2

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates \
      git \
      luajit \
      python3 \
    && rm -rf /var/lib/apt/lists/*

# One PoB2 pin for every native op, matching the browser WASM manifest (ADR-0001).
RUN mkdir -p "${POB2_DIR}" && \
    cd "${POB2_DIR}" && \
    git init -q && \
    git remote add origin https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2.git && \
    git fetch --depth 1 origin "${POB2_COMMIT}" && \
    git checkout -q FETCH_HEAD && \
    git rev-parse HEAD > "${POB2_DIR}/.pob2_commit" && \
    if grep -qF 'Master at Arms' src/TreeData/0_5/tree.lua && ! grep -qF 'Gore Spike' src/TreeData/0_5/tree.lua; then \
      git fetch --depth 1 origin "${POB2_LEGACY_05_COMMIT}" && \
      git checkout "${POB2_LEGACY_05_COMMIT}" -- src/TreeData/0_5/tree.lua src/TreeData/0_5/tree.json && \
      printf '%s\n' \
        '90b866d0f76aff2c215da0384eb8c46f7cc2fd37c3663fea1e8b161c167a2a35  src/TreeData/0_5/tree.json' \
        '59d7176895454322b0e3f8f7616425a09f787f1eb7da8e885c6cb0063165d89a  src/TreeData/0_5/tree.lua' \
        | sha256sum -c -; \
    fi && \
    rm -rf "${POB2_DIR}/.git"

COPY transpile_pob2.py /build/transpile_pob2.py
RUN python3 /build/transpile_pob2.py "${POB2_DIR}"

# Fail the build if any transpiled file is not valid LuaJIT syntax (the transpiler is regex-based).
# sha1/lua53_ops.lua is a Lua 5.3-only fallback that the sha1 lib never loads under LuaJIT.
RUN find "${POB2_DIR}/src" "${POB2_DIR}/runtime/lua" \
      -name '*.lua' ! -path '*/sha1/lua53_ops.lua' -print0 2>/dev/null | \
    xargs -0 -n1 sh -c 'luajit -bl "$0" > /dev/null || { echo "LuaJIT compile failed: $0" >&2; exit 1; }'

# Precompile the tree to LuaJIT bytecode in place, keeping the .lua names: loadfile/dofile and
# loadstring (PassiveTree reads tree.lua as text) accept bytecode, so no PoB path changes. On 0.1 CPU
# parsing the large data/tree files dominated daemon boot. Same luajit package in both stages.
RUN find "${POB2_DIR}/src" "${POB2_DIR}/runtime/lua" \
      -name '*.lua' ! -path '*/sha1/lua53_ops.lua' -print0 2>/dev/null | \
    xargs -0 -n1 sh -c 'luajit -b '"${LUAJIT_BC_FLAGS}"' "$0" "$0.bc" && mv "$0.bc" "$0" || { echo "LuaJIT bytecode failed: $0" >&2; exit 1; }'


FROM debian:bookworm-slim

ARG POB2_COMMIT=01b8050f86f9bb5ec4680b0e27106b343ed95b48

ENV DEBIAN_FRONTEND=noninteractive \
    POB2_DIR=/opt/PathOfBuilding-PoE2 \
    POB2_COMMIT=${POB2_COMMIT} \
    PORT=8080 \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

RUN apt-get update && apt-get install -y --no-install-recommends \
      luajit \
      lua-zlib \
      lua-dkjson \
      python3 \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /opt/PathOfBuilding-PoE2 /opt/PathOfBuilding-PoE2

WORKDIR /app
COPY autoconfig_engine.lua /app/autoconfig_engine.lua
COPY headless_calc.lua /app/headless_calc.lua
COPY server.py workbench_request.py workbench.lua import_integrity.lua warmup_build.xml /app/
RUN for f in /app/*.lua; do luajit -bl "$f" > /dev/null || exit 1; done

EXPOSE 8080

CMD ["python3", "/app/server.py"]
