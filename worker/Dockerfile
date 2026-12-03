FROM debian:bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive \
    POB2_DIR=/opt/PathOfBuilding-PoE2 \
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

# Clone PathOfBuilding-PoE2 headless runtime
RUN git clone --depth 1 https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2.git "${POB2_DIR}"

WORKDIR /app
COPY transpile_pob2.py /app/transpile_pob2.py
RUN python3 /app/transpile_pob2.py "${POB2_DIR}"

COPY headless_calc.lua /app/headless_calc.lua
COPY native_analysis.lua autoconfig.lua groups_lib.lua /app/
COPY server.py /app/server.py

EXPOSE 8080

CMD ["python3", "/app/server.py"]
