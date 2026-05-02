import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import text
from app.db.session import AsyncSessionLocal
from app.core.security import get_password_hash

async def fix_passwords():
    async with AsyncSessionLocal() as db:
        new_hash = get_password_hash("123456")
        await db.execute(text("UPDATE usuarios SET password_hash = :hash"), {"hash": new_hash})
        await db.commit()
        print("Updated correctly to:", new_hash)

if __name__ == "__main__":
    asyncio.run(fix_passwords())
