# Используем официальный Node.js образ
FROM node:18-alpine

# Устанавливаем рабочую директорию
WORKDIR /app

# Копируем package.json и package-lock.json
COPY package*.json ./

# Устанавливаем зависимости
RUN npm ci --only=production

# Копируем все файлы проекта
COPY . .

# Создаем директорию для загрузок, если её нет
RUN mkdir -p public/uploads && chmod 755 public/uploads

# Открываем порт (будет переопределен через переменную окружения PORT)
EXPOSE 3000

# Устанавливаем переменную окружения для Node.js
ENV NODE_ENV=production

# Запускаем инициализацию БД и сервер
# init-db безопасно запускается каждый раз (использует IF NOT EXISTS)
# Если DATABASE_URL не установлен, init-db может упасть, но сервер все равно запустится
CMD ["sh", "-c", "(npm run init-db || echo '⚠️  Database initialization skipped') && npm start"]

