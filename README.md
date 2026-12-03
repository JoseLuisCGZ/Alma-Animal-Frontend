# Alma Animal — Frontend

Tienda de preparados florales para animales. Versión de desarrollo (0.1.0), no apta para operaciones comerciales reales.

## Ejecutar localmente

- Node.js compatible con la versión de Vite instalada y npm.
- Ejecutar el [backend](https://github.com/JoseLuisCGZ/Alma-Animal-Backend) con MySQL siguiendo su README.
- Copiar `.env.example` como `.env` en la raíz. `VITE_SPRING_API_URL=http://localhost:8080`.
- Ejecutar `npm ci`, después `npm run dev`. Abrir `http://localhost:5173` (el origen debe coincidir con CORS del backend).
- `npm run build` genera la versión compilada.

## Pruebas

`npm test` ejecuta Karma y Jasmine en ChromeHeadless. Si Chrome no se encuentra, configurar `CHROME_BIN` con la ruta a un navegador Chromium compatible. El informe de cobertura se genera en `coverage/html/index.html`. Las pruebas usan datos ficticios y HTTP simulado; no sustituyen las pruebas de integración con Spring Boot y MySQL. No incluyen la totalidad de las vistas ni garantizan seguridad del servidor.

## Alcance

Catálogo, fichas de productos, autenticación JWT, carrito, reserva local de pedidos, cupones, tarifas regionales, historial de pedidos, panel por roles, información y contacto de demostración. El checkout de prueba solo se habilita en Vite DEV y requiere la autorización local del backend. No hay pagos reales, envío de mensajes, recuperación de contraseña ni Google OAuth habilitado. Los datos de pruebas no deben utilizarse en producción.

## Seguridad y contenido

No publicar credenciales, archivos privados o datos de clientes. Las variables `VITE_` son públicas en el navegador. El módulo de usuarios conserva funciones académicas; la autorización debe reforzarse en el backend antes de la puesta en producción. Las fotografías y los textos requieren autorización y revisión comercial antes de publicar. No sustituye la atención veterinaria.
