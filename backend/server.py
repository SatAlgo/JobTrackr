"""Hosting bridge only - NOT application code.

The hosting platform's process manager launches `uvicorn server:app` on :8001.
This file starts the real Express API (src/index.js) as a child process and
forwards every /api request to it. All business logic lives in the Node app.
Locally you can skip this file entirely and run `yarn dev` (see README).
"""

import asyncio
import os
import signal
import subprocess
from contextlib import asynccontextmanager
from pathlib import Path

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, Request, Response

try:
    from backend.clerk_auth import clerk_router
except ModuleNotFoundError:
    from clerk_auth import clerk_router

ROOT = Path(__file__).parent
load_dotenv(ROOT / ".env")
NODE_URL = f"http://127.0.0.1:{os.environ['EXPRESS_PORT']}"
HOP_HEADERS = {"host", "connection", "keep-alive", "transfer-encoding", "content-length", "content-encoding"}


@asynccontextmanager
async def lifespan(_app: FastAPI):
    proc = subprocess.Popen(
        ["node", "--watch-path=./src", "src/index.js"], cwd=ROOT, env=os.environ.copy(), start_new_session=True
    )
    _app.state.http = httpx.AsyncClient(base_url=NODE_URL, timeout=30)
    for _ in range(50):
        try:
            await _app.state.http.get("/api/health")
            break
        except httpx.TransportError:
            await asyncio.sleep(0.2)
    yield
    await _app.state.http.aclose()
    os.killpg(proc.pid, signal.SIGTERM)


app = FastAPI(lifespan=lifespan)
app.include_router(clerk_router)  # Clerk production relay (/api/__clerk) + config


@app.api_route("/api/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"])
async def proxy(path: str, request: Request):
    headers = {k: v for k, v in request.headers.items() if k.lower() not in HOP_HEADERS}
    try:
        upstream = await request.app.state.http.request(
            request.method, f"/api/{path}", params=request.query_params.multi_items(),
            headers=headers, content=await request.body(),
        )
    except httpx.TransportError:
        return Response('{"error":{"code":"API_UNAVAILABLE","message":"API is starting, try again"}}',
                        status_code=503, media_type="application/json")
    out = {k: v for k, v in upstream.headers.items() if k.lower() not in HOP_HEADERS}
    return Response(content=upstream.content, status_code=upstream.status_code, headers=out)
