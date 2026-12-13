# Frontend - Patient Data Management

An application for browsing a patient directory, viewing patient records, and creating or editing records locally.

Brief: https://lightit.slite.page/p/SUFexZWW9Y_Dkz/Frontend-Patient-Data-Management
Production site: https://light-it.netlify.app/

## Installation and usage

Node.js 24 LTS (24.21.0) and npm 12.2.0 are recommended, as these are the versions used to verify the delivery.

From the root of the extracted project, run these commands and open `http://localhost:5173` or the URL shown by Vite.

```bash
npm ci
cp .env.example .env
npm run dev
```

## Verification

```bash
npm run lint
npm run format:check
npm run test -- --run
npm run build
```

The tests mock the API and cover the directory's main flows. The build checks types and generates `dist/`. Run `npm run preview` after building to review the production version locally.

## Design decisions

### Why this much code, libraries, testing, and structure?

Although this is a simple challenge that could have been solved with less code—fetching data, handling errors, storing the results in state, and rendering them with `map`—that approach does not reflect how a large-scale project is built. As requirements grow, a different approach becomes necessary. This is why the project separates application state from API response state, uses a dedicated form library, persists data in the browser, validates response data, organizes styles, and includes tests and other tools that improve code quality and development.

- **Organization.** `src/app/` composes the application and its providers. `src/features/patients/` brings together the directory, form, and data access. `src/components/` contains reusable controls, and `src/styles/` defines shared tokens.
- **Queries and pagination.** TanStack Query fetches data from the API using `GET` in pages of 12. Infinite scrolling and **Load more** request the next batch until a page contains fewer than 12 records. **Try again** retries loading the directory, while **Retry loading more** retries only the failed page, keeping the existing cards visible.
- **Local persistence.** Zustand stores only additions and edited fields in `localStorage`. Additions appear first, and edits are applied by ID to the data returned by the API. Changes survive reloads in the same browser and origin. If saving fails, the interface displays a warning, and changes remain in memory.
- **Resetting changes.** Click **Reset local changes** and confirm to remove local additions and edits and restore the remote directory view.

## Technology stack

Installed tools and their purpose in the project. Integrations are completed progressively through the tickets; the benefits described reflect the scope of this single-page application (SPA).

### Application libraries

- **[React + React DOM](https://react.dev/learn/thinking-in-react):** a declarative interface with reusable components; makes it easier to coordinate cards, forms, and modals than manipulating the DOM manually.
- **[TypeScript](https://www.typescriptlang.org/docs/handbook/intro.html):** types and contracts checked during development; detects incompatibilities before execution, unlike JavaScript without static typing.
- **[Vite + React plugin](https://vite.dev/guide/):** a development server with instant updates and a production build; supports this SPA without introducing the structure of a full framework such as Next.js.
- **[Styled Components](https://styled-components.com/docs/basics):** component-specific styles combined with CSS variables; avoids naming collisions associated with global CSS and supports a custom design.
- **[Zustand + persist](https://zustand.docs.pmnd.rs/reference/middlewares/persist):** shared state and local persistence for additions and edits; keeps changes in a small store and avoids manually coordinating context and storage.
- **[TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview):** queries, caching, errors, and retries; avoids manually implementing and synchronizing these mechanisms with `fetch` and effects. Zustand handles client state (UI and local interactions), while TanStack Query handles server state (data from an API).
- **[React Hook Form](https://react-hook-form.com/get-started) + [resolvers](https://github.com/react-hook-form/resolvers):** form values, errors, and submission integrated with Zod; reduces manual management of individual fields with `useState`.
- **[Zod](https://zod.dev/):** validates and normalizes data at runtime and infers its types; checks actual API responses, which a TypeScript `interface` alone cannot do.
- **[Radix Dialog](https://www.radix-ui.com/primitives/docs/overview/introduction):** modal primitives with focus management and keyboard support; preserves a custom design rather than imposing the predefined appearance of a UI library.

### Quality and development libraries

- **[ESLint](https://eslint.org/docs/latest/use/core-concepts/) + TypeScript ESLint + React Hooks and React Refresh plugins:** detect code issues and incorrect hook usage; complement type checking and formatting checks.
- **[Prettier](https://prettier.io/docs/comparison) + eslint-config-prettier:** automatic, consistent formatting; avoids manual style corrections and conflicts with ESLint formatting rules.
- **[Vitest](https://vitest.dev/guide/):** tests, mocks, and watch mode integrated with Vite; shares configuration and module transformation instead of maintaining a separate test runner setup.
- **[Testing Library](https://testing-library.com/docs/guiding-principles/) + user-event + jest-dom:** component tests through interactions and DOM assertions; favor checking visible behavior over React internals. Vitest is the engine and referee; Testing Library is the virtual user.
- **[jsdom](https://vitest.dev/guide/environment.html):** a simulated DOM for running component tests in Node.js without launching a real browser; visual review is performed separately.
- **[Vite DevTools](https://devtools.vite.dev/vite/):** inspection of plugins and module transformations; provides insight into the development process beyond console messages.

## Environment

Copy `.env.example` to `.env` in the project root and set `VITE_PATIENTS_URL` to the patients endpoint. Restart the Vite dev server after changing it.
