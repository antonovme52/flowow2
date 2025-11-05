# Быстрый старт

## ⚠️ Проблема: "Ошибка входа" или "База данных не настроена"

Это происходит потому что для локальной разработки нужна база данных PostgreSQL.

## ✅ Решение для локальной разработки:

### Вариант 1: Использовать онлайн PostgreSQL (быстро)

1. Зарегистрируйтесь на [ElephantSQL](https://www.elephantsql.com/) (бесплатно)
2. Создайте новую базу данных
3. Скопируйте Connection String (Internal URL)
4. Создайте файл `.env` в корне проекта:
```
DATABASE_URL=postgresql://username:password@host:5432/database
JWT_SECRET=your-secret-key-here
ADMIN_PASSWORD=admin123
NODE_ENV=development
```
5. Запустите инициализацию БД:
```bash
npm run init-db
```
6. Перезапустите сервер:
```bash
npm start
```

### Вариант 2: Установить PostgreSQL локально

1. Установите PostgreSQL
2. Создайте базу данных:
```sql
CREATE DATABASE flowow_db;
```
3. Настройте `.env` как в варианте 1
4. Выполните `npm run init-db`
5. Перезапустите сервер

## 🚀 Для деплоя на Render:

**На Render все работает автоматически!**

1. Создайте PostgreSQL базу данных на Render
2. Создайте Web Service
3. Подключите PostgreSQL к Web Service - Render автоматически добавит `DATABASE_URL`
4. Добавьте переменные:
   - `JWT_SECRET` - случайная строка
   - `ADMIN_PASSWORD` - ваш пароль
   - `NODE_ENV=production`
5. Start Command: `npm run init-db && npm start`

**После этого войдите в админ панель:**
- Username: `admin`
- Password: тот, что указан в `ADMIN_PASSWORD`

## 📝 Что дальше?

После настройки базы данных вы сможете:
- ✅ Войти в админ панель
- ✅ Добавлять товары
- ✅ Редактировать товары (название, описание, цену, изображение)
- ✅ Удалять товары
- ✅ Все изменения сразу видны на главной странице

