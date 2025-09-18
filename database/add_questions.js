import DatabaseManager from './init.js';

class QuestionManager {
  constructor() {
    this.dbManager = new DatabaseManager();
  }

  async addQuestion(questionType, categoryName, questionData) {
    await this.dbManager.initializeDatabases();
    
    const db = questionType === 'frontend' 
      ? this.dbManager.getFrontendDB() 
      : this.dbManager.getAnalyticsDB();

    return new Promise((resolve, reject) => {
      // Сначала найдем ID категории
      db.get('SELECT id FROM categories WHERE name = ?', [categoryName], (err, category) => {
        if (err) {
          reject(err);
          return;
        }

        if (!category) {
          reject(new Error(`Категория "${categoryName}" не найдена`));
          return;
        }

        // Добавляем вопрос
        const tagsJson = JSON.stringify(questionData.tags || []);
        
        db.run(`
          INSERT INTO questions (category_id, question, answer, difficulty, tags, is_active)
          VALUES (?, ?, ?, ?, ?, 1)
        `, [
          category.id,
          questionData.question,
          questionData.answer || '',
          questionData.difficulty,
          tagsJson
        ], function(err) {
          if (err) {
            reject(err);
          } else {
            console.log(`✅ Добавлен вопрос ID: ${this.lastID} в категорию "${categoryName}"`);
            resolve(this.lastID);
          }
        });
      });
    });
  }

  async addCategory(questionType, categoryData) {
    await this.dbManager.initializeDatabases();
    
    const db = questionType === 'frontend' 
      ? this.dbManager.getFrontendDB() 
      : this.dbManager.getAnalyticsDB();

    return new Promise((resolve, reject) => {
      db.run(`
        INSERT INTO categories (name, emoji, description)
        VALUES (?, ?, ?)
      `, [
        categoryData.name,
        categoryData.emoji,
        categoryData.description
      ], function(err) {
        if (err) {
          reject(err);
        } else {
          console.log(`✅ Добавлена категория: ${categoryData.name}`);
          resolve(this.lastID);
        }
      });
    });
  }

  async getQuestionStats(questionType) {
    await this.dbManager.initializeDatabases();
    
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

  close() {
    this.dbManager.closeAll();
  }
}

// Пример использования
async function addPopularQuestions() {
  const manager = new QuestionManager();

  try {
    const categories = [
      { name: 'React', emoji: '⚛️', description: 'Вопросы о библиотеке React и ее экосистеме.' },
      { name: 'JavaScript', emoji: '⚡', description: 'Основные и продвинутые вопросы по JavaScript.' },
      { name: 'TypeScript', emoji: '📘', description: 'Вопросы по TypeScript, его особенностям и преимуществам.' },
      { name: 'Redux', emoji: '🔄', description: 'Вопросы по управлению состоянием с помощью Redux.' },
      { name: 'CSS', emoji: '🎨', description: 'Вопросы по каскадным таблицам стилей, включая Flexbox, Grid и анимации.' },
      { name: 'HTML', emoji: '📝', description: 'Вопросы по языку гипертекстовой разметки HTML.' },
      { name: 'DOM', emoji: '📄', description: 'Вопросы, связанные с Document Object Model.' },
      { name: 'Node.js', emoji: '🚀', description: 'Вопросы по серверной платформе Node.js.' },
      { name: 'Web Development', emoji: '🌐', description: 'Общие вопросы по веб-разработке.' },
    ];

    console.log('Добавляем категории...');
    for (const category of categories) {
      try {
        await manager.addCategory('frontend', category);
      } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) {
          console.log(`❕ Категория "${category.name}" уже существует.`);
        } else {
          throw error; // Прерываем выполнение при других ошибках
        }
      }
    }
    console.log('✅ Категории успешно добавлены или уже существуют.');

