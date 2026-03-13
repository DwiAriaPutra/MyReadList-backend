const db = require('../config/db');

// Ambil semua buku milik user yang sedang login
const getBooks = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM books WHERE user_id = ?', [req.user.id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data buku', error: error.message });
  }
};

// Ambil satu buku berdasarkan ID (milik user sendiri)
const getBookById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM books WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data buku', error: error.message });
  }
};

// Tambah buku baru
const createBook = async (req, res) => {
  const { title, author, status, rating } = req.body;

  if (!title || !author || !status) {
    return res.status(400).json({ message: 'Title, author, dan status wajib diisi' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO books (user_id, title, author, status, rating) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, title, author, status, rating || 0]
    );
    res.status(201).json({ message: 'Buku berhasil ditambahkan', bookId: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menambahkan buku', error: error.message });
  }
};

// Update buku (milik user sendiri)
const updateBook = async (req, res) => {
  const { id } = req.params;
  const { title, author, status, rating } = req.body;

  try {
    const [result] = await db.query(
      'UPDATE books SET title = ?, author = ?, status = ?, rating = ? WHERE id = ? AND user_id = ?',
      [title, author, status, rating, id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan atau bukan milik Anda' });
    }

    res.json({ message: 'Buku berhasil diperbarui' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal memperbarui buku', error: error.message });
  }
};

// Hapus buku (milik user sendiri)
const deleteBook = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.query('DELETE FROM books WHERE id = ? AND user_id = ?', [id, req.user.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan atau bukan milik Anda' });
    }

    res.json({ message: 'Buku berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus buku', error: error.message });
  }
};

module.exports = { getBooks, getBookById, createBook, updateBook, deleteBook };
