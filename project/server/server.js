import express from 'express'
import sqlite3 from 'sqlite3'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 5001

// Middleware
app.use(cors())
app.use(express.json())

// Подключение к SQLite
const dbPath = path.join(__dirname, 'db', 'database.sqlite')
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Ошибка подключения к БД:', err.message)
  } else {
    console.log('Подключено к SQLite.')
    // Создание таблицы users, если её нет
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)
  }
})

// Маршрут для регистрации
app.post('/api/register', (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Все поля обязательны' })
  }

  // В реальном проекте пароль нужно хешировать (например, bcrypt)
  const insert = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)'
  db.run(insert, [name, email, password], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'Пользователь с таким email уже существует' })
      }
      return res.status(500).json({ error: err.message })
    }
    res.status(201).json({ message: 'Регистрация успешна!', userId: this.lastID })
  })
})

// Простой тестовый маршрут
app.get('/', (req, res) => {
  res.send('Сервер работает')
})

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`)
})