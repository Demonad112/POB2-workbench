FROM debian:bookworm-slim

ARG POB2_COMMIT=5b1fd93cb70fa032c8ad8643bf7cd9b8d55d55c1
ARG WORKBENCH_POB2_COMMIT=7d6f530cbdab20389ff8bc6ba97a37ac27f74e41

ENV DEBIAN_FRONTEND=noninteractive \
    POB2_DIR=/opt/PathOfBuilding-PoE2 \
    POB2_COMMIT=${POB2_COMMIT} \
    WORKBENCH_POB2_DIR=/opt/Workbench-PoE2 \
    WORKBENCH_POB2_COMMIT=${WORKBENCH_POB2_COMMIT} \
    PORT=8080 \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates \
      git \
      luajit \
      lua-zlib \
      lua-dkjson \
      python3 \
    && rm -rf /var/lib/apt/lists/*

# Match the existing native analysis engine to the browser manifest.
RUN mkdir -p "${POB2_DIR}" && \
    cd "${POB2_DIR}" && \
    git init -q && \
    git remote add origin https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2.git && \
    git fetch --depth 1 origin "${POB2_COMMIT}" && \
    git checkout -q FETCH_HEAD && \
    git rev-parse HEAD > "${POB2_DIR}/.pob2_commit"

# Install the Workbench fixture pin in a separate source tree.
RUN git init -q "${WORKBENCH_POB2_DIR}" && \
    git -C "${WORKBENCH_POB2_DIR}" fetch --depth 1 https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2.git "${WORKBENCH_POB2_COMMIT}" && \
    git -C "${WORKBENCH_POB2_DIR}" checkout -q FETCH_HEAD && \
    git -C "${WORKBENCH_POB2_DIR}" rev-parse HEAD > "${WORKBENCH_POB2_DIR}/.pob2_commit"

WORKDIR /app
COPY transpile_pob2.py /app/transpile_pob2.py
RUN python3 /app/transpile_pob2.py "${POB2_DIR}" && python3 /app/transpile_pob2.py "${WORKBENCH_POB2_DIR}"

# Fail the build if any transpiled file is not valid LuaJIT syntax (the transpiler is regex-based).
# sha1/lua53_ops.lua is a Lua 5.3-only fallback that the sha1 lib never loads under LuaJIT.
RUN find "${POB2_DIR}/src" "${POB2_DIR}/runtime/lua" "${WORKBENCH_POB2_DIR}/src" "${WORKBENCH_POB2_DIR}/runtime/lua" \
      -name '*.lua' ! -path '*/sha1/lua53_ops.lua' -print0 2>/dev/null | \
    xargs -0 -n1 sh -c 'luajit -bl "$0" > /dev/null || { echo "LuaJIT compile failed: $0" >&2; exit 1; }'

COPY autoconfig_engine.lua /app/autoconfig_engine.lua
COPY headless_calc.lua /app/headless_calc.lua
COPY native_analysis.lua autoconfig.lua groups_lib.lua /app/
COPY server.py workbench_request.py workbench.lua warmup_build.xml /app/
RUN for f in /app/*.lua; do luajit -bl "$f" > /dev/null || exit 1; done

EXPOSE 8080

CMD ["python3", "/app/server.py"]
