# Mesón del Desierto

[![Calidad del frontend](https://github.com/Anthony-1764/ProyectoAvance/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Anthony-1764/ProyectoAvance/actions/workflows/ci.yml)

Proyecto colaborativo desarrollado con Spring Boot y Angular para gestionar productos, categorías, pedidos, autenticación y la experiencia visual del restaurante El Mesón del Desierto.

## Sitio publicado

[Abrir el frontend en GitHub Pages](https://anthony-1764.github.io/ProyectoAvance/)

GitHub Pages conserva la publicación estática del frontend del avance 02.

### Despliegue completo en Railway (avance 04)

- [Abrir la página pública en Railway](https://meson-frontend-production.up.railway.app/)
- [Abrir la API pública de categorías](https://meson-backend-production.up.railway.app/category/get-all)
- Backend: Spring Boot; frontend: Angular y Nginx; base de datos: MySQL en la red privada de Railway.
- Los servicios se construyen desde los Dockerfiles del repositorio. GitHub Actions comprueba Angular y la construcción de ambas imágenes; Railway espera las comprobaciones antes de desplegar cambios de `main`.
- Las credenciales y direcciones de conexión se configuran mediante variables de entorno de Railway, no se guardan en el repositorio.

## Cambios del avance 02

- Página principal renovada con fotografías del local y diseño adaptable.
- Presentación mejorada del catálogo de productos y sus controles del carrito.
- Pantalla de inicio de sesión actualizada sin cambiar su lógica.
- Trabajo distribuido en ramas para autenticación, productos, pedidos e interfaz.
- Integración de cambios mediante Pull Requests hacia `main`.
- Publicación automática del frontend con GitHub Actions y GitHub Pages.

## Cambios del avance 03

- Registramos cinco errores y mejoras en GitHub Issues y los repartimos entre cuatro integrantes. La plantilla de reporte solicita pasos de reproducción, resultados esperado y actual, evidencia y prioridad propuesta.
- El workflow **Calidad del frontend** instala las dependencias con `npm ci`, compila Angular para producción y ejecuta las pruebas del carrito. Se activa en cada `push` y en los pull requests hacia `main`.
- El PR #24 corrigió el issue #18. El carrito conserva los datos válidos y se recupera con un carrito vacío cuando los datos guardados contienen JSON inválido o un valor que no es un arreglo. Las tres pruebas del servicio pasaron antes de fusionar el PR.
- Integramos la prueba de arranque de Spring Boot en el PR #23 y corregimos los errores de compilación de Java detectados en el backend. El workflow **Calidad del frontend** verifica Angular.

[Issue #18](https://github.com/Anthony-1764/ProyectoAvance/issues/18) · [Pull request #24](https://github.com/Anthony-1764/ProyectoAvance/pull/24) · [Historial de Calidad del frontend](https://github.com/Anthony-1764/ProyectoAvance/actions/workflows/ci.yml) · [Releases del proyecto](https://github.com/Anthony-1764/ProyectoAvance/releases)

## Tecnologías

- Angular 18
- Spring Boot y Java 21
- MySQL 8.4
- Docker, Nginx y Railway
- Git y GitHub
- GitHub Actions
- GitHub Pages

## Ejecución local con Docker

Desde la raíz del repositorio, con **Docker Desktop iniciado**, abre PowerShell. La prueba local usa una base independiente; estos pasos no conectan con MySQL de Railway.

### 1. Configura el entorno local

Crea `.env.mysql.local` con los siguientes nombres de variables. Reemplaza los valores `CAMBIA_...` por contraseñas de prueba distintas.

```dotenv
MYSQL_DATABASE=meson_del_desierto
MYSQL_USER=meson_app
MYSQL_PASSWORD=CAMBIA_ESTA_CLAVE
MYSQL_ROOT_PASSWORD=CAMBIA_ESTA_OTRA_CLAVE
```

Crea `.env.backend.local`. Usa en `MESON_DB_PASSWORD` la misma clave que en `MYSQL_PASSWORD`. Genera un valor aleatorio de al menos 32 caracteres para `MESON_JWT_SECRET`.

```dotenv
MESON_DB_URL=jdbc:mysql://meson-dev-db:3306/meson_del_desierto
MESON_DB_USER=meson_app
MESON_DB_PASSWORD=CAMBIA_ESTA_CLAVE
MESON_JWT_SECRET=CAMBIA_ESTE_SECRETO
```

Ambos archivos están excluidos de Git. No uses las credenciales de Railway para la prueba local.

### 2. Construye las imágenes y levanta los tres servicios

```powershell
docker build -t meson-backend .
docker build -t meson-frontend ./angular
docker network create meson-dev
docker volume create meson-dev-mysql
docker run -d --name meson-dev-db --network meson-dev --env-file .env.mysql.local --mount source=meson-dev-mysql,target=/var/lib/mysql mysql:8.4
docker logs --tail 30 meson-dev-db
```

Espera a que MySQL indique que está listo en el puerto `3306`. En esta configuración, la base de datos no publica un puerto hacia el equipo anfitrión.

```powershell
docker run -d --name meson-dev-backend --network meson-dev --env-file .env.backend.local -p 127.0.0.1:2424:2424 meson-backend
docker run -d --name meson-dev-frontend --network meson-dev -p 127.0.0.1:8080:80 meson-frontend
docker ps
```

Comprueba el [frontend local](http://localhost:8080/carta) y la [API local de categorías](http://localhost:2424/category/get-all). Los puertos `8080` y `2424` deben estar libres antes de levantar los contenedores.

### 3. Carga el catálogo de demostración

Cuando la API responda, Spring Boot ya habrá creado las tablas. Ejecuta los tres scripts en este orden:

```powershell
$scripts = 'catalogo-demo.sql', 'ofertas-meson.sql', 'imagenes-carta.sql'
foreach ($archivo in $scripts) {
    docker cp "MesondelDesierto/sql/$archivo" "meson-dev-db:/tmp/$archivo"
    if ($LASTEXITCODE -ne 0) { throw "No se pudo copiar $archivo" }
    docker exec meson-dev-db sh -c 'MYSQL_PWD=$MYSQL_PASSWORD mysql --default-character-set=utf8mb4 -u$MYSQL_USER $MYSQL_DATABASE < /tmp/$1' sh $archivo
    if ($LASTEXITCODE -ne 0) { throw "Falló la importación de $archivo" }
}
```

Recarga la Carta para ver los productos. Para detener los contenedores sin borrar la base local, ejecuta `docker stop meson-dev-frontend meson-dev-backend meson-dev-db`.

## Integrantes

- Roger Huaman Jayo
- Anthony Huayta Cabana
- Yadira Machado Quispe
- Dante Manuel Soto Armas

## Ejecución local del frontend

```bash
cd angular
npm install
npm start
```

Luego abre `http://localhost:4200/`.

## Flujo de colaboración

1. Crear una rama para la tarea.
2. Realizar los cambios y registrar un commit descriptivo.
3. Subir la rama al repositorio remoto.
4. Crear un Pull Request hacia `main`.
5. Solicitar la revisión y aprobación de otro integrante.
6. Combinar los cambios aprobados para iniciar la publicación automática.