    const popularQuestions = [
      // React
      { category: 'React', question: 'Что такое React и какие его основные особенности?', difficulty: 'junior' },
      { category: 'React', question: 'Объясните концепцию Virtual DOM и его преимущества.', difficulty: 'junior' },
      { category: 'React', question: 'В чем разница между функциональными и классовыми компонентами?', difficulty: 'junior' },
      { category: 'React', question: 'Что такое состояние (state) в React и как с ним работать?', difficulty: 'junior' },
      { category: 'React', question: 'Как работают props в React?', difficulty: 'junior' },
      { category: 'React', question: 'Что такое жизненный цикл компонента в React?', difficulty: 'middle' },
      { category: 'React', question: 'Как использовать хуки (hooks) в функциональных компонентах?', difficulty: 'junior' },
      { category: 'React', question: 'Что такое контекст (Context) в React и как его использовать?', difficulty: 'middle' },
      { category: 'React', question: 'Как реализовать ленивую загрузку компонентов в React?', difficulty: 'middle' },
      { category: 'React', question: 'Что такое React Router и как он работает?', difficulty: 'junior' },
      // JavaScript
      { category: 'JavaScript', question: 'Что такое замыкание (closure) и как оно работает?', difficulty: 'middle' },
      { category: 'JavaScript', question: 'Объясните разницу между var, let и const.', difficulty: 'junior' },
      { category: 'JavaScript', question: 'Что такое прототипное наследование в JavaScript?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Как работает асинхронность в JavaScript?', difficulty: 'middle' },
      { category: 'JavaScript', question: 'Что такое промисы (Promises) и как с ними работать?', difficulty: 'middle' },
      { category: 'JavaScript', question: 'Объясните разницу между == и ===.', difficulty: 'junior' },
      { category: 'JavaScript', question: 'Что такое стрелочные функции и чем они отличаются от обычных?', difficulty: 'junior' },
      { category: 'JavaScript', question: 'Как работает ключевое слово this в JavaScript?', difficulty: 'middle' },
      { category: 'JavaScript', question: 'Что такое Event Loop и как он работает?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Как работает механизм всплытия событий (event bubbling)?', difficulty: 'middle' },
      // TypeScript
      { category: 'TypeScript', question: 'Что такое TypeScript и чем он отличается от JavaScript?', difficulty: 'junior' },
      { category: 'TypeScript', question: 'Какие преимущества дает статическая типизация в TypeScript?', difficulty: 'junior' },
      { category: 'TypeScript', question: 'Что такое интерфейсы (interfaces) в TypeScript и как их использовать?', difficulty: 'middle' },
      { category: 'TypeScript', question: 'Как объявить и использовать перечисления (enums) в TypeScript?', difficulty: 'middle' },
      { category: 'TypeScript', question: 'Что такое дженерики (generics) и как они работают в TypeScript?', difficulty: 'middle' },
      { category: 'TypeScript', question: 'Как настроить компилятор TypeScript с помощью tsconfig.json?', difficulty: 'junior' },
      { category: 'TypeScript', question: 'Что такое модули в TypeScript и как они работают?', difficulty: 'middle' },
      { category: 'TypeScript', question: 'Как использовать декораторы в TypeScript?', difficulty: 'senior' },
      { category: 'TypeScript', question: 'Что такое тип never в TypeScript и когда он используется?', difficulty: 'middle' },
      { category: 'TypeScript', question: 'Как работает механизм сужения типов (type narrowing) в TypeScript?', difficulty: 'middle' },
      // Redux
      { category: 'Redux', question: 'Что такое Redux и для чего он используется?', difficulty: 'junior' },
      { category: 'Redux', question: 'Объясните основные принципы работы Redux.', difficulty: 'junior' },
      { category: 'Redux', question: 'Что такое actions в Redux и как они работают?', difficulty: 'junior' },
      { category: 'Redux', question: 'Что такое reducers в Redux и как они работают?', difficulty: 'junior' },
      { category: 'Redux', question: 'Как работает хранилище (store) в Redux?', difficulty: 'middle' },
      { category: 'Redux', question: 'Что такое middleware в Redux и как его использовать?', difficulty: 'middle' },
      { category: 'Redux', question: 'Как интегрировать Redux с React?', difficulty: 'junior' },
      { category: 'Redux', question: 'Что такое Redux Thunk и для чего он используется?', difficulty: 'middle' },
      { category: 'Redux', question: 'Как обрабатывать асинхронные действия в Redux?', difficulty: 'middle' },
      { category: 'Redux', question: 'Что такое селекторы в Redux и как они помогают оптимизировать приложение?', difficulty: 'senior' },
      // CSS
      { category: 'CSS', question: 'Что такое каскадность в CSS и как она работает?', difficulty: 'junior' },
      { category: 'CSS', question: 'Объясните разницу между относительными и абсолютными единицами измерения в CSS.', difficulty: 'junior' },
      { category: 'CSS', question: 'Как работает flexbox и для чего он используется?', difficulty: 'junior' },
      { category: 'CSS', question: 'Что такое grid layout в CSS и как с ним работать?', difficulty: 'middle' },
      { category: 'CSS', question: 'Как создать адаптивный дизайн с помощью медиазапросов?', difficulty: 'junior' },
      { category: 'CSS', question: 'Что такое псевдоклассы и псевдоэлементы в CSS?', difficulty: 'junior' },
      { category: 'CSS', question: 'Как работает свойство z-index и что такое контекст наложения?', difficulty: 'middle' },
      { category: 'CSS', question: 'Что такое анимации в CSS и как их создавать?', difficulty: 'middle' },
      { category: 'CSS', question: 'Как работает свойство position и какие значения оно принимает?', difficulty: 'junior' },
      { category: 'CSS', question: 'Что такое препроцессоры CSS и какие преимущества они дают?', difficulty: 'middle' },
      // HTML
      { category: 'HTML', question: 'Что такое семантический HTML и почему он важен?', difficulty: 'junior' },
      { category: 'HTML', question: 'Какие новые элементы были добавлены в HTML5?', difficulty: 'junior' },
      { category: 'HTML', question: 'Что такое атрибуты data-* и как их использовать?', difficulty: 'junior' },
      { category: 'HTML', question: 'Как работает элемент canvas в HTML5?', difficulty: 'middle' },
      { category: 'HTML', question: 'Что такое веб-компоненты и как они работают?', difficulty: 'senior' },
      { category: 'HTML', question: 'Как создать форму в HTML и какие атрибуты важны для валидации?', difficulty: 'junior' },
      { category: 'HTML', question: 'Что такое атрибуты aria и как они помогают в доступности?', difficulty: 'middle' },
      { category: 'HTML', question: 'Как встроить видео и аудио в HTML5?', difficulty: 'junior' },
      { category: 'HTML', question: 'Что такое метатеги и как они влияют на SEO?', difficulty: 'middle' },
      { category: 'HTML', question: 'Как работает элемент iframe и какие у него ограничения?', difficulty: 'middle' },
      // DOM
      { category: 'DOM', question: 'Что такое DOM и как он связан с HTML?', difficulty: 'junior' },
      { category: 'DOM', question: 'Как получить доступ к элементам DOM с помощью JavaScript?', difficulty: 'junior' },
      { category: 'DOM', question: 'Что такое манипуляция DOM и какие методы для этого используются?', difficulty: 'junior' },
      { category: 'DOM', question: 'Как добавить или удалить элементы в DOM с помощью JavaScript?', difficulty: 'junior' },
      { category: 'DOM', question: 'Что такое делегирование событий и как оно работает?', difficulty: 'middle' },
      { category: 'DOM', question: 'Как работает механизм всплытия и перехвата событий в DOM?', difficulty: 'middle' },
      { category: 'DOM', question: 'Что такое Shadow DOM и для чего он используется?', difficulty: 'senior' },
      { category: 'DOM', question: 'Как измерить размеры и положение элементов в DOM?', difficulty: 'middle' },
      { category: 'DOM', question: 'Что такое MutationObserver и как его использовать?', difficulty: 'senior' },
      { category: 'DOM', question: 'Как оптимизировать работу с DOM для повышения производительности?', difficulty: 'senior' },
      // Node.js
      { category: 'Node.js', question: 'Что такое Node.js и какие задачи он решает?', difficulty: 'junior' },
      { category: 'Node.js', question: 'Как работает модель ввода-вывода в Node.js?', difficulty: 'middle' },
      { category: 'Node.js', question: 'Что такое Event Loop в Node.js и как он работает?', difficulty: 'middle' },
      { category: 'Node.js', question: 'Как управлять пакетами в Node.js с помощью npm?', difficulty: 'junior' },
      { category: 'Node.js', question: 'Что такое модули в Node.js и как они работают?', difficulty: 'junior' },
      { category: 'Node.js', question: 'Как создать HTTP-сервер с помощью Node.js?', difficulty: 'junior' },
      { category: 'Node.js', question: 'Что такое поток (stream) в Node.js и какие типы потоков существуют?', difficulty: 'middle' },
      { category: 'Node.js', question: 'Как обрабатывать ошибки в Node.js?', difficulty: 'junior' },
      { category: 'Node.js', question: 'Что такое middleware в Express.js и как его использовать?', difficulty: 'middle' },
      { category: 'Node.js', question: 'Как работать с базами данных в Node.js?', difficulty: 'middle' },
      // Web Development
      { category: 'Web Development', question: 'Что такое REST и какие принципы он включает?', difficulty: 'middle' },
      { category: 'Web Development', question: 'Объясните разницу между HTTP и HTTPS.', difficulty: 'junior' },
      { category: 'Web Development', question: 'Что такое CORS и как с ним работать?', difficulty: 'middle' },
      { category: 'Web Development', question: 'Как работает механизм кеширования в браузере?', difficulty: 'middle' },
      { category: 'Web Development', question: 'Что такое Progressive Web App (PWA) и какие преимущества он дает?', difficulty: 'senior' },
      { category: 'Web Development', question: 'Как работает Service Worker и для чего он используется?', difficulty: 'senior' },
      { category: 'Web Development', question: 'Что такое WebSocket и как он работает?', difficulty: 'middle' },
      { category: 'Web Development', question: 'Как обеспечить безопасность веб-приложения?', difficulty: 'senior' },
      { category: 'Web Development', question: 'Что такое Content Security Policy (CSP) и как его настроить?', difficulty: 'senior' },
      { category: 'Web Development', question: 'Как работает механизм аутентификации и авторизации в веб-приложениях?', difficulty: 'middle' },
    ];

