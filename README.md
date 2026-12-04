# AgroVerde

![Logo Agro Verde](assets/img/agro-verde-con-texto.png "Agro Verde")

Sistema para la gestión de terrenos, cultivos, sanidad vegetal e inventario agrícola del Centro Agropecuario del SENA.

Agro Verde es una aplicación web *mobile-first* y responsiva para llevar el control de los terrenos, seguir las etapas de crecimiento de las siembras, monitorear el clima, manejar los insumos agrícolas y generar reportes de campo.

> **Estado del proyecto:** versión funcional de revisión intermedia.

## Características principales

- **Cuentas y propiedades:** cada persona crea su cuenta y trabaja dentro de una propiedad (finca). Puede crear una o unirse a otra con un código de invitación.
- **Permisos por módulo:** el dueño de la propiedad decide, módulo por módulo, si cada miembro puede modificar o solo ver.
- **Gestión de terrenos y parcelas:** registro, edición e historial de los espacios de siembra.
- **Seguimiento fenológico:** control de las etapas de desarrollo, comparación y estimación de cosecha de los cultivos.
- **Sanidad vegetal:** monitoreo de alertas, registro de incidencias y catálogo de plagas.
- **Monitoreo climático:** pronóstico real según las coordenadas de la propiedad, riesgo de plagas por clima, alertas, calendario e historial meteorológico.
- **Inventario de insumos:** control de agroquímicos, herramientas, proveedores, costos y uso por siembra.
- **Reportes y consumo:** generación de reportes operativos, seguimiento de consumo y exportación a PDF.
- **Historial de acciones:** registro de lo que se hace en la propiedad (quién, qué y cuándo) y lista de elementos inhabilitados que se pueden restaurar.
- **Notificaciones y alertas:** dentro de la app y por correo, configurables por usuario.
- **Funciona sin conexión:** si no hay internet o la API está apagada, la app sigue trabajando y los cambios se suben cuando vuelve la conexión.
- **Despliegue:** puede funcionar en la nube (SaaS) o en servidores locales (On-Premise).

## Arquitectura

### Frontend

HTML5, CSS3 y JavaScript sin frameworks ni compiladores: cada página carga sus scripts de forma clásica (funciones globales).

Todos los módulos comparten una hoja de estilos base (`assets/css/global.css`) junto con Bootstrap 5 y Bootstrap Icons (incluidos en `assets/vendor/`) para mantener una interfaz unificada en tema oscuro (`#0f2a1d` y `#22c55e`), diseño adaptable desde móvil hasta escritorio (`container-fluid`) y barra de navegación inferior fija.

### Manejo de datos

Las pantallas leen y guardan en el `localStorage` del navegador usando las funciones compartidas de `assets/js/comun.js` (`obtenerLista`, `leerLista`, `guardarLista`...). Encima de eso, `assets/js/api.js` conecta con el backend:

1. Cada vez que se guarda o borra algo en `localStorage`, también se envía a la API (`PUT`/`DELETE` a `/api/datos/{clave}`).
2. Al abrir cada página se suben los cambios pendientes y se descargan los datos de la API.
3. Si la API no responde, los cambios quedan en una lista de pendientes y se reintentan después.

Cómo se organizan los datos:

- **Por propiedad:** cada lista se guarda con el id de la propiedad (por ejemplo `cultivos_prop4`).
- **Generales de la cuenta:** `propiedades`, `usuarios`, `mensajesSoporte` e `invitaciones`.
- **Por usuario:** las preferencias (alertas, unidades, idioma) llevan el correo del usuario en la clave.
- **Solo locales (no se sincronizan):** `usuarioActual`, `propiedadActual*`, `climaGuardado`, `idiomaRegion`, `unidades`, `pendientesApi`.
- **Borrado lógico:** lo que se elimina se marca como inhabilitado (`habilitado: false`) y se puede restaurar desde el historial.

### Backend

