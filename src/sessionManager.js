class SessionManager {
  constructor(userDatabase = null) {
    this.sessions = new Map();
    this.userDB = userDatabase;
  }

  // Получить сессию пользователя
  getSession(userId) {
    if (!this.sessions.has(userId)) {
      this.sessions.set(userId, {
        state: 'selecting_category', // selecting_category, idle, waiting_for_answer
        selectedMainCategory: null, // frontend, systemanalysis
        currentQuestion: null,
        questionsAnswered: 0,
        correctAnswers: 0,
        startTime: null,
        lastActivity: Date.now()
      });
    }
    return this.sessions.get(userId);
  }

  // Обновить состояние сессии
  updateSession(userId, updates) {
    const session = this.getSession(userId);
    Object.assign(session, updates, { lastActivity: Date.now() });
    this.sessions.set(userId, session);
    return session;
  }

  // Установить текущий вопрос
  setCurrentQuestion(userId, question) {
    return this.updateSession(userId, {
      state: 'waiting_for_answer',
      currentQuestion: question
    });
  }

  // Завершить ответ на вопрос
  completeAnswer(userId, isCorrect = false, userAnswer = '', aiResponse = '', timeSpent = 0) {
    const session = this.getSession(userId);
    
    // Обновляем статистику в базе данных, если она подключена
    if (this.userDB && session.currentQuestion) {
      this.userDB.updateUserStats(
        userId, 
        session.currentQuestion, 
        userAnswer, 
        aiResponse, 
        timeSpent, 
        isCorrect
      );
    }
    
    return this.updateSession(userId, {
      state: 'idle',
      currentQuestion: null,
      questionsAnswered: session.questionsAnswered + 1,
      correctAnswers: session.correctAnswers + (isCorrect ? 1 : 0)
    });
  }

  // Установить выбранную категорию
  setSelectedCategory(userId, category) {
    return this.updateSession(userId, {
      state: 'idle',
      selectedMainCategory: category,
      startTime: Date.now()
    });
  }

  // Получить выбранную категорию
  getSelectedCategory(userId) {
    const session = this.getSession(userId);
    return session.selectedMainCategory;
  }

  // Проверить, выбрана ли категория
  hasCategorySelected(userId) {
    const session = this.getSession(userId);
    return session.selectedMainCategory !== null;
  }

  // Сбросить сессию
  resetSession(userId) {
    return this.updateSession(userId, {
      state: 'selecting_category',
      selectedMainCategory: null,
      currentQuestion: null,
      questionsAnswered: 0,
      correctAnswers: 0,
      startTime: null
    });
  }

  // Получить статистику пользователя
  getStats(userId) {
    const session = this.getSession(userId);
    return {
      questionsAnswered: session.questionsAnswered,
      correctAnswers: session.correctAnswers,
      accuracy: session.questionsAnswered > 0 
        ? Math.round((session.correctAnswers / session.questionsAnswered) * 100) 
        : 0
    };
  }

  // Проверить, отвечает ли пользователь на вопрос
  isWaitingForAnswer(userId) {
    const session = this.getSession(userId);
    return session.state === 'waiting_for_answer' && session.currentQuestion !== null;
  }

  // Получить текущий вопрос
  getCurrentQuestion(userId) {
    const session = this.getSession(userId);
    return session.currentQuestion;
  }

  // Очистка неактивных сессий (старше 1 часа)
  cleanupInactiveSessions() {
    const oneHour = 60 * 60 * 1000;
    const now = Date.now();
    
    for (const [userId, session] of this.sessions.entries()) {
      if (now - session.lastActivity > oneHour) {
        this.sessions.delete(userId);
      }
    }
  }

  // Получить количество активных сессий
  getActiveSessionsCount() {
    return this.sessions.size;
  }
}

export default SessionManager;

