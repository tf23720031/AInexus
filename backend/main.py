from fastapi import FastAPI, Request
from fastapi.responses import Response
from contextlib import asynccontextmanager
from database import init_db
from routes import auth, conversations, messages, ai_providers, groups


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(title="AI Nexus API", version="1.0.0", lifespan=lifespan)


@app.middleware("http")
async def cors_middleware(request: Request, call_next):
    if request.method == "OPTIONS":
        return Response(
            status_code=200,
            headers={
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
                "Access-Control-Allow-Headers": "Authorization, Content-Type",
            },
        )
    response = await call_next(request)
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type"
    return response


app.include_router(auth.router)
app.include_router(conversations.router)
app.include_router(messages.router)
app.include_router(ai_providers.router)
app.include_router(groups.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
