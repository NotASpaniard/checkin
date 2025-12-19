"""
Import persons from Excel file to database
Usage: python scripts/import_persons.py persons.xlsx
"""

import sys
import pandas as pd
import asyncpg
import asyncio
from pathlib import Path

async def import_persons(excel_file):
    """Import persons from Excel"""
    # Read Excel
    df = pd.read_excel(excel_file)
    print(f"📊 Found {len(df)} persons in Excel")
    
    # Connect to database
    conn = await asyncpg.connect(
        host='localhost',
        port=5432,
        database='faceme_db',
        user='postgres',
        password='your_password'  # Update this
    )
    
    success_count = 0
    for _, row in df.iterrows():
        try:
            await conn.execute("""
                INSERT INTO person_info (name, employee_id, email, company, title)
                VALUES ($1, $2, $3, $4, $5)
                ON CONFLICT (employee_id) DO NOTHING
            """, row['name'], row['employee_id'], row['email'], 
                 row.get('company'), row.get('title'))
            success_count += 1
        except Exception as e:
            print(f"❌ Error importing {row['name']}: {e}")
    
    await conn.close()
    print(f"✅ Successfully imported {success_count} persons")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python import_persons.py <excel_file>")
        sys.exit(1)
    
    asyncio.run(import_persons(sys.argv[1]))
