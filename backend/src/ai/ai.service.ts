import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AnalyticsService } from '../analytics/analytics.service';
import { BudgetService } from '../budget/budget.service';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly groqUrl = 'https://api.groq.com/openai/v1/chat/completions';
  private readonly cache = new Map<string, { insight: string }>();

  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly budgetService: BudgetService,
    private readonly configService: ConfigService,
  ) {}

  async getInsight(userId: string): Promise<{ insight: string }> {
    const apiKey = this.configService.get<string>('GROQ_API_KEY');
    if (!apiKey) {
      this.logger.error('Missing GROQ_API_KEY');
      return { insight: 'AI service not configured.' };
    }

    try {
      const [budgetEntity, dashboard, prediction, categoryData] = await Promise.all([
        this.budgetService.findByUserId(userId),
        this.analyticsService.getDashboard(userId),
        this.analyticsService.getPrediction(userId),
        this.analyticsService.getCategoryBreakdown(userId),
      ]);

      if (!budgetEntity) {
        return { insight: 'Please set a monthly budget to receive insights.' };
      }
      const budget = budgetEntity.amount;
      const { totalSpent, remainingBudget, recommendedDailySpend, todaySpent, spendingStatus } = dashboard;
      const { predictedMonthlySpend, riskLevel } = prediction;

      const fingerprint = `${totalSpent}-${remainingBudget}-${todaySpent}-${predictedMonthlySpend}-${riskLevel}`;
      const cacheKey = `${userId}:${fingerprint}`;
      const cached = this.cache.get(cacheKey);
      if (cached) {
        return cached;
      }

      const top3 = categoryData.topCategories.slice(0, 3);
      const categoryLines = top3.length > 0
        ? top3.map((c) => `- ${c.category}: ${c.amount.toFixed(2)}`).join('\n')
        : '- No category data';

      const systemPrompt = `You are a financial advisor.
Rules:
- Be concise (max 100 words)
- Use simple language
- Provide 1–2 actionable suggestions
- Do not invent or change numbers
- Do not restate all numbers
Output:
- 2–4 sentences
- Focus on risk and next action`;

      const userPrompt = `Financial Summary:

Budget: ${budget.toFixed(2)}
Spent: ${totalSpent.toFixed(2)}
Remaining: ${remainingBudget.toFixed(2)}

Today:
Spent: ${todaySpent.toFixed(2)}
Recommended: ${recommendedDailySpend.toFixed(2)}
Status: ${spendingStatus}

Prediction:
Monthly: ${predictedMonthlySpend.toFixed(2)}
Risk: ${riskLevel}

Top Spending Categories:
${categoryLines}

Provide advice.`;

      const model = this.configService.get<string>('GROQ_MODEL') ?? 'llama3-8b-8192';

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      let response: Response;
      try {
        response = await fetch(this.groqUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            max_tokens: 120,
            temperature: 0.3,
          }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }

      if (!response.ok) {
        throw new Error(`Groq API error: ${response.status}`);
      }

      const data = await response.json() as { choices?: { message?: { content?: string } }[] };

      const insight: string =
        data?.choices?.[0]?.message?.content?.trim() ||
        'Unable to generate insight at this time.';

      this.cache.set(cacheKey, { insight });
      return { insight };
    } catch (error) {
      this.logger.error(`Groq API failed: ${(error as Error)?.message}`);
      return { insight: 'Unable to generate insight at this time. Please try again later.' };
    }
  }
}
