import {
  getActiveDilemma,
  createDilemma,
  calculateDivergence,
  revealDilemma,
  archiveDilemma,
  getLastMetrics,
} from "./db";
import { generateDilemma } from "./dilemmaGenerator";

const CYCLE_CHECK_INTERVAL = 5000; // 5 segundos
const MIN_VOTES_TO_REVEAL = 100;
const MAX_ACTIVE_TIME_MS = 6 * 60 * 60 * 1000; // 6 horas
const DIVERGENCE_THRESHOLD = 10; // 10% = faixa 45-55%

let cycleRunning = false;
let cycleTimer: NodeJS.Timeout | null = null;

/**
 * Inicia o executor de ciclo contínuo
 */
export function startCycleExecutor() {
  if (cycleRunning) {
    console.log("[VEREDICTO] Ciclo já está em execução");
    return;
  }

  cycleRunning = true;
  console.log("[VEREDICTO] Iniciando executor de ciclo");

  // Executar ciclo imediatamente
  executeCycle();

  // Agendar próximas verificações
  cycleTimer = setInterval(() => {
    if (cycleRunning) {
      executeCycle().catch((error) => {
        console.error("[VEREDICTO] Erro no ciclo:", error);
      });
    }
  }, CYCLE_CHECK_INTERVAL);
}

/**
 * Para o executor de ciclo
 */
export function stopCycleExecutor() {
  cycleRunning = false;
  if (cycleTimer) {
    clearInterval(cycleTimer);
    cycleTimer = null;
  }
  console.log("[VEREDICTO] Executor de ciclo parado");
}

/**
 * Executa um ciclo completo
 */
async function executeCycle() {
  try {
    const activeDilemma = await getActiveDilemma();

    if (!activeDilemma) {
      // Nenhum dilema ativo: criar novo
      await createNewDilemma();
    } else {
      // Verificar se deve encerrar dilema ativo
      await checkAndRevealDilemma(activeDilemma);
    }
  } catch (error) {
    console.error("[VEREDICTO] Erro ao executar ciclo:", error);
  }
}

/**
 * Cria um novo dilema
 */
async function createNewDilemma() {
  try {
    console.log("[VEREDICTO] Criando novo dilema...");

    // Obter métricas do dilema anterior para calcular tensão
    const lastMetrics = await getLastMetrics();
    let dilemmaText;
    try {
      dilemmaText = await generateDilemma({ lastMetrics });
    } catch (e) {
      console.error("[VEREDICTO] Falha na geração, usando fallback manual:", e);
      const { getFallbackDilemma } = await import("./dilemmaGenerator");
      dilemmaText = getFallbackDilemma();
    }

    await createDilemma(dilemmaText);
    console.log("[VEREDICTO] Novo dilema criado:", dilemmaText);
  } catch (error) {
    console.error("[VEREDICTO] Erro ao criar novo dilema:", error);
  }
}

/**
 * Verifica condições de encerramento e revela dilema se necessário
 */
async function checkAndRevealDilemma(dilemma: any) {
  const totalVotes = dilemma.votesSim + dilemma.votesNao;
  const activeTimeMs = new Date().getTime() - new Date(dilemma.createdAt).getTime();
  const divergence = await calculateDivergence(dilemma.votesSim, dilemma.votesNao);

  const shouldReveal =
    totalVotes >= MIN_VOTES_TO_REVEAL || // 100+ votos
    activeTimeMs >= MAX_ACTIVE_TIME_MS || // 6+ horas
    (divergence >= 45 && divergence <= 55); // divergência 45-55%

  if (shouldReveal) {
    console.log("[VEREDICTO] Encerrando dilema:", {
      id: dilemma.id,
      totalVotes,
      divergence: `${divergence.toFixed(2)}%`,
      activeTime: `${(activeTimeMs / 1000 / 60).toFixed(2)} min`,
      reason:
        totalVotes >= MIN_VOTES_TO_REVEAL
          ? "100+ votos"
          : activeTimeMs >= MAX_ACTIVE_TIME_MS
            ? "6+ horas"
            : "divergência 45-55%",
    });

    // Revelar dilema e registrar métricas
    await revealDilemma(dilemma.id);

    // Arquivar dilema
    await archiveDilemma(dilemma.id);

    // Criar novo dilema
    await createNewDilemma();
  }
}

/**
 * Retorna status do ciclo
 */
export function getCycleStatus() {
  return {
    running: cycleRunning,
    checkInterval: CYCLE_CHECK_INTERVAL,
  };
}
