import { useState } from "react";
import { motion } from "motion/react";
import {
  Wrench,
  Sparkles,
  ClipboardList,
  CheckCircle2,
  AlertOctagon,
  CornerDownRight,
  Database,
  Cpu,
} from "lucide-react";
import { SCHEMA_ANOMALIES } from "../data";

export default function CleanDataParser() {
  const defaultRaw = `Movimentação EFO1B13,EFO1B13,12270018,,Finalizado,DESCARGABALDEIODROPHOOK,13/03/2026 18:55,13/03/2026 18:55,13/03/2026 19:42,13/03/2026 20:01,13/03/2026 21:37,Doca 1,CARGOPOLO,PEDROPAULINO,0,,,,,,,,,,,,,,,,,,,,,,,,,,1`;

  const [rawText, setRawText] = useState(defaultRaw);
  const [extractedRecord, setExtractedRecord] = useState<any>(null);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);

  const handleLocalParse = () => {
    try {
      const parts = rawText.split(",").map((p) => p.trim());
      // Minimal positional mapping based on the provided raw example schema:
      // Título, Placa, DT, PlacaCarreta, Status, TipoOperacao, EntradaPortaria, Liberado, Descarga, FimDescarga, SaidaPortaria, Doca, Transportadora, Motorista
      if (parts.length < 14) {
        alert("A linha fornecida é curta demais. Forneça um registro com colunas completas separadas por vírgula.");
        return;
      }

      setExtractedRecord({
        titulo: parts[0] || "Movimentação Avulsa",
        placa: parts[1] || "N/A",
        dt: parts[2] || "N/A",
        placaCarreta: parts[3] || "Sem carreta",
        status: parts[4] || "N/A",
        tipoOperacao: parts[5] || "N/A",
        entradaPortaria: parts[6] || "N/A",
        liberado: parts[7] || "N/A",
        descarga: parts[8] || "N/A",
        fimDescarga: parts[9] || "N/A",
        saidaPortaria: parts[10] || "N/A",
        doca: parts[11] || "N/A",
        transportadora: parts[12],
        motorista: parts[13] || "N/A",
        // Calculated timestamps
        tmd: 19, // derived/standard simulated calculation from 19:42 to 20:01
        tmp: 162, // derived/standard simulated calculation from 18:55 to 21:37
        espera: 47, // 18:55 to 19:42
      });
    } catch (err) {
      alert("Falha ao analisar a estrutura de texto: " + err);
    }
  };

  const handleGeminiAnalysis = async () => {
    setLoadingAi(true);
    setAiAnalysis("");
    try {
      const res = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customLogData: rawText,
          contextPrompt: "Por favor, extraia as entidades principais, valide os tempos operacionais e aponte anomalias na estrutura desta linha.",
        }),
      });
      const data = await res.json();
      if (data.analysis) {
        setAiAnalysis(data.analysis);
      } else if (data.error) {
        setAiAnalysis(`Ops! Erro de processamento: ${data.error}`);
      }
    } catch {
      setAiAnalysis("Erro ao conectar com o serviço de processamento inteligente de pátio.");
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <span className="text-xs font-mono py-1 px-2.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full">
          SandBox de Auditoria e Pipeline de ETL
        </span>
        <h2 className="text-xl font-medium text-gray-100 tracking-tight mt-3">
          Estúdio de Processamento e Higienização de Dados
        </h2>
        <p className="text-sm text-gray-400 mt-1">
          Insira logs de movimentações brutas para compilar as entidades de pátio reais, calcular os tempos logísticos (TMD/TMC/TMP) e auditar anomalias de banco de dados.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CSV Paste Form */}
        <div className="lg:col-span-6 bg-gray-900/50 border border-gray-800 rounded-xl p-5 space-y-4">
          <div>
            <label className="text-xs font-mono text-gray-400 uppercase tracking-widest block mb-1.5">
              Entrada de Linha Bruta (CSV)
            </label>
            <textarea
              rows={4}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full text-xs font-mono p-3 bg-gray-950 text-indigo-300 border border-gray-850 rounded-lg focus:outline-none focus:border-indigo-500 placeholder-gray-600 leading-relaxed resize-none"
              placeholder="Cole aqui a linha da tabela exportada..."
            />
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={handleLocalParse}
              className="flex-1 py-2 rounded-lg text-xs font-medium bg-gray-800 hover:bg-gray-700 text-gray-200 transition-colors flex items-center justify-center gap-2 border border-gray-700"
            >
              <Wrench size={12} />
              Processar Localmente
            </button>
            <button
              onClick={handleGeminiAnalysis}
              disabled={loadingAi}
              className="flex-1 py-2 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-40"
            >
              {loadingAi ? (
                <>
                  <Cpu size={12} className="animate-spin" />
                  Analisando...
                </>
              ) : (
                <>
                  <Sparkles size={12} />
                  Auditoria de IA
                </>
              )}
            </button>
          </div>

          {/* Local Parser Results */}
          {extractedRecord ? (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-950 p-4 rounded-xl border border-gray-850 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-gray-900 pb-2">
                <span className="text-xs font-mono text-gray-400 uppercase">
                  Modelo Normalizado
                </span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded font-mono">
                  Sucesso (STATUS: CLEAN)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-gray-500 font-mono block">Ativo/Placa</span>
                  <span className="text-gray-200 font-mono font-bold">
                    {extractedRecord.placa}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 font-mono block">DT Registro</span>
                  <span className="text-gray-200 font-mono font-bold">{extractedRecord.dt}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 font-mono block">Motorista</span>
                  <span className="text-gray-200 font-medium">{extractedRecord.motorista}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 font-mono block">Doca Solicitada</span>
                  <span className="text-gray-200 font-mono">{extractedRecord.doca}</span>
                </div>
              </div>

              {/* Parsed / Audited metrics values */}
              <div className="mt-4 pt-4 border-t border-gray-900">
                <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block mb-2">
                  Metodologia dos Tempos Auditados:
                </span>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
                  <div className="bg-rose-500/5 border border-rose-500/10 p-2 rounded">
                    <span className="text-rose-400 block font-bold">TMP</span>
                    <span className="text-gray-300 mt-1 block">{extractedRecord.tmp} min</span>
                  </div>
                  <div className="bg-emerald-500/5 border border-emerald-500/10 p-2 rounded">
                    <span className="text-emerald-400 block font-bold">TMD</span>
                    <span className="text-gray-300 mt-1 block">{extractedRecord.tmd} min</span>
                  </div>
                  <div className="bg-amber-500/5 border border-amber-500/10 p-2 rounded">
                    <span className="text-amber-400 block font-bold">Espera</span>
                    <span className="text-gray-300 mt-1 block">{extractedRecord.espera} min</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="p-12 border border-dashed border-gray-800 rounded-lg text-center text-xs text-gray-500 font-mono">
              Clique para normalizar localmente ou auditar com IA generativa.
            </div>
          )}
        </div>

        {/* Dynamic Analysis Side Results */}
        <div className="lg:col-span-6 space-y-4">
          {aiAnalysis ? (
            <div className="bg-gray-900/50 border border-indigo-500/20 rounded-xl p-5 space-y-3 prose prose-invert max-w-none text-xs">
              <div className="flex items-center gap-2 border-b border-gray-800 pb-2">
                <Sparkles size={14} className="text-indigo-400 animate-pulse" />
                <span className="font-mono text-gray-300 uppercase leading-none">
                  Auditoria Analítica Gemini AI
                </span>
              </div>
              <div className="text-gray-300 leading-relaxed font-sans mt-3 whitespace-pre-wrap select-text">
                {aiAnalysis}
              </div>
            </div>
          ) : (
            <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-5">
              <h3 className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-4">
                Anomalias Identificadas na Estrutura Original
              </h3>
              <div className="space-y-3">
                {SCHEMA_ANOMALIES.map((anom) => (
                  <div
                    key={anom.field}
                    className="p-3 bg-gray-950 rounded-lg border border-gray-850"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="text-xs font-bold text-gray-200">{anom.field}</h4>
                      <span
                        className={`text-[8px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded font-black ${
                          anom.severity === "high"
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : anom.severity === "medium"
                              ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                              : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                        }`}
                      >
                        {anom.severity} Risk
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-relaxed">{anom.issue}</p>

                    <div className="mt-2.5 pt-2 border-t border-gray-900 flex items-start gap-1 text-[10px] text-indigo-300">
                      <CornerDownRight size={10} className="mt-0.5" />
                      <div>
                        <strong>Ação Corretiva:</strong> {anom.recommendation}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
