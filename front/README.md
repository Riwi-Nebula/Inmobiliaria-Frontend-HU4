# Frontend HU4 – Gestión de Clientes

Aplicación React + TypeScript creada con Vite para consumir los servicios del backend ASP.NET Core (`Inmobiliaria-Backend-HU4.Api`). Desde esta interfaz se puede:

- Registrar usuarios con rol Admin o Customer.
- Iniciar sesión y refrescar tokens JWT.
- Listar, crear, actualizar y eliminar clientes (según permisos).
- Consultar un cliente específico por ID.

## Requisitos

- Node.js 18+
- Backend ejecutándose en `http://localhost:5055` o la URL que definas mediante `VITE_API_URL`.

## Variables de entorno

Para apuntar a una URL distinta, crea un archivo `.env` en esta carpeta:

```
VITE_API_URL=http://localhost:5055
```

Si no defines la variable, se usa `http://localhost:5055` por defecto.

## Scripts útiles

```bash
npm install     # instala dependencias
npm run dev     # levanta Vite en modo desarrollo
npm run build   # genera la build de producción
npm run preview # sirve la build generada
```

## Flujo sugerido

1. Arranca el backend con `dotnet run --project Inmobiliaria-Backend-HU4.Api`.
2. Ejecuta `npm run dev` en `front/`.
3. Usa el formulario de registro para crear un Admin, luego inicia sesión y prueba los CRUD.
