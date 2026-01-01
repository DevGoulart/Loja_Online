import sqlite3

# Conectar ao banco
conn = sqlite3.connect(r'C:\Users\Noronha\Downloads\node\vass-react\server\database.sqlite')
cursor = conn.cursor()

print("=== Corrigindo tabela order_items ===")

# 1. Criar nova tabela com schema correto
print("1. Criando nova tabela order_items_new...")
cursor.execute('''
CREATE TABLE IF NOT EXISTS order_items_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
)
''')

# 2. Copiar dados existentes (se houver)
print("2. Copiando dados existentes...")
try:
    cursor.execute('''
    INSERT INTO order_items_new (id, order_id, product_id, product_name, quantity, price)
    SELECT id, 
           COALESCE(order_id, orderId) as order_id,
           COALESCE(product_id, productId) as product_id,
           COALESCE(product_name, productName) as product_name,
           quantity,
           price
    FROM order_items
    ''')
    print(f"   {cursor.rowcount} linhas copiadas")
except Exception as e:
    print(f"   Aviso ao copiar dados: {e}")

# 3. Remover tabela antiga
print("3. Removendo tabela antiga...")
cursor.execute('DROP TABLE order_items')

# 4. Renomear nova tabela
print("4. Renomeando nova tabela...")
cursor.execute('ALTER TABLE order_items_new RENAME TO order_items')

# Commit e fechar
conn.commit()
print("5. Commit realizado!")

# Verificar resultado
print("\n=== Verificando nova estrutura ===")
cursor.execute('PRAGMA table_info(order_items)')
for row in cursor.fetchall():
    print(f"  {row[1]} ({row[2]}) - NOT NULL: {row[3] == 1}")

conn.close()
print("\n✅ Banco de dados corrigido com sucesso!")
