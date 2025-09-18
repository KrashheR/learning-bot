// Расширенная база вопросов для фронтенд разработчиков

export const frontendCategories = [
  { name: 'HTML', emoji: '📝', description: 'Основы HTML, семантика, доступность' },
  { name: 'CSS', emoji: '🎨', description: 'Стили, анимации, адаптивность' },
  { name: 'JavaScript', emoji: '⚡', description: 'Основы языка, ES6+, асинхронность' },
  { name: 'React', emoji: '⚛️', description: 'Библиотека React, хуки, состояние' },
  { name: 'TypeScript', emoji: '📘', description: 'Типизация, интерфейсы, дженерики' },
  { name: 'Vue.js', emoji: '💚', description: 'Фреймворк Vue.js, Vuex, композиция' },
  { name: 'Angular', emoji: '🅰️', description: 'Фреймворк Angular, сервисы, модули' },
  { name: 'Performance', emoji: '🚀', description: 'Оптимизация производительности' },
  { name: 'Testing', emoji: '🧪', description: 'Тестирование фронтенд приложений' },
  { name: 'Tools', emoji: '🛠️', description: 'Инструменты разработки' },
  { name: 'Security', emoji: '🔒', description: 'Безопасность веб-приложений' },
  { name: 'Accessibility', emoji: '♿', description: 'Доступность веб-интерфейсов' }
];

