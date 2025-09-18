import DatabaseManager from './init.js';
import { frontendCategories, frontendQuestions } from './frontend_questions_data.js';
import { analyticsCategories, analyticsQuestions } from './analytics_questions_data.js';

class DatabaseSeeder {
  constructor() {
    this.dbManager = new DatabaseManager();
  }

  async seedAllDatabases() {
    try {
      console.log('🌱 Начинаем заполнение баз данных...');
      
      // Инициализируем базы данных
      await this.dbManager.initializeDatabases();
      
      // Заполняем базу фронтенд вопросов
      await this.seedFrontendDatabase();
      
      // Заполняем базу аналитических вопросов
      await this.seedAnalyticsDatabase();
      
      console.log('✅ Все базы данных успешно заполнены!');
      
      // Показываем статистику
      await this.showStatistics();
      
    } catch (error) {
      console.error('❌ Ошибка при заполнении баз данных:', error);
    } finally {
      this.dbManager.closeAll();
    }
  }

  async seedFrontendDatabase() {
    const db = this.dbManager.getFrontendDB();
    
    return new Promise((resolve, reject) => {
      db.serialize(async () => {
        try {
          console.log('📝 Заполняем базу фронтенд вопросов...');
          
          // Очищаем существующие данные
          db.run('DELETE FROM questions');
          db.run('DELETE FROM categories');
          
          // Добавляем категории
          const categoryStmt = db.prepare(`
            INSERT INTO categories (name, emoji, description) 
            VALUES (?, ?, ?)
          `);
          
          const categoryIds = {};
          
          for (const category of frontendCategories) {
            await new Promise((resolve) => {
              categoryStmt.run(category.name, category.emoji, category.description, function(err) {
                if (err) throw err;
                categoryIds[category.name] = this.lastID;
                resolve();
              });
            });
          }
          
          categoryStmt.finalize();
          
          // Добавляем вопросы
          const questionStmt = db.prepare(`
            INSERT INTO questions (category_id, question, answer, difficulty, tags, is_active) 
            VALUES (?, ?, ?, ?, ?, 1)
          `);
          
          let questionCount = 0;
          
          for (const question of frontendQuestions) {
            await new Promise((resolve) => {
              const categoryId = categoryIds[question.category];
              const tagsJson = JSON.stringify(question.tags);
              
              questionStmt.run(
                categoryId,
                question.question,
                question.answer,
                question.difficulty,
                tagsJson,
                function(err) {
                  if (err) throw err;
                  questionCount++;
                  resolve();
                }
              );
            });
          }
          
          questionStmt.finalize();
          
          console.log(`✅ Добавлено ${frontendCategories.length} категорий и ${questionCount} вопросов по фронтенду`);
          resolve();
          
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  async seedAnalyticsDatabase() {
    const db = this.dbManager.getAnalyticsDB();
    
    return new Promise((resolve, reject) => {
      db.serialize(async () => {
        try {
          console.log('📊 Заполняем базу аналитических вопросов...');
          
          // Очищаем существующие данные
          db.run('DELETE FROM questions');
          db.run('DELETE FROM categories');
          
          // Добавляем категории
          const categoryStmt = db.prepare(`
            INSERT INTO categories (name, emoji, description) 
            VALUES (?, ?, ?)
          `);
          
          const categoryIds = {};
          
          for (const category of analyticsCategories) {
            await new Promise((resolve) => {
              categoryStmt.run(category.name, category.emoji, category.description, function(err) {
                if (err) throw err;
                categoryIds[category.name] = this.lastID;
                resolve();
              });
            });
          }
          
          categoryStmt.finalize();
          
          // Добавляем вопросы
          const questionStmt = db.prepare(`
            INSERT INTO questions (category_id, question, answer, difficulty, tags, is_active) 
            VALUES (?, ?, ?, ?, ?, 1)
          `);
          
          let questionCount = 0;
          
          for (const question of analyticsQuestions) {
            await new Promise((resolve) => {
              const categoryId = categoryIds[question.category];
              const tagsJson = JSON.stringify(question.tags);
              
              questionStmt.run(
                categoryId,
                question.question,
                question.answer,
                question.difficulty,
                tagsJson,
                function(err) {
                  if (err) throw err;
                  questionCount++;
                  resolve();
                }
              );
            });
          }
          
          questionStmt.finalize();
          
          console.log(`✅ Добавлено ${analyticsCategories.length} категорий и ${questionCount} вопросов по аналитике`);
          resolve();
          
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  async showStatistics() {
    console.log('\n📈 Статистика баз данных:');
    
    // Статистика фронтенд БД
    const frontendDB = this.dbManager.getFrontendDB();
    await new Promise((resolve) => {
      frontendDB.all(`
        SELECT 
          c.name as category,
          c.emoji,
          COUNT(q.id) as question_count,
          SUM(CASE WHEN q.difficulty = 'junior' THEN 1 ELSE 0 END) as junior_count,
          SUM(CASE WHEN q.difficulty = 'middle' THEN 1 ELSE 0 END) as middle_count,
          SUM(CASE WHEN q.difficulty = 'senior' THEN 1 ELSE 0 END) as senior_count
        FROM categories c
        LEFT JOIN questions q ON c.id = q.category_id
        GROUP BY c.id, c.name, c.emoji
        ORDER BY question_count DESC
      `, (err, rows) => {
        if (err) throw err;
        
        console.log('\n💻 Frontend вопросы:');
        console.log('┌─────────────────────┬───────┬────────┬────────┬────────┐');
        console.log('│ Категория           │ Всего │ Junior │ Middle │ Senior │');
        console.log('├─────────────────────┼───────┼────────┼────────┼────────┤');
        
        let totalQuestions = 0;
        rows.forEach(row => {
          totalQuestions += row.question_count;
          console.log(`│ ${(row.emoji + ' ' + row.category).padEnd(19)} │ ${String(row.question_count).padStart(5)} │ ${String(row.junior_count).padStart(6)} │ ${String(row.middle_count).padStart(6)} │ ${String(row.senior_count).padStart(6)} │`);
        });
        
        console.log('└─────────────────────┴───────┴────────┴────────┴────────┘');
        console.log(`Итого Frontend вопросов: ${totalQuestions}`);
        
        resolve();
      });
    });

    // Статистика аналитической БД
    const analyticsDB = this.dbManager.getAnalyticsDB();
    await new Promise((resolve) => {
      analyticsDB.all(`
        SELECT 
          c.name as category,
          c.emoji,
          COUNT(q.id) as question_count,
          SUM(CASE WHEN q.difficulty = 'junior' THEN 1 ELSE 0 END) as junior_count,
          SUM(CASE WHEN q.difficulty = 'middle' THEN 1 ELSE 0 END) as middle_count,
          SUM(CASE WHEN q.difficulty = 'senior' THEN 1 ELSE 0 END) as senior_count
        FROM categories c
        LEFT JOIN questions q ON c.id = q.category_id
        GROUP BY c.id, c.name, c.emoji
        ORDER BY question_count DESC
      `, (err, rows) => {
        if (err) throw err;
        
        console.log('\n📊 Analytics вопросы:');
        console.log('┌─────────────────────┬───────┬────────┬────────┬────────┐');
        console.log('│ Категория           │ Всего │ Junior │ Middle │ Senior │');
        console.log('├─────────────────────┼───────┼────────┼────────┼────────┤');
        
        let totalQuestions = 0;
        rows.forEach(row => {
          totalQuestions += row.question_count;
          console.log(`│ ${(row.emoji + ' ' + row.category).padEnd(19)} │ ${String(row.question_count).padStart(5)} │ ${String(row.junior_count).padStart(6)} │ ${String(row.middle_count).padStart(6)} │ ${String(row.senior_count).padStart(6)} │`);
        });
        
        console.log('└─────────────────────┴───────┴────────┴────────┴────────┘');
        console.log(`Итого Analytics вопросов: ${totalQuestions}`);
        
        resolve();
      });
    });
  }
}

// Запуск заполнения БД
if (import.meta.url === `file://${process.argv[1]}`) {
  const seeder = new DatabaseSeeder();
  seeder.seedAllDatabases();
}

export default DatabaseSeeder;
