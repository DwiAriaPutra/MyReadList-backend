const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Tes Koneksi Database
(async () => {
  try {
    const connection = await db.getConnection();
    console.log('Koneksi ke database MySQL berhasil!');
    connection.release();
  } catch (error) {
    console.error('Koneksi database gagal:', error.message);
  }
})();

// Routes
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);

app.get('/', (req, res) => {
  res.send('API UTS PABP Buku sedang berjalan...');
});

// Import and use routes (jika sudah ada)
// const userRoutes = require('./routes/userRoutes');
// app.use('/api/users', userRoutes);

// Penanganan 404
app.use((req, res) => {
  res.status(404).json({ message: 'Rute tidak ditemukan' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server berjalan di http://0.0.0.0:${PORT}`);
});
