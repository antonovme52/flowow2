require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

if (!process.env.DATABASE_URL) {
  console.error('❌ ERROR: DATABASE_URL environment variable is not set!');
  console.log('');
  console.log('Please set DATABASE_URL before running this script.');
  console.log('On Render: DATABASE_URL is automatically set when you connect a PostgreSQL database.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function initDatabase() {
  try {
    // Test connection first
    await pool.query('SELECT NOW()');
    console.log('✅ Connected to database');
    
    // Create products table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        image_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create admins table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create default admin if not exists
    const adminCheck = await pool.query('SELECT * FROM admins WHERE username = $1', ['admin']);
    if (adminCheck.rows.length === 0) {
      const defaultPassword = process.env.ADMIN_PASSWORD || 'admin123';
      const passwordHash = await bcrypt.hash(defaultPassword, 10);
      
      await pool.query(
        'INSERT INTO admins (username, password_hash) VALUES ($1, $2)',
        ['admin', passwordHash]
      );
      
      console.log('Default admin created:');
      console.log('Username: admin');
      console.log('Password: ' + defaultPassword);
      console.log('⚠️  ВАЖНО: Измените пароль после первого входа!');
    }

    // Insert sample products if table is empty
    const productsCheck = await pool.query('SELECT COUNT(*) FROM products');
    if (parseInt(productsCheck.rows[0].count) === 0) {
      const sampleProducts = [
        {
          name: 'Розовый шелк',
          description: 'Нежные пионы и розы из японского шелка.',
          price: 6490,
          image_url: '/imges/photo_2025-10-22_20-43-48.jpg'
        },
        {
          name: 'Северное сияние',
          description: 'Элегантная композиция в холодной палитре.',
          price: 7290,
          image_url: '/imges/photo_2025-11-04_18-02-31.jpg'
        },
        {
          name: 'Теплый закат',
          description: 'Солнечные оттенки для особых моментов.',
          price: 5990,
          image_url: '/imges/photo_2025-08-31_22-30-43.jpg'
        },
        {
          name: 'Белое облако',
          description: 'Эфирная композиция в минималистичном стиле.',
          price: 6990,
          image_url: '/imges/photo_2025-06-30_21-48-03.jpg'
        }
      ];

      for (const product of sampleProducts) {
        await pool.query(
          'INSERT INTO products (name, description, price, image_url) VALUES ($1, $2, $3, $4)',
          [product.name, product.description, product.price, product.image_url]
        );
      }
      
      console.log('Sample products inserted');
    }

    console.log('Database initialized successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

initDatabase();