    console.log('Добавляем вопросы...');
    for (const question of popularQuestions) {
      await manager.addQuestion('frontend', question.category, question);
    }
    console.log('\n✅ Все популярные вопросы были успешно добавлены!');

    // Показываем статистику
    console.log('\n📊 Статистика Frontend вопросов:');
    const frontendStats = await manager.getQuestionStats('frontend');
    frontendStats.forEach(stat => {
      console.log(`${stat.emoji} ${stat.category}: ${stat.total_questions} вопросов (J: ${stat.junior_count}, M: ${stat.middle_count}, S: ${stat.senior_count})`);
    });

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    manager.close();
  }
}

async function addSeniorQuestions() {
  const manager = new QuestionManager();

  try {
    const seniorCategories = [
      { name: 'SSR', emoji: '⚙️', description: 'Вопросы по Server-Side Rendering.' },
      { name: 'Next.js', emoji: '넥', description: 'Вопросы по фреймворку Next.js.' }
    ];

    console.log('Добавляем Senior категории...');
    for (const category of seniorCategories) {
      try {
        await manager.addCategory('frontend', category);
      } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) {
          console.log(`❕ Категория "${category.name}" уже существует.`);
        } else {
          throw error;
        }
      }
    }
    console.log('✅ Senior категории успешно добавлены или уже существуют.');

    const seniorQuestions = [
      // JavaScript
      { category: 'JavaScript', question: 'Как работает прототипное наследование в JavaScript?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Что такое замыкания и как они используются?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Объясните механизм работы Event Loop в JavaScript.', difficulty: 'senior' },
      { category: 'JavaScript', question: 'В чем разница между `null` и `undefined`?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Что такое hoisting и как оно влияет на объявление переменных и функций?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Как работает контекст выполнения (`this`) в JavaScript?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Что такое промисы и как они помогают в асинхронном программировании?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Объясните разницу между методами `call`, `apply` и `bind`.', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Что такое IIFE (Immediately Invoked Function Expression) и для чего оно используется?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Как работает механизм всплытия (event bubbling) и погружения (event capturing) событий?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Что такое дебаунсинг (debouncing) и троттлинг (throttling), и как они реализуются?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Объясните разницу между глубоким и поверхностным копированием объектов.', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Что такое мемоизация и как она помогает в оптимизации производительности?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Как работает `setTimeout` и `setInterval`, и какие есть подводные камни при их использовании?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Что такое генераторы и итераторы в JavaScript, и как они используются?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Объясните разницу между `==` и `===` в JavaScript.', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Как работает механизм сборки мусора (garbage collection) в JavaScript?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Что такое модули в JavaScript и какие есть способы их импорта и экспорта?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Как реализовать наследование в JavaScript с использованием классов (`class`)?', difficulty: 'senior' },
      { category: 'JavaScript', question: 'Что такое `Symbol` и для чего он используется в JavaScript?', difficulty: 'senior' },

      // Server-Side Rendering (SSR)
      { category: 'SSR', question: 'Что такое Server-Side Rendering и какие преимущества он предоставляет?', difficulty: 'senior' },
      { category: 'SSR', question: 'В чем разница между SSR и Client-Side Rendering (CSR)?', difficulty: 'senior' },
      { category: 'SSR', question: 'Как SSR влияет на SEO и производительность веб-приложений?', difficulty: 'senior' },
      { category: 'SSR', question: 'Какие основные шаги необходимо выполнить для реализации SSR в приложении?', difficulty: 'senior' },
      { category: 'SSR', question: 'Как обрабатывать состояние приложения при использовании SSR?', difficulty: 'senior' },
      { category: 'SSR', question: 'Какие инструменты и фреймворки поддерживают SSR в JavaScript?', difficulty: 'senior' },
      { category: 'SSR', question: 'Как обеспечить безопасность данных при использовании SSR?', difficulty: 'senior' },
      { category: 'SSR', question: 'Какие сложности могут возникнуть при внедрении SSR в существующее приложение?', difficulty: 'senior' },
      { category: 'SSR', question: 'Как кэширование влияет на производительность SSR-приложений?', difficulty: 'senior' },
      { category: 'SSR', question: 'Какие методы оптимизации можно применить для улучшения производительности SSR?', difficulty: 'senior' },

      // Next.js
      { category: 'Next.js', question: 'Что такое Next.js и какие основные возможности он предоставляет?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Как работает файловая система маршрутизации (file-system routing) в Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Что такое `getStaticProps` и `getServerSideProps` в Next.js, и в чем их различия?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Как реализовать динамические маршруты в Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Что такое `getStaticPaths` и когда он используется?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Как работает оптимизация изображений в Next.js с помощью компонента `next/image`?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Какие преимущества предоставляет автоматическая кодовая разделка (code splitting) в Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Как настроить пользовательский сервер в Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Что такое API Routes в Next.js и как их использовать?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Как реализовать аутентификацию в приложении на Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Какие методы кэширования поддерживает Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Как настроить интернационализацию (i18n) в Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Что такое Middleware в Next.js и как его использовать?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Как интегрировать CSS и Sass в проект на Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Какие методы тестирования рекомендуются для приложений на Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Как обеспечить безопасность приложения на Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Какие инструменты мониторинга и логирования можно использовать с Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Как реализовать PWA (Progressive Web App) с помощью Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Какие стратегии развертывания доступны для приложений на Next.js?', difficulty: 'senior' },
      { category: 'Next.js', question: 'Как обновлять и поддерживать приложение на Next.js в долгосрочной перспективе?', difficulty: 'senior' }
    ];

    console.log('Добавляем Senior вопросы...');
    for (const question of seniorQuestions) {
      await manager.addQuestion('frontend', question.category, question);
    }
    console.log('\n✅ Все Senior вопросы были успешно добавлены!');

    console.log('\n📊 Статистика Frontend вопросов:');
    const frontendStats = await manager.getQuestionStats('frontend');
    frontendStats.forEach(stat => {
      console.log(`${stat.emoji} ${stat.category}: ${stat.total_questions} вопросов (J: ${stat.junior_count}, M: ${stat.middle_count}, S: ${stat.senior_count})`);
    });

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    manager.close();
  }
}

