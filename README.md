# yulia-tesliuk_test-task

Small Vue 3 test app.

## Tech
Vue 3 + TS + Vite, Vue Router, Pinia (users/todos stores), Axios, TailwindCSS + SCSS.

## Features
- Login: username (letters only) + phone, checks `/users`, redirects to `/todos` or shows `Login error`.
- Todos: load `/todos`, list view, filters (status + userId), title search.
- Create todo: POST `/todos`, add to local array.
- Favorites: store todo ids in `localStorage`.

## Run
```bash
npm install
npm run dev
