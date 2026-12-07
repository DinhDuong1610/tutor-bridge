"""INV-40, OP-07 and the Lat 2 scope, checked on the locked dependencies.

The worker reaches data only through Spring's /internal/v1, so no database driver may be locked
(INV-40). AI stays off in Lat 2 (OP-07, INV-48): no AI provider SDK, and no local model or
embedding stack while OP-11 is open. Adding one is a decision, not a dependency bump: change this
list in the same PR that records the decision.
"""

import re
import tomllib
from collections.abc import Iterable
from pathlib import Path

import pytest

LOCK_FILE = Path(__file__).resolve().parent.parent / "uv.lock"

FORBIDDEN = {
    # INV-40: database drivers and ORMs.
    "aiopg",
    "asyncpg",
    "databases",
    "peewee",
    "pg8000",
    "pgvector",
    "psycopg",
    "psycopg-binary",
    "psycopg-c",
    "psycopg-pool",
    "psycopg2",
    "psycopg2-binary",
    "sqlalchemy",
    "sqlmodel",
    # OP-07, INV-48: AI provider SDKs and gateways.
    "anthropic",
    "cohere",
    "google-cloud-aiplatform",
    "google-genai",
    "google-generativeai",
    "groq",
    "litellm",
    "mistralai",
    "ollama",
    "openai",
    "together",
    "vertexai",
    # Lat 2 scope: no local model or embedding (OP-11 open).
    "sentence-transformers",
    "torch",
    "transformers",
}
FORBIDDEN_PREFIXES = ("langchain", "llama-index")


def normalize(name: str) -> str:
    """PEP 503 name, so Psycopg_Binary and psycopg-binary are the same package."""
    return re.sub(r"[-_.]+", "-", name).lower()


def forbidden_in(names: Iterable[str]) -> list[str]:
    found = {normalize(n) for n in names}
    return sorted(n for n in found if n in FORBIDDEN or n.startswith(FORBIDDEN_PREFIXES))


def locked_package_names() -> list[str]:
    with LOCK_FILE.open("rb") as lock:
        packages = tomllib.load(lock)["package"]
    return [str(p["name"]) for p in packages]


def test_INV_40_lock_has_no_database_driver_or_ai_sdk() -> None:
    names = locked_package_names()
    assert "tutorbridge-worker" in names
    assert forbidden_in(names) == []


@pytest.mark.parametrize(
    ("name", "reason"),
    [
        ("Psycopg_Binary", "INV-40, name not normalized"),
        ("SQLAlchemy", "INV-40"),
        ("openai", "OP-07"),
        ("langchain-openai", "OP-07, prefix"),
        ("llama_index.core", "OP-07, prefix with dots"),
        ("sentence-transformers", "Lat 2 scope"),
    ],
)
def test_INV_40_checker_rejects(name: str, reason: str) -> None:
    assert forbidden_in(["pytest", name]) == [normalize(name)], reason


def test_INV_40_checker_allows_ordinary_packages() -> None:
    assert forbidden_in(["pytest", "ruff", "mypy", "httpx", "pypdfium2"]) == []
