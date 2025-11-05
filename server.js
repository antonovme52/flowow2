require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Database connection
let pool = null;
let dbConnected = false;

async function initDatabase() {
  if (!process.env.DATABASE_URL) {
    console.log('⚠️  DATABASE_URL not set. Database operations will fail.');
    console.log('💡 Set DATABASE_URL environment variable to enable database features.');
    return;
  }

  try {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    });
    
    // Test connection
    await pool.query('SELECT NOW()');
    dbConnected = true;
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    console.log('⚠️  Server will continue but database operations will fail');
    pool = null;
    dbConnected = false;
  }
}

// Initialize database connection
initDatabase();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|webp|avif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Только изображения разрешены!'));
  }
});

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Routes
// Get all products
app.get('/api/products', async (req, res) => {
  if (!pool || !dbConnected) {
    return res.status(503).json({ error: 'База данных не настроена' });
  }
  try {
    const result = await pool.query('SELECT * FROM products ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching products:', error.message);
    res.status(500).json({ error: 'Ошибка получения товаров' });
  }
});

// Get single product
app.get('/api/products/:id', async (req, res) => {
  if (!pool || !dbConnected) {
    return res.status(503).json({ error: 'База данных не настроена' });
  }
  try {
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching product:', error.message);
    res.status(500).json({ error: 'Ошибка получения товара' });
  }
});

// Create product (admin only)
app.post('/api/products', authenticateToken, upload.single('image'), async (req, res) => {
  if (!pool || !dbConnected) {
    return res.status(503).json({ error: 'База данных не настроена' });
  }
  try {
    const { name, description, price } = req.body;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    if (!name || !description || !price) {
      return res.status(400).json({ error: 'Все поля обязательны' });
    }

    const result = await pool.query(
      'INSERT INTO products (name, description, price, image_url) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, description, parseFloat(price), imagePath]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating product:', error.message);
    res.status(500).json({ error: 'Ошибка создания товара' });
  }
});

// Update product (admin only)
app.put('/api/products/:id', authenticateToken, upload.single('image'), async (req, res) => {
  if (!pool || !dbConnected) {
    return res.status(503).json({ error: 'База данных не настроена' });
  }
  try {
    const { name, description, price } = req.body;
    const productId = req.params.id;

    // Check if product exists
    const existingProduct = await pool.query('SELECT * FROM products WHERE id = $1', [productId]);
    if (existingProduct.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    let imagePath = existingProduct.rows[0].image_url;
    if (req.file) {
      imagePath = `/uploads/${req.file.filename}`;
    }

    const result = await pool.query(
      'UPDATE products SET name = $1, description = $2, price = $3, image_url = $4 WHERE id = $5 RETURNING *',
      [name, description, parseFloat(price), imagePath, productId]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating product:', error.message);
    res.status(500).json({ error: 'Ошибка обновления товара' });
  }
});

// Delete product (admin only)
app.delete('/api/products/:id', authenticateToken, async (req, res) => {
  if (!pool || !dbConnected) {
    return res.status(503).json({ error: 'База данных не настроена' });
  }
  try {
    const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }
    res.json({ message: 'Товар удален', product: result.rows[0] });
  } catch (error) {
    console.error('Error deleting product:', error.message);
    res.status(500).json({ error: 'Ошибка удаления товара' });
  }
});

// Admin login
app.post('/api/admin/login', async (req, res) => {
  if (!pool || !dbConnected) {
    return res.status(503).json({ 
      error: 'База данных не настроена. Настройте DATABASE_URL и выполните npm run init-db для инициализации базы данных.' 
    });
  }
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Имя пользователя и пароль обязательны' });
    }

    // Check if admin exists
    const result = await pool.query('SELECT * FROM admins WHERE username = $1', [username]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Неверные учетные данные' });
    }

    const admin = result.rows[0];
    const validPassword = await bcrypt.compare(password, admin.password_hash);

    if (!validPassword) {
      return res.status(401).json({ error: 'Неверные учетные данные' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({ token, username: admin.username });
  } catch (error) {
    console.error('Error during login:', error.message);
    res.status(500).json({ error: 'Ошибка входа: ' + error.message });
  }
});

// Serve admin panel
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Serve main site
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📱 Main site: http://localhost:${PORT}`);
  console.log(`🔐 Admin panel: http://localhost:${PORT}/admin`);
  if (!dbConnected) {
    console.log('');
    console.log('⚠️  DATABASE not connected!');
    if (!process.env.DATABASE_URL) {
      console.log('   DATABASE_URL not set.');
      console.log('   Set DATABASE_URL environment variable to enable database features.');
    } else {
      console.log('   DATABASE_URL is set but connection failed.');
      console.log('   Check your database connection string.');
    }
    console.log('   On Render: DATABASE_URL is automatically added when you connect PostgreSQL.');
    console.log('   After setting DATABASE_URL, run: npm run init-db');
  }
});

