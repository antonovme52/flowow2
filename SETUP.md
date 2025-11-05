# Инструкция по настройке и запуску

## ✅ Сервер запущен!

Сайт доступен по адресу: **http://localhost:3000**
Админ панель: **http://localhost:3000/admin**

## 📋 Настройка базы данных

Для полноценной работы сайта нужно настроить базу данных PostgreSQL:

### Вариант 1: Локальная PostgreSQL

1. Установите PostgreSQL (если еще не установлен)
2. Создайте базу данных:
```sql
CREATE DATABASE flowow_db;
```

3. Обновите `.env` файл:
```
DATABASE_URL=postgresql://postgres:ваш_пароль@localhost:5432/flowow_db
```

4. Инициализируйте базу данных:
```bash
npm run init-db
```

### Вариант 2: Онлайн PostgreSQL (для быстрого теста)

Можно использовать бесплатный PostgreSQL сервис:
- [ElephantSQL](https://www.elephantsql.com/) - бесплатный PostgreSQL
- [Neon](https://neon.tech/) - бесплатный PostgreSQL

Получите строку подключения и обновите `.env`:
```
DATABASE_URL=postgresql://user:password@host:5432/database
```

Затем выполните:
```bash
npm run init-db
```

## 🔐 Учетные данные админа

По умолчанию:
- **Username:** `admin`
- **Password:** `admin123`

⚠️ **ВАЖНО:** Измените пароль после первого входа!

## 🚀 Деплой на Render

1. Создайте PostgreSQL базу данных на Render
2. Создайте Web Service на Render
3. Подключите ваш GitHub репозиторий
4. Настройте переменные окружения в Render:
   - `DATABASE_URL` - строка подключения к PostgreSQL
   - `JWT_SECRET` - случайная строка (сгенерируйте: `openssl rand -hex 32`)
   - `ADMIN_PASSWORD` - пароль для админа
   - `NODE_ENV=production`
5. Build Command: `npm install`
6. Start Command: `npm run init-db && npm start`

## 📝 Что делать дальше

1. Настройте базу данных (см. выше)
2. Войдите в админ панель: http://localhost:3000/admin
3. Добавьте/отредактируйте товары
4. Проверьте главную страницу - товары должны загружаться из базы данных

## ⚠️ Текущий статус

- ✅ Сервер запущен
- ✅ Статические файлы работают
- ⚠️ База данных требует настройки (для работы с товарами)

Сайт будет работать, но товары не будут загружаться из БД до её настройки.

