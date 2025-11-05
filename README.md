# Flowow - Интернет-магазин искусственных букетов

## Локальная разработка

### Требования
- Node.js (v14 или выше)
- PostgreSQL (для локальной разработки)

### Установка

1. Установите зависимости:
```bash
npm install
```

2. Настройте базу данных PostgreSQL:
   - Создайте базу данных: `CREATE DATABASE flowow_db;`
   - Или используйте существующую PostgreSQL базу

3. Настройте переменные окружения:
   - Скопируйте `.env.example` в `.env`
   - Измените `DATABASE_URL` на вашу строку подключения к PostgreSQL
   - Измените `JWT_SECRET` на случайную строку
   - Измените `ADMIN_PASSWORD` (по умолчанию: `admin123`)

4. Инициализируйте базу данных:
```bash
npm run init-db
```

5. Запустите сервер:
```bash
npm start
```

Или для разработки с автоперезагрузкой:
```bash
npm run dev
```

Сайт будет доступен по адресу: http://localhost:3000
Админ панель: http://localhost:3000/admin

## Деплой на Render

### Настройка на Render

1. **Создайте PostgreSQL базу данных на Render:**
   - В панели Render нажмите "New +" → "PostgreSQL"
   - Создайте базу данных (например, `flowow-db`)
   - Render автоматически создаст внутреннюю ссылку (internal URL)

2. **Создайте Web Service на Render:**
   - В панели Render нажмите "New +" → "Web Service"
   - Подключите ваш GitHub репозиторий
   - При подключении PostgreSQL базы данных, Render автоматически добавит переменную `DATABASE_URL` с внутренней ссылкой

3. **Настройте переменные окружения:**
   - `DATABASE_URL` - **автоматически добавляется** при подключении PostgreSQL базы данных (internal URL)
   - `JWT_SECRET` - случайная строка (можно сгенерировать: `openssl rand -hex 32`)
   - `ADMIN_PASSWORD` - пароль для админа (измените после первого входа!)
   - `NODE_ENV=production`

4. **Build Command:** `npm install`

5. **Start Command:** `npm run init-db && npm start`

### Важно для Render:

- `DATABASE_URL` добавляется автоматически при подключении PostgreSQL базы данных
- Используется внутренняя ссылка (internal URL), что безопаснее и быстрее
- База данных и веб-сервис должны быть в одном регионе для использования internal URL

## Использование

- Главная страница: `/`
- Админ панель: `/admin`
- API продуктов: `/api/products`
- API для админа (требует авторизацию): `/api/products` (POST, PUT, DELETE)

### Учетные данные по умолчанию
- Username: `admin`
- Password: `admin123` (измените после первого входа!)

## Структура проекта

```
flowowv2/
├── public/           # Статические файлы (HTML, CSS, JS, изображения)
├── scripts/          # Скрипты инициализации БД
├── server.js         # Основной сервер Express
├── package.json      # Зависимости проекта
└── .env              # Переменные окружения (не в git)
```

