"""TutorBridge Python worker (ADR-0005).

Pulls tasks from Spring over /internal/v1 and never touches the database (INV-40). In Lat 2 it only
extracts text from files; it holds no AI key and calls no AI provider (OP-07).
"""

from importlib.metadata import version

__version__ = version("tutorbridge-worker")
