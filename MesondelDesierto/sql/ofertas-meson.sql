-- Opciones referenciales para la carta local. Los precios pendientes se guardan como NULL.
-- Ejecutar en meson_del_desierto. No modifica precios ni productos existentes.
START TRANSACTION;

INSERT INTO categories (name, created_at)
SELECT menu.category_name, CURRENT_TIMESTAMP
FROM (
    SELECT 'Platos iqueños' AS category_name
    UNION ALL SELECT 'Vinos y cremas'
    UNION ALL SELECT 'Actividades'
    UNION ALL SELECT 'Paquetes y grupos'
) AS menu
WHERE NOT EXISTS (
    SELECT 1 FROM categories AS existing WHERE existing.name = menu.category_name
);

INSERT INTO products (name, description, image_url, price, category_id, created_at)
SELECT menu.product_name, menu.description, menu.image_url, NULL, categories.id, CURRENT_TIMESTAMP
FROM (
    SELECT 'Almuerzo campestre' AS product_name, 'Consulta los platos iqueños disponibles para almorzar en el Mesón.' AS description,
           'images/catalogo-demo.png' AS image_url, 'Platos iqueños' AS category_name
    UNION ALL SELECT 'Degustación de vinos y cremas', 'Descubre vinos y cremas. Consulta qué variedades están disponibles.', 'images/meson-jardin.png', 'Vinos y cremas'
    UNION ALL SELECT 'Ingreso a piscina', 'Disfruta la piscina del Mesón. Consulta las condiciones de ingreso.', 'images/meson-piscina-atardecer.png', 'Actividades'
    UNION ALL SELECT 'Paseo en cuatrimoto', 'Consulta la disponibilidad y los requisitos para recorrer el entorno en cuatrimoto.', 'images/meson-letrero.png', 'Actividades'
    UNION ALL SELECT 'Paseo a caballo', 'Consulta las opciones de paseo a caballo y las condiciones de participación.', 'images/meson-letrero.png', 'Actividades'
    UNION ALL SELECT 'Recorrido por áreas verdes y laberinto', 'Conoce los espacios verdes y consulta el acceso al laberinto natural.', 'images/meson-jardin.png', 'Actividades'
    UNION ALL SELECT 'Full day para grupos', 'Organiza un día campestre en el Mesón. Consulta qué servicios incluye cada paquete.', 'images/meson-piscina-atardecer.png', 'Paquetes y grupos'
    UNION ALL SELECT 'Jornadas escolares y corporativas', 'Consulta planes para promociones escolares, eventos de empresa e integraciones.', 'images/meson-letrero.png', 'Paquetes y grupos'
) AS menu
JOIN categories ON categories.name = menu.category_name
WHERE NOT EXISTS (
    SELECT 1 FROM products AS existing
    WHERE existing.name = menu.product_name AND existing.category_id = categories.id
);

COMMIT;
