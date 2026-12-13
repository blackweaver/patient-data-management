# Frontend - Patient Data Management

## Stack tecnológico

Herramientas instaladas y su finalidad en el proyecto. Las integraciones se completan progresivamente según los tickets; las ventajas indicadas responden al alcance de esta SPA.

### Aplicación

- **[React + React DOM](https://react.dev/learn/thinking-in-react):** interfaz declarativa con componentes reutilizables; facilita coordinar tarjetas, formularios y modales frente a manipular el DOM manualmente.
- **[TypeScript](https://www.typescriptlang.org/docs/handbook/intro.html):** tipos y contratos comprobados durante el desarrollo; detecta incompatibilidades antes de ejecutar, frente a JavaScript sin tipado estático.
- **[Vite + plugin de React](https://vite.dev/guide/):** servidor de desarrollo con actualización inmediata y build de producción; permite preparar esta SPA sin incorporar la estructura de un framework completo como Next.js.
- **[Styled Components](https://styled-components.com/docs/basics):** estilos por componente, combinados con variables CSS; evita colisiones de nombres frente a CSS global y facilita un diseño propio.
- **[Zustand + persist](https://zustand.docs.pmnd.rs/reference/middlewares/persist):** estado compartido y persistencia local de altas y ediciones; concentra los cambios en un store pequeño y evita coordinar manualmente contexto y almacenamiento.
- **[TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview):** consultas, caché, errores y reintentos; evita implementar y sincronizar estos mecanismos manualmente con `fetch` y efectos. Zustand se encarga del estado del cliente (UI e interacciones locales) y TanStack Query maneja el estado del servidor (datos que vienen de una API).
- **[React Hook Form](https://react-hook-form.com/get-started) + [resolvers](https://github.com/react-hook-form/resolvers):** valores, errores y envío de formularios integrados con Zod; reduce la gestión manual de cada campo con `useState`.
- **[Zod](https://zod.dev/):** valida y normaliza datos en ejecución e infiere sus tipos; comprueba respuestas reales de la API, algo que una `interface` de TypeScript por sí sola no hace.
- **[Radix Dialog](https://www.radix-ui.com/primitives/docs/overview/introduction):** primitivas para modales con gestión de foco y teclado; permite conservar el diseño propio frente a bibliotecas con una apariencia predefinida.

### Calidad y desarrollo

- **[ESLint](https://eslint.org/docs/latest/use/core-concepts/) + TypeScript ESLint + plugins de React Hooks y React Refresh:** detectan problemas de código y usos incorrectos de hooks; complementan las comprobaciones de tipos y formato.
- **[Prettier](https://prettier.io/docs/comparison) + eslint-config-prettier:** formato automático y consistente; evita correcciones de estilo manuales y conflictos con reglas de formato de ESLint.
- **[Vitest](https://vitest.dev/guide/):** pruebas, mocks y modo watch integrados con Vite; permite compartir configuración y transformación de módulos frente a mantener otro runner por separado.
- **[Testing Library](https://testing-library.com/docs/guiding-principles/) + user-event + jest-dom:** pruebas de componentes mediante interacciones y aserciones del DOM; favorecen verificar comportamiento visible frente a detalles internos de React. Vitest es el motor y el árbitro, Testing Library es el usuario virtual.
- **[jsdom](https://vitest.dev/guide/environment.html):** DOM simulado para ejecutar pruebas de componentes en Node.js sin iniciar un navegador real; la revisión visual se realiza aparte.
- **[Vite DevTools](https://devtools.vite.dev/vite/):** inspección de plugins y transformación de módulos; aporta visibilidad del proceso de desarrollo más allá de los mensajes de consola.

Instructions: https://lightit.slite.page/p/SUFexZWW9Y_Dkz/Frontend-Patient-Data-Management

## Environment

Copy `.env.example` to `.env` in the project root and set `VITE_PATIENTS_URL` to the patients endpoint. Restart the Vite dev server after changing it.
