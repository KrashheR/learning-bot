import DatabaseManager from '../database/init.js';

class UserDatabase {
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

  // Получить или создать пользователя
  async getUser(telegramId, userInfo = {}) {
    await this.init();
    const db = this.dbManager.getUsersDB();

    return new Promise((resolve, reject) => {
      // Сначала пытаемся найти пользователя
      db.get(
        'SELECT * FROM users WHERE telegram_id = ?',
        [telegramId],
        (err, row) => {
          if (err) {
            reject(err);
            return;
          }

          if (row) {
            // Обновляем информацию о пользователе если она изменилась
            if (userInfo.first_name && 
                (row.first_name !== userInfo.first_name || 
                 row.last_name !== (userInfo.last_name || '') ||
                 row.username !== (userInfo.username || null))) {
              
              db.run(
                `UPDATE users SET 
                 first_name = ?, last_name = ?, username = ?, last_activity = CURRENT_TIMESTAMP
                 WHERE telegram_id = ?`,
                [userInfo.first_name, userInfo.last_name || '', userInfo.username || null, telegramId],
                (err) => {
                  if (err) reject(err);
                  else {
                    row.first_name = userInfo.first_name;
                    row.last_name = userInfo.last_name || '';
                    row.username = userInfo.username || null;
                    resolve(row);
                  }
                }
              );
            } else {
              resolve(row);
            }
          } else {
            // Создаем нового пользователя
            db.run(
              `INSERT INTO users (telegram_id, first_name, last_name, username) 
               VALUES (?, ?, ?, ?)`,
              [telegramId, userInfo.first_name || 'Пользователь', userInfo.last_name || '', userInfo.username || null],
              function(err) {
                if (err) {
                  reject(err);
                  return;
                }

                // Получаем созданного пользователя
                db.get(
                  'SELECT * FROM users WHERE id = ?',
                  [this.lastID],
                  (err, newUser) => {
                    if (err) reject(err);
                    else resolve(newUser);
                  }
                );
              }
            );
          }
        }
      );
    });
  }

