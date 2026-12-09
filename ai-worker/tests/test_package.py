import re
import sys

import tutorbridge_worker


def test_runs_on_python_3_14() -> None:
    assert sys.version_info[:2] == (3, 14)


def test_exposes_the_installed_version() -> None:
    assert re.fullmatch(r"\d+\.\d+\.\d+", tutorbridge_worker.__version__)
