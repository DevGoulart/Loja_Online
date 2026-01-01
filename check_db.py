import sqlite3

conn = sqlite3.connect(r'C:\Users\Noronha\Downloads\node\vass-react\server\database.sqlite')
cursor = conn.cursor()

print("=== Schema da tabela order_items ===")
cursor.execute('PRAGMA table_info(order_items)')
for row in cursor.fetchall():
    print(f"  {row[1]} ({row[2]}) - NOT NULL: {row[3] == 1}")

print("\n=== Query para ver o CREATE TABLE ===")
cursor.execute("SELECT sql FROM sqlite_master WHERE type='table' AND name='order_items'")
result = cursor.fetchone()
if result:
    print(result[0])

conn.close()
