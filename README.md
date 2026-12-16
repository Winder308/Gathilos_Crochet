# 🧶 Gathilos Crochet

Aplicación web para la gestión de una tienda de crochet: catálogo de productos, pedidos, inventario y escaneo de códigos QR, con roles de administrador y cliente.

> Proyecto escolar desarrollado en el Instituto Tecnológico Superior Zacatecas Norte (ITSZN). Se encuentra en etapa de **prototipo funcional**.

## ✨ Funcionalidades

**Administrador**
- Gestión de productos (agregar, editar y eliminar) con datos cifrados con AES.
- Gestión de pedidos de los clientes.
- Control de inventario.

**Cliente**
- Catálogo de productos.
- Seguimiento de su pedido.
- Escaneo de códigos QR.

**General**
- Inicio de sesión con Firebase Authentication.
- Rutas protegidas según el rol del usuario.

## 🛠️ Tecnologías

| Parte | Tecnologías |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router, CryptoJS |
| Backend | Node.js, Express |
| Base de datos y autenticación | Firebase (Firestore y Authentication) |

## 📁 Estructura

```
Gathilos_Crochet/
├── Backend/
│   ├── Security/        # Cifrado AES-256
│   ├── middlewares/     # Middleware de autenticación
│   ├── auth.js
│   ├── firebase.js
│   └── server.js
└── Frontend/
    └── src/
        ├── components/  # Navbar y rutas protegidas
        ├── pages/       # Login, Catálogo, Productos, Inventario, Pedidos, Escaneo QR
        └── workers/
```

## 🚀 Cómo ejecutarlo

### Requisitos
- Node.js 20.19 o superior (lo requiere Vite 7)
- Un proyecto de Firebase con Authentication y Firestore activados

### 1. Clonar el repositorio
```bash
git clone https://github.com/Winder308/Gathilos_Crochet.git
cd Gathilos_Crochet
```

### 2. Backend
1. Descarga la clave de cuenta de servicio desde Firebase Console (*Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada*).
2. Guárdala como `Backend/serviceAccountKey.json`.
3. Instala dependencias e inicia el servidor:
```bash
cd Backend
npm install
node server.js
```

### 3. Frontend
1. Crea el archivo `Frontend/.env` con estas variables:
```env
VITE_SECRET_KEY=tu_clave_de_cifrado
VITE_ADMIN_EMAILS=admin@ejemplo.com
VITE_CLIENT_EMAILS=cliente1@ejemplo.com,cliente2@ejemplo.com
```
2. Actualiza la configuración de Firebase en `Frontend/src/firebase.js` con los datos de tu proyecto.
3. Instala dependencias e inicia la aplicación:
```bash
cd Frontend
npm install
npm run dev
```
4. Abre `http://localhost:5173` en tu navegador.

> ⚠️ Los archivos `.env` y `serviceAccountKey.json` contienen datos sensibles y están excluidos del repositorio mediante `.gitignore`. Nunca los subas.

## 👤 Autor

**Edwin Eduardo Canales Alvarado**
Estudiante de Ingeniería en Sistemas Computacionales — ITSZN
[GitHub](https://github.com/Winder308)
