-- Catálogo de demostración de Mesón del Desierto.
-- Seleccionar previamente la base MySQL del proyecto, con sus tablas ya creadas.
-- Se puede ejecutar nuevamente sin duplicar los productos o modificar los existentes.
SET NAMES utf8mb4;
START TRANSACTION;

INSERT INTO categories (name, created_at)
SELECT menu.category_name, CURRENT_TIMESTAMP
FROM (
    SELECT 'Platos iqueños' AS category_name
    UNION ALL SELECT 'Postres iqueños'
    UNION ALL SELECT 'Bebidas sin alcohol'
) AS menu
WHERE NOT EXISTS (
    SELECT 1 FROM categories AS existing
    WHERE existing.name = menu.category_name
);

INSERT INTO products (name, description, image_url, price, category_id, created_at)
SELECT menu.product_name, menu.description, 'images/catalogo-demo.png',
       menu.price, categories.id, CURRENT_TIMESTAMP
FROM (
    SELECT 'Carapulcra con sopa seca' AS product_name,
           'Guiso de papa seca acompañado de tallarines al aderezo de albahaca.' AS description,
           28.00 AS price, 'Platos iqueños' AS category_name
    UNION ALL SELECT 'Chicharrón con camote', 'Cerdo dorado con camote y salsa de cebolla.', 26.00, 'Platos iqueños'
    UNION ALL SELECT 'Tejas iqueñas', 'Dulce tradicional con manjar blanco y cubierta de azúcar.', 9.00, 'Postres iqueños'
    UNION ALL SELECT 'Chocotejas de pecana', 'Bombones de chocolate rellenos de manjar blanco y pecana.', 10.00, 'Postres iqueños'
    UNION ALL SELECT 'Chicha morada', 'Bebida de maíz morado con piña, canela y limón.', 7.00, 'Bebidas sin alcohol'
    UNION ALL SELECT 'Jugo de maracuyá', 'Bebida de maracuyá servida fría.', 8.00, 'Bebidas sin alcohol'
) AS menu
JOIN categories ON categories.name = menu.category_name
WHERE NOT EXISTS (
    SELECT 1 FROM products AS existing
    WHERE existing.name = menu.product_name AND existing.category_id = categories.id
);

COMMIT;
