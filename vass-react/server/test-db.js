import { getDB, initDB } from './database.js';

async function testDB() {
  try {
    console.log('🔍 Testando conexão com o banco de dados...\n');
    
    await initDB();
    const db = await getDB();
    
    // Testar produtos
    console.log('📦 PRODUTOS:');
    const products = await db.all('SELECT COUNT(*) as count FROM products');
    console.log(`   Total de produtos: ${products[0].count}`);
    
    const featuredProducts = await db.all('SELECT COUNT(*) as count FROM products WHERE featured = 1');
    console.log(`   Produtos em destaque: ${featuredProducts[0].count}\n`);
    
    // Testar cupons
    console.log('🎫 CUPONS:');
    const coupons = await db.all('SELECT * FROM coupons');
    console.log(`   Total de cupons: ${coupons.length}`);
    if (coupons.length > 0) {
      console.log('   Cupons disponíveis:');
      coupons.forEach(c => {
        console.log(`   - ${c.code}: ${c.type === 'percentage' ? c.value + '%' : 'R$' + c.value} (${c.active ? 'Ativo' : 'Inativo'})`);
      });
    }
    console.log('');
    
    // Testar usuários
    console.log('👥 USUÁRIOS:');
    const users = await db.all('SELECT id, name, email, role FROM users');
    console.log(`   Total de usuários: ${users.length}`);
    if (users.length > 0) {
      users.forEach(u => {
        console.log(`   - ${u.name} (${u.email}) - ${u.role}`);
      });
    }
    console.log('');
    
    // Testar pedidos
    console.log('📋 PEDIDOS:');
    const orders = await db.all('SELECT COUNT(*) as count FROM orders');
    console.log(`   Total de pedidos: ${orders[0].count}\n`);
    
    // Testar carrinhos
    console.log('🛒 CARRINHOS:');
    const carts = await db.all('SELECT c.*, u.name FROM carts c LEFT JOIN users u ON c.userId = u.id');
    console.log(`   Total de carrinhos: ${carts.length}`);
    if (carts.length > 0) {
      for (const cart of carts) {
        const items = await db.all('SELECT COUNT(*) as count FROM cart_items WHERE cartId = ?', [cart.id]);
        console.log(`   - Usuário: ${cart.name || 'N/A'} (ID: ${cart.userId}) - ${items[0].count} itens`);
      }
    }
    
    console.log('\n✅ Teste concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao testar banco de dados:', error);
  }
}

testDB();
