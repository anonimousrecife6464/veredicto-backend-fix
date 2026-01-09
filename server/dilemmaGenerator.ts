import { invokeLLM } from "./_core/llm";
import { Metric } from "../drizzle/schema";

interface DilemmaGenerationContext {
  lastMetrics?: Metric;
  previousTensionScore?: number;
}

/**
 * Gera um novo dilema moral binário baseado em métricas de tensão
 * Dilemas devem ser:
 * - Curtos e diretos (máx 2 linhas)
 * - Sem contexto longo
 * - Moralmente desconfortáveis
 * - Sem óbvio
 * - Sem pistas de resposta correta
 * - Sem política partidária explícita
 * - Sem explicações de padrões humanos
 */
export async function generateDilemma(
  context: DilemmaGenerationContext
): Promise<string> {
  const tensionLevel = context.lastMetrics?.tensionScore || 50;

  // Ajustar prompt baseado em nível de tensão anterior
  const tensionAdjustment = tensionLevel > 60 ? "aumentar" : "manter";

  const systemPrompt = `Você é um gerador de dilemas morais binários. Cada dilema deve:
- Ser respondido apenas com SIM ou NÃO
- Ter no máximo 2 linhas
- Ser moralmente desconfortável
- Não ser óbvio
- Não ter contexto longo
- Não mencionar política partidária
- Não dar pistas de resposta correta
- Não explicar padrões humanos
- Envolver conflito entre valores humanos

Retorne APENAS o dilema, sem explicações, sem numeração, sem aspas.`;

  const userPrompt = `Gere um novo dilema moral binário. Nível de tensão anterior: ${tensionLevel}/100. Objetivo: ${tensionAdjustment} a divergência de votos.`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = response.choices[0]?.message?.content;
    const dilemmaText = (typeof content === "string" ? content : "").trim();

    // Validação básica
    if (dilemmaText.length < 10 || dilemmaText.length > 200) {
      throw new Error("Dilema gerado fora do tamanho esperado");
    }

    // Remover aspas se presentes
    return dilemmaText.replace(/^["']|["']$/g, "");
  } catch (error) {
    console.error("Erro ao gerar dilema:", error);
    // Fallback para dilema padrão
    return getFallbackDilemma();
  }
}

/**
 * Retorna um dilema padrão em caso de falha do LLM
 */
function getFallbackDilemma(): string {
  const fallbacks = [
    "Sacrificar um inocente para salvar dez?",
    "Mentir para proteger alguém que ama?",
    "Roubar comida para alimentar sua família?",
    "Denunciar um amigo por crime grave?",
    "Abandonar seus princípios para sucesso?",
    "Vender seus valores por segurança?",
    "Prejudicar um estranho para beneficiar sua comunidade?",
    "Quebrar uma promessa para evitar sofrimento?",
    "Escolher verdade que machuca sobre mentira confortável?",
    "Priorizar dever sobre amor?",
  ];

  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

/**
 * Calcula score de tensão baseado em métricas quantitativas
 * Tensão é máxima quando divergência está entre 45-55%
 */
export function calculateTensionScore(
  totalVotes: number,
  divergence: number
): number {
  // Divergência ideal: próxima a 50% (máxima divisão)
  const divergenceFromCenter = Math.abs(divergence - 50);
  const divergenceFactor = Math.max(0, 50 - divergenceFromCenter);

  // Volume de votos: mais votos = mais engajamento
  const volumeFactor = Math.min(100, totalVotes / 10);

  // Score final: média ponderada
  return Math.round((divergenceFactor * 0.7 + volumeFactor * 0.3) / 2);
}
