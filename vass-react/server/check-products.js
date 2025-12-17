import Database from 'better-sqlite3';

const db = new Database('./ecommerce.db');

const products = db.prepare('SELECT id, name, price, originalPrice, discount FROM products LIMIT 10').all();

console.log('Produtos no banco de dados:');
console.log(JSON.stringify(products, null, 2));

db.close();
