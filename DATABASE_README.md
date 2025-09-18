# База данных для Learning Bot

## Структура проекта

```
learning-bot/
├── database/
│   ├── init.js                    # Инициализация баз данных
│   ├── seed.js                    # Заполнение БД начальными данными
│   ├── add_questions.js           # Инструменты для добавления вопросов
│   ├── frontend_questions_data.js # Данные фронтенд вопросов
│   ├── analytics_questions_data.js # Данные аналитических вопросов
│   ├── frontend_questions.db      # БД фронтенд вопросов (SQLite)
│   ├── analytics_questions.db     # БД аналитических вопросов (SQLite)
│   └── users.db                   # БД пользователей (SQLite)
├── src/
│   ├── bot.js                     # Основной файл бота (обновлен)
│   ├── questionDatabase.js        # Класс для работы с вопросами
│   ├── newUserDatabase.js         # Новый класс для работы с пользователями
│   └── ...
└── data/
    └── users.json                 # Старый файл пользователей (не используется)
```

## Основные изменения

### ✅ Что было сделано:

1. **Создана структура баз данных:**
   - `frontend_questions.db` - 47+ вопросов по фронтенд разработке
   - `analytics_questions.db` - 50+ вопросов по системной аналитике  
   - `users.db` - профили пользователей и статистика

2. **Расширена база вопросов:**
   - **Frontend:** HTML, CSS, JavaScript, React, TypeScript, Vue.js, Angular, Performance, Testing, Tools, Security, Accessibility
   - **Analytics:** Требования, UML, Архитектура, БД, Методологии, Интеграция, Тестирование, Процессы, Моделирование, Безопасность, Производительность, Документация

3. **Обновлен код бота:**
   - Асинхронная работа с базами данных
   - Улучшенная обработка ошибок
   - Новые классы `QuestionDatabase` и `UserDatabase`

## Использование

### Запуск бота

```bash
# Установить зависимости (если еще не установлены)
npm install sqlite3

# Заполнить базы данных
node database/seed.js

# Запустить бота
node src/bot.js
```

### Добавление новых вопросов

```javascript
import QuestionManager from './database/add_questions.js';

const manager = new QuestionManager();

// Добавить новый вопрос
await manager.addQuestion('frontend', 'JavaScript', {
  question: 'Что такое замыкания?',
  answer: 'Замыкания - это...',
  difficulty: 'middle',
  tags: ['closures', 'scope']
});

// Добавить новую категорию
await manager.addCategory('frontend', {
  name: 'Node.js',
  emoji: '🟢',
  description: 'Серверный JavaScript'
});
```

### Работа с базой данных

```javascript
import QuestionDatabase from './src/questionDatabase.js';

const questionDB = new QuestionDatabase();

// Получить случайный вопрос
const question = await questionDB.getRandomQuestion('frontend');

// Получить вопросы по сложности
const questions = await questionDB.getQuestionsByDifficulty('senior', 'frontend');

// Поиск вопросов
const results = await questionDB.searchQuestions('React hooks', 'frontend');
```

## Статистика баз данных

### Frontend вопросы (47 вопросов):
- ⚡ **JavaScript**: 8 вопросов (2 junior, 4 middle, 2 senior)
- ⚛️ **React**: 8 вопросов (1 junior, 4 middle, 3 senior)
- 🎨 **CSS**: 5 вопросов (2 junior, 2 middle, 1 senior)
- 📝 **HTML**: 5 вопросов (3 junior, 1 middle, 1 senior)
- 📘 **TypeScript**: 5 вопросов (1 junior, 2 middle, 2 senior)
- 🚀 **Performance**: 4 вопроса (0 junior, 2 middle, 2 senior)
- ♿ **Accessibility**: 3 вопроса (1 junior, 2 middle, 0 senior)
- 🔒 **Security**: 3 вопроса (0 junior, 2 middle, 1 senior)
- 🧪 **Testing**: 3 вопроса (0 junior, 3 middle, 0 senior)
- 🛠️ **Tools**: 3 вопроса (2 junior, 1 middle, 0 senior)

### Analytics вопросы (50 вопросов):
- 📊 **UML**: 5 вопросов (1 junior, 3 middle, 1 senior)
- 🏗️ **Архитектура**: 5 вопросов (0 junior, 3 middle, 2 senior)
- 🗄️ **Базы данных**: 5 вопросов (1 junior, 4 middle, 0 senior)
- 🔗 **Интеграция**: 5 вопросов (0 junior, 4 middle, 1 senior)
- ⚡ **Методологии**: 5 вопросов (3 junior, 2 middle, 0 senior)
- 🧪 **Тестирование**: 5 вопросов (0 junior, 4 middle, 1 senior)
- 📋 **Требования**: 5 вопросов (2 junior, 2 middle, 1 senior)
- 🔄 **Процессы**: 4 вопроса (0 junior, 3 middle, 1 senior)
- 🔒 **Безопасность**: 3 вопроса (0 junior, 2 middle, 1 senior)
- 📈 **Моделирование**: 3 вопроса (0 junior, 1 middle, 2 senior)
- 🚀 **Производительность**: 3 вопроса (0 junior, 2 middle, 1 senior)
- 📝 **Документация**: 2 вопроса (0 junior, 1 middle, 1 senior)

## Преимущества новой структуры

1. **Масштабируемость**: Легко добавлять новые вопросы и категории
2. **Производительность**: Быстрые запросы к базе данных
3. **Гибкость**: Поиск по тегам, фильтрация по сложности
4. **Аналитика**: Детальная статистика пользователей
5. **Надежность**: Транзакционность и целостность данных

## Команды для разработчиков

```bash
# Пересоздать базы данных
node database/seed.js

# Добавить новые вопросы
node database/add_questions.js

# Проверить структуру БД
sqlite3 database/frontend_questions.db ".schema"

# Посмотреть статистику
sqlite3 database/frontend_questions.db "SELECT c.name, COUNT(q.id) FROM categories c LEFT JOIN questions q ON c.id = q.category_id GROUP BY c.name;"
```

## Миграция данных

Старые данные из `data/users.json` можно мигрировать в новую базу данных:

```javascript
// Пример миграции пользователей
import fs from 'fs';
import UserDatabase from './src/newUserDatabase.js';

const oldUsers = JSON.parse(fs.readFileSync('data/users.json', 'utf8'));
const userDB = new UserDatabase();

for (const [telegramId, userData] of Object.entries(oldUsers)) {
  await userDB.getUser(parseInt(telegramId), {
    first_name: userData.firstName,
    last_name: userData.lastName,
    username: userData.username
  });
}
```

## Бэкап и восстановление

```bash
# Создать бэкап
cp database/*.db backup/

# Восстановить из бэкапа
cp backup/*.db database/

# Экспорт в SQL
sqlite3 database/frontend_questions.db .dump > frontend_backup.sql

# Импорт из SQL
sqlite3 database/frontend_questions.db < frontend_backup.sql
```
