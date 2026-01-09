import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";

interface DilemmaData {
  id: number;
  text: string;
  votesSim: number;
  votesNao: number;
  total: number;
  percentSim: number;
  percentNao: number;
}

export default function Home() {
  const [dilemma, setDilemma] = useState<DilemmaData | null>(null);
  const [voted, setVoted] = useState(false);
  const [loading, setLoading] = useState(true);

  // Queries
  const { data: activeDilemma, refetch: refetchDilemma } = trpc.dilemma.active.useQuery();
  const voteMutation = trpc.dilemma.vote.useMutation();

  // Carregar dilema ativo ao montar
  useEffect(() => {
    if (activeDilemma) {
      setDilemma(activeDilemma);
      setVoted(false);
      setLoading(false);
    }
  }, [activeDilemma]);

  // Refetch a cada 5 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      refetchDilemma();
    }, 5000);
    return () => clearInterval(interval);
  }, [refetchDilemma]);

  const handleVote = async (choice: "SIM" | "NAO") => {
    if (!dilemma) return;

    try {
      await voteMutation.mutateAsync({
        dilemmaId: dilemma.id,
        choice,
      });

      setVoted(true);

      // Aguardar 2 segundos e refetch
      setTimeout(() => {
        refetchDilemma();
      }, 2000);
    } catch (error) {
      console.error("Erro ao votar:", error);
    }
  };

  if (loading || !dilemma) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center">
        <h1 className="text-white text-4xl font-bold mb-8">VEREDICTO</h1>
        <p className="text-gray-400">Carregando dilema...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <h1 className="text-white text-5xl font-bold text-center mb-12">VEREDICTO</h1>

        {/* Dilema */}
        <div className="bg-black border border-gray-800 rounded-lg p-8 mb-8">
          <p className="text-white text-2xl text-center font-light leading-relaxed">
            {dilemma.text}
          </p>
        </div>

        {/* Status */}
        {voted ? (
          <div className="text-center mb-8">
            <p className="text-green-500 text-lg font-semibold">VOTO REGISTRADO</p>
          </div>
        ) : (
          <div className="text-center mb-8">
            <p className="text-gray-500 text-sm">Total de votos: {dilemma.total}</p>
          </div>
        )}

        {/* Botões SIM/NÃO */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => handleVote("SIM")}
            disabled={voted || voteMutation.isPending}
            className="bg-white text-black font-bold py-4 px-6 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            SIM
          </button>
          <button
            onClick={() => handleVote("NAO")}
            disabled={voted || voteMutation.isPending}
            className="bg-white text-black font-bold py-4 px-6 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            NÃO
          </button>
        </div>

        {/* Resultados */}
        <div className="bg-gray-900 rounded-lg p-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-green-500 text-3xl font-bold">{dilemma.percentSim}%</p>
              <p className="text-gray-400 text-sm mt-2">SIM ({dilemma.votesSim})</p>
            </div>
            <div className="text-center">
              <p className="text-red-500 text-3xl font-bold">{dilemma.percentNao}%</p>
              <p className="text-gray-400 text-sm mt-2">NÃO ({dilemma.votesNao})</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
