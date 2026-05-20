import React, { useState } from "react";
import { motion } from "motion/react";
import { Filter, Search, ShieldCheck, Siren, ChevronRight, RefreshCw, Layers } from "lucide-react";
import { REAL_LOGISTICS_RECORDS } from "../data";
import { LogisticsRecord } from "../types";

export default function PatioView({ 
  records: propRecords, 
  setRecords: propSetRecords 
}: { 
  records?: LogisticsRecord[]; 
  setRecords?: React.Dispatch<React.SetStateAction<LogisticsRecord[]>> | ((recs: LogisticsRecord[]) => void);
} = {}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("TODOS");
  const [localRecords, setLocalRecords] = useState<LogisticsRecord[]>(REAL_LOGISTICS_RECORDS);
  const [selectedGateRecord, setSelectedGateRecord] = useState<LogisticsRecord | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editDoca, setEditDoca] = useState("");

  const records = propRecords || localRecords;
  const setRecords = propSetRecords || setLocalRecords;

  const handleSaveGate = () => {
    if (!selectedGateRecord) return;
    const updated = records.map((rec) => {
      if (rec.dt === selectedGateRecord.dt) {
        return {
          ...rec,
          status: editStatus,
          doca: editDoca,
          saidaPortaria: editStatus === "Finalizado" ? new Date().toLocaleDateString("pt-BR") + " " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : rec.saidaPortaria
        };
      }
      return rec;
    });
    setRecords(updated);
    setSelectedGateRecord(null);
  };

  // Status categories
  const statuses = ["TODOS", "Finalizado", "Em Operação", "Fila de Espera", "Finalizado - Forçado"];

  const filteredRecords = records.filter((rec) => {
    const matchesSearch =
      rec.placa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.motorista.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.dt.includes(searchTerm);

    const matchesStatus = statusFilter === "TODOS" || rec.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const docks = [
    { name: "Doca 1", status: "Ocupado", current: "EFO1B13", type: "Recebimento Drop" },
    { name: "Doca 2", status: "Ocupado", current: "DRI5320", type: "Expedição Direta" },
    { name: "Doca 3", status: "Livre", current: "---", type: "Consolidação Baldeio" },
    { name: "Doca 4", status: "Em Espera", current: "JXG9G41", type: "Carregamento Solto" },
  ];

  // Sync input fields when record is chosen for Gate operation
  React.useEffect(() => {
    if (selectedGateRecord) {
      setEditStatus(selectedGateRecord.status);
      setEditDoca(selectedGateRecord.doca);
    }
  }, [selectedGateRecord]);

  return (
    <div className="space-y-6">
      {/* Visual Header */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono py-1 px-2.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full">
            Visão 02: Gerente de Pátio (Operações)
          </span>
          <h2 className="text-xl font-medium text-gray-100 tracking-tight mt-3">
            Painel Operacional do Terminal
          </h2>
          <p className="text-sm text-gray-400 mt-1 max-w-2xl">
            Monitore o fluxo de entrada e saída (Gate), alocação automática de docas, e andamento
            de carga e descarga em tempo real.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setRecords([...REAL_LOGISTICS_RECORDS])}
            className="flex items-center gap-2 text-xs font-mono text-cyan-400 hover:text-cyan-300 bg-cyan-950/40 px-3.5 py-2.5 rounded-lg border border-cyan-500/25 transition-colors"
          >
            <RefreshCw size={12} className="animate-spin" />
            Recarregar Fluxos
          </button>
        </div>
      </div>

      {/* Yard Allocations Map Preview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {docks.map((dock) => (
          <div
            key={dock.name}
            className={`p-4 rounded-xl border ${
              dock.status === "Ocupado"
                ? "bg-rose-500/5 border-rose-500/20 text-rose-300"
                : dock.status === "Em Espera"
                  ? "bg-amber-500/5 border-amber-500/20 text-amber-300"
                  : "bg-emerald-500/5 border-emerald-500/20 text-emerald-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-gray-400">{dock.name}</span>
              <span
                className={`text-[9px] uppercase tracking-wide px-2 py-0.5 rounded-full font-semibold ${
                  dock.status === "Ocupado"
                    ? "bg-rose-500/10 text-rose-400"
                    : dock.status === "Em Espera"
                      ? "bg-amber-500/10 text-amber-400"
                      : "bg-emerald-500/10 text-emerald-400"
                }`}
              >
                {dock.status}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-lg font-bold font-sans tracking-tight text-gray-100">
                {dock.current}
              </p>
              <p className="text-xs text-gray-400 mt-1 font-mono">{dock.type}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Logs Section with Advanced Filtering */}
      <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-gray-800/60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-gray-400 flex items-center gap-1.5 mr-2">
              <Filter size={12} /> Status:
            </span>
            {statuses.map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`text-xs px-2.5 py-1.5 rounded-md font-mono transition-colors ${
                  statusFilter === status
                    ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                    : "text-gray-400 border border-transparent hover:text-gray-200"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={13} />
            <input
              type="text"
              placeholder="Filtre Placa, Motorista, DT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8.5 pr-4 py-2 text-xs bg-gray-950 text-gray-100 border border-gray-800 rounded-lg focus:outline-none focus:border-indigo-500 w-full md:w-60 placeholder-gray-500"
            />
          </div>
        </div>

        {/* Custom Data Grid */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-850 text-[10px] font-mono uppercase text-gray-500">
                <th className="py-3 px-4">Movimentação / Placa</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Operação</th>
                <th className="py-3 px-4">Motorista / Contato</th>
                <th className="py-3 px-4">Permanência</th>
                <th className="py-3 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-900">
              {filteredRecords.map((item) => (
                <tr key={item.dt} className="hover:bg-gray-900/40 transition-colors group">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-gray-700 rounded-full flex shrink-0" />
                      <div>
                        <span className="text-xs font-mono font-bold text-gray-200 block">
                          {item.placa} {item.placaCarreta !== "---" ? ` / ${item.placaCarreta}` : ""}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono">
                          DT {item.dt} • {item.tipoCarreta}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        item.status === "Finalizado"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : item.status === "Em Operação"
                            ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                            : item.status === "Fila de Espera"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <div>
                      <span className="text-xs text-gray-200 font-mono block">
                        {item.tipoOperacao}
                      </span>
                      <span className="text-[10px] text-gray-400">{item.doca}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div>
                      <span className="text-xs text-gray-300 font-medium block">
                        {item.motorista}
                      </span>
                      <span className="text-[10px] font-mono text-gray-500">
                        {item.transportadora}
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-xs font-mono">
                    <div className="flex items-center gap-1.5 text-gray-200">
                      {item.tmp} min
                      {item.tmp > 200 && (
                        <span className="inline-flex text-[8px] bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-sm px-1 py-0.5">
                          ATRASADO
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-500 block">
                      Entrada: {item.entradaPortaria.split(" ")[1]} | Saída:{" "}
                      {item.saidaPortaria !== "---" ? item.saidaPortaria.split(" ")[1] : "Ativo"}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button 
                      onClick={() => setSelectedGateRecord(item)}
                      className="p-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-[10.5px] font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                    >
                      Operar Gate <ChevronRight size={11} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredRecords.length === 0 && (
            <div className="py-12 text-center text-xs text-gray-500 font-mono">
              Nenhuma movimentação logística encontrada com os filtros selecionados.
            </div>
          )}
        </div>
      </div>

      {/* OPERAR GATE MODAL */}
      {selectedGateRecord && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 overflow-hidden shadow-2xl space-y-5 animate-slide-in">
            <div className="flex justify-between items-center border-b border-gray-850 pb-3">
              <div>
                <span className="text-[10px] font-mono py-0.5 px-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded font-bold uppercase tracking-wider block w-max mb-1">
                  CONTROLE DE PORTARIA (GATE)
                </span>
                <h3 className="text-sm font-bold text-gray-100 uppercase tracking-tight">
                  Operar Fluxo: {selectedGateRecord.placa}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedGateRecord(null)}
                className="text-gray-400 hover:text-white text-xs font-mono font-bold"
              >
                [Fechar]
              </button>
            </div>

            <div className="space-y-4 text-xs font-mono text-gray-300">
              <div className="bg-slate-950/60 p-3 rounded-lg border border-gray-800/80 space-y-1.5 text-[11px]">
                <p><span className="text-gray-500">Motorista:</span> <span className="text-white font-bold">{selectedGateRecord.motorista}</span></p>
                <p><span className="text-gray-500">Documento de Transporte:</span> <span className="text-white font-bold">DT {selectedGateRecord.dt}</span></p>
                <p><span className="text-gray-500">Tipo Veículo:</span> <span className="text-gray-300">{selectedGateRecord.tipoCarreta}</span></p>
                <p><span className="text-gray-500">Entrada Portaria:</span> <span className="text-gray-300">{selectedGateRecord.entradaPortaria}</span></p>
              </div>

              {/* Status input field */}
              <div className="space-y-1.5">
                <label className="text-gray-400 text-[10px] uppercase font-bold">Status do Pátio:</label>
                <select 
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full bg-slate-950 text-gray-200 border border-gray-850 rounded-lg p-2.5 outline-none focus:border-indigo-500 font-mono text-xs"
                >
                  <option value="Fila de Espera">Fila de Espera</option>
                  <option value="Em Operação">Em Operação</option>
                  <option value="Finalizado">Finalizado (Liberar Saída)</option>
                  <option value="Finalizado - Forçado">Finalizado - Forçado</option>
                </select>
              </div>

              {/* Doca input field */}
              <div className="space-y-1.5">
                <label className="text-gray-400 text-[10px] uppercase font-bold">Alocação de Doca:</label>
                <select 
                  value={editDoca}
                  onChange={(e) => setEditDoca(e.target.value)}
                  className="w-full bg-slate-950 text-gray-200 border border-gray-850 rounded-lg p-2.5 outline-none focus:border-indigo-500 font-mono text-xs"
                >
                  <option value="Estacionamento (Pátio)">Estacionamento (Pátio)</option>
                  <option value="Doca 1">Doca 1 (Recebimento Drop)</option>
                  <option value="Doca 2">Doca 2 (Expedição Direta)</option>
                  <option value="Doca 3">Doca 3 (Consolidação Baldeio)</option>
                  <option value="Doca 4">Doca 4 (Carregamento Solto)</option>
                  <option value="Doca 5">Doca 5 (Disponível)</option>
                  <option value="Doca 6">Doca 6 (Disponível)</option>
                  <option value="Doca 7">Doca 7 (Disponível)</option>
                  <option value="Doca 8">Doca 8 (Disponível)</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button 
                onClick={() => setSelectedGateRecord(null)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-750 text-gray-300 rounded-xl text-xs font-bold transition-all"
              >
                Voltar
              </button>
              <button 
                onClick={handleSaveGate}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/10 active:scale-95"
              >
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
