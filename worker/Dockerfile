FROM debian:bookworm-slim

ARG POB2_COMMIT=5b1fd93cb70fa032c8ad8643bf7cd9b8d55d55c1

ENV DEBIAN_FRONTEND=noninteractive \
    POB2_DIR=/opt/PathOfBuilding-PoE2 \
    POB2_COMMIT=${POB2_COMMIT} \
    PORT=8080 \
    PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates \
      git \
      luajit \
      lua-zlib \
      lua-dkjson \
      python3 \
    && rm -rf /var/lib/apt/lists/*

# Clone PathOfBuilding-PoE2 pinned to the exact commit in wasm/pob2-data-manifest.json
RUN mkdir -p "${POB2_DIR}" && \
    cd "${POB2_DIR}" && \
    git init -q && \
    git remote add origin https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2.git && \
    git fetch --depth 1 origin "${POB2_COMMIT}" && \
    git checkout -q FETCH_HEAD && \
    git rev-parse HEAD > "${POB2_DIR}/.pob2_commit"

WORKDIR /app
COPY transpile_pob2.py /app/transpile_pob2.py
RUN python3 /app/transpile_pob2.py "${POB2_DIR}"

COPY autoconfig_engine.lua /app/autoconfig_engine.lua
COPY headless_calc.lua /app/headless_calc.lua
COPY native_analysis.lua autoconfig.lua groups_lib.lua /app/
COPY server.py /app/server.py

EXPOSE 8080

CMD ["python3", "/app/server.py"]