  // Обновить статистику пользователя после ответа на вопрос
  async updateUserStats(telegramId, question, userAnswer, aiResponse, timeSpent = 0, isCorrect = false) {
    await this.init();
    const db = this.dbManager.getUsersDB();

    return new Promise((resolve, reject) => {
      db.serialize(async () => {
        try {
          // Получаем пользователя
          const user = await this.getUser(telegramId);
          
          // Обновляем общую статистику пользователя
          const newStreak = isCorrect ? user.current_streak + 1 : 0;
          const newLongestStreak = Math.max(user.longest_streak, newStreak);

          db.run(`
            UPDATE users SET 
              total_questions = total_questions + 1,
              correct_answers = correct_answers + ?,
              total_time = total_time + ?,
              current_streak = ?,
              longest_streak = ?,
              last_activity = CURRENT_TIMESTAMP
            WHERE telegram_id = ?
          `, [isCorrect ? 1 : 0, timeSpent, newStreak, newLongestStreak, telegramId]);

          // Добавляем запись об ответе
          db.run(`
            INSERT INTO user_answers 
            (user_id, question_type, question_id, category, difficulty, question_text, user_answer, ai_response, time_spent, is_correct)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            user.id,
            question.questionType || 'frontend', // тип вопроса
            question.id,
            question.category,
            question.difficulty,
            question.question,
            userAnswer,
            aiResponse.substring(0, 500) + '...', // сокращенная версия
            timeSpent,
            isCorrect
          ]);

          // Обновляем статистику по категории
          db.run(`
            INSERT INTO user_category_stats (user_id, category, question_type, total_questions, correct_answers, total_time)
            VALUES (?, ?, ?, 1, ?, ?)
            ON CONFLICT(user_id, category, question_type) DO UPDATE SET
              total_questions = total_questions + 1,
              correct_answers = correct_answers + ?,
              total_time = total_time + ?,
              last_updated = CURRENT_TIMESTAMP
          `, [
            user.id, 
            question.category, 
            question.questionType || 'frontend',
            isCorrect ? 1 : 0, 
            timeSpent,
            isCorrect ? 1 : 0, 
            timeSpent
          ]);

          // Проверяем достижения
          await this.checkAchievements(telegramId);

          resolve(user);
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  // Проверка и добавление достижений
  async checkAchievements(telegramId) {
    await this.init();
    const db = this.dbManager.getUsersDB();

    return new Promise((resolve, reject) => {
      // Получаем текущую статистику пользователя
      db.get(
        'SELECT * FROM users WHERE telegram_id = ?',
        [telegramId],
        (err, user) => {
          if (err) {
            reject(err);
            return;
          }

          const achievements = [];
          const achievementChecks = [
            { id: 'first_question', condition: user.total_questions === 1, name: 'Первые шаги', description: 'Ответили на первый вопрос', emoji: '🎯' },
            { id: 'ten_questions', condition: user.total_questions === 10, name: 'Новичок', description: 'Ответили на 10 вопросов', emoji: '📚' },
            { id: 'fifty_questions', condition: user.total_questions === 50, name: 'Знаток', description: 'Ответили на 50 вопросов', emoji: '🏆' },
            { id: 'hundred_questions', condition: user.total_questions === 100, name: 'Эксперт', description: 'Ответили на 100 вопросов', emoji: '🎓' },
            { id: 'streak_5', condition: user.current_streak === 5, name: 'В ударе', description: '5 правильных ответов подряд', emoji: '🔥' },
            { id: 'streak_10', condition: user.current_streak === 10, name: 'Мастер', description: '10 правильных ответов подряд', emoji: '⚡' },
            { id: 'streak_20', condition: user.current_streak === 20, name: 'Легенда', description: '20 правильных ответов подряд', emoji: '👑' }
          ];

          // Проверяем каждое достижение
          achievementChecks.forEach(achievement => {
            if (achievement.condition) {
              // Проверяем, есть ли уже это достижение
              db.get(
                'SELECT * FROM user_achievements WHERE user_id = ? AND achievement_id = ?',
                [user.id, achievement.id],
                (err, existingAchievement) => {
                  if (err) return;
                  
                  if (!existingAchievement) {
                    // Добавляем новое достижение
                    db.run(
                      'INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)',
                      [user.id, achievement.id],
                      (err) => {
                        if (!err) {
                          achievements.push({
                            id: achievement.id,
                            name: achievement.name,
                            description: achievement.description,
                            emoji: achievement.emoji,
                            date: new Date().toISOString()
                          });
                        }
                      }
                    );
                  }
                }
              );
            }
          });

          resolve(achievements);
        }
      );
    });
  }

  // Получить статистику пользователя
  async getUserStats(telegramId) {
    await this.init();
    const db = this.dbManager.getUsersDB();

    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM users WHERE telegram_id = ?',
        [telegramId],
        async (err, user) => {
          if (err) {
            reject(err);
            return;
          }

          if (!user) {
            resolve(null);
            return;
          }

          try {
            // Получаем статистику по категориям
            const categoryStats = await new Promise((resolve) => {
              db.all(
                'SELECT * FROM user_category_stats WHERE user_id = ?',
                [user.id],
                (err, rows) => {
                  if (err) resolve({});
                  else {
                    const stats = {};
                    rows.forEach(row => {
                      const key = `${row.category}_${row.question_type}`;
                      stats[key] = {
                        total: row.total_questions,
                        correct: row.correct_answers,
                        totalTime: row.total_time
                      };
                    });
                    resolve(stats);
                  }
                }
              );
            });

            // Получаем историю ответов
            const answerHistory = await new Promise((resolve) => {
              db.all(
                `SELECT * FROM user_answers 
                 WHERE user_id = ? 
                 ORDER BY created_at DESC 
                 LIMIT 20`,
                [user.id],
                (err, rows) => {
                  if (err) resolve([]);
                  else resolve(rows.map(row => ({
                    date: row.created_at,
                    question: row.question_text,
                    category: row.category,
                    difficulty: row.difficulty,
                    userAnswer: row.user_answer,
                    aiResponse: row.ai_response,
                    timeSpent: row.time_spent,
                    isCorrect: row.is_correct
                  })));
                }
              );
            });

            // Получаем достижения
            const achievements = await new Promise((resolve) => {
              db.all(
                'SELECT achievement_id FROM user_achievements WHERE user_id = ?',
                [user.id],
                (err, rows) => {
                  if (err) resolve([]);
                  else resolve(rows.map(row => row.achievement_id));
                }
              );
            });

            const accuracy = user.total_questions > 0 ? Math.round((user.correct_answers / user.total_questions) * 100) : 0;
            const avgTime = user.total_questions > 0 ? Math.round(user.total_time / user.total_questions) : 0;

            resolve({
              ...user,
              firstName: user.first_name,
              lastName: user.last_name,
              registrationDate: user.registration_date,
              subscriptionStatus: user.subscription_status,
              subscriptionExpires: user.subscription_expires,
              totalQuestions: user.total_questions,
              correctAnswers: user.correct_answers,
              totalTime: user.total_time,
              currentStreak: user.current_streak,
              longestStreak: user.longest_streak,
              lastActivity: user.last_activity,
              categoriesStats: categoryStats,
              answerHistory,
              achievements,
              accuracy,
              avgTime,
              questionsToday: await this.getQuestionsToday(telegramId),
              rank: this.getUserRank(accuracy, user.total_questions)
            });
          } catch (error) {
            reject(error);
          }
        }
      );
    });
  }

  // Получить количество вопросов за сегодня
  async getQuestionsToday(telegramId) {
    await this.init();
    const db = this.dbManager.getUsersDB();

    return new Promise((resolve) => {
      db.get(`
        SELECT u.id FROM users u WHERE u.telegram_id = ?
      `, [telegramId], (err, user) => {
        if (err || !user) {
          resolve(0);
          return;
        }

        db.get(`
          SELECT COUNT(*) as count 
          FROM user_answers 
          WHERE user_id = ? AND DATE(created_at) = DATE('now')
        `, [user.id], (err, row) => {
          if (err) resolve(0);
          else resolve(row.count);
        });
      });
    });
  }

  // Определить ранг пользователя
  getUserRank(accuracy, totalQuestions) {
    if (totalQuestions < 5) return { name: 'Новичок', emoji: '🌱' };
    if (accuracy < 30) return { name: 'Изучающий', emoji: '📖' };
    if (accuracy < 50) return { name: 'Практикант', emoji: '🎓' };
    if (accuracy < 70) return { name: 'Специалист', emoji: '💼' };
    if (accuracy < 85) return { name: 'Эксперт', emoji: '🏅' };
    return { name: 'Мастер', emoji: '👑' };
  }

  // Обновить статус подписки
  async updateSubscription(telegramId, status, expiresDate = null) {
    await this.init();
    const db = this.dbManager.getUsersDB();

    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE users SET subscription_status = ?, subscription_expires = ? WHERE telegram_id = ?',
        [status, expiresDate, telegramId],
        function(err) {
          if (err) reject(err);
          else resolve(this.changes > 0);
        }
      );
    });
  }

  // Проверить активна ли подписка
  async hasActiveSubscription(telegramId) {
    await this.init();
    const user = await this.getUserStats(telegramId);
    
    if (!user) return false;
    if (user.subscriptionStatus === 'free') return false;
    if (user.subscriptionStatus === 'premium') {
      if (user.subscriptionExpires && new Date(user.subscriptionExpires) < new Date()) {
        await this.updateSubscription(telegramId, 'expired');
        return false;
      }
      return true;
    }
    
    return false;
  }

  // Получить топ пользователей
  async getTopUsers(limit = 10) {
    await this.init();
    const db = this.dbManager.getUsersDB();

    return new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          first_name,
          last_name,
          correct_answers,
          total_questions,
          CASE 
            WHEN total_questions > 0 
            THEN ROUND((CAST(correct_answers AS FLOAT) / total_questions) * 100)
            ELSE 0 
          END as accuracy
        FROM users 
        WHERE total_questions > 0
        ORDER BY correct_answers DESC, accuracy DESC
        LIMIT ?
      `, [limit], (err, rows) => {
        if (err) reject(err);
        else {
          resolve(rows.map(user => ({
            name: user.first_name + (user.last_name ? ` ${user.last_name}` : ''),
            correctAnswers: user.correct_answers,
            accuracy: user.accuracy
          })));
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

export default UserDatabase;
