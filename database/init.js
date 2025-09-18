import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Путь к базам данных
const FRONTEND_DB_PATH = join(__dirname, 'frontend_questions.db');
const ANALYTICS_DB_PATH = join(__dirname, 'analytics_questions.db');
const USERS_DB_PATH = join(__dirname, 'users.db');

class DatabaseManager {
  constructor() {
    this.frontendDB = null;
    this.analyticsDB = null;
    this.usersDB = null;
  }

  // Инициализация всех баз данных
  async initializeDatabases() {
    try {
      await this.initFrontendDB();
      await this.initAnalyticsDB();
      await this.initUsersDB();
      console.log('✅ Все базы данных успешно инициализированы');
    } catch (error) {
      console.error('❌ Ошибка инициализации баз данных:', error);
      throw error;
    }
  }

  // Инициализация БД вопросов по фронтенду
  async initFrontendDB() {
    return new Promise((resolve, reject) => {
      this.frontendDB = new sqlite3.Database(FRONTEND_DB_PATH, (err) => {
        if (err) {
          reject(err);
          return;
        }

        // Создаем таблицы
        this.frontendDB.serialize(() => {
          // Таблица категорий
          this.frontendDB.run(`
            CREATE TABLE IF NOT EXISTS categories (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT UNIQUE NOT NULL,
              emoji TEXT,
              description TEXT,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
          `);

          // Таблица вопросов
          this.frontendDB.run(`
            CREATE TABLE IF NOT EXISTS questions (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              category_id INTEGER,
              question TEXT NOT NULL,
              answer TEXT,
              difficulty TEXT CHECK(difficulty IN ('junior', 'middle', 'senior')) NOT NULL,
              tags TEXT, -- JSON массив тегов
              is_active BOOLEAN DEFAULT 1,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (category_id) REFERENCES categories (id)
            )
          `);

          // Индексы для оптимизации
          this.frontendDB.run('CREATE INDEX IF NOT EXISTS idx_questions_category ON questions(category_id)');
          this.frontendDB.run('CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty)');
          this.frontendDB.run('CREATE INDEX IF NOT EXISTS idx_questions_active ON questions(is_active)');

          resolve();
        });
      });
    });
  }

  // Инициализация БД вопросов по аналитике
  async initAnalyticsDB() {
    return new Promise((resolve, reject) => {
      this.analyticsDB = new sqlite3.Database(ANALYTICS_DB_PATH, (err) => {
        if (err) {
          reject(err);
          return;
        }

        this.analyticsDB.serialize(() => {
          // Таблица категорий для аналитики
          this.analyticsDB.run(`
            CREATE TABLE IF NOT EXISTS categories (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT UNIQUE NOT NULL,
              emoji TEXT,
              description TEXT,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
          `);

          // Таблица вопросов по аналитике
          this.analyticsDB.run(`
            CREATE TABLE IF NOT EXISTS questions (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              category_id INTEGER,
              question TEXT NOT NULL,
              answer TEXT,
              difficulty TEXT CHECK(difficulty IN ('junior', 'middle', 'senior')) NOT NULL,
              tags TEXT, -- JSON массив тегов
              is_active BOOLEAN DEFAULT 1,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (category_id) REFERENCES categories (id)
            )
          `);

          // Индексы
          this.analyticsDB.run('CREATE INDEX IF NOT EXISTS idx_questions_category ON questions(category_id)');
          this.analyticsDB.run('CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty)');
          this.analyticsDB.run('CREATE INDEX IF NOT EXISTS idx_questions_active ON questions(is_active)');

          resolve();
        });
      });
    });
  }

  // Инициализация БД пользователей
  async initUsersDB() {
    return new Promise((resolve, reject) => {
      this.usersDB = new sqlite3.Database(USERS_DB_PATH, (err) => {
        if (err) {
          reject(err);
          return;
        }

        this.usersDB.serialize(() => {
          // Таблица пользователей
          this.usersDB.run(`
            CREATE TABLE IF NOT EXISTS users (
              id INTEGER PRIMARY KEY,
              telegram_id INTEGER UNIQUE NOT NULL,
              first_name TEXT NOT NULL,
              last_name TEXT,
              username TEXT,
              registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
              subscription_status TEXT DEFAULT 'free' CHECK(subscription_status IN ('free', 'premium', 'expired')),
              subscription_expires DATETIME,
              total_questions INTEGER DEFAULT 0,
              correct_answers INTEGER DEFAULT 0,
              total_time INTEGER DEFAULT 0,
              current_streak INTEGER DEFAULT 0,
              longest_streak INTEGER DEFAULT 0,
              last_activity DATETIME DEFAULT CURRENT_TIMESTAMP,
              is_active BOOLEAN DEFAULT 1
            )
          `);

          // Таблица ответов пользователей
          this.usersDB.run(`
            CREATE TABLE IF NOT EXISTS user_answers (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              user_id INTEGER,
              question_type TEXT NOT NULL, -- 'frontend' или 'analytics'
              question_id INTEGER NOT NULL,
              category TEXT,
              difficulty TEXT,
              question_text TEXT,
              user_answer TEXT,
              ai_response TEXT,
              time_spent INTEGER, -- в секундах
              is_correct BOOLEAN,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users (id)
            )
          `);

          // Таблица достижений пользователей
          this.usersDB.run(`
            CREATE TABLE IF NOT EXISTS user_achievements (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              user_id INTEGER,
              achievement_id TEXT NOT NULL,
              earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users (id),
              UNIQUE(user_id, achievement_id)
            )
          `);

          // Таблица статистики по категориям
          this.usersDB.run(`
            CREATE TABLE IF NOT EXISTS user_category_stats (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              user_id INTEGER,
              category TEXT NOT NULL,
              question_type TEXT NOT NULL, -- 'frontend' или 'analytics'
              total_questions INTEGER DEFAULT 0,
              correct_answers INTEGER DEFAULT 0,
              total_time INTEGER DEFAULT 0,
              last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users (id),
              UNIQUE(user_id, category, question_type)
            )
          `);

          // Индексы для оптимизации
          this.usersDB.run('CREATE INDEX IF NOT EXISTS idx_users_telegram_id ON users(telegram_id)');
          this.usersDB.run('CREATE INDEX IF NOT EXISTS idx_user_answers_user_id ON user_answers(user_id)');
          this.usersDB.run('CREATE INDEX IF NOT EXISTS idx_user_answers_created_at ON user_answers(created_at)');
          this.usersDB.run('CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id)');
          this.usersDB.run('CREATE INDEX IF NOT EXISTS idx_user_category_stats_user_id ON user_category_stats(user_id)');

          resolve();
        });
      });
    });
  }

  // Закрытие всех соединений с БД
  closeAll() {
    if (this.frontendDB) {
      this.frontendDB.close();
    }
    if (this.analyticsDB) {
      this.analyticsDB.close();
    }
    if (this.usersDB) {
      this.usersDB.close();
    }
  }

  // Геттеры для доступа к БД
  getFrontendDB() {
    return this.frontendDB;
  }

  getAnalyticsDB() {
    return this.analyticsDB;
  }

  getUsersDB() {
    return this.usersDB;
  }
}

export default DatabaseManager;
