import logging
from fastapi import APIRouter, HTTPException
from database import get_all_llm_models

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/knowledge", tags=["LLM Knowledge"])

@router.get("/models")
def read_models():
    """Получает все записи из базы знаний LLM"""
    try:
        models = get_all_llm_models()
        return models
    except Exception as e:
        logger.error(f"Failed to fetch models: {e}")
        raise HTTPException(status_code=500, detail="Database error")