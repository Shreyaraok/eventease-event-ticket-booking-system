from sqlalchemy import inspect
from fastapi.testclient import TestClient

from app.database import Base, engine
from app.main import app


def test_database_uses_sqlite():
    assert engine.url.drivername == "sqlite"


def test_database_has_metadata():
    assert Base.metadata is not None


def test_database_tables_are_created():
    with TestClient(app) as client:
        tables = inspect(engine).get_table_names()

        assert {"users", "events", "bookings"}.issubset(set(tables))