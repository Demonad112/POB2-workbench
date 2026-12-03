FROM debian:bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive \
    POB2_DIR=/opt/PathOfBuilding-PoE2 \
    PORT=8080 \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates \
      git \
      luajit \
      lua-zlib \
      python3 \
    && rm -rf /var/lib/apt/lists/*

# Use the same PoB2 v0.23.1 source as the Disco oracle fixtures.
ARG POB2_COMMIT=7d6f530cbdab20389ff8bc6ba97a37ac27f74e41
RUN git init "${POB2_DIR}" \
    && git -C "${POB2_DIR}" fetch --depth 1 https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2.git "${POB2_COMMIT}" \
    && git -C "${POB2_DIR}" checkout --detach FETCH_HEAD \
    && test "$(git -C "${POB2_DIR}" rev-parse HEAD)" = "${POB2_COMMIT}" \
    && git -C "${POB2_DIR}" rev-parse HEAD > "${POB2_DIR}/.workbench-pin"

WORKDIR /app
COPY transpile_pob2.py /app/transpile_pob2.py
RUN python3 /app/transpile_pob2.py "${POB2_DIR}"

COPY headless_calc.lua workbench.lua /app/
COPY server.py workbench_request.py /app/

EXPOSE 8080

CMD ["python3", "/app/server.py"]
