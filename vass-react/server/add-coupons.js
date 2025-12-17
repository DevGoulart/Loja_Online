import { getDB, initDB } from './database.js';

async function addCoupons() {
  try {
    console.log('🎫 Adicionando cupons ao banco de dados...\n');
    
    await initDB();
    const db = await getDB();
    
    const coupons = [
      {
        code: 'BEMVINDO',
        discount: 10,
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 dias
        usageLimit: 100,
        usedCount: 0,
        active: 1
      },
      {
        code: 'PRIMEIRACOMPRA',
        discount: 15,
        expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(), // 60 dias
        usageLimit: 50,
        usedCount: 0,
        active: 1
      },
      {
        code: 'FRETEGRATIS',
        discount: 30,
        expiryDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(), // 45 dias
        usageLimit: 200,
        usedCount: 0,
        active: 1
      },
      {
        code: 'BLACKFRIDAY',
        discount: 25,
        expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 dias
        usageLimit: 1000,
        usedCount: 0,
        active: 1
      },
      {
        code: 'NATAL2025',
        discount: 20,
        expiryDate: new Date('2025-12-31').toISOString(),
        usageLimit: 500,
        usedCount: 0,
        active: 1
      }
    ];
    
    for (const coupon of coupons) {
      await db.run(
        `INSERT INTO coupons (code, discount, expiryDate, usageLimit, usedCount, active, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          coupon.code,
          coupon.discount,
          coupon.expiryDate,
          coupon.usageLimit,
          coupon.usedCount,
          coupon.active,
          new Date().toISOString()
        ]
      );
      console.log(`   ✓ Cupom ${coupon.code} adicionado (${coupon.discount}% desconto)`);
    }
    
    console.log('\n✅ Cupons adicionados com sucesso!');
    console.log('\n📋 Cupons disponíveis:');
    console.log('   - BEMVINDO: 10% de desconto');
    console.log('   - PRIMEIRACOMPRA: 15% de desconto');
    console.log('   - FRETEGRATIS: R$ 30 de desconto');
    console.log('   - BLACKFRIDAY: 25% de desconto');
    console.log('   - NATAL2025: 20% de desconto');
    
  } catch (error) {
    console.error('❌ Erro ao adicionar cupons:', error);
  }
}

addCoupons();
