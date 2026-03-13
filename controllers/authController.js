const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const register = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan password wajib diisi' });
  }

  try {
    // Cek apakah username sudah ada
    const [existingUser] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    if (existingUser.length > 0) {
      return res.status(400).json({ message: 'Username sudah terdaftar' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Simpan user baru
    await db.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);

    res.status(201).json({ message: 'Registrasi berhasil' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan password wajib diisi' });
  }

  try {
    // Cari user
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length === 0) {
      return res.status(400).json({ message: 'Username atau password salah' });
    }

    const user = rows[0];

    // Bandingkan password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Username atau password salah' });
    }

    // Buat Access Token (masa aktif singkat, misal 15m)
    const accessToken = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    // Buat Refresh Token (masa aktif lama, misal 7d)
    const refreshToken = jwt.sign(
      { id: user.id, username: user.username },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login berhasil',
      accessToken,
      refreshToken,
      user: { id: user.id, username: user.username }
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

const refreshToken = async (req, res) => {
  // Ambil token dari body
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ 
      success: false,
      message: 'Refresh token tidak ditemukan' 
    });
  }

  try {
    // Verifikasi Refresh Token menggunakan REFRESH_TOKEN_SECRET
    jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
      if (err) {
        return res.status(403).json({ 
          success: false,
          message: 'Refresh token tidak valid atau kadaluarsa' 
        });
      }

      // Buat Access Token baru
      const accessToken = jwt.sign(
        { id: user.id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      res.json({
        success: true,
        message: 'Access Token berhasil diperbarui',
        data: { accessToken }
      });
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Terjadi kesalahan server', 
      error: error.message 
    });
  }
};

const logout = async (req, res) => {
  try {
    // Karena tidak menggunakan cookies/session di server (stateless JWT), 
    // logout di sisi server cukup memberikan respon sukses. 
    // Klien harus menghapus token di sisi mereka.
    res.json({
      success: true,
      message: 'Logout berhasil',
      data: null
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Terjadi kesalahan server', 
      error: error.message 
    });
  }
};

module.exports = { register, login, refreshToken, logout };
