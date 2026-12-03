-- Ejecutar después de catalogo-demo.sql y ofertas-meson.sql en meson_del_desierto.
-- Reemplaza solo las imágenes genéricas conocidas. Si una ficha ya tiene otra foto, se conserva.
-- La foto original de la piscina no se modifica.
SET NAMES utf8mb4;
START TRANSACTION;

UPDATE products AS p
JOIN (
    SELECT 'Carapulcra con sopa seca' AS product_name, 'images/catalogo-demo.png' AS old_url, 'images/carta/carapulcra-sopa-seca.jpg' AS new_url
    UNION ALL SELECT 'Chicharrón con camote', 'images/catalogo-demo.png', 'images/carta/chicharron-camote.jpg'
    UNION ALL SELECT 'Tejas iqueñas', 'images/catalogo-demo.png', 'images/carta/tejas-iquenas.jpg'
    UNION ALL SELECT 'Chocotejas de pecana', 'images/catalogo-demo.png', 'images/carta/chocotejas-pecana.jpg'
    UNION ALL SELECT 'Chicha morada', 'images/catalogo-demo.png', 'images/carta/chicha-morada.jpg'
    UNION ALL SELECT 'Jugo de maracuyá', 'images/catalogo-demo.png', 'images/carta/jugo-maracuya.jpg'
    UNION ALL SELECT 'Almuerzo campestre', 'images/catalogo-demo.png', 'images/carta/almuerzo-campestre.jpg'
    UNION ALL SELECT 'Degustación de vinos y cremas', 'images/meson-jardin.png', 'images/carta/degustacion-vinos-cremas.jpg'
    UNION ALL SELECT 'Paseo en cuatrimoto', 'images/meson-letrero.png', 'images/carta/paseo-cuatrimoto.jpg'
    UNION ALL SELECT 'Paseo a caballo', 'images/meson-letrero.png', 'images/carta/paseo-caballo.jpg'
    UNION ALL SELECT 'Recorrido por áreas verdes y laberinto', 'images/meson-jardin.png', 'images/carta/areas-verdes-laberinto.jpg'
    UNION ALL SELECT 'Full day para grupos', 'images/meson-piscina-atardecer.png', 'images/carta/full-day-grupos.jpg'
    UNION ALL SELECT 'Jornadas escolares y corporativas', 'images/meson-letrero.png', 'images/carta/jornadas-escolares-corporativas.jpg'
) AS photos ON photos.product_name = p.name
SET p.image_url = photos.new_url
WHERE p.image_url = photos.old_url;

COMMIT;