async function addAnalyticsQuestions() {
  const manager = new QuestionManager();

  try {
    const analyticsCategories = [
      { name: 'Требования', emoji: '📋', description: 'Вопросы о сборе, анализе и управлении требованиями.' },
      { name: 'Моделирование и UML', emoji: '📊', description: 'Вопросы по моделированию процессов и использованию UML.' },
      { name: 'Архитектура и Проектирование', emoji: '🏗️', description: 'Вопросы о проектировании систем и архитектурных паттернах.' },
      { name: 'Базы данных и SQL', emoji: '🗄️', description: 'Вопросы по работе с базами данных и языку SQL.' },
      { name: 'Процессы и Методологии', emoji: '🔄', description: 'Вопросы о методологиях разработки и управлении процессами.' },
      { name: 'Коммуникации и Soft Skills', emoji: '💬', description: 'Вопросы о взаимодействии с командой и стейкхолдерами.' },
      { name: 'Тестирование', emoji: '🧪', description: 'Вопросы о роли аналитика в процессе тестирования.' },
      { name: 'Риски', emoji: 'ρί', description: 'Вопросы об управлении рисками.' }
    ];

    console.log('Добавляем категории для системной аналитики...');
    for (const category of analyticsCategories) {
      try {
        await manager.addCategory('analytics', category);
      } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) {
          console.log(`❕ Категория "${category.name}" уже существует.`);
        } else {
          throw error;
        }
      }
    }
    console.log('✅ Категории для системной аналитики успешно добавлены или уже существуют.');

    const analyticsQuestions = [
        // Требования - 10
        { category: 'Требования', question: 'Какие методы вы используете для сбора требований?', difficulty: 'junior' },
        { category: 'Требования', question: 'Как вы проверяете, что требования полны и непротиворечивы?', difficulty: 'middle' },
        { category: 'Требования', question: 'Опишите разницу между функциональными и нефункциональными требованиями. Приведите примеры.', difficulty: 'junior' },
        { category: 'Требования', question: 'Что такое User Story и каковы критерии хорошей User Story (INVEST)?', difficulty: 'middle' },
        { category: 'Требования', question: 'Как вы управляете изменениями требований в ходе проекта?', difficulty: 'middle' },
        { category: 'Требования', question: 'Что такое трассируемость требований и почему она важна?', difficulty: 'senior' },
        { category: 'Требования', question: 'Как вы приоритизируете требования? Какие техники используете (MoSCoW, Kano Model и т.д.)?', difficulty: 'middle' },
        { category: 'Требования', question: 'Что такое business case и какова его структура?', difficulty: 'middle' },
        { category: 'Требования', question: 'Расскажите о своем опыте написания спецификаций требований (SRS).', difficulty: 'middle' },
        { category: 'Требования', question: 'Как вы выявляете скрытые или неявные требования?', difficulty: 'senior' },

        // Моделирование и UML - 10
        { category: 'Моделирование и UML', question: 'Что такое UML и как вы его используете в работе?', difficulty: 'junior' },
        { category: 'Моделирование и UML', question: 'Какие диаграммы UML вы используете чаще всего и почему?', difficulty: 'middle' },
        { category: 'Моделирование и UML', question: 'Опишите разницу между диаграммой последовательности (Sequence Diagram) и диаграммой состояний (State Machine Diagram).', difficulty: 'middle' },
        { category: 'Моделирование и UML', question: 'Что такое BPMN и чем он отличается от UML?', difficulty: 'middle' },
        { category: 'Моделирование и UML', question: 'Как вы используете диаграммы классов в системном анализе?', difficulty: 'middle' },
        { category: 'Моделирование и UML', question: 'Опишите, что такое Use Case диаграмма и какие элементы она включает.', difficulty: 'junior' },
        { category: 'Моделирование и UML', question: 'Как смоделировать бизнес-процесс "как есть" (AS-IS) и "как будет" (TO-BE)?', difficulty: 'middle' },
        { category: 'Моделирование и UML', question: 'Что такое ER-диаграмма и для чего она используется?', difficulty: 'middle' },
        { category: 'Моделирование и UML', question: 'Какие инструменты вы используете для визуализации бизнес-процессов?', difficulty: 'junior' },
        { category: 'Моделирование и UML', question: 'Что такое диаграмма деятельности (Activity Diagram) и в каких случаях ее стоит применять?', difficulty: 'middle' },

        // Архитектура и Проектирование - 10
        { category: 'Архитектура и Проектирование', question: 'Что такое микросервисная архитектура? Назовите ее плюсы и минусы.', difficulty: 'middle' },
        { category: 'Архитектура и Проектирование', question: 'Чем отличается монолитная архитектура от микросервисной?', difficulty: 'middle' },
        { category: 'Архитектура и Проектирование', question: 'Что такое REST API? Назовите его основные принципы.', difficulty: 'middle' },
        { category: 'Архитектура и Проектирование', question: 'Что такое SOAP и чем он отличается от REST?', difficulty: 'senior' },
        { category: 'Архитектура и Проектирование', question: 'Какие паттерны проектирования вы знаете?', difficulty: 'senior' },
        { category: 'Архитектура и Проектирование', question: 'Как вы описываете интеграцию между системами?', difficulty: 'middle' },
        { category: 'Архитектура и Проектирование', question: 'Что такое API Gateway и зачем он нужен?', difficulty: 'senior' },
        { category: 'Архитектура и Проектирование', question: 'Что такое idempotency (идемпотентность) в контексте API?', difficulty: 'senior' },
        { category: 'Архитектура и Проектирование', question: 'Как вы подходите к проектированию пользовательского интерфейса (UI/UX)?', difficulty: 'middle' },
        { category: 'Архитектура и Проектирование', question: 'Что такое SOA (Service-Oriented Architecture)?', difficulty: 'senior' },

        // Базы данных и SQL - 10
        { category: 'Базы данных и SQL', question: 'Каковы ваши навыки работы с SQL? Напишите запрос для выборки данных из двух связанных таблиц.', difficulty: 'middle' },
        { category: 'Базы данных и SQL', question: 'Чем отличаются SQL и NoSQL базы данных?', difficulty: 'middle' },
        { category: 'Базы данных и SQL', question: 'Что такое нормализация баз данных? Опишите первые три нормальные формы.', difficulty: 'middle' },
        { category: 'Базы данных и SQL', question: 'Какие типы JOIN вы знаете в SQL?', difficulty: 'junior' },
        { category: 'Базы данных и SQL', question: 'Что такое индексы в базах данных и зачем они нужны?', difficulty: 'middle' },
        { category: 'Базы данных и SQL', question: 'Что такое транзакция в базе данных? Какими свойствами (ACID) она обладает?', difficulty: 'senior' },
        { category: 'Базы данных и SQL', question: 'Что такое хранимые процедуры и триггеры?', difficulty: 'middle' },
        { category: 'Базы данных и SQL', question: 'Как вы проектируете структуру базы данных для нового приложения?', difficulty: 'senior' },
        { category: 'Базы данных и SQL', question: 'Что такое DDL, DML, DCL и TCL в SQL?', difficulty: 'middle' },
        { category: 'Базы данных и SQL', question: 'Как работать с данными в формате JSON в реляционной БД?', difficulty: 'senior' },

        // Процессы и Методологии - 10
        { category: 'Процессы и Методологии', question: 'Расскажите о своем опыте работы с Agile-методологиями (Scrum, Kanban).', difficulty: 'middle' },
        { category: 'Процессы и Методологии', question: 'В чем ключевые различия между Scrum и Kanban?', difficulty: 'middle' },
        { category: 'Процессы и Методологии', question: 'Какова роль системного аналитика в Scrum-команде?', difficulty: 'middle' },
        { category: 'Процессы и Методологии', question: 'Что такое Waterfall модель и в каких случаях она может быть предпочтительнее Agile?', difficulty: 'middle' },
        { category: 'Процессы и Методологии', question: 'Что такое Definition of Done (DoD) и Definition of Ready (DoR)?', difficulty: 'middle' },
        { category: 'Процессы и Методологии', question: 'Какие артефакты используются в Scrum?', difficulty: 'junior' },
        { category: 'Процессы и Методологии', question: 'Что такое MVP (Minimum Viable Product) и как аналитик участвует в его определении?', difficulty: 'middle' },
        { category: 'Процессы и Методологии', question: 'Что такое DevOps и как он связан с работой аналитика?', difficulty: 'senior' },
        { category: 'Процессы и Методологии', question: 'Что такое RUP (Rational Unified Process)?', difficulty: 'senior' },
        { category: 'Процессы и Методологии', question: 'Как вы планируете и расставляете приоритеты в своей работе?', difficulty: 'junior' },

        // Коммуникации и Soft Skills - 8
        { category: 'Коммуникации и Soft Skills', question: 'Как вы решаете конфликты требований между заинтересованными сторонами?', difficulty: 'middle' },
        { category: 'Коммуникации и Soft Skills', question: 'Какая задача за последнее время была самой сложной? Что в ней было сложного?', difficulty: 'middle' },
        { category: 'Коммуникации и Soft Skills', question: 'Как вы работаете с различными командами в проекте (разработчики, тестировщики, менеджеры)?', difficulty: 'junior' },
        { category: 'Коммуникации и Soft Skills', question: 'Как вы проводите презентацию требований для технической команды и для бизнеса?', difficulty: 'middle' },
        { category: 'Коммуникации и Soft Skills', question: 'Как вы обеспечиваете качество документации требований?', difficulty: 'middle' },
        { category: 'Коммуникации и Soft Skills', question: 'Приведите пример, когда вам пришлось убедить стейкхолдера изменить свое мнение.', difficulty: 'senior' },
        { category: 'Коммуникации и Soft Skills', question: 'Почему вы хотите работать системным аналитиком?', difficulty: 'junior' },
        { category: 'Коммуникации и Soft Skills', question: 'Как вы оцениваете успешность завершенного проекта?', difficulty: 'senior' },

        // Тестирование - 4
        { category: 'Тестирование', question: 'Какова роль аналитика в процессе тестирования?', difficulty: 'middle' },
        { category: 'Тестирование', question: 'Что такое UAT (User Acceptance Testing) и кто в нем участвует?', difficulty: 'middle' },
        { category: 'Тестирование', question: 'Как вы пишете тест-кейсы на основе требований?', difficulty: 'middle' },
        { category: 'Тестирование', question: 'Какие виды тестирования вы знаете?', difficulty: 'junior' },

        // Риски - 3
        { category: 'Риски', question: 'Как вы подходите к анализу рисков в проекте?', difficulty: 'middle' },
        { category: 'Риски', question: 'Приведите пример технического риска и бизнес-риска в проекте.', difficulty: 'middle' },
        { category: 'Риски', question: 'Как вы оцениваете и управляете рисками проекта?', difficulty: 'senior' }
    ];

    console.log('Добавляем вопросы по системной аналитике...');
    for (const question of analyticsQuestions) {
        await manager.addQuestion('analytics', question.category, question);
    }
    console.log('\n✅ Все вопросы по системной аналитике были успешно добавлены!');

    console.log('\n📊 Статистика Analytics вопросов:');
    const analyticsStats = await manager.getQuestionStats('analytics');
    analyticsStats.forEach(stat => {
        console.log(`${stat.emoji} ${stat.category}: ${stat.total_questions} вопросов (J: ${stat.junior_count}, M: ${stat.middle_count}, S: ${stat.senior_count})`);
    });

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    manager.close();
  }
}


// Запуск если файл вызван напрямую
if (import.meta.url === `file://${process.argv[1]}`) {
  // addPopularQuestions();
  // addSeniorQuestions();
  addAnalyticsQuestions();
}

export default QuestionManager;