export const frontendQuestions = [
  // HTML вопросы
  {
    category: 'HTML',
    question: 'Что такое DOCTYPE и зачем он нужен?',
    difficulty: 'junior',
    tags: ['html5', 'doctype', 'браузеры'],
    answer: 'DOCTYPE указывает браузеру, какую версию HTML использовать для интерпретации документа. HTML5 использует <!DOCTYPE html>.'
  },
  {
    category: 'HTML',
    question: 'В чем разница между блочными и строчными элементами?',
    difficulty: 'junior',
    tags: ['display', 'блочные', 'строчные'],
    answer: 'Блочные элементы занимают всю ширину родителя и начинаются с новой строки. Строчные занимают только необходимое пространство и располагаются в строке.'
  },
  {
    category: 'HTML',
    question: 'Что такое семантические элементы HTML5 и приведите примеры?',
    difficulty: 'junior',
    tags: ['html5', 'семантика', 'seo'],
    answer: 'Семантические элементы четко описывают свое содержимое: <header>, <nav>, <main>, <article>, <section>, <aside>, <footer>.'
  },
  {
    category: 'HTML',
    question: 'Как работают data-атрибуты и для чего они используются?',
    difficulty: 'middle',
    tags: ['data-attributes', 'dataset'],
    answer: 'Data-атрибуты позволяют хранить пользовательские данные в HTML-элементах. Доступ через dataset API: element.dataset.customValue.'
  },
  {
    category: 'HTML',
    question: 'Что такое Shadow DOM и как он работает?',
    difficulty: 'senior',
    tags: ['shadow-dom', 'web-components'],
    answer: 'Shadow DOM создает изолированное DOM-дерево внутри элемента, обеспечивая инкапсуляцию стилей и разметки.'
  },

  // CSS вопросы
  {
    category: 'CSS',
    question: 'Объясните разницу между margin и padding',
    difficulty: 'junior',
    tags: ['box-model', 'margin', 'padding'],
    answer: 'Margin - внешний отступ от элемента, padding - внутренний отступ внутри элемента между границей и содержимым.'
  },
  {
    category: 'CSS',
    question: 'Что такое CSS Grid и Flexbox? Когда использовать каждый?',
    difficulty: 'middle',
    tags: ['grid', 'flexbox', 'layout'],
    answer: 'Flexbox для одномерных макетов (строка или столбец), Grid для двумерных макетов (строки и столбцы одновременно).'
  },
  {
    category: 'CSS',
    question: 'Как работает z-index и контекст наложения?',
    difficulty: 'middle',
    tags: ['z-index', 'stacking-context'],
    answer: 'z-index управляет порядком наложения элементов. Работает только с позиционированными элементами и создает контекст наложения.'
  },
  {
    category: 'CSS',
    question: 'Что такое CSS переменные (custom properties)?',
    difficulty: 'junior',
    tags: ['css-variables', 'custom-properties'],
    answer: 'CSS переменные позволяют определять значения для повторного использования: --color: red; color: var(--color);'
  },
  {
    category: 'CSS',
    question: 'Объясните принцип работы CSS-in-JS',
    difficulty: 'senior',
    tags: ['css-in-js', 'styled-components'],
    answer: 'CSS-in-JS позволяет писать стили в JavaScript, обеспечивая динамические стили, изоляцию и лучшую интеграцию с компонентами.'
  },

  // JavaScript вопросы
  {
    category: 'JavaScript',
    question: 'Что такое замыкания (closures) и приведите пример?',
    difficulty: 'middle',
    tags: ['closures', 'scope'],
    answer: 'Замыкание - функция, которая имеет доступ к переменным из внешней области видимости даже после завершения выполнения внешней функции.'
  },
  {
    category: 'JavaScript',
    question: 'В чем разница между var, let и const?',
    difficulty: 'junior',
    tags: ['var', 'let', 'const', 'hoisting'],
    answer: 'var - функциональная область видимости, hoisting. let/const - блочная область, temporal dead zone. const - неизменяемая ссылка.'
  },
  {
    category: 'JavaScript',
    question: 'Что такое Event Loop и как он работает?',
    difficulty: 'senior',
    tags: ['event-loop', 'async', 'callstack'],
    answer: 'Event Loop управляет выполнением асинхронного кода, перемещая задачи из очередей (task queue, microtask queue) в call stack.'
  },
  {
    category: 'JavaScript',
    question: 'Объясните разницу между Promise, async/await и callback',
    difficulty: 'middle',
    tags: ['promises', 'async-await', 'callbacks'],
    answer: 'Callback - функция обратного вызова. Promise - объект для работы с асинхронными операциями. Async/await - синтаксический сахар над Promise.'
  },
  {
    category: 'JavaScript',
    question: 'Что такое прототипное наследование в JavaScript?',
    difficulty: 'senior',
    tags: ['prototype', 'inheritance', '__proto__'],
    answer: 'Механизм, при котором объекты наследуют свойства и методы от других объектов через цепочку прототипов (__proto__).'
  },
  {
    category: 'JavaScript',
    question: 'Как работают методы call, apply и bind?',
    difficulty: 'middle',
    tags: ['call', 'apply', 'bind', 'this'],
    answer: 'call/apply вызывают функцию с определенным this. bind создает новую функцию с привязанным this. Apply принимает массив аргументов.'
  },
  {
    category: 'JavaScript',
    question: 'Что такое деструктуризация в ES6?',
    difficulty: 'junior',
    tags: ['destructuring', 'es6'],
    answer: 'Синтаксис для извлечения значений из массивов или объектов: const {name, age} = person; const [first, second] = array;'
  },
  {
    category: 'JavaScript',
    question: 'Объясните концепцию hoisting',
    difficulty: 'middle',
    tags: ['hoisting', 'var', 'function'],
    answer: 'Поднятие объявлений переменных и функций в начало области видимости. var поднимается и инициализируется undefined.'
  },

  // React вопросы
  {
    category: 'React',
    question: 'Что такое Virtual DOM и как он работает?',
    difficulty: 'middle',
    tags: ['virtual-dom', 'reconciliation'],
    answer: 'Virtual DOM - JavaScript представление реального DOM. React сравнивает виртуальные деревья и обновляет только изменившиеся элементы.'
  },
  {
    category: 'React',
    question: 'В чем разница между useState и useReducer?',
    difficulty: 'middle',
    tags: ['hooks', 'useState', 'useReducer'],
    answer: 'useState для простого состояния, useReducer для сложной логики обновления состояния с множественными действиями.'
  },
  {
    category: 'React',
    question: 'Что такое React Hooks и какие основные хуки вы знаете?',
    difficulty: 'junior',
    tags: ['hooks', 'useState', 'useEffect'],
    answer: 'Hooks позволяют использовать состояние и другие возможности React в функциональных компонентах: useState, useEffect, useContext, useMemo.'
  },
  {
    category: 'React',
    question: 'Как работает useEffect и его зависимости?',
    difficulty: 'middle',
    tags: ['useEffect', 'dependencies', 'lifecycle'],
    answer: 'useEffect выполняется после рендера. Массив зависимостей контролирует, когда эффект должен перезапускаться.'
  },
  {
    category: 'React',
    question: 'Что такое Context API и когда его использовать?',
    difficulty: 'middle',
    tags: ['context', 'props-drilling'],
    answer: 'Context позволяет передавать данные через дерево компонентов без prop drilling. Используется для глобального состояния.'
  },
  {
    category: 'React',
    question: 'Объясните мемоизацию в React: React.memo, useMemo, useCallback',
    difficulty: 'senior',
    tags: ['memoization', 'performance', 'React.memo'],
    answer: 'React.memo предотвращает ререндер компонента. useMemo мемоизирует значения. useCallback мемоизирует функции.'
  },
  {
    category: 'React',
    question: 'Что такое Higher-Order Components (HOC)?',
    difficulty: 'senior',
    tags: ['hoc', 'higher-order-components'],
    answer: 'HOC - функция, которая принимает компонент и возвращает новый компонент с дополнительными возможностями.'
  },
  {
    category: 'React',
    question: 'Как работает reconciliation в React?',
    difficulty: 'senior',
    tags: ['reconciliation', 'diffing', 'keys'],
    answer: 'Процесс сравнения виртуальных DOM деревьев для определения минимальных изменений в реальном DOM.'
  },

  // TypeScript вопросы
  {
    category: 'TypeScript',
    question: 'В чем преимущества TypeScript перед JavaScript?',
    difficulty: 'junior',
    tags: ['typescript', 'static-typing'],
    answer: 'Статическая типизация, лучшая поддержка IDE, раннее обнаружение ошибок, улучшенная читаемость кода.'
  },
  {
    category: 'TypeScript',
    question: 'Что такое generics в TypeScript?',
    difficulty: 'middle',
    tags: ['generics', 'types'],
    answer: 'Generics позволяют создавать переиспользуемые компоненты, работающие с различными типами: function identity<T>(arg: T): T'
  },
  {
    category: 'TypeScript',
    question: 'Объясните union types и intersection types',
    difficulty: 'middle',
    tags: ['union', 'intersection', 'types'],
    answer: 'Union (|) - тип может быть одним из нескольких. Intersection (&) - тип должен содержать все свойства объединяемых типов.'
  },
  {
    category: 'TypeScript',
    question: 'Что такое mapped types в TypeScript?',
    difficulty: 'senior',
    tags: ['mapped-types', 'utility-types'],
    answer: 'Mapped types создают новые типы на основе существующих, применяя трансформации к каждому свойству.'
  },
  {
    category: 'TypeScript',
    question: 'Как работают conditional types?',
    difficulty: 'senior',
    tags: ['conditional-types', 'extends'],
    answer: 'Conditional types позволяют выбирать тип на основе условия: T extends U ? X : Y'
  },

  // Performance вопросы
  {
    category: 'Performance',
    question: 'Какие методы оптимизации производительности веб-приложений вы знаете?',
    difficulty: 'senior',
    tags: ['optimization', 'performance'],
    answer: 'Минификация, сжатие, lazy loading, code splitting, кэширование, оптимизация изображений, CDN.'
  },
  {
    category: 'Performance',
    question: 'Что такое Critical Rendering Path?',
    difficulty: 'senior',
    tags: ['crp', 'rendering', 'performance'],
    answer: 'Последовательность шагов браузера для преобразования HTML, CSS и JS в пиксели на экране.'
  },
  {
    category: 'Performance',
    question: 'Как работает lazy loading и когда его применять?',
    difficulty: 'middle',
    tags: ['lazy-loading', 'performance'],
    answer: 'Отложенная загрузка ресурсов до момента их необходимости. Применяется для изображений, компонентов, маршрутов.'
  },
  {
    category: 'Performance',
    question: 'Что такое Web Vitals и какие метрики включает?',
    difficulty: 'middle',
    tags: ['web-vitals', 'lcp', 'fid', 'cls'],
    answer: 'Набор метрик Google для оценки пользовательского опыта: LCP, FID, CLS.'
  },

  // Testing вопросы
  {
    category: 'Testing',
    question: 'Какие виды тестирования вы знаете?',
    difficulty: 'middle',
    tags: ['unit', 'integration', 'e2e'],
    answer: 'Unit тестирование отдельных функций, Integration тестирование взаимодействия компонентов, E2E тестирование всего приложения.'
  },
  {
    category: 'Testing',
    question: 'Как тестировать React компоненты?',
    difficulty: 'middle',
    tags: ['react-testing', 'jest', 'testing-library'],
    answer: 'Используя Jest и React Testing Library для рендеринга компонентов и проверки их поведения.'
  },
  {
    category: 'Testing',
    question: 'Что такое Test Driven Development (TDD)?',
    difficulty: 'middle',
    tags: ['tdd', 'red-green-refactor'],
    answer: 'Подход разработки: сначала пишется тест, затем код для его прохождения, затем рефакторинг.'
  },

  // Tools вопросы
  {
    category: 'Tools',
    question: 'Что такое Webpack и для чего он используется?',
    difficulty: 'middle',
    tags: ['webpack', 'bundler'],
    answer: 'Module bundler для объединения модулей JavaScript и других ресурсов в оптимизированные пакеты.'
  },
  {
    category: 'Tools',
    question: 'В чем разница между npm и yarn?',
    difficulty: 'junior',
    tags: ['npm', 'yarn', 'package-manager'],
    answer: 'Оба менеджеры пакетов. Yarn быстрее, имеет lock-файл по умолчанию, лучше обрабатывает зависимости.'
  },
  {
    category: 'Tools',
    question: 'Что такое ESLint и Prettier?',
    difficulty: 'junior',
    tags: ['eslint', 'prettier', 'linting'],
    answer: 'ESLint проверяет качество кода и находит ошибки. Prettier автоматически форматирует код.'
  },

  // Security вопросы
  {
    category: 'Security',
    question: 'Что такое XSS атаки и как от них защититься?',
    difficulty: 'middle',
    tags: ['xss', 'security'],
    answer: 'Cross-Site Scripting - внедрение вредоносного кода. Защита: экранирование, Content Security Policy, валидация данных.'
  },
  {
    category: 'Security',
    question: 'Что такое CSRF атаки?',
    difficulty: 'middle',
    tags: ['csrf', 'security'],
    answer: 'Cross-Site Request Forgery - принуждение к выполнению нежелательных действий. Защита: CSRF токены, SameSite cookies.'
  },
  {
    category: 'Security',
    question: 'Что такое Content Security Policy (CSP)?',
    difficulty: 'senior',
    tags: ['csp', 'security'],
    answer: 'HTTP заголовок для предотвращения XSS атак путем контроля источников загружаемого контента.'
  },

  // Accessibility вопросы
  {
    category: 'Accessibility',
    question: 'Что такое ARIA атрибуты и зачем они нужны?',
    difficulty: 'middle',
    tags: ['aria', 'accessibility'],
    answer: 'ARIA предоставляет дополнительную семантическую информацию для скринридеров и других вспомогательных технологий.'
  },
  {
    category: 'Accessibility',
    question: 'Как обеспечить доступность форм?',
    difficulty: 'middle',
    tags: ['forms', 'accessibility', 'labels'],
    answer: 'Использовать label элементы, fieldset/legend для группировки, валидацию с понятными сообщениями об ошибках.'
  },
  {
    category: 'Accessibility',
    question: 'Что такое семантическая разметка и почему она важна?',
    difficulty: 'junior',
    tags: ['semantic-html', 'accessibility'],
    answer: 'Использование HTML элементов по назначению. Важна для SEO, доступности и поддержки скринридеров.'
  }
];

export default { frontendCategories, frontendQuestions };
