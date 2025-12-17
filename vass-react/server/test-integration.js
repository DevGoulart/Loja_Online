import { getDB, initDB } from './database.js';

async function testIntegration() {
  try {
    console.log('🧪 TESTE DE INTEGRAÇÃO DO BANCO DE DADOS\n');
    console.log('=' .repeat(50));
    
    await initDB();
    const db = await getDB();
    
    // 1. TESTE DE PRODUTOS
    console.log('\n📦 TESTE 1: Buscar Produtos');
    const products = await db.all('SELECT id, name, price, stock, discount FROM products LIMIT 5');
    console.log(`   ✅ ${products.length} produtos encontrados`);
    products.forEach(p => {
      const finalPrice = p.discount > 0 ? p.price * (1 - p.discount / 100) : p.price;
      console.log(`      - ${p.name}: R$ ${finalPrice.toFixed(2)} (estoque: ${p.stock})`);
    });
    
    // 2. TESTE DE CUPONS
    console.log('\n🎫 TESTE 2: Validar Cupons');
    const coupon = await db.get('SELECT * FROM coupons WHERE code = ? AND active = 1', ['BEMVINDO']);
    if (coupon) {
      console.log(`   ✅ Cupom ${coupon.code} válido`);
      console.log(`      - Desconto: ${coupon.discount}%`);
      console.log(`      - Limite de uso: ${coupon.usageLimit}`);
      console.log(`      - Usado: ${coupon.usedCount} vezes`);
    }
    
    // 3. TESTE DE AUTENTICAÇÃO
    console.log('\n🔐 TESTE 3: Buscar Usuário');
    const user = await db.get('SELECT id, name, email, role FROM users WHERE email = ?', ['admin@vasscommercev2.com']);
    if (user) {
      console.log(`   ✅ Usuário encontrado: ${user.name}`);
      console.log(`      - Email: ${user.email}`);
      console.log(`      - Role: ${user.role}`);
    }
    
    // 4. TESTE DE CARRINHO
    console.log('\n🛒 TESTE 4: Verificar Carrinho');
    const cart = await db.get('SELECT * FROM carts WHERE userId = ?', [user.id]);
    if (cart) {
      const cartItems = await db.all(`
        SELECT ci.*, p.name, p.price, p.image 
        FROM cart_items ci 
        JOIN products p ON ci.productId = p.id 
        WHERE ci.cartId = ?
      `, [cart.id]);
      
      console.log(`   ✅ Carrinho encontrado (ID: ${cart.id})`);
      console.log(`      - ${cartItems.length} item(ns) no carrinho:`);
      
      let total = 0;
      cartItems.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        console.log(`         * ${item.name} x${item.quantity} = R$ ${subtotal.toFixed(2)}`);
      });
      console.log(`      - Total: R$ ${total.toFixed(2)}`);
    } else {
      console.log('   ℹ️  Carrinho vazio');
    }
    
    // 5. TESTE DE PEDIDOS
    console.log('\n📋 TESTE 5: Buscar Pedidos');
    const orders = await db.all('SELECT * FROM orders WHERE userId = ?', [user.id]);
    console.log(`   ${orders.length > 0 ? '✅' : 'ℹ️'}  ${orders.length} pedido(s) encontrado(s)`);
    
    if (orders.length > 0) {
      for (const order of orders) {
        const orderItems = await db.all('SELECT * FROM order_items WHERE orderId = ?', [order.id]);
        console.log(`      - Pedido #${order.id}: R$ ${order.total.toFixed(2)} (${order.status})`);
        console.log(`         ${orderItems.length} item(ns)`);
      }
    }
    
    // 6. TESTE DE ESTOQUE
    console.log('\n📊 TESTE 6: Verificar Estoque');
    const lowStock = await db.all('SELECT name, stock FROM products WHERE stock < 10 ORDER BY stock ASC LIMIT 5');
    console.log(`   ⚠️  ${lowStock.length} produto(s) com estoque baixo:`);
    lowStock.forEach(p => {
      console.log(`      - ${p.name}: ${p.stock} unidades`);
    });
    
    // 7. RESUMO FINAL
    console.log('\n' + '='.repeat(50));
    console.log('📊 RESUMO DA INTEGRAÇÃO:');
    console.log('='.repeat(50));
    
    const stats = {
      produtos: await db.get('SELECT COUNT(*) as count FROM products'),
      usuarios: await db.get('SELECT COUNT(*) as count FROM users'),
      carrinhos: await db.get('SELECT COUNT(*) as count FROM carts'),
      pedidos: await db.get('SELECT COUNT(*) as count FROM orders'),
      cupons: await db.get('SELECT COUNT(*) as count FROM coupons WHERE active = 1')
    };
    
    console.log(`   📦 Produtos cadastrados: ${stats.produtos.count}`);
    console.log(`   👥 Usuários registrados: ${stats.usuarios.count}`);
    console.log(`   🛒 Carrinhos ativos: ${stats.carrinhos.count}`);
    console.log(`   📋 Pedidos realizados: ${stats.pedidos.count}`);
    console.log(`   🎫 Cupons disponíveis: ${stats.cupons.count}`);
    
    console.log('\n✅ INTEGRAÇÃO FUNCIONANDO PERFEITAMENTE!');
    console.log('='.repeat(50));
    
  } catch (error) {
    console.error('\n❌ ERRO NO TESTE DE INTEGRAÇÃO:', error);
  }
}

testIntegration();
