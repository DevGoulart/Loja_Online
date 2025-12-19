package com.kaua.ecommerce.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
public class DatabaseMigration implements CommandLineRunner {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws Exception {
        migrate();
    }

    public void migrate() {
        try {
            // Verificar se a tabela coupons existe
            String checkTableSql = "SELECT name FROM sqlite_master WHERE type='table' AND name='coupons'";
            List<Map<String, Object>> tables = jdbcTemplate.queryForList(checkTableSql);
            
            if (tables.isEmpty()) {
                // Tabela não existe, não precisa migrar
                return;
            }

            // Verificar se a coluna discount_type existe
            String checkColumnSql = "PRAGMA table_info(coupons)";
            List<Map<String, Object>> columns = jdbcTemplate.queryForList(checkColumnSql);
            
            boolean hasDiscountType = columns.stream()
                .anyMatch(col -> "discount_type".equals(col.get("name")));
            
            boolean hasDescription = columns.stream()
                .anyMatch(col -> "description".equals(col.get("name")));

            // Adicionar coluna discount_type se não existir
            if (!hasDiscountType) {
                try {
                    jdbcTemplate.execute("ALTER TABLE coupons ADD COLUMN discount_type TEXT DEFAULT 'fixed'");
                    System.out.println("✓ Coluna discount_type adicionada à tabela coupons");
                } catch (Exception e) {
                    System.err.println("Erro ao adicionar coluna discount_type: " + e.getMessage());
                }
            }

            // Adicionar coluna description se não existir
            if (!hasDescription) {
                try {
                    jdbcTemplate.execute("ALTER TABLE coupons ADD COLUMN description TEXT");
                    System.out.println("✓ Coluna description adicionada à tabela coupons");
                } catch (Exception e) {
                    System.err.println("Erro ao adicionar coluna description: " + e.getMessage());
                }
            }

            // Atualizar cupons existentes para ter o tipo padrão 'fixed' se estiver NULL
            if (hasDiscountType || !hasDiscountType) {
                try {
                    int updated = jdbcTemplate.update("UPDATE coupons SET discount_type = 'fixed' WHERE discount_type IS NULL");
                    if (updated > 0) {
                        System.out.println("✓ " + updated + " cupons atualizados com tipo padrão 'fixed'");
                    }
                } catch (Exception e) {
                    System.err.println("Erro ao atualizar cupons: " + e.getMessage());
                }
            }

            // Verificar e corrigir schema da tabela order_items
            migrateOrderItemsTable();

        } catch (Exception e) {
            System.err.println("Erro durante migração do banco de dados: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private void migrateOrderItemsTable() {
        try {
            // Verificar se a tabela order_items existe
            String checkTableSql = "SELECT name FROM sqlite_master WHERE type='table' AND name='order_items'";
            List<Map<String, Object>> tables = jdbcTemplate.queryForList(checkTableSql);
            
            if (tables.isEmpty()) {
                System.out.println("Tabela order_items não existe, será criada pelo Hibernate");
                return;
            }

            // Verificar colunas da tabela order_items
            String checkColumnSql = "PRAGMA table_info(order_items)";
            List<Map<String, Object>> columns = jdbcTemplate.queryForList(checkColumnSql);
            
            boolean hasProductIdCamel = columns.stream()
                .anyMatch(col -> "\"productId\"".equals(col.get("name")) || "productId".equals(col.get("name")));
            
            boolean hasProductIdSnake = columns.stream()
                .anyMatch(col -> "product_id".equals(col.get("name")));
            
            boolean hasProductNameCamel = columns.stream()
                .anyMatch(col -> "\"productName\"".equals(col.get("name")) || "productName".equals(col.get("name")));
            
            boolean hasProductNameSnake = columns.stream()
                .anyMatch(col -> "product_name".equals(col.get("name")));

            System.out.println("Schema order_items - productId (camelCase): " + hasProductIdCamel);
            System.out.println("Schema order_items - product_id (snake_case): " + hasProductIdSnake);
            System.out.println("Schema order_items - productName (camelCase): " + hasProductNameCamel);
            System.out.println("Schema order_items - product_name (snake_case): " + hasProductNameSnake);

            // Se tiver ambas as colunas (duplicadas), remover a snake_case
            if (hasProductIdCamel && hasProductIdSnake) {
                System.out.println("AVISO: Tabela order_items tem colunas duplicadas (productId e product_id)");
                System.out.println("Recomendação: Use apenas as colunas camelCase com aspas conforme o mapeamento JPA");
            }
            
            if (hasProductNameCamel && hasProductNameSnake) {
                System.out.println("AVISO: Tabela order_items tem colunas duplicadas (productName e product_name)");
                System.out.println("Recomendação: Use apenas as colunas camelCase com aspas conforme o mapeamento JPA");
            }

        } catch (Exception e) {
            System.err.println("Erro ao verificar schema da tabela order_items: " + e.getMessage());
            e.printStackTrace();
        }
    }
}

