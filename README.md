# chupuka.github.io

Персональный индекс на чистых HTML, CSS и Vanilla JS. Без сборщиков и тяжёлых зависимостей.

## Структура

- `index.html` — разметка шапки, трёх разделов и футера.
- `styles.css` — визуальная система Obsidian Glass, адаптивность и системный `prefers-reduced-motion`.
- `data.js` — профиль, блок «Сейчас», этапы таймлайна, проекты и раздел «О себе».
- `router.js` — переключение разделов `#/`, `#/projects`, `#/about`.
- `timeline.js` — интерактивный таймлайн с пружинной капсулой и сменой карточки этапа.
- `spring.js` — пружинная физика `stiffness` / `damping` для таймлайна.
- `telemetry.js` — московское время и погода через Open-Meteo.
- `globe.js`, `sphere.js` — Canvas 2D точечная сфера с авто-вращением, drag и стрелками.
- `projects.js` — компактный индекс проектов и полная фильтруемая сетка.
- `about.js` — рендер раздела «О себе» и блока сферы.
- `shader.js` — WebGL2-фон с liquid-волнами, погодным балансом и бинарным зерном xorshift32 из Bydlo.
- `led-footer.js` — точечный логотип `CHUPUKA` в футере с подсветкой под курсором.
- `motion.js` — системный `prefers-reduced-motion`, Specular Rim Light, состояние шапки и пружинный отклик на нажатие.
- `github.js` — подгрузка звёзд, описаний и дат обновления через GitHub API с фолбэком на `data.js`.
- `icons.js`, `utils.js` — иконки и вспомогательные функции.
- `app.js` — точка входа.

## Обновление контента

Откройте `data.js` и измените `NOW`, `TIMELINE`, `PROJECTS` или `ABOUT`. Для проектов доступны поля `summary`, `year`, `featured`, `image`, `imageAlt`, `imageFit`, `available` и `stack`.

## Публикация

Репозиторий `chupuka/chupuka.github.io`, ветка `main`, корень репозитория. GitHub Pages: **Settings → Pages → Build and deployment → Deploy from a branch → main / (root)**. Файл `.nojekyll` уже добавлен.