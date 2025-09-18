import DatabaseManager from '../database/init.js';

class QuestionDatabase {
  constructor() {
    this.dbManager = new DatabaseManager();
    this.initialized = false;
  }

  async init() {
    if (!this.initialized) {
      await this.dbManager.initializeDatabases();
      this.initialized = true;
    }
  }

  // Получить все категории для указанного типа (frontend или analytics)
  async getCategories(questionType = 'frontend') {
    await this.init();
    const db = questionType === 'frontend' 
      ? this.dbManager.getFrontendDB() 
      : this.dbManager.getAnalyticsDB();

    return new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          c.*,
          COUNT(q.id) as questions_count
        FROM categories c
        LEFT JOIN questions q ON c.id = q.category_id AND q.is_active = 1
        GROUP BY c.id, c.name, c.emoji, c.description
        ORDER BY c.name
      `, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  // Получить случайный вопрос
  async getRandomQuestion(questionType = 'frontend', categoryName = null, difficulty = null) {
    await this.init();
    const db = questionType === 'frontend' 
      ? this.dbManager.getFrontendDB() 
      : this.dbManager.getAnalyticsDB();

    let query = `
      SELECT 
        q.id,
        q.question,
        q.answer,
        q.difficulty,
        q.tags,
        c.name as category,
        c.emoji as category_emoji
      FROM questions q
      JOIN categories c ON q.category_id = c.id
      WHERE q.is_active = 1
    `;
    
    const params = [];

    if (categoryName) {
      query += ' AND c.name = ?';
      params.push(categoryName);
    }

    if (difficulty) {
      query += ' AND q.difficulty = ?';
      params.push(difficulty);
    }

    query += ' ORDER BY RANDOM() LIMIT 1';

    return new Promise((resolve, reject) => {
      db.get(query, params, (err, row) => {
        if (err) reject(err);
        else {
          if (row && row.tags) {
            try {
              row.tags = JSON.parse(row.tags);
            } catch (e) {
              row.tags = [];
            }
          }
          resolve(row);
        }
      });
    });
  }

  // Получить вопросы по сложности
  async getQuestionsByDifficulty(difficulty, questionType = 'frontend', categoryName = null) {
    await this.init();
    const db = questionType === 'frontend' 
      ? this.dbManager.getFrontendDB() 
      : this.dbManager.getAnalyticsDB();

    let query = `
      SELECT 
        q.id,
        q.question,
        q.answer,
        q.difficulty,
        q.tags,
        c.name as category,
        c.emoji as category_emoji
      FROM questions q
      JOIN categories c ON q.category_id = c.id
      WHERE q.is_active = 1 AND q.difficulty = ?
    `;
    
    const params = [difficulty];

    if (categoryName) {
      query += ' AND c.name = ?';
      params.push(categoryName);
    }

    return new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else {
          rows.forEach(row => {
            if (row.tags) {
              try {
                row.tags = JSON.parse(row.tags);
              } catch (e) {
                row.tags = [];
              }
            }
          });
          resolve(rows);
        }
      });
    });
  }

  // Получить вопросы по категории
  async getQuestionsByCategory(categoryName, questionType = 'frontend', difficulty = null) {
    await this.init();
    const db = questionType === 'frontend' 
      ? this.dbManager.getFrontendDB() 
      : this.dbManager.getAnalyticsDB();

    let query = `
      SELECT 
        q.id,
        q.question,
        q.answer,
        q.difficulty,
        q.tags,
        c.name as category,
        c.emoji as category_emoji
      FROM questions q
      JOIN categories c ON q.category_id = c.id
      WHERE q.is_active = 1 AND c.name = ?
    `;
    
    const params = [categoryName];

    if (difficulty) {
      query += ' AND q.difficulty = ?';
      params.push(difficulty);
    }

    return new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else {
          rows.forEach(row => {
            if (row.tags) {
              try {
                row.tags = JSON.parse(row.tags);
              } catch (e) {
                row.tags = [];
              }
            }
          });
          resolve(rows);
        }
      });
    });
  }

  // Получить все подкатегории для указанного типа
  async getSubCategories(questionType = 'frontend') {
    await this.init();
    const db = questionType === 'frontend' 
      ? this.dbManager.getFrontendDB() 
      : this.dbManager.getAnalyticsDB();

    return new Promise((resolve, reject) => {
      db.all(`
        SELECT DISTINCT c.name
        FROM categories c
        JOIN questions q ON c.id = q.category_id
        WHERE q.is_active = 1
        ORDER BY c.name
      `, (err, rows) => {
        if (err) reject(err);
        else resolve(rows.map(row => row.name));
      });
    });
  }

  // Получить информацию о всех доступных типах вопросов
  async getMainCategories() {
    await this.init();
    
    const frontendCategories = await this.getCategories('frontend');
    const analyticsCategories = await this.getCategories('analytics');

    return [
      {
        key: 'frontend',
        name: 'Frontend разработка',
        emoji: '💻',
        questionsCount: frontendCategories.reduce((sum, cat) => sum + cat.questions_count, 0)
      },
      {
        key: 'systemanalysis',
        name: 'Системная аналитика',
        emoji: '📊',
        questionsCount: analyticsCategories.reduce((sum, cat) => sum + cat.questions_count, 0)
      }
    ];
  }

  // Получить статистику по базе данных
  async getStatistics(questionType = 'frontend') {
    await this.init();
    const db = questionType === 'frontend' 
      ? this.dbManager.getFrontendDB() 
      : this.dbManager.getAnalyticsDB();

    return new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          c.name as category,
          c.emoji,
          COUNT(q.id) as total_questions,
          SUM(CASE WHEN q.difficulty = 'junior' THEN 1 ELSE 0 END) as junior_count,
          SUM(CASE WHEN q.difficulty = 'middle' THEN 1 ELSE 0 END) as middle_count,
          SUM(CASE WHEN q.difficulty = 'senior' THEN 1 ELSE 0 END) as senior_count
        FROM categories c
        LEFT JOIN questions q ON c.id = q.category_id AND q.is_active = 1
        GROUP BY c.id, c.name, c.emoji
        ORDER BY total_questions DESC
      `, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  // Поиск вопросов по тексту
  async searchQuestions(searchText, questionType = 'frontend', limit = 10) {
    await this.init();
    const db = questionType === 'frontend' 
      ? this.dbManager.getFrontendDB() 
      : this.dbManager.getAnalyticsDB();

    return new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          q.id,
          q.question,
          q.answer,
          q.difficulty,
          q.tags,
          c.name as category,
          c.emoji as category_emoji
        FROM questions q
        JOIN categories c ON q.category_id = c.id
        WHERE q.is_active = 1 
        AND (q.question LIKE ? OR q.answer LIKE ? OR q.tags LIKE ?)
        ORDER BY 
          CASE 
            WHEN q.question LIKE ? THEN 1
            WHEN q.answer LIKE ? THEN 2
            ELSE 3
          END
        LIMIT ?
      `, [
        `%${searchText}%`,
        `%${searchText}%`,
        `%${searchText}%`,
        `%${searchText}%`,
        `%${searchText}%`,
        limit
      ], (err, rows) => {
        if (err) reject(err);
        else {
          rows.forEach(row => {
            if (row.tags) {
              try {
                row.tags = JSON.parse(row.tags);
              } catch (e) {
                row.tags = [];
              }
            }
          });
          resolve(rows);
        }
      });
    });
  }

  // Закрыть соединения с базой данных
  close() {
    if (this.dbManager) {
      this.dbManager.closeAll();
    }
  }
}

export default QuestionDatabase;
