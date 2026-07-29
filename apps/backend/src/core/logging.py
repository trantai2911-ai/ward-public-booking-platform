import sys
import logging
import structlog
from src.core.config import settings

def pii_masking_processor(logger, method_name, event_dict):
    """Mask sensitive PII fields in logs automatically"""
    if "citizen_cccd" in event_dict:
        cccd = str(event_dict["citizen_cccd"])
        event_dict["citizen_cccd_masked"] = f"{cccd[:4]}****{cccd[-4:]}" if len(cccd) == 12 else "****"
        del event_dict["citizen_cccd"]
    return event_dict

def setup_logging():
    logging.basicConfig(format="%(message)s", stream=sys.stdout, level=settings.log_level)
    structlog.configure(
        processors=[
            structlog.contextvars.merge_contextvars,
            structlog.processors.add_log_level,
            structlog.processors.TimeStamper(fmt="iso"),
            pii_masking_processor,
            structlog.processors.JSONRenderer()
        ],
        logger_factory=structlog.PrintLoggerFactory(),
        cache_logger_on_first_use=True,
    )

logger = structlog.get_logger()
