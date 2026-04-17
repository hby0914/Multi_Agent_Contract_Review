"""
应用配置 — 通过环境变量加载，不硬编码密钥。
"""

import os
from pathlib import Path
from langchain_openai import ChatOpenAI

from dotenv import load_dotenv

load_dotenv()


class Settings:
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_API_BASE: str = os.getenv("OPENAI_API_BASE", "https://api.openai.com/v1")

    APP_HOST: str = os.getenv("APP_HOST", "0.0.0.0")
    APP_PORT: int = int(os.getenv("APP_PORT", "8000"))
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")

    VECTOR_DB_TYPE: str = os.getenv("VECTOR_DB_TYPE", "faiss")

    PROJECT_ROOT: Path = Path(__file__).parent.parent
    RULES_DIR: Path = PROJECT_ROOT / "src" / "rules" / "definitions"

    # LLM参数-合同审查场景需要低温度保证输出稳定性
    LLM_TEMPERATURE: float = 0.1
    LLM_MAX_TOKENS: int = 4096
    LLM_MODEL: str = os.getenv("LLM_MODEL", "gpt-4o-mini")


settings = Settings()


def get_llm():
    """
    获取LLM客户端，
    使用OpenAI
    """

    if Settings.OPENAI_API_KEY:
        return ChatOpenAI(
            api_key=settings.OPENAI_API_KEY,
            base_url=settings.OPENAI_API_BASE,
            model=settings.LLM_MODEL,
            temperature=settings.LLM_TEMPERATURE,
            max_tokens=settings.LLM_MAX_TOKENS
        )

    raise ValueError(
        "未配置LLM API Key。请在.env文件中设置OPENAI_API_KEY"
    )
