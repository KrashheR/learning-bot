import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

class AIService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
  }

  async validateAnswer(question, userAnswer) {
    try {
      const prompt = `
Ты эксперт по frontend разработке. Проанализируй ответ кандидата на вопрос собеседования.

ВОПРОС: ${question}

ОТВЕТ КАНДИДАТА: ${userAnswer}

ВАЖНО: Отформатируй ответ специально для Telegram с использованием эмодзи и удобной структуры.

Структура ответа:
🎯 ОЦЕНКА: [число]/10

✅ ЧТО ПРАВИЛЬНО:
- [пункт 1]
- [пункт 2]

❌ ЧТО УПУЩЕНО:
- [пункт 1] 
- [пункт 2]

📚 ПРАВИЛЬНЫЙ ОТВЕТ:
[Краткий, но полный ответ с ключевыми моментами]

💡 РЕКОМЕНДАЦИИ:
- [что изучить]
- [на что обратить внимание]

Используй эмодзи для визуального разделения разделов. Будь конструктивным и кратким. Отвечай на русском языке.
`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();

    } catch (error) {
      console.error('Ошибка при обращении к AI:', error);
      throw new Error('Не удалось получить ответ от AI сервиса');
    }
  }

  async getHint(question) {
    try {
      const prompt = `
Дай краткую подсказку для ответа на этот вопрос собеседования по frontend разработке:

ВОПРОС: ${question}

Отформатируй подсказку для Telegram:
💭 ПОДУМАЙ О:
- [ключевой момент 1]
- [ключевой момент 2]

🔍 НАПРАВЛЕНИЕ:
[2-3 предложения с направлением мысли]

Используй эмодзи, будь краток, не раскрывай полный ответ. Отвечай на русском языке.
`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();

    } catch (error) {
      console.error('Ошибка при получении подсказки:', error);
      throw new Error('Не удалось получить подсказку от AI сервиса');
    }
  }
}

export default AIService;

