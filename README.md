# TallerPro

Aplicación académica de demostración para registrar cuentas y administrar órdenes de servicio de un taller. Tiene interfaz web y una ventana de escritorio creada con Electron.

## Funciones

- Registro e inicio de sesión de demostración.
- Crear, editar y eliminar órdenes.
- Campos para cliente, teléfono, vehículo, placa, servicio, estado, monto, fecha y notas.
- Datos guardados en `localStorage` para que una orden conserve los cambios al volver a abrirla.
- Diseño adaptable a pantallas pequeñas.

## Requisitos

Instala Node.js LTS en la computadora. Después, abre una terminal dentro de esta carpeta y ejecuta:

```bash
npm install
```

### Versión web en tu computadora

```bash
npm run dev
```

Abre en el navegador la dirección que Vite indique (normalmente `http://localhost:5173`).

### Versión de escritorio

```bash
npm run desktop
```

### Preparar los archivos web para publicación

```bash
npm run build
```

Esto crea la carpeta `dist/`. El repositorio incluye un flujo de GitHub Actions en `.github/workflows/deploy.yml`. Sube el proyecto a GitHub con la rama `main`, abre **Settings → Pages** y selecciona **GitHub Actions** como fuente. GitHub construirá y publicará la carpeta `dist/` después de cada cambio en `main`.

## Cuenta de demostración

Registra una cuenta usando un correo ficticio y una contraseña inventada de al menos seis caracteres. Los datos se guardan solo en el navegador o perfil de Electron donde los escribiste; para demostrar ambas versiones, crea una cuenta ficticia en cada una.

## Alcance académico y privacidad

Este proyecto es una demostración local. Para simplificar, las cuentas y contraseñas de prueba se guardan en el almacenamiento del navegador. No uses contraseñas reales, datos de clientes, números de teléfono reales ni información privada. Para usarlo como sistema real, habría que sustituir el almacenamiento local por un servicio de autenticación y una base de datos protegida.

## Estructura

- `index.html`: punto de entrada de la interfaz.
- `src/app.js`: registro, inicio de sesión y operaciones de órdenes.
- `src/style.css`: estilos adaptables.
- `electron/main.cjs`: ventana de escritorio.