API en **Spring Boot** con base de datos **MySQL** (se mantiene fuera de este repositorio). El frontend la busca en `http://localhost:8080/api/datos`; si la página la sirve la propia API (puertos 8080 u 8081) usa la ruta relativa `/api/datos`. También se usan los servicios de correo (`/api/correo`) para las alertas por correo y la recuperación de contraseña.

### Servicios externos

- [Open-Meteo](https://open-meteo.com/): pronóstico, historial y búsqueda de lugares (gratis y sin clave).
- [Nominatim / OpenStreetMap](https://nominatim.openstreetmap.org/): nombre del lugar a partir de las coordenadas.

## Estructura del proyecto

```
AgroVerde/
├── index.html                 # Bienvenida: crear cuenta o iniciar sesión
├── README.md
├── assets/
│   ├── css/                   # global.css, logo.css y una carpeta por módulo
│   ├── img/                   # logos
│   ├── vendor/                # Bootstrap 5 y Bootstrap Icons
│   └── js/
│       ├── api.js             # sincronización con la API
│       ├── comun.js           # usuarios, sesión, propiedades, listas, historial, notificaciones
│       ├── permisos.js        # permisos por miembro y módulo
│       ├── confirmacion.js    # ventana "Guardado / Inhabilitado correctamente"
│       ├── conexion.js        # aviso de conexión perdida y restablecida
│       ├── logo.js            # logo en el encabezado de cada pantalla
│       └── <modulo>/          # un JS por módulo
└── pages/
    └── <modulo>/              # las pantallas HTML de cada módulo
```

Orden de scripts en cada pantalla: Bootstrap → `api.js` → `comun.js` → `permisos.js` → datos y JS del módulo → `confirmacion.js` → `conexion.js` → `logo.js`.

Convenciones útiles:

- `?id=3` en la dirección indica qué registro abrir.
- `?mensaje=guardado` (o `inhabilitado`, etc.) muestra la ventana de confirmación al volver a una lista.
- El botón de volver usa el recorrido real de la persona y no regresa a formularios ya enviados.

## Módulos

Cada módulo tiene su carpeta en `pages/`, su JS en `assets/js/` y su hoja de estilos en `assets/css/`.

### Inicio de sesión

- Bienvenida (`index.html`)
- Iniciar sesión (`iniciar-sesion.html`)
- Crear cuenta (`crear-cuenta.html`)
- Recuperar contraseña con código por correo (`recuperar-contrasena.html`)
- Términos de servicio y política de privacidad (`terminos.html`, `privacidad.html`)

### Inicio

- Pantalla principal (`inicio.html`)
- Notificaciones generales y por correo (`notificaciones-general.html`, `notificaciones-correo.html`)
- Configuración, idioma y regionalización, unidades de medida, configuración de alertas y ayuda y soporte (`configuracion.html`, `idioma.html`, `unidades.html`, `alertas-configuracion.html`, `soporte.html`)
- Invitar usuario y unirse a una propiedad con código (`invitar-usuario.html`, `unirse-propiedad.html`)

### Propiedad

- Crear propiedad (`crear-propiedad.html`)
- Ver propiedad (`ver-propiedad.html`)
- Editar propiedad (`editar-propiedad.html`)
- Ver etapa (`ver-etapa.html`)
- Inhabilitar propiedad (`inhabilitar-propiedad.html`)

### Terreno

- Lista de terrenos (`terreno.html`)
- Nuevo terreno (`nuevo-terreno.html`)
- Editar terreno (`editar-terreno.html`)
- Historial de terrenos (`historial-terrenos.html`)

### Cultivos

- Lista de cultivos (`cultivos.html`)
- Crear, ver, editar e inhabilitar cultivo (`crear-cultivo.html`, `ver-cultivo.html`, `editar-cultivo.html`, `inhabilitar-cultivo.html`)
- Comparar cultivos (`comparar-cultivo.html`)
- Fase fenológica (`fase-fenologica.html`)
- Día de cosecha estimado (`dia-cosecha.html`)
- Guía agronómica de referencia de cultivos de Colombia (`guia-cultivos.js`)

### Plagas

- Pantalla principal de plagas (`plagas.html`)
- Registrar nueva plaga (`nueva-plaga.html`)
- Modificar plaga (`modificar-plaga.html`)
- Inhabilitar plaga (`inhabilitar-plaga.html`)
- Catálogo de plagas (`catalogo-plagas.html`)

### Clima

- Panel principal de clima (`clima.html`)
- Riesgo de plagas por clima (`riesgo-plagas-clima.html`)
- Alertas climáticas (`alertas.html`)
- Historial climático (`historial-climatico.html`)
- Calendario agrícola y climático (`calendario-agricola.html`)

### Insumos

- Inventario de insumos (`insumos.html`)
- Crear, editar, usar e inhabilitar insumo (`crear-insumo.html`, `editar-insumo.html`, `uso-insumo.html`, `inhabilitar-insumo.html`)
- Opciones de insumos (`opciones-insumo.html`)
- Costos por insumo y por siembra (`costos-por-insumo.html`, `costos-por-siembra.html`)
- Insumos por siembra e insumos usados (`insumo-por-siembra.html`, `insumos-usados.html`)
- Gráfica de insumos (`grafica-insumos.html`)
- Proveedores (`proveedores-insumos.html`, `registrar-proveedor.html`, `nuevo-proveedor.html`, `ver-proveedor.html`)
- Historial de uso (`historial-insumo.html`, `historial-uso.html`)
- Actualizar stock y código de barras (`actualizar-stock.html`, `codigo-barras.html`)
- Catálogo de insumos (`consultar-catalogo.html`)

### Reportes

- Lista de reportes (`reportes.html`)
- Crear reporte (`crear-reportes.html`)
- Reporte de consumo (`consumo.html`)
- Exportar a PDF (`pdf.html`)
- Inhabilitar reporte (`inhabilitar-reporte.html`)

### Historial

- Historial de acciones de la propiedad, por día y módulo (`historial.html`)
- Elementos inhabilitados, con opción de restaurar (`inhabilitados.html`)

### Perfil

- Ver perfil y usuarios de la propiedad (`perfil.html`)
- Editar nombre, correo y contraseña (`editar-perfil.html`)

## Cómo ejecutarlo

1. Abre la carpeta del proyecto con un servidor estático (por ejemplo la extensión Live Server de VS Code) y entra a `index.html`.
2. Para sincronizar con la base de datos, enciende antes la API de Spring Boot en `http://localhost:8080`.
3. Sin la API la app también funciona: los datos quedan en el navegador y se suben cuando la API vuelva a estar disponible.

## Limitaciones conocidas

- La autenticación y los permisos se validan en el navegador; todavía no hay seguridad real en el servidor.
- La API funciona como almacén genérico de clave y valor, sin validación por entidad. Si dos personas editan la misma lista a la vez, gana el último guardado.
- El acceso con Google y Apple aún no está implementado.
- La pantalla de riesgo de plagas por clima usa un conjunto fijo de plagas y no depende de los cultivos de la propiedad.
- La carpeta `assets/js/Plagas/` está escrita con mayúscula, pero varias páginas la referencian como `plagas/`. En Windows funciona; en servidores sensibles a mayúsculas hay que unificar el nombre.
- Algunas pantallas de insumos (`catalogo-insumos`, `nuevo-insumo`, `usar-insumo`, `escanear-codigo`) y `comparar-cultivo` aún no cargan `api.js`, por lo que no sincronizan con la API.

## Tecnologías usadas

- HTML5
- CSS3 (`global.css` + estilos modulares)
- Bootstrap 5 y Bootstrap Icons
- JavaScript (sin frameworks) con `localStorage` y sincronización con la API
- Spring Boot y MySQL (backend)
- [Open-Meteo](https://open-meteo.com/) y [Nominatim](https://nominatim.openstreetmap.org/)
- Git y GitHub

## Equipo de desarrollo: ByteRaíz

- July Daniela Riaño Soto
- Helian Camilo Moreno Latorre
- Dayan Leonel Montañez Combita
- Derlin Yissel Caro Bautista