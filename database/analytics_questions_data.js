// Расширенная база вопросов для системных аналитиков

export const analyticsCategories = [
  { name: 'Требования', emoji: '📋', description: 'Сбор и анализ требований' },
  { name: 'UML', emoji: '📊', description: 'Диаграммы и моделирование' },
  { name: 'Архитектура', emoji: '🏗️', description: 'Архитектура систем и решений' },
  { name: 'Базы данных', emoji: '🗄️', description: 'Проектирование и работа с БД' },
  { name: 'Методологии', emoji: '⚡', description: 'Agile, Scrum, Kanban' },
  { name: 'Интеграция', emoji: '🔗', description: 'API, интеграционные решения' },
  { name: 'Тестирование', emoji: '🧪', description: 'Стратегии тестирования' },
  { name: 'Процессы', emoji: '🔄', description: 'Бизнес-процессы и их оптимизация' },
  { name: 'Моделирование', emoji: '📈', description: 'Моделирование данных и процессов' },
  { name: 'Безопасность', emoji: '🔒', description: 'Информационная безопасность' },
  { name: 'Производительность', emoji: '🚀', description: 'Производительность и масштабируемость' },
  { name: 'Документация', emoji: '📝', description: 'Техническая документация' }
];

export const analyticsQuestions = [
  // Требования
  {
    category: 'Требования',
    question: 'Что такое функциональные и нефункциональные требования? Приведите примеры.',
    difficulty: 'junior',
    tags: ['requirements', 'functional', 'non-functional'],
    answer: 'Функциональные требования описывают что система должна делать (авторизация пользователя). Нефункциональные - как система должна работать (производительность, безопасность).'
  },
  {
    category: 'Требования',
    question: 'Что такое User Story и как правильно их писать?',
    difficulty: 'junior',
    tags: ['user-story', 'agile'],
    answer: 'User Story описывает функциональность с точки зрения пользователя: "Как [роль], я хочу [цель], чтобы [причина]". Должна быть независимой, договорной, ценной, оцениваемой, маленькой, тестируемой.'
  },
  {
    category: 'Требования',
    question: 'Какие техники сбора требований вы знаете?',
    difficulty: 'middle',
    tags: ['requirements-gathering', 'techniques'],
    answer: 'Интервью, анкетирование, наблюдение, мозговой штурм, прототипирование, анализ документов, focus groups, JAD сессии.'
  },
  {
    category: 'Требования',
    question: 'Что такое MoSCoW приоритизация?',
    difficulty: 'middle',
    tags: ['moscow', 'prioritization'],
    answer: 'Метод приоритизации требований: Must have (обязательно), Should have (желательно), Could have (возможно), Won\'t have (не будет в данной версии).'
  },
  {
    category: 'Требования',
    question: 'Как управлять изменениями в требованиях?',
    difficulty: 'senior',
    tags: ['change-management', 'requirements'],
    answer: 'Процесс включает: оценку влияния изменений, согласование с заинтересованными сторонами, документирование, обновление планов и тестов, коммуникацию команде.'
  },

  // UML
  {
    category: 'UML',
    question: 'Какие типы UML диаграмм вы знаете?',
    difficulty: 'middle',
    tags: ['uml', 'diagrams'],
    answer: 'Структурные: классов, объектов, компонентов, развертывания. Поведенческие: use case, последовательности, деятельности, состояний, коммуникации.'
  },
  {
    category: 'UML',
    question: 'Когда использовать диаграмму последовательности?',
    difficulty: 'middle',
    tags: ['sequence-diagram', 'interactions'],
    answer: 'Для моделирования взаимодействий между объектами во времени, показа порядка сообщений и жизненного цикла объектов.'
  },
  {
    category: 'UML',
    question: 'В чем разница между диаграммой классов и ER-диаграммой?',
    difficulty: 'middle',
    tags: ['class-diagram', 'er-diagram'],
    answer: 'Диаграмма классов показывает структуру ОО системы с методами и атрибутами. ER-диаграмма фокусируется на данных и их связях в БД.'
  },
  {
    category: 'UML',
    question: 'Что показывает диаграмма use case?',
    difficulty: 'junior',
    tags: ['use-case', 'actors'],
    answer: 'Функциональные требования системы через взаимодействие актеров (пользователей) со случаями использования (функциями).'
  },
  {
    category: 'UML',
    question: 'Как моделировать состояния объекта в UML?',
    difficulty: 'senior',
    tags: ['state-diagram', 'object-states'],
    answer: 'Диаграмма состояний показывает возможные состояния объекта и переходы между ними в ответ на события.'
  },

  // Архитектура
  {
    category: 'Архитектура',
    question: 'Что такое микросервисная архитектура? Преимущества и недостатки.',
    difficulty: 'middle',
    tags: ['microservices', 'architecture'],
    answer: 'Архитектурный подход, где приложение состоит из независимых сервисов. Плюсы: масштабируемость, технологическое разнообразие. Минусы: сложность интеграции, сетевые задержки.'
  },
  {
    category: 'Архитектура',
    question: 'Что такое SOLID принципы?',
    difficulty: 'senior',
    tags: ['solid', 'design-principles'],
    answer: 'S-Single Responsibility, O-Open/Closed, L-Liskov Substitution, I-Interface Segregation, D-Dependency Inversion. Принципы проектирования для создания поддерживаемого кода.'
  },
  {
    category: 'Архитектура',
    question: 'Объясните паттерн MVC',
    difficulty: 'middle',
    tags: ['mvc', 'patterns'],
    answer: 'Model-View-Controller разделяет приложение на три компонента: данные (Model), представление (View), логику управления (Controller).'
  },
  {
    category: 'Архитектура',
    question: 'Что такое SOA (Service-Oriented Architecture)?',
    difficulty: 'senior',
    tags: ['soa', 'services'],
    answer: 'Архитектурный подход, где функциональность представлена как набор взаимодействующих сервисов с четко определенными интерфейсами.'
  },
  {
    category: 'Архитектура',
    question: 'В чем разница между монолитной и распределенной архитектурой?',
    difficulty: 'middle',
    tags: ['monolithic', 'distributed'],
    answer: 'Монолитная - единое приложение, легко разрабатывать и тестировать. Распределенная - компоненты на разных серверах, лучше масштабируется.'
  },

  // Базы данных
  {
    category: 'Базы данных',
    question: 'В чем разница между SQL и NoSQL базами данных?',
    difficulty: 'middle',
    tags: ['sql', 'nosql', 'databases'],
    answer: 'SQL - реляционные БД со строгой схемой и ACID. NoSQL - гибкая схема, горизонтальное масштабирование, подходят для больших данных.'
  },
  {
    category: 'Базы данных',
    question: 'Что такое нормализация базы данных?',
    difficulty: 'middle',
    tags: ['normalization', 'database-design'],
    answer: 'Процесс организации данных для минимизации избыточности. Включает 1NF, 2NF, 3NF формы для устранения аномалий обновления.'
  },
  {
    category: 'Базы данных',
    question: 'Объясните ACID свойства транзакций',
    difficulty: 'middle',
    tags: ['acid', 'transactions'],
    answer: 'Atomicity (атомарность), Consistency (согласованность), Isolation (изоляция), Durability (долговечность) - гарантии надежности транзакций.'
  },
  {
    category: 'Базы данных',
    question: 'Что такое индексы в базе данных?',
    difficulty: 'junior',
    tags: ['indexes', 'performance'],
    answer: 'Структуры данных для ускорения поиска записей. Ускоряют SELECT, но замедляют INSERT/UPDATE/DELETE.'
  },
  {
    category: 'Базы данных',
    question: 'Какие типы NoSQL баз данных вы знаете?',
    difficulty: 'middle',
    tags: ['nosql-types', 'document', 'key-value'],
    answer: 'Документо-ориентированные (MongoDB), ключ-значение (Redis), колоночные (Cassandra), графовые (Neo4j).'
  },

  // Методологии
  {
    category: 'Методологии',
    question: 'Что такое Agile? Основные принципы.',
    difficulty: 'junior',
    tags: ['agile', 'principles'],
    answer: 'Гибкая методология разработки. Принципы: люди важнее процессов, работающий продукт важнее документации, сотрудничество важнее контрактов, готовность к изменениям.'
  },
  {
    category: 'Методологии',
    question: 'В чем разница между Scrum и Kanban?',
    difficulty: 'junior',
    tags: ['scrum', 'kanban'],
    answer: 'Scrum - итеративная разработка спринтами с фиксированными ролями. Kanban - непрерывный поток с ограничением WIP и визуализацией.'
  },
  {
    category: 'Методологии',
    question: 'Что такое Definition of Done?',
    difficulty: 'middle',
    tags: ['definition-of-done', 'scrum'],
    answer: 'Общее понимание команды о том, когда работа считается завершенной. Включает критерии качества, тестирования, документирования.'
  },
  {
    category: 'Методологии',
    question: 'Объясните церемонии Scrum',
    difficulty: 'middle',
    tags: ['scrum-ceremonies', 'sprint'],
    answer: 'Sprint Planning, Daily Standup, Sprint Review, Sprint Retrospective. Каждая имеет свою цель и временные рамки.'
  },
  {
    category: 'Методологии',
    question: 'Что такое Waterfall модель разработки?',
    difficulty: 'junior',
    tags: ['waterfall', 'sequential'],
    answer: 'Последовательная модель: анализ → дизайн → реализация → тестирование → внедрение → поддержка. Подходит для проектов с четкими требованиями.'
  },

  // Интеграция
  {
    category: 'Интеграция',
    question: 'Что такое REST API? Принципы REST.',
    difficulty: 'middle',
    tags: ['rest', 'api'],
    answer: 'Архитектурный стиль для веб-сервисов. Принципы: stateless, единообразный интерфейс, кэширование, слоистая система, код по требованию.'
  },
  {
    category: 'Интеграция',
    question: 'В чем разница между REST и SOAP?',
    difficulty: 'middle',
    tags: ['rest', 'soap', 'web-services'],
    answer: 'REST - архитектурный стиль, легкий, использует HTTP методы. SOAP - протокол, более тяжелый, строгие стандарты, лучше для enterprise.'
  },
  {
    category: 'Интеграция',
    question: 'Что такое API Gateway?',
    difficulty: 'middle',
    tags: ['api-gateway', 'microservices'],
    answer: 'Единая точка входа для всех клиентских запросов к микросервисам. Обеспечивает маршрутизацию, аутентификацию, мониторинг, кэширование.'
  },
  {
    category: 'Интеграция',
    question: 'Какие паттерны интеграции систем вы знаете?',
    difficulty: 'senior',
    tags: ['integration-patterns', 'eip'],
    answer: 'Message Router, Content Filter, Message Translator, Publish-Subscribe, Request-Reply, Scatter-Gather, Aggregator.'
  },
  {
    category: 'Интеграция',
    question: 'Что такое GraphQL и его преимущества?',
    difficulty: 'middle',
    tags: ['graphql', 'query-language'],
    answer: 'Язык запросов для API. Преимущества: один endpoint, точные запросы данных, строгая типизация, интроспекция.'
  },

  // Тестирование
  {
    category: 'Тестирование',
    question: 'Какие виды тестирования вы знаете?',
    difficulty: 'middle',
    tags: ['testing-types', 'qa'],
    answer: 'Функциональное, нефункциональное, модульное, интеграционное, системное, приемочное, регрессионное, дымовое тестирование.'
  },
  {
    category: 'Тестирование',
    question: 'Что такое пирамида тестирования?',
    difficulty: 'middle',
    tags: ['test-pyramid', 'strategy'],
    answer: 'Стратегия тестирования: много unit тестов (быстрые, дешевые), меньше integration тестов, минимум UI тестов (медленные, дорогие).'
  },
  {
    category: 'Тестирование',
    question: 'В чем разница между верификацией и валидацией?',
    difficulty: 'middle',
    tags: ['verification', 'validation'],
    answer: 'Верификация - "делаем ли мы продукт правильно?". Валидация - "делаем ли мы правильный продукт?".'
  },
  {
    category: 'Тестирование',
    question: 'Что такое Test-Driven Development (TDD)?',
    difficulty: 'middle',
    tags: ['tdd', 'development-process'],
    answer: 'Подход разработки: Red (пишем failing тест) → Green (пишем минимальный код) → Refactor (улучшаем код).'
  },
  {
    category: 'Тестирование',
    question: 'Какие техники тест-дизайна вы знаете?',
    difficulty: 'senior',
    tags: ['test-design', 'techniques'],
    answer: 'Эквивалентное разбиение, граничные значения, таблицы решений, попарное тестирование, причинно-следственные диаграммы.'
  },

  // Процессы
  {
    category: 'Процессы',
    question: 'Что такое DevOps? Основные практики.',
    difficulty: 'middle',
    tags: ['devops', 'practices'],
    answer: 'Культура сотрудничества разработки и операций. Практики: CI/CD, Infrastructure as Code, мониторинг, автоматизация.'
  },
  {
    category: 'Процессы',
    question: 'Что такое Continuous Integration/Continuous Deployment?',
    difficulty: 'middle',
    tags: ['ci-cd', 'automation'],
    answer: 'CI - частая интеграция кода с автоматическими тестами. CD - автоматическое развертывание прошедших тесты изменений.'
  },
  {
    category: 'Процессы',
    question: 'Как провести анализ бизнес-процессов?',
    difficulty: 'senior',
    tags: ['business-process', 'analysis'],
    answer: 'Определение границ процесса, картирование as-is, выявление проблем, проектирование to-be, оценка эффективности.'
  },
  {
    category: 'Процессы',
    question: 'Что такое BPMN?',
    difficulty: 'middle',
    tags: ['bpmn', 'process-modeling'],
    answer: 'Business Process Model and Notation - стандарт для моделирования бизнес-процессов с графической нотацией.'
  },

  // Моделирование
  {
    category: 'Моделирование',
    question: 'Что такое концептуальная, логическая и физическая модели данных?',
    difficulty: 'senior',
    tags: ['data-modeling', 'levels'],
    answer: 'Концептуальная - высокоуровневая, основные сущности. Логическая - детальная структура без привязки к СУБД. Физическая - реализация в конкретной СУБД.'
  },
  {
    category: 'Моделирование',
    question: 'Как моделировать иерархические данные?',
    difficulty: 'senior',
    tags: ['hierarchical-data', 'tree-structures'],
    answer: 'Adjacency List, Nested Set, Path Enumeration, Closure Table - разные подходы с компромиссами между производительностью и простотой.'
  },
  {
    category: 'Моделирование',
    question: 'Что такое домен-модель?',
    difficulty: 'middle',
    tags: ['domain-model', 'ddd'],
    answer: 'Объектная модель предметной области, включающая данные и поведение. Центральная часть Domain-Driven Design.'
  },

  // Безопасность
  {
    category: 'Безопасность',
    question: 'Какие основные принципы информационной безопасности?',
    difficulty: 'middle',
    tags: ['security-principles', 'cia-triad'],
    answer: 'Конфиденциальность, целостность, доступность (CIA Triad). Дополнительно: аутентификация, авторизация, неотказуемость.'
  },
  {
    category: 'Безопасность',
    question: 'Что такое OWASP Top 10?',
    difficulty: 'middle',
    tags: ['owasp', 'web-security'],
    answer: 'Список 10 наиболее критических рисков безопасности веб-приложений, обновляемый OWASP каждые несколько лет.'
  },
  {
    category: 'Безопасность',
    question: 'Как обеспечить безопасность API?',
    difficulty: 'senior',
    tags: ['api-security', 'authentication'],
    answer: 'HTTPS, аутентификация (OAuth, JWT), авторизация, валидация входных данных, rate limiting, логирование, шифрование.'
  },

  // Производительность
  {
    category: 'Производительность',
    question: 'Что такое масштабируемость системы?',
    difficulty: 'senior',
    tags: ['scalability', 'performance'],
    answer: 'Способность системы справляться с увеличением нагрузки. Горизонтальная - добавление серверов, вертикальная - увеличение мощности.'
  },
  {
    category: 'Производительность',
    question: 'Какие метрики производительности важно отслеживать?',
    difficulty: 'middle',
    tags: ['performance-metrics', 'monitoring'],
    answer: 'Время отклика, пропускная способность, утилизация ресурсов, доступность, количество ошибок.'
  },
  {
    category: 'Производительность',
    question: 'Что такое кэширование и его стратегии?',
    difficulty: 'middle',
    tags: ['caching', 'strategies'],
    answer: 'Временное хранение данных для быстрого доступа. Стратегии: Cache-Aside, Write-Through, Write-Behind, Refresh-Ahead.'
  },

  // Документация
  {
    category: 'Документация',
    question: 'Какие виды технической документации должен создавать аналитик?',
    difficulty: 'middle',
    tags: ['documentation', 'technical-writing'],
    answer: 'ТЗ, пользовательские истории, диаграммы архитектуры, API документация, руководства пользователя, тест-планы.'
  },
  {
    category: 'Документация',
    question: 'Как обеспечить актуальность документации?',
    difficulty: 'senior',
    tags: ['documentation-maintenance', 'lifecycle'],
    answer: 'Интеграция в процесс разработки, автоматическая генерация из кода, регулярный аудит, назначение ответственных, версионирование.'
  }
];

export default { analyticsCategories, analyticsQuestions };
