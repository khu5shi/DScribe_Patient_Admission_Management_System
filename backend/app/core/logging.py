import json
import logging
import time
from collections.abc import Callable

from fastapi import Request, Response


def configure_logging(log_level: str) -> None:
    """Configure root logger for structured application output."""
    logging.basicConfig(
        level=getattr(logging, log_level.upper(), logging.INFO),
        format="%(message)s",
    )


def get_logger(name: str) -> logging.Logger:
    """Return a named logger."""
    return logging.getLogger(name)


async def request_logging_middleware(
    request: Request,
    call_next: Callable[[Request], Response],
) -> Response:
    """Log HTTP request method, path, status code, and duration in milliseconds."""
    logger = get_logger("dscribe.http")
    start = time.perf_counter()
    status_code = 500
    try:
        response = await call_next(request)
        status_code = response.status_code
        return response
    finally:
        duration_ms = round((time.perf_counter() - start) * 1000, 2)
        log_entry = {
            "method": request.method,
            "path": request.url.path,
            "status": status_code,
            "duration_ms": duration_ms,
        }
        logger.info(json.dumps(log_entry))
