import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';
import AIService from './aiService.js';
import SessionManager from './sessionManager.js';
import UserDatabase from './newUserDatabase.js';
import QuestionDatabase from './questionDatabase.js';

dotenv.config();

class FrontendInterviewBot {
  constructor() {
    this.bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });
    this.aiService = new AIService();
    this.userDB = new UserDatabase();
    this.questionDB = new QuestionDatabase();
    this.sessionManager = new SessionManager(this.userDB);
    
    this.setupHandlers();
    this.startCleanupTimer();
    
    console.log('🤖 Бот запущен успешно!');
  }

  setupHandlers() {
    // Обработка команды /start
    this.bot.onText(/\/start/, (msg) => {
      this.handleStart(msg);
    });

    // Обработка команды /help
    this.bot.onText(/\/help/, (msg) => {
      this.handleHelp(msg);
    });

    // Обработка команды /stats
    this.bot.onText(/\/stats/, (msg) => {
      this.handleStats(msg);
    });

    // Обработка команды /reset
    this.bot.onText(/\/reset/, (msg) => {
      this.handleReset(msg);
    });

    // Обработка команды /profile
    this.bot.onText(/\/profile/, (msg) => {
      this.handleProfile(msg);
    });

    // Обработка callback кнопок
    this.bot.on('callback_query', (callbackQuery) => {
      this.handleCallbackQuery(callbackQuery);
    });

    // Обработка текстовых сообщений (ответы на вопросы)
    this.bot.on('message', (msg) => {
      // Игнорируем команды
      if (msg.text && msg.text.startsWith('/')) {
        return;
      }
      
      this.handleTextMessage(msg);
    });

    // Обработка ошибок
    this.bot.on('error', (error) => {
      console.error('Ошибка бота:', error);
    });
  }

  async handleStart(msg) {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    
    try {
      // Регистрируем пользователя в базе данных
      await this.userDB.getUser(userId, msg.from);
      
      this.sessionManager.resetSession(userId);
      
      // Показываем выбор категории
      await this.showCategorySelection(chatId, userId);
    } catch (error) {
      console.error('Ошибка при обработке /start:', error);
      await this.bot.sendMessage(chatId, '❌ Произошла ошибка при запуске. Попробуйте еще раз.');
    }
  }

  async showCategorySelection(chatId, userId) {
    try {
      const categories = await this.questionDB.getMainCategories();
    
    const welcomeMessage = `
🎯 *Добро пожаловать в интерактивный бот для подготовки к собеседованиям!*

Этот бот поможет вам:
• 📚 Изучать вопросы по разным направлениям
• 🤖 Получать анализ ваших ответов от ИИ
• 📈 Отслеживать свой прогресс
• 💡 Получать подсказки при затруднениях

*Выберите направление для подготовки:*`;

    const categoryButtons = categories.map(cat => ([
      { 
        text: `${cat.emoji} ${cat.name} (${cat.questionsCount} вопросов)`, 
        callback_data: `select_category_${cat.key}` 
      }
    ]));

    // Добавляем дополнительные кнопки
    const additionalButtons = [
      [
        { text: '👤 Мой профиль', callback_data: 'profile' },
        { text: '❓ Помощь', callback_data: 'help' }
      ]
    ];

    const keyboard = {
      inline_keyboard: [...categoryButtons, ...additionalButtons]
    };

      await this.bot.sendMessage(chatId, welcomeMessage, {
        parse_mode: 'Markdown',
        reply_markup: keyboard
      });
    } catch (error) {
      console.error('Ошибка при показе выбора категории:', error);
      await this.bot.sendMessage(chatId, '❌ Произошла ошибка при загрузке категорий.');
    }
  }

  async showMainMenu(chatId, userId) {
    try {
      const session = this.sessionManager.getSession(userId);
      const mainCategories = await this.questionDB.getMainCategories();
      const categoryInfo = mainCategories.find(cat => cat.key === session.selectedMainCategory);
      const subCategories = await this.questionDB.getSubCategories(session.selectedMainCategory === 'systemanalysis' ? 'analytics' : 'frontend');
    
    const menuMessage = `
${categoryInfo.emoji} *${categoryInfo.name}*

Выберите тип вопроса:`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: '🎲 Случайный вопрос', callback_data: 'random_question' }
        ],
        [
          { text: '👶 Junior', callback_data: 'difficulty_junior' },
          { text: '👨‍💻 Middle', callback_data: 'difficulty_middle' },
          { text: '🧙‍♂️ Senior', callback_data: 'difficulty_senior' }
        ],
        // Создаем кнопки для подкатегорий (по 2 в ряд)
        ...this.createSubCategoryButtons(subCategories),
        [
          { text: '📈 Статистика', callback_data: 'stats' },
          { text: '👤 Профиль', callback_data: 'profile' }
        ],
        [
          { text: '❓ Помощь', callback_data: 'help' }
        ],
        [
          { text: '🔄 Сменить направление', callback_data: 'change_category' }
        ]
      ]
    };

      await this.bot.sendMessage(chatId, menuMessage, {
        parse_mode: 'Markdown',
        reply_markup: keyboard
      });
    } catch (error) {
      console.error('Ошибка при показе главного меню:', error);
      await this.bot.sendMessage(chatId, '❌ Произошла ошибка при загрузке меню.');
    }
  }

  createSubCategoryButtons(subCategories) {
    const buttons = [];
    for (let i = 0; i < subCategories.length; i += 2) {
      const row = [];
      row.push({ text: `📂 ${subCategories[i]}`, callback_data: `subcategory_${subCategories[i]}` });
      if (i + 1 < subCategories.length) {
        row.push({ text: `📂 ${subCategories[i + 1]}`, callback_data: `subcategory_${subCategories[i + 1]}` });
      }
      buttons.push(row);
    }
    return buttons;
  }

  async handleHelp(msg) {
    const chatId = msg.chat.id;
    
    const helpMessage = `
📚 *Как пользоваться ботом:*

1️⃣ *Получение вопроса*
   • Нажмите кнопку для выбора типа вопроса
   • Получите вопрос для собеседования

2️⃣ *Ответ на вопрос*
   • Напишите свой ответ текстом
   • Можете писать код, примеры, объяснения

3️⃣ *Получение обратной связи*
   • ИИ проанализирует ваш ответ
   • Получите оценку, анализ и правильный ответ
   • Узнайте что изучить дополнительно

*Команды:*
/start - Главное меню
/help - Эта справка
/stats - Ваша статистика
/reset - Сбросить статистику

*Категории вопросов:*
• JavaScript - основы языка
• React - библиотека React
• CSS - стили и верстка
• TypeScript - типизированный JS
• HTML - семантика и структура
• Performance - оптимизация

Удачи в подготовке! 🚀`;

    await this.bot.sendMessage(chatId, helpMessage, {
      parse_mode: 'Markdown'
    });
  }

  async handleStats(msg) {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    
    const stats = this.sessionManager.getStats(userId);
    const selectedCategory = this.sessionManager.getSelectedCategory(userId);
    const categoryInfo = selectedCategory ? questionCategories[selectedCategory] : null;
    
    const statsMessage = `
📊 *Ваша статистика:*

${categoryInfo ? `${categoryInfo.emoji} *Направление:* ${categoryInfo.name}\n` : ''}
🎯 Отвеченных вопросов: *${stats.questionsAnswered}*
✅ Правильных ответов: *${stats.correctAnswers}*
📈 Точность: *${stats.accuracy}%*

${stats.questionsAnswered === 0 
  ? 'Пока вы не ответили ни на один вопрос. Начните тренировку!' 
  : stats.accuracy >= 80 
    ? '🔥 Отличные результаты! Продолжайте в том же духе!' 
    : stats.accuracy >= 60 
      ? '👍 Хорошо! Есть куда расти!' 
      : '💪 Продолжайте учиться, результат обязательно улучшится!'
}`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: '🎲 Новый вопрос', callback_data: 'random_question' },
          { text: '📊 Статистика', callback_data: 'stats' }
        ],
        [
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ]
      ]
    };

    await this.bot.sendMessage(chatId, statsMessage, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  }

  async handleReset(msg) {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    
    this.sessionManager.resetSession(userId);
    
    await this.bot.sendMessage(chatId, '🔄 Статистика сброшена! Начните заново.', {
      reply_markup: {
        inline_keyboard: [
          [{ text: '🎲 Первый вопрос', callback_data: 'random_question' }],
          [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
        ]
      }
    });
  }

  async handleCallbackQuery(callbackQuery) {
    const chatId = callbackQuery.message.chat.id;
    const userId = callbackQuery.from.id;
    const data = callbackQuery.data;

    // Подтверждаем получение callback
    await this.bot.answerCallbackQuery(callbackQuery.id);

    try {
      // Проверяем, выбрана ли категория (кроме команд выбора категории и профиля/помощи)
      if (!data.startsWith('select_category_') && !data.startsWith('change_category') && 
          data !== 'profile' && data !== 'help' && !data.startsWith('profile_') &&
          !this.sessionManager.hasCategorySelected(userId)) {
        await this.showCategorySelection(chatId, userId);
        return;
      }

      if (data.startsWith('select_category_')) {
        const category = data.replace('select_category_', '');
        this.sessionManager.setSelectedCategory(userId, category);
        const categories = await this.questionDB.getMainCategories();
        const categoryInfo = categories.find(cat => cat.key === category);
        await this.bot.sendMessage(chatId, `✅ Выбрано направление: *${categoryInfo.name}*`, {
          parse_mode: 'Markdown'
        });
        await this.showMainMenu(chatId, userId);
      } else if (data === 'change_category') {
        await this.showCategorySelection(chatId, userId);
      } else if (data === 'random_question') {
        await this.sendRandomQuestion(chatId, userId);
      } else if (data.startsWith('difficulty_')) {
        const difficulty = data.replace('difficulty_', '');
        await this.sendQuestionByDifficulty(chatId, userId, difficulty);
      } else if (data.startsWith('subcategory_')) {
        const category = data.replace('subcategory_', '');
        await this.sendQuestionBySubCategory(chatId, userId, category);
      } else if (data === 'hint') {
        await this.sendHint(chatId, userId);
      } else if (data === 'stats') {
        await this.handleStats({ chat: { id: chatId }, from: { id: userId } });
      } else if (data === 'profile') {
        await this.handleProfile({ chat: { id: chatId }, from: { id: userId } });
      } else if (data.startsWith('profile_')) {
        await this.handleProfileAction(chatId, userId, data);
      } else if (data === 'help') {
        await this.handleHelp({ chat: { id: chatId } });
      } else if (data === 'main_menu') {
        if (this.sessionManager.hasCategorySelected(userId)) {
          await this.showMainMenu(chatId, userId);
        } else {
          await this.showCategorySelection(chatId, userId);
        }
      } else if (data.startsWith('subscribe')) {
        const hasSelectedCategory = this.sessionManager.hasCategorySelected(userId);
        
        await this.bot.sendMessage(chatId, '💳 Функция оформления подписки будет доступна в ближайшее время!', {
          reply_markup: {
            inline_keyboard: [
              hasSelectedCategory ? [
                { text: '👤 Назад к профилю', callback_data: 'profile' },
                { text: '🏠 Главное меню', callback_data: 'main_menu' }
              ] : [
                { text: '👤 Назад к профилю', callback_data: 'profile' },
                { text: '🎯 Выбрать направление', callback_data: 'change_category' }
              ]
            ]
          }
        });
      }
    } catch (error) {
      console.error('Ошибка при обработке callback:', error);
      await this.bot.sendMessage(chatId, '❌ Произошла ошибка. Попробуйте еще раз.');
    }
  }

  async handleTextMessage(msg) {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const userAnswer = msg.text;

    // Проверяем, ждет ли пользователь ответа на вопрос
    if (!this.sessionManager.isWaitingForAnswer(userId)) {
      return; // Игнорируем сообщение, если не ждем ответа
    }

    const currentQuestion = this.sessionManager.getCurrentQuestion(userId);
    
    if (!currentQuestion) {
      await this.bot.sendMessage(chatId, '❌ Вопрос не найден. Выберите новый вопрос.');
      return;
    }

    // Показываем индикатор "печатает"
    await this.bot.sendChatAction(chatId, 'typing');

    try {
      // Отправляем ответ на валидацию в ИИ
      const startTime = Date.now();
      const aiResponse = await this.aiService.validateAnswer(currentQuestion.question, userAnswer);
      const timeSpent = Math.round((Date.now() - startTime) / 1000); // время в секундах
      
      // Простая проверка правильности ответа (можно улучшить)
      const isCorrect = this.evaluateAnswer(aiResponse);
      
      // Завершаем ответ на вопрос и сохраняем статистику
      this.sessionManager.completeAnswer(userId, isCorrect, userAnswer, aiResponse, timeSpent);
      
      // Отправляем результат валидации (разбиваем длинные сообщения)
      await this.sendLongMessage(chatId, aiResponse);

      // Проверяем достижения
      const achievements = this.userDB.checkAchievements(userId);
      if (achievements.length > 0) {
        await this.sendAchievements(chatId, achievements);
      }

      // Предлагаем следующие действия
      const keyboard = {
        inline_keyboard: [
          [
            { text: '🎲 Следующий вопрос', callback_data: 'random_question' },
            { text: '📊 Статистика', callback_data: 'stats' }
          ],
          [
            { text: '🏠 Главное меню', callback_data: 'main_menu' }
          ]
        ]
      };

      await this.bot.sendMessage(chatId, '✅ *Готово!* Выберите следующее действие:', {
        parse_mode: 'Markdown',
        reply_markup: keyboard
      });

    } catch (error) {
      console.error('Ошибка при валидации ответа:', error);
      await this.bot.sendMessage(chatId, '❌ Не удалось проверить ответ. Попробуйте позже или выберите новый вопрос.', {
        reply_markup: {
          inline_keyboard: [
            [{ text: '🎲 Новый вопрос', callback_data: 'random_question' }],
            [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
          ]
        }
      });
    }
  }

  async sendRandomQuestion(chatId, userId) {
    try {
      const selectedCategory = this.sessionManager.getSelectedCategory(userId);
      const questionType = selectedCategory === 'systemanalysis' ? 'analytics' : 'frontend';
      const question = await this.questionDB.getRandomQuestion(questionType);
      
      if (question) {
        question.questionType = questionType; // добавляем тип для статистики
        await this.sendQuestion(chatId, userId, question);
      } else {
        await this.bot.sendMessage(chatId, '❌ Вопросы не найдены. Попробуйте позже.');
      }
    } catch (error) {
      console.error('Ошибка при получении случайного вопроса:', error);
      await this.bot.sendMessage(chatId, '❌ Произошла ошибка при загрузке вопроса.');
    }
  }

  async sendQuestionByDifficulty(chatId, userId, difficulty) {
    try {
      const selectedCategory = this.sessionManager.getSelectedCategory(userId);
      const questionType = selectedCategory === 'systemanalysis' ? 'analytics' : 'frontend';
      const questions = await this.questionDB.getQuestionsByDifficulty(difficulty, questionType);
      
      if (questions.length === 0) {
        await this.bot.sendMessage(chatId, '❌ Вопросы данной сложности не найдены в выбранной категории.');
        return;
      }
      
      const randomIndex = Math.floor(Math.random() * questions.length);
      const question = questions[randomIndex];
      question.questionType = questionType;
      await this.sendQuestion(chatId, userId, question);
    } catch (error) {
      console.error('Ошибка при получении вопроса по сложности:', error);
      await this.bot.sendMessage(chatId, '❌ Произошла ошибка при загрузке вопроса.');
    }
  }

  async sendQuestionBySubCategory(chatId, userId, category) {
    try {
      const selectedCategory = this.sessionManager.getSelectedCategory(userId);
      const questionType = selectedCategory === 'systemanalysis' ? 'analytics' : 'frontend';
      const questions = await this.questionDB.getQuestionsByCategory(category, questionType);
      
      if (questions.length === 0) {
        await this.bot.sendMessage(chatId, '❌ Вопросы данной подкатегории не найдены.');
        return;
      }
      
      const randomIndex = Math.floor(Math.random() * questions.length);
      const question = questions[randomIndex];
      question.questionType = questionType;
      await this.sendQuestion(chatId, userId, question);
    } catch (error) {
      console.error('Ошибка при получении вопроса по категории:', error);
      await this.bot.sendMessage(chatId, '❌ Произошла ошибка при загрузке вопроса.');
    }
  }

  async sendQuestion(chatId, userId, question) {
    // Устанавливаем текущий вопрос в сессии
    this.sessionManager.setCurrentQuestion(userId, question);

    const difficultyEmoji = {
      'junior': '👶',
      'middle': '👨‍💻', 
      'senior': '🧙‍♂️'
    };

    const questionMessage = `
${difficultyEmoji[question.difficulty]} *${question.category} | ${question.difficulty.toUpperCase()}*

❓ *Вопрос:*
${question.question}

📝 *Напишите ваш ответ:*`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: '💡 Подсказка', callback_data: 'hint' },
          { text: '🎲 Другой вопрос', callback_data: 'random_question' }
        ],
        [
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ]
      ]
    };

    await this.bot.sendMessage(chatId, questionMessage, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  }

  async sendHint(chatId, userId) {
    const currentQuestion = this.sessionManager.getCurrentQuestion(userId);
    
    if (!currentQuestion) {
      await this.bot.sendMessage(chatId, '❌ Сначала выберите вопрос.');
      return;
    }

    await this.bot.sendChatAction(chatId, 'typing');

    try {
      const hint = await this.aiService.getHint(currentQuestion.question);
      
      await this.sendLongMessage(chatId, hint);
    } catch (error) {
      console.error('Ошибка при получении подсказки:', error);
      await this.bot.sendMessage(chatId, '❌ Не удалось получить подсказку. Попробуйте позже.');
    }
  }

   // Метод для отправки длинных сообщений (разбивает на части)
  async sendLongMessage(chatId, text, maxLength = 4000) {
    if (text.length <= maxLength) {
      await this.bot.sendMessage(chatId, text);
      return;
    }

    // Разбиваем сообщение на части
    const parts = [];
    let currentPart = '';
    const lines = text.split('\n');

    for (const line of lines) {
      if ((currentPart + line + '\n').length > maxLength) {
        if (currentPart) {
          parts.push(currentPart.trim());
          currentPart = '';
        }
        
        // Если одна строка слишком длинная, разбиваем её
        if (line.length > maxLength) {
          for (let i = 0; i < line.length; i += maxLength) {
            parts.push(line.slice(i, i + maxLength));
          }
        } else {
          currentPart = line + '\n';
        }
      } else {
        currentPart += line + '\n';
      }
    }

    if (currentPart.trim()) {
      parts.push(currentPart.trim());
    }

    // Отправляем части по очереди
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const partNumber = parts.length > 1 ? ` (${i + 1}/${parts.length})` : '';
      
      await this.bot.sendMessage(chatId, `${part}${partNumber}`);
      
      // Небольшая задержка между сообщениями
      if (i < parts.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
  }

  // Простая оценка правильности ответа по ответу ИИ
  evaluateAnswer(aiResponse) {
    const response = aiResponse.toLowerCase();
    // Ищем оценку в ответе ИИ
    const ratingMatch = response.match(/оценка:\s*(\d+)/);
    if (ratingMatch) {
      const rating = parseInt(ratingMatch[1]);
      return rating >= 6; // Считаем ответ правильным, если оценка 6 и выше
    }
    
    // Альтернативные способы определения
    if (response.includes('правильно') || response.includes('верно') || response.includes('отлично')) {
      return true;
    }
    
    return false; // По умолчанию считаем неправильным
  }

  // Отправка уведомлений о достижениях
  async sendAchievements(chatId, achievements) {
    for (const achievement of achievements) {
      const message = `
🏆 *Новое достижение!*

${achievement.emoji} *${achievement.name}*
${achievement.description}

Поздравляем! 🎉`;

      await this.bot.sendMessage(chatId, message, {
        parse_mode: 'Markdown'
      });
    }
  }

  // Обработчик профиля
  async handleProfile(msg) {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    
    try {
      // Убеждаемся что пользователь существует в базе данных
      await this.userDB.getUser(userId, msg.from);
      
      const userStats = await this.userDB.getUserStats(userId);
      
      // Проверяем что все необходимые данные присутствуют
      if (!userStats || !userStats.rank) {
        console.error('Ошибка: неполные данные пользователя', { userId, userStats });
        await this.bot.sendMessage(chatId, '❌ Произошла ошибка при загрузке профиля. Попробуйте еще раз.');
        return;
      }
      
      const registrationDate = new Date(userStats.registrationDate).toLocaleDateString('ru-RU');
      
      const profileMessage = `
👤 *Личный кабинет*

🆔 *Имя:* ${userStats.firstName}${userStats.lastName ? ` ${userStats.lastName}` : ''}
${userStats.username ? `📧 *Username:* @${userStats.username}` : ''}
📅 *Регистрация:* ${registrationDate}

${userStats.rank.emoji} *Ранг:* ${userStats.rank.name}
${userStats.subscriptionStatus === 'premium' ? '⭐ *Подписка:* Премиум' : '🆓 *Подписка:* Бесплатная'}

📊 *Общая статистика:*
🎯 Всего вопросов: *${userStats.totalQuestions}*
✅ Правильных ответов: *${userStats.correctAnswers}*
📈 Точность: *${userStats.accuracy}%*
⏱️ Среднее время ответа: *${userStats.avgTime}с*
🔥 Текущая серия: *${userStats.currentStreak}*
🏆 Лучшая серия: *${userStats.longestStreak}*
📚 Вопросов сегодня: *${userStats.questionsToday}*

🏅 *Достижений получено:* ${userStats.achievements.length}`;

    // Определяем кнопки в зависимости от того, выбрана ли категория
    const hasSelectedCategory = this.sessionManager.hasCategorySelected(userId);
    
    const keyboard = {
      inline_keyboard: [
        [
          { text: '📊 Детальная статистика', callback_data: 'profile_detailed_stats' },
          { text: '🏆 Достижения', callback_data: 'profile_achievements' }
        ],
        [
          { text: '📈 История ответов', callback_data: 'profile_history' },
          { text: '🥇 Рейтинг', callback_data: 'profile_leaderboard' }
        ],
        [
          { text: '⭐ Подписка', callback_data: 'profile_subscription' }
        ],
        hasSelectedCategory ? [
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ] : [
          { text: '🎯 Выбрать направление', callback_data: 'change_category' }
        ]
      ]
    };

      await this.bot.sendMessage(chatId, profileMessage, {
        parse_mode: 'Markdown',
        reply_markup: keyboard
      });
    } catch (error) {
      console.error('Ошибка при обработке профиля:', error);
      await this.bot.sendMessage(chatId, '❌ Произошла ошибка при загрузке профиля. Попробуйте еще раз.');
    }
  }

  // Обработчик действий профиля
  async handleProfileAction(chatId, userId, action) {
    try {
      const userStats = await this.userDB.getUserStats(userId);
      
      if (!userStats || !userStats.rank) {
        console.error('Ошибка: неполные данные пользователя в handleProfileAction', { userId, userStats });
        await this.bot.sendMessage(chatId, '❌ Произошла ошибка при загрузке данных профиля. Попробуйте еще раз.');
        return;
      }
      
      if (action === 'profile_detailed_stats') {
        await this.showDetailedStats(chatId, userId, userStats);
      } else if (action === 'profile_achievements') {
        await this.showAchievements(chatId, userId, userStats);
      } else if (action === 'profile_history') {
        await this.showAnswerHistory(chatId, userId, userStats);
      } else if (action === 'profile_leaderboard') {
        await this.showLeaderboard(chatId, userId);
      } else if (action === 'profile_subscription') {
        await this.showSubscriptionInfo(chatId, userId, userStats);
      }
    } catch (error) {
      console.error('Ошибка при обработке действий профиля:', error);
      await this.bot.sendMessage(chatId, '❌ Произошла ошибка. Попробуйте еще раз.');
    }
  }

  // Показать детальную статистику по категориям
  async showDetailedStats(chatId, userId, userStats) {
    let statsMessage = `📊 *Детальная статистика по категориям:*\n\n`;
    
    if (Object.keys(userStats.categoriesStats).length === 0) {
      statsMessage += `😔 Пока нет данных по категориям.\n\n`;
      statsMessage += `💡 *Что будет здесь:*\n`;
      statsMessage += `• Статистика по каждой категории (JavaScript, React, CSS и др.)\n`;
      statsMessage += `• Количество отвеченных вопросов в каждой категории\n`;
      statsMessage += `• Процент правильных ответов по категориям\n`;
      statsMessage += `• Среднее время ответа по категориям\n\n`;
      statsMessage += `🚀 Начните отвечать на вопросы, чтобы увидеть детальную статистику!`;
    } else {
      for (const [category, stats] of Object.entries(userStats.categoriesStats)) {
        const accuracy = Math.round((stats.correct / stats.total) * 100);
        const avgTime = Math.round(stats.totalTime / stats.total);
        
        statsMessage += `📂 *${category}*\n`;
        statsMessage += `   🎯 Вопросов: ${stats.total}\n`;
        statsMessage += `   ✅ Правильных: ${stats.correct}\n`;
        statsMessage += `   📈 Точность: ${accuracy}%\n`;
        statsMessage += `   ⏱️ Среднее время: ${avgTime}с\n\n`;
      }
    }

    const hasSelectedCategory = this.sessionManager.hasCategorySelected(userId);
    
    const keyboard = {
      inline_keyboard: [
        hasSelectedCategory ? [
          { text: '👤 Назад к профилю', callback_data: 'profile' },
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ] : [
          { text: '👤 Назад к профилю', callback_data: 'profile' },
          { text: '🎯 Выбрать направление', callback_data: 'change_category' }
        ]
      ]
    };

    await this.bot.sendMessage(chatId, statsMessage, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  }

  // Показать достижения
  async showAchievements(chatId, userId, userStats) {
    let achievementsMessage = `🏆 *Ваши достижения:*\n\n`;
    
    if (userStats.achievements.length === 0) {
      achievementsMessage += `😔 У вас пока нет достижений.\n\n`;
      achievementsMessage += `💡 *Как получить достижения:*\n`;
      achievementsMessage += `• Ответьте на первый вопрос - получите "🎯 Первые шаги"\n`;
      achievementsMessage += `• Ответьте на 10 вопросов - получите "📚 Новичок"\n`;
      achievementsMessage += `• Дайте 5 правильных ответов подряд - получите "🔥 В ударе"\n`;
      achievementsMessage += `• И многие другие!\n\n`;
      achievementsMessage += `🚀 Начните отвечать на вопросы прямо сейчас!`;
    } else {
      // Здесь можно добавить более подробную информацию о достижениях
      const achievementNames = {
        'first_question': '🎯 Первые шаги - Ответили на первый вопрос',
        'ten_questions': '📚 Новичок - Ответили на 10 вопросов',
        'fifty_questions': '🏆 Знаток - Ответили на 50 вопросов',
        'streak_5': '🔥 В ударе - 5 правильных ответов подряд',
        'streak_10': '⚡ Мастер - 10 правильных ответов подряд'
      };
      
      userStats.achievements.forEach(achievementId => {
        const name = achievementNames[achievementId] || `🏅 ${achievementId}`;
        achievementsMessage += `${name}\n\n`;
      });
    }

    const hasSelectedCategory = this.sessionManager.hasCategorySelected(userId);
    
    const keyboard = {
      inline_keyboard: [
        hasSelectedCategory ? [
          { text: '👤 Назад к профилю', callback_data: 'profile' },
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ] : [
          { text: '👤 Назад к профилю', callback_data: 'profile' },
          { text: '🎯 Выбрать направление', callback_data: 'change_category' }
        ]
      ]
    };

    await this.bot.sendMessage(chatId, achievementsMessage, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  }

  // Показать историю ответов
  async showAnswerHistory(chatId, userId, userStats) {
    let historyMessage = `📈 *История ваших последних ответов:*\n\n`;
    
    if (userStats.answerHistory.length === 0) {
      historyMessage += `😔 История ответов пуста.\n\n`;
      historyMessage += `💡 *Что будет здесь:*\n`;
      historyMessage += `• Список ваших последних 20 ответов\n`;
      historyMessage += `• Дата и время каждого ответа\n`;
      historyMessage += `• Категория и сложность вопроса\n`;
      historyMessage += `• Время, потраченное на ответ\n`;
      historyMessage += `• Правильность ответа\n\n`;
      historyMessage += `🚀 Начните отвечать на вопросы, чтобы увидеть историю!`;
    } else {
      userStats.answerHistory.slice(0, 10).forEach((answer, index) => {
        const date = new Date(answer.date).toLocaleDateString('ru-RU');
        const time = new Date(answer.date).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        const status = answer.isCorrect ? '✅' : '❌';
        
        historyMessage += `${index + 1}. ${status} *${answer.category}* (${answer.difficulty})\n`;
        historyMessage += `   📅 ${date} ${time} | ⏱️ ${answer.timeSpent}с\n`;
        historyMessage += `   ❓ ${answer.question.substring(0, 50)}...\n\n`;
      });
      
      if (userStats.answerHistory.length > 10) {
        historyMessage += `\n... и еще ${userStats.answerHistory.length - 10} ответов`;
      }
    }

    const hasSelectedCategory = this.sessionManager.hasCategorySelected(userId);
    
    const keyboard = {
      inline_keyboard: [
        hasSelectedCategory ? [
          { text: '👤 Назад к профилю', callback_data: 'profile' },
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ] : [
          { text: '👤 Назад к профилю', callback_data: 'profile' },
          { text: '🎯 Выбрать направление', callback_data: 'change_category' }
        ]
      ]
    };

    await this.sendLongMessage(chatId, historyMessage);
    
    // Отправляем кнопку отдельно
    await this.bot.sendMessage(chatId, 'Выберите действие:', {
      reply_markup: keyboard
    });
  }

  // Показать рейтинг
  async showLeaderboard(chatId, userId) {
    const topUsers = await this.userDB.getTopUsers(10);
    let leaderboardMessage = `🥇 *Топ-10 пользователей:*\n\n`;
    
    if (topUsers.length === 0) {
      leaderboardMessage += `😔 Рейтинг пока пуст.\n\n`;
      leaderboardMessage += `💡 *Как попасть в рейтинг:*\n`;
      leaderboardMessage += `• Отвечайте на вопросы правильно\n`;
      leaderboardMessage += `• Набирайте больше правильных ответов\n`;
      leaderboardMessage += `• Улучшайте свою точность\n\n`;
      leaderboardMessage += `🚀 Станьте первым в рейтинге!`;
    } else {
      topUsers.forEach((user, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
        leaderboardMessage += `${medal} ${user.name}\n`;
        leaderboardMessage += `   ✅ ${user.correctAnswers} правильных | 📈 ${user.accuracy}%\n\n`;
      });
    }

    const hasSelectedCategory = this.sessionManager.hasCategorySelected(userId);
    
    const keyboard = {
      inline_keyboard: [
        hasSelectedCategory ? [
          { text: '👤 Назад к профилю', callback_data: 'profile' },
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ] : [
          { text: '👤 Назад к профилю', callback_data: 'profile' },
          { text: '🎯 Выбрать направление', callback_data: 'change_category' }
        ]
      ]
    };

    await this.bot.sendMessage(chatId, leaderboardMessage, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  }

  // Показать информацию о подписке
  async showSubscriptionInfo(chatId, userId, userStats) {
    const isSubscribed = this.userDB.hasActiveSubscription(userId);
    
    let subscriptionMessage = `⭐ *Информация о подписке*\n\n`;
    
    if (isSubscribed) {
      const expiresDate = new Date(userStats.subscriptionExpires).toLocaleDateString('ru-RU');
      subscriptionMessage += `✅ *Статус:* Премиум подписка активна\n`;
      subscriptionMessage += `📅 *Действует до:* ${expiresDate}\n\n`;
      subscriptionMessage += `🎁 *Ваши преимущества:*\n`;
      subscriptionMessage += `• Неограниченное количество вопросов\n`;
      subscriptionMessage += `• Детальная аналитика\n`;
      subscriptionMessage += `• Приоритетная поддержка\n`;
      subscriptionMessage += `• Эксклюзивные вопросы\n`;
    } else {
      subscriptionMessage += `🆓 *Статус:* Бесплатная версия\n\n`;
      subscriptionMessage += `⭐ *Премиум подписка включает:*\n`;
      subscriptionMessage += `• Неограниченное количество вопросов\n`;
      subscriptionMessage += `• Детальная аналитика по всем категориям\n`;
      subscriptionMessage += `• Приоритетная поддержка\n`;
      subscriptionMessage += `• Эксклюзивные вопросы от экспертов\n`;
      subscriptionMessage += `• Персональные рекомендации\n\n`;
      subscriptionMessage += `💰 *Стоимость:* 299₽/месяц`;
    }

    const hasSelectedCategory = this.sessionManager.hasCategorySelected(userId);
    
    const keyboard = {
      inline_keyboard: isSubscribed ? [
        hasSelectedCategory ? [
          { text: '👤 Назад к профилю', callback_data: 'profile' },
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ] : [
          { text: '👤 Назад к профилю', callback_data: 'profile' },
          { text: '🎯 Выбрать направление', callback_data: 'change_category' }
        ]
      ] : [
        [{ text: '💳 Оформить подписку', callback_data: 'subscribe' }],
        hasSelectedCategory ? [
          { text: '👤 Назад к профилю', callback_data: 'profile' },
          { text: '🏠 Главное меню', callback_data: 'main_menu' }
        ] : [
          { text: '👤 Назад к профилю', callback_data: 'profile' },
          { text: '🎯 Выбрать направление', callback_data: 'change_category' }
        ]
      ]
    };

    await this.bot.sendMessage(chatId, subscriptionMessage, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  }

  startCleanupTimer() {
    // Очищаем неактивные сессии каждые 30 минут
    setInterval(() => {
      this.sessionManager.cleanupInactiveSessions();
      console.log(`🧹 Очистка сессий. Активных сессий: ${this.sessionManager.getActiveSessionsCount()}`);
    }, 30 * 60 * 1000);
  }
}

// Запуск бота
const bot = new FrontendInterviewBot();
