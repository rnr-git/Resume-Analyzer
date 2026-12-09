import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Base

if os.environ.get("VERCEL"):
    DATABASE_URL = "sqlite:////tmp/sql_app.db"
else:
    DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///./sql_app.db")

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def init_db():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
