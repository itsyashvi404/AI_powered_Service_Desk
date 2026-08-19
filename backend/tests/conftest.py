import pytest
from app.database.database import init_db

@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    """Fixture to initialize database tables before running any pytest tests."""
    init_db()
