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
  // Desativado temporariamente para garantir estabilidade sem chaves de API
  console.log("[VEREDICTO] Usando banco de dilemas estáticos para estabilidade.");
  return getFallbackDilemma();
}

/**
 * Retorna um dilema padrão em caso de falha do LLM
 */
export function getFallbackDilemma(): string {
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
    "Torturar um terrorista para localizar uma bomba?",
    "Copiar em um exame para não perder a bolsa de estudos?",
    "Desligar os aparelhos de um paciente terminal a pedido da família?",
    "Revelar um segredo de um amigo para evitar que ele se machuque?",
    "Aceitar suborno para ajudar sua família em extrema necessidade?",
    "Omitir um erro grave no trabalho para não ser demitido?",
    "Usar inteligência artificial para fazer todo o seu trabalho?",
    "Ignorar um crime presenciado para não se envolver?",
    "Dar preferência a um parente em uma vaga de emprego?",
    "Quebrar a lei para protestar contra uma injustiça social?",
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
