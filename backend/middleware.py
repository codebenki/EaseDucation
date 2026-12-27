from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware


class CORSOnErrorMiddleware(BaseHTTPMiddleware):
    """
    Starlette's CORSMiddleware strips CORS headers from unhandled 500 responses.
    This middleware sits outside it and re-stamps CORS headers on any error
    so the browser sees the actual status code instead of 'Failed to fetch'.
    """
    async def dispatch(self, request: Request, call_next):
        try:
            response = await call_next(request)
            return response
        except Exception as exc:
            origin = request.headers.get("origin", "*")
            return JSONResponse(
                status_code=500,
                content={"message": str(exc)},
                headers={
                    "Access-Control-Allow-Origin": origin,
                    "Access-Control-Allow-Credentials": "true",
                },
            )
