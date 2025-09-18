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

  // Загрузить пользователей из файла
  loadUsers() {
    try {
      if (fs.existsSync(this.dbPath)) {
        const data = fs.readFileSync(this.dbPath, 'utf8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Ошибка загрузки пользователей:', error);
    }
    return {};
  }

  // Сохранить пользователей в файл
  saveUsers() {
    try {
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.dbPath, JSON.stringify(this.users, null, 2));
    } catch (error) {
      console.error('Ошибка сохранения пользователей:', error);
    }
  }

  // Получить или создать пользователя
  getUser(userId, userInfo = {}) {
    if (!this.users[userId]) {
      this.users[userId] = {
        id: userId,
        firstName: userInfo.first_name || 'Пользователь',
        lastName: userInfo.last_name || '',
        username: userInfo.username || null,
        registrationDate: new Date().toISOString(),
        subscriptionStatus: 'free', // free, premium, expired
        subscriptionExpires: null,
        totalQuestions: 0,
        correctAnswers: 0,
        totalTime: 0, // в секундах
        currentStreak: 0,
        longestStreak: 0,
        categoriesStats: {}, // статистика по категориям
        answerHistory: [], // история последних ответов
        achievements: [], // достижения
        lastActivity: new Date().toISOString()
      };
      this.saveUsers();
    }
    
    // Обновляем информацию о пользователе
    if (userInfo.first_name) {
      this.users[userId].firstName = userInfo.first_name;
      this.users[userId].lastName = userInfo.last_name || '';
      this.users[userId].username = userInfo.username || null;
      this.users[userId].lastActivity = new Date().toISOString();
      this.saveUsers();
    }
    
    return this.users[userId];
  }

  // Обновить статистику пользователя после ответа на вопрос
  updateUserStats(userId, question, userAnswer, aiResponse, timeSpent = 0, isCorrect = false) {
    const user = this.getUser(userId);
    
    user.totalQuestions++;
    if (isCorrect) {
      user.correctAnswers++;
      user.currentStreak++;
      user.longestStreak = Math.max(user.longestStreak, user.currentStreak);
    } else {
      user.currentStreak = 0;
    }
    
    user.totalTime += timeSpent;
    
    // Статистика по категориям
    const category = question.category;
    if (!user.categoriesStats[category]) {
      user.categoriesStats[category] = {
        total: 0,
        correct: 0,
        totalTime: 0
      };
    }
    
    user.categoriesStats[category].total++;
    if (isCorrect) {
      user.categoriesStats[category].correct++;
    }
    user.categoriesStats[category].totalTime += timeSpent;
    
    // История ответов (последние 20)
    const answerRecord = {
      date: new Date().toISOString(),
      question: question.question,
      category: question.category,
      difficulty: question.difficulty,
      userAnswer: userAnswer,
      aiResponse: aiResponse.substring(0, 200) + '...', // Сокращенная версия
      timeSpent,
      isCorrect
    };
    
    user.answerHistory.unshift(answerRecord);
    if (user.answerHistory.length > 20) {
      user.answerHistory = user.answerHistory.slice(0, 20);
    }
    
    // Проверка достижений
    this.checkAchievements(userId);
    
    user.lastActivity = new Date().toISOString();
    this.saveUsers();
    
    return user;
  }

  // Проверка и добавление достижений
  checkAchievements(userId) {
    const user = this.users[userId];
    const achievements = [];
    
    // Первый вопрос
    if (user.totalQuestions === 1 && !user.achievements.includes('first_question')) {
      achievements.push({
        id: 'first_question',
        name: 'Первые шаги',
        description: 'Ответили на первый вопрос',
        emoji: '🎯',
        date: new Date().toISOString()
      });
    }
    
    // 10 вопросов
    if (user.totalQuestions === 10 && !user.achievements.includes('ten_questions')) {
      achievements.push({
        id: 'ten_questions',
        name: 'Новичок',
        description: 'Ответили на 10 вопросов',
        emoji: '📚',
        date: new Date().toISOString()
      });
    }
    
    // 50 вопросов
    if (user.totalQuestions === 50 && !user.achievements.includes('fifty_questions')) {
      achievements.push({
        id: 'fifty_questions',
        name: 'Знаток',
        description: 'Ответили на 50 вопросов',
        emoji: '🏆',
        date: new Date().toISOString()
      });
    }
    
    // Серия из 5 правильных ответов
    if (user.currentStreak === 5 && !user.achievements.includes('streak_5')) {
      achievements.push({
        id: 'streak_5',
        name: 'В ударе',
        description: '5 правильных ответов подряд',
        emoji: '🔥',
        date: new Date().toISOString()
      });
    }
    
    // Серия из 10 правильных ответов
    if (user.currentStreak === 10 && !user.achievements.includes('streak_10')) {
      achievements.push({
        id: 'streak_10',
        name: 'Мастер',
        description: '10 правильных ответов подряд',
        emoji: '⚡',
        date: new Date().toISOString()
      });
    }
    
    // Добавляем новые достижения
    achievements.forEach(achievement => {
      user.achievements.push(achievement.id);
    });
    
    return achievements;
  }

  // Получить статистику пользователя
  getUserStats(userId) {
    const user = this.getUser(userId);
    
    // Проверяем что пользователь существует
    if (!user) {
      console.error('Пользователь не найден при получении статистики:', userId);
      return null;
    }
    
    const accuracy = user.totalQuestions > 0 ? Math.round((user.correctAnswers / user.totalQuestions) * 100) : 0;
    const avgTime = user.totalQuestions > 0 ? Math.round(user.totalTime / user.totalQuestions) : 0;
    const rank = this.getUserRank(accuracy, user.totalQuestions);
    
    // Проверяем что ранг был корректно определен
    if (!rank || !rank.name || !rank.emoji) {
      console.error('Ошибка определения ранга пользователя:', { userId, accuracy, totalQuestions: user.totalQuestions, rank });
      // Устанавливаем ранг по умолчанию
      rank = { name: 'Новичок', emoji: '🌱' };
    }
    
    return {
      ...user,
      accuracy,
      avgTime,
      questionsToday: this.getQuestionsToday(userId),
      rank: rank
    };
  }

  // Получить количество вопросов за сегодня
  getQuestionsToday(userId) {
    const user = this.users[userId];
    if (!user) return 0;
    
    const today = new Date().toDateString();
    return user.answerHistory.filter(answer => 
      new Date(answer.date).toDateString() === today
    ).length;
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
  updateSubscription(userId, status, expiresDate = null) {
    const user = this.getUser(userId);
    user.subscriptionStatus = status;
    user.subscriptionExpires = expiresDate;
    this.saveUsers();
    return user;
  }

  // Проверить активна ли подписка
  hasActiveSubscription(userId) {
    const user = this.users[userId];
    if (!user) return false;
    
    if (user.subscriptionStatus === 'free') return false;
    if (user.subscriptionStatus === 'premium') {
      if (user.subscriptionExpires && new Date(user.subscriptionExpires) < new Date()) {
        user.subscriptionStatus = 'expired';
        this.saveUsers();
        return false;
      }
      return true;
    }
    
    return false;
  }

  // Получить топ пользователей
  getTopUsers(limit = 10) {
    return Object.values(this.users)
      .sort((a, b) => b.correctAnswers - a.correctAnswers)
      .slice(0, limit)
      .map(user => ({
        name: user.firstName + (user.lastName ? ` ${user.lastName}` : ''),
        correctAnswers: user.correctAnswers,
        accuracy: user.totalQuestions > 0 ? Math.round((user.correctAnswers / user.totalQuestions) * 100) : 0
      }));
  }
}

export default UserDatabase;
