# GamePortal — Web Portal & 3D Skin Cabinet (Fabric 1.21.1)

[English](#english) | [Русский](#русский)

## English

Player web portal, WebGL 3D skin/cape cabinet, and internal server-to-server billing API for a Minecraft server running **Fabric 1.21.1** and **GravitLauncher 5.7**. Shares the MariaDB / MySQL database used by LaunchServer.

### Live Demo & Screenshots

- **Interactive Demo (GitHub Pages):** [Open GamePortal Demo](https://iamwhitecandy.github.io/minecraft-web-portal/) | [Open 3D Player Cabinet Directly](https://iamwhitecandy.github.io/minecraft-web-portal/?demo=cabinet) *(standalone browser demo with mocked `/api/*` endpoints and live WebGL 3D skin rendering)*.

#### Landing Page & Authentication
![GamePortal Landing Page](docs/screenshots/01-landing-en.png)

#### Player Cabinet with WebGL 3D Skin Viewer (`skinview3d`)
![3D Player Cabinet](docs/screenshots/02-cabinet-3d-en.png)

### Features

- **Registration & Email Verification**: pending sign-ups are stored in `pending_registrations`; the `users` record (with BCrypt password hash and UUIDv4) is created only after following the single-use verification link sent via email.
- **Authentication & Security**: JWT sessions, rate limiting, Helmet security headers, email binding/updating inside the cabinet, and SMTP-based password recovery (when `SMTP_PASS` is empty, outgoing emails are logged to the console for local development).
- **3D Skin & Cape Cabinet**:
  - Interactive WebGL character preview (`skinview3d`) with selectable animations (`Idle`, `Walk`, `Run`, `Wave`, `Fly`) and orbital camera controls.
  - Classic (4px Steve) / Slim (3px Alex) arm model switcher.
  - Drag-and-drop PNG uploads validated by magic bytes (`89 50 4E 47`) and strict texture dimensions (`64x64`, `64x32`, `128x128` for skins; `64x32`, `22x17`, `128x64` for capes).
  - Texture delivery endpoints for GravitLauncher (`/skins/:username.png`, `/cloaks/:username.png`) with automatic fallback to default textures (`steve.png` / `alex.png`).
- **Server-to-Server Billing API (`/api/server/*`)**:
  - Bearer token authentication (`Authorization: Bearer <SERVER_API_KEY>`) verified with `crypto.timingSafeEqual`.
  - Transactional balance (`balance`, `add-balance`, `set-balance`), purchase (`purchase`), and player transfer (`transfer`) endpoints using row-level locks (`FOR UPDATE`) and `tx_id` idempotency checks.
- **Static Portal Pages**: landing & player cabinet, connection guide (`/play`), contacts, launcher uninstall guide, legal pages, `robots.txt`, `sitemap.xml`, and `manifest.json`.

### Tech Stack

- **Backend**: Node.js, Express 5, `mysql2/promise`, `bcrypt`, `jsonwebtoken`, `multer`, `nodemailer`, `helmet`, `express-rate-limit`
- **Frontend**: Vanilla JS, CSS (dark theme), `skinview3d` (Three.js)
- **Database**: MariaDB / MySQL (`utf8mb4`)

### Project Structure

```text
.
├── server.js                  # Express server, cabinet routes, skin delivery, and Server API
├── db.js                      # MariaDB / MySQL connection pool
├── mailer.js                  # SMTP client and HTML email templates
├── package.json
├── .env.example               # Environment variable template
├── start_portal.bat           # Windows startup script
└── public/
    ├── index.html             # Landing page, authentication, and player cabinet
    ├── app.js                 # Cabinet client logic and 3D viewer controller
    ├── style.css              # UI stylesheets
    ├── play.html              # Server connection guide
    ├── contacts.html          # Contacts and support
    ├── privacy.html           # Privacy policy
    ├── terms.html             # Terms of use
    ├── refund.html            # Refund policy
    ├── uninstall.html         # Launcher removal instructions
    ├── register-success.html  # Registration confirmation page
    ├── robots.txt / sitemap.xml / manifest.json
    ├── downloads/             # Directory for compiled launcher binaries (excluded from Git)
    ├── img/                   # Icons, default skins, and gallery assets
    ├── lib/                   # skinview3d.bundle.js
    └── skins/                 # Default fallback textures and uploaded player skins
```

> Compiled launcher binaries (`ServerCandy.exe`, `ServerCandy.jar`) and user-uploaded skins/capes are not tracked in Git — see `public/downloads/README.md` and `.gitignore`.

### Setup & Configuration

1. Install **Node.js 20+** and ensure MariaDB / MySQL is running with the `gravit` database (base schema is created from `init_tables.sql` in the LaunchServer repository; auxiliary tables `pending_registrations`, `donate_purchases`, and `donate_transfers` are created automatically on startup).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and configure your environment variables:
   ```env
   PORT=3000
   JWT_SECRET=CHANGE_ME_JWT_SECRET
   SERVER_API_KEY=CHANGE_ME_API_KEY

   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=gravit
   DB_PASSWORD=CHANGE_ME_DB_PASSWORD
   DB_NAME=gravit

   SITE_URL=https://your-domain.example.com
   SMTP_HOST=smtp.example.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=YOUR_SMTP_USER
   SMTP_PASS=YOUR_SMTP_PASSWORD
   SMTP_FROM_EMAIL=noreply@example.com
   SMTP_FROM_NAME=ServerCandy
   ```
   - `JWT_SECRET` is required — the server will refuse to start without it.
   - `SERVER_API_KEY` must match `apiKey` in `config/candy_api.json` on the game server.
   - Leaving `SMTP_PASS` empty prints outgoing emails to stdout instead of sending them over SMTP (useful for local development).
4. Before deploying, replace `your-domain.example.com`, `support@example.com`, and `discord.gg/YOUR_INVITE` across static HTML pages, `public/robots.txt`, and `public/sitemap.xml`, and place your built launcher artifacts in `public/downloads/`.

### Run

```bash
npm start
```

Or on Windows:
```powershell
.\start_portal.bat
```

By default, the portal listens on `http://localhost:3000`.

### Related Ecosystem Repositories

- [minecraft-fabric-mods](https://github.com/iamwhitecandy/minecraft-fabric-mods) — collection of 20 modular Fabric 1.21.1 mods (survival mechanics, vehicles, medicine, economy, safe zones).
- [minecraft-launcher-infra](https://github.com/iamwhitecandy/minecraft-launcher-infra) — GravitLauncher 5.7 infrastructure, C# bootstrapper, SQL schemas, and MariaDB automation scripts.
- [telegram-donate-bot](https://github.com/iamwhitecandy/telegram-donate-bot) — Telegram payment bot (Telegram Stars + Crypto Pay) integrated with the shared database.

---

## Русский

Веб-портал, личный кабинет игрока и внутренний API биллинга для Minecraft-сервера на базе **Fabric 1.21.1** и **GravitLauncher 5.7**. Работает с общей базой MariaDB / MySQL, которую использует LaunchServer.

### Интерактивное демо и скриншоты

- **Интерактивное демо (GitHub Pages):** [Открыть демо GamePortal](https://iamwhitecandy.github.io/minecraft-web-portal/?lang=ru) | [Сразу открыть 3D-кабинет](https://iamwhitecandy.github.io/minecraft-web-portal/?demo=cabinet&lang=ru) *(автономное демо с моком `/api/*` и работающим WebGL 3D-просмотром скинов)*.

#### Лендинг и авторизация
![Лендинг GamePortal](docs/screenshots/01-landing.png)

#### Личный кабинет с 3D-просмотром скинов (`skinview3d`)
![3D-кабинет игрока](docs/screenshots/02-cabinet-3d.png)

### Возможности

- **Регистрация и подтверждение email**: заявки сначала сохраняются в таблице `pending_registrations`; учётная запись в `users` (с BCrypt-хэшем и UUIDv4) создаётся только после перехода по одноразовой ссылке из письма.
- **Авторизация и безопасность**: JWT-сессии, rate limiting, Helmet, привязка и смена email в кабинете, восстановление и смена пароля по SMTP (при пустом `SMTP_PASS` письма логируются в консоль для локальной разработки).
- **3D-кабинет скинов и плащей**:
  - интерактивный 3D-просмотр персонажа (`skinview3d`) с анимациями (`Idle`, `Walk`, `Run`, `Wave`, `Fly`) и вращением камеры;
  - переключение модели рук (`classic` / `slim`);
  - Drag-and-Drop загрузка PNG с проверкой сигнатуры (`89 50 4E 47`) и допустимых размеров (`64x64`, `64x32`, `128x128` для скинов; `64x32`, `22x17`, `128x64` для плащей);
  - раздача текстур для GravitLauncher (`/skins/:username.png`, `/cloaks/:username.png`) с автоматическим fallback на тематические скины (`steve.png` / `alex.png`).
- **Server-to-Server API биллинга (`/api/server/*`)**:
  - проверка ключа `Authorization: Bearer <SERVER_API_KEY>` (`crypto.timingSafeEqual`);
  - эндпоинты баланса (`balance`, `add-balance`, `set-balance`), покупок (`purchase`) и переводов (`transfer`) с транзакциями, блокировкой строк (`FOR UPDATE`) и проверкой идемпотентности по `tx_id`.
- **Страницы сайта**: главная с лендингом и кабинетом, инструкция подключения (`/play`), контакты, удаление лаунчера, юридические страницы, `robots.txt`, `sitemap.xml`, `manifest.json`.

### Стек

- **Backend**: Node.js, Express 5, `mysql2/promise`, `bcrypt`, `jsonwebtoken`, `multer`, `nodemailer`, `helmet`, `express-rate-limit`
- **Frontend**: Vanilla JS, CSS (тёмная тема), `skinview3d` (Three.js)
- **СУБД**: MariaDB / MySQL (`utf8mb4`)

### Структура проекта

```text
.
├── server.js                  # Express-сервер, маршруты кабинета, скинов и Server API
├── db.js                      # Пул соединений MariaDB / MySQL
├── mailer.js                  # SMTP-клиент и HTML-шаблоны писем
├── package.json
├── .env.example               # Шаблон переменных окружения
├── start_portal.bat           # Скрипт запуска на Windows
└── public/
    ├── index.html             # Лендинг, авторизация и личный кабинет
    ├── app.js                 # Клиентская логика кабинета и 3D-вьювера
    ├── style.css              # Стили интерфейса
    ├── play.html              # Инструкция по подключению
    ├── contacts.html          # Контакты и поддержка
    ├── privacy.html           # Политика конфиденциальности
    ├── terms.html             # Пользовательское соглашение
    ├── refund.html            # Правила возврата
    ├── uninstall.html         # Инструкция по удалению лаунчера
    ├── register-success.html  # Страница подтверждения заявки
    ├── robots.txt / sitemap.xml / manifest.json
    ├── downloads/             # Каталог для собранных бинарников лаунчера (не в Git)
    ├── img/                   # Иконки, базовые скины и галерея
    ├── lib/                   # skinview3d.bundle.js
    └── skins/                 # Базовые заглушки и загружаемые скины игроков
```

> Скомпилированные файлы лаунчера (`ServerCandy.exe`, `ServerCandy.jar`) и пользовательские скины/плащи не хранятся в репозитории — см. `public/downloads/README.md` и `.gitignore`.

### Установка и настройка

1. Установите **Node.js 20+** и убедитесь, что запущена MariaDB / MySQL с базой `gravit` (базовая схема создаётся из `init_tables.sql` репозитория LaunchServer; дополнительные таблицы `pending_registrations`, `donate_purchases` и `donate_transfers` создаются автоматически при старте портала).
2. Установите зависимости:
   ```bash
   npm install
   ```
3. Скопируйте `.env.example` в `.env` и заполните параметры:
   ```env
   PORT=3000
   JWT_SECRET=CHANGE_ME_JWT_SECRET
   SERVER_API_KEY=CHANGE_ME_API_KEY

   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=gravit
   DB_PASSWORD=CHANGE_ME_DB_PASSWORD
   DB_NAME=gravit

   SITE_URL=https://your-domain.example.com
   SMTP_HOST=smtp.example.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=YOUR_SMTP_USER
   SMTP_PASS=YOUR_SMTP_PASSWORD
   SMTP_FROM_EMAIL=noreply@example.com
   SMTP_FROM_NAME=ServerCandy
   ```
   - `JWT_SECRET` обязателен — без него сервер не запустится.
   - `SERVER_API_KEY` должен совпадать с `apiKey` в `config/candy_api.json` игрового сервера.
   - Если оставить `SMTP_PASS` пустым, письма не отправляются по сети, а выводятся в консоль (удобно для локального тестирования).
4. При публикации замените `your-domain.example.com`, `support@example.com` и `discord.gg/YOUR_INVITE` в статических HTML-страницах, `public/robots.txt` и `public/sitemap.xml` на свои данные, а также положите собранные файлы лаунчера в `public/downloads/`.

### Запуск

```bash
npm start
```

Или на Windows:
```powershell
.\start_portal.bat
```

По умолчанию портал доступен на `http://localhost:3000`.

### Связанные проекты экосистемы

- [minecraft-fabric-mods](https://github.com/iamwhitecandy/minecraft-fabric-mods) — коллекция из 20 модульных Fabric 1.21.1 модов (выживание, транспорт, медицина, экономика, безопасные зоны).
- [minecraft-launcher-infra](https://github.com/iamwhitecandy/minecraft-launcher-infra) — инфраструктура GravitLauncher 5.7, C#-бутстраппер, SQL-схемы и скрипты MariaDB.
- [telegram-donate-bot](https://github.com/iamwhitecandy/telegram-donate-bot) — Telegram-бот оплаты (Telegram Stars + Crypto Pay) с интеграцией в общую БД.
