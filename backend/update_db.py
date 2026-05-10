import sys
from sqlalchemy import create_engine, text

def update_db():
    try:
        # We need the db url. We can get it from the env or config.
        # Assuming postgresql://postgres:postgres@localhost/instituto as typical, or we can just read config.py
        from app.core.config import settings
        engine = create_engine(settings.SQLALCHEMY_DATABASE_URI)
        with engine.connect() as conn:
            conn.execute(text("ALTER TABLE grupos ADD COLUMN IF NOT EXISTS comentario_avance TEXT;"))
            conn.commit()
        print("Successfully added comentario_avance to grupos table")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    # Add app to path
    import os
    sys.path.append(os.path.dirname(os.path.abspath(__file__)))
    update_db()
