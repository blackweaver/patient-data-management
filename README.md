# Frontend - Patient Data Management

Aplicación para consultar un directorio de pacientes, abrir sus fichas y crear o editar registros de forma local.

Brief: https://lightit.slite.page/p/SUFexZWW9Y_Dkz/Frontend-Patient-Data-Management
Sitio desplegado en producción: https://light-it.netlify.app/

## Instalación y ejecución

Se recomienda Node.js 24 LTS (24.21.0) y npm 12.2.0, las versiones con las que se verificó la entrega.

Desde la raíz del proyecto extraído, ejecuta estos comandos y abre `http://localhost:5173` o la URL que indique Vite.

```bash
npm ci
cp .env.example .env
npm run dev
```

## Verificación

```bash
npm run lint
npm run format:check
npm run test -- --run
npm run build
```

Las pruebas simulan la API y cubren los flujos principales del directorio. El build comprueba los tipos y genera `dist/`. Ejecuta `npm run preview` después del build para revisar la versión de producción en local.

## Decisiones

### ¿Por qué tanto código, libreías, tests, estructuras, etc?

Si bien es un challenge sencillo que pudo resolverse con menor desarrollo: es decir, un simple fetch validación de errores y guardado de datos en una variable de estado que luego intera un map en el DOM; este procedimiento no se asemega al de un proyecto de gran escala. En tanto los requerimientos crecen, es necesario otro tipo de approach. De ahí la necesidad de separar el estado de la aplicación del estado de las respuestas de la API, utilizar una herramienta sofisticada para el formulario, persistir los datos en el navegador, validar el contenido de respuesta, organización de estilos, tests y todas aquellas herramientas que mejoran la calidad y desarrollo.

- **Organización.** `src/app/` compone la aplicación y sus proveedores. `src/features/patients/` reúne el directorio, el formulario y el acceso a datos. `src/components/` contiene controles reutilizables y `src/styles/` define los tokens compartidos.
- **Consulta y paginación.** TanStack Query consulta la API por `GET` en páginas de 12. El scroll progresivo y **Load more** solicitan el siguiente lote hasta recibir una página con menos de 12 registros. **Try again** reintenta la carga del directorio y **Retry loading more** reintenta solo la página fallida, conservando las tarjetas visibles.
- **Persistencia local.** Zustand guarda únicamente las altas y los campos editados en `localStorage`. Las altas aparecen primero y las ediciones se aplican por ID a los datos que devuelve la API. Los cambios sobreviven a la recarga en el mismo navegador y origen. Si falla el guardado, la interfaz avisa y los cambios quedan en memoria.
- **Restablecimiento.** Pulsa **Reset local changes** y confirma para eliminar las altas y ediciones locales y recuperar la vista del directorio remoto.

## Stack tecnológico

Herramientas instaladas y su finalidad en el proyecto. Las integraciones se completan progresivamente según los tickets; las ventajas indicadas responden al alcance de esta SPA.

### Librerías de Aplicación

- **[React + React DOM](https://react.dev/learn/thinking-in-react):** interfaz declarativa con componentes reutilizables; facilita coordinar tarjetas, formularios y modales frente a manipular el DOM manualmente.
- **[TypeScript](https://www.typescriptlang.org/docs/handbook/intro.html):** tipos y contratos comprobados durante el desarrollo; detecta incompatibilidades antes de ejecutar, frente a JavaScript sin tipado estático.
- **[Vite + plugin de React](https://vite.dev/guide/):** servidor de desarrollo con actualización inmediata y build de producción; permite preparar esta SPA sin incorporar la estructura de un framework completo como Next.js.
- **[Styled Components](https://styled-components.com/docs/basics):** estilos por componente, combinados con variables CSS; evita colisiones de nombres frente a CSS global y facilita un diseño propio.
- **[Zustand + persist](https://zustand.docs.pmnd.rs/reference/middlewares/persist):** estado compartido y persistencia local de altas y ediciones; concentra los cambios en un store pequeño y evita coordinar manualmente contexto y almacenamiento.
- **[TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview):** consultas, caché, errores y reintentos; evita implementar y sincronizar estos mecanismos manualmente con `fetch` y efectos. Zustand se encarga del estado del cliente (UI e interacciones locales) y TanStack Query maneja el estado del servidor (datos que vienen de una API).
- **[React Hook Form](https://react-hook-form.com/get-started) + [resolvers](https://github.com/react-hook-form/resolvers):** valores, errores y envío de formularios integrados con Zod; reduce la gestión manual de cada campo con `useState`.
- **[Zod](https://zod.dev/):** valida y normaliza datos en ejecución e infiere sus tipos; comprueba respuestas reales de la API, algo que una `interface` de TypeScript por sí sola no hace.
- **[Radix Dialog](https://www.radix-ui.com/primitives/docs/overview/introduction):** primitivas para modales con gestión de foco y teclado; permite conservar el diseño propio frente a bibliotecas con una apariencia predefinida.

### Librerías de Calidad y Desarrollo

- **[ESLint](https://eslint.org/docs/latest/use/core-concepts/) + TypeScript ESLint + plugins de React Hooks y React Refresh:** detectan problemas de código y usos incorrectos de hooks; complementan las comprobaciones de tipos y formato.
- **[Prettier](https://prettier.io/docs/comparison) + eslint-config-prettier:** formato automático y consistente; evita correcciones de estilo manuales y conflictos con reglas de formato de ESLint.
- **[Vitest](https://vitest.dev/guide/):** pruebas, mocks y modo watch integrados con Vite; permite compartir configuración y transformación de módulos frente a mantener otro runner por separado.
- **[Testing Library](https://testing-library.com/docs/guiding-principles/) + user-event + jest-dom:** pruebas de componentes mediante interacciones y aserciones del DOM; favorecen verificar comportamiento visible frente a detalles internos de React. Vitest es el motor y el árbitro, Testing Library es el usuario virtual.
- **[jsdom](https://vitest.dev/guide/environment.html):** DOM simulado para ejecutar pruebas de componentes en Node.js sin iniciar un navegador real; la revisión visual se realiza aparte.
- **[Vite DevTools](https://devtools.vite.dev/vite/):** inspección de plugins y transformación de módulos; aporta visibilidad del proceso de desarrollo más allá de los mensajes de consola.

## Environment

Copy `.env.example` to `.env` in the project root and set `VITE_PATIENTS_URL` to the patients endpoint. Restart the Vite dev server after changing it.
