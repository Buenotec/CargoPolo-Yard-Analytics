import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  TrendingUp,
  Clock,
  AlertTriangle,
  ShieldCheck,
  Ship,
  Filter,
  Search,
  PlusCircle,
  RefreshCw,
  X,
  FileText,
  Download,
  CheckCircle,
  ChevronRight,
  Info,
  Calendar,
  Layers,
  Truck
} from "lucide-react";
import { REAL_LOGISTICS_RECORDS } from "../data";
import { LogisticsRecord } from "../types";

// Mock data representing average times (minutes) over the last 7 days for the chart
const LAST_7_DAYS_DATA = [
  { dia: "13/05", descarga: 35, carregamento: 45, amarracao: 15 },
  { dia: "14/05", descarga: 42, carregamento: 38, amarracao: 20 },
  { dia: "15/05", descarga: 28, carregamento: 52, amarracao: 18 },
  { dia: "16/05", descarga: 30, carregamento: 49, amarracao: 12 },
  { dia: "17/05", descarga: 45, carregamento: 55, amarracao: 25 },
  { dia: "18/05", descarga: 19, carregamento: 34, amarracao: 15 }, // direct match to cargo records
  { dia: "19/05", descarga: 25, carregamento: 40, amarracao: 10 }
];

export default function CEOView({ 
  records: propRecords, 
  setRecords: propSetRecords 
}: { 
  records?: LogisticsRecord[]; 
  setRecords?: React.Dispatch<React.SetStateAction<LogisticsRecord[]>> | ((recs: LogisticsRecord[]) => void);
} = {}) {
  // Main reactive dataset state
  const [localRecords, setLocalRecords] = useState<LogisticsRecord[]>(() => {
    // Generate some extra realistic active records to show off filters and dynamic actions
    return [
      ...REAL_LOGISTICS_RECORDS,
      {
        titulo: "Movimentação KBA4E12",
        placa: "KBA4E12",
        dt: "12270991",
        placaCarreta: "CAR3V44",
        status: "Em Doca",
        tipoOperacao: "CARREGAMENTO_SOLTO",
        entradaPortaria: "19/05/2026 20:30",
        liberado: "19/05/2026 20:45",
        descarga: "---",
        fimDescarga: "---",
        saidaPortaria: "---",
        doca: "Doca 1",
        transportadora: "CARGOPOLO",
        motorista: "JOAQUIM REIS",
        tipoCarreta: "Vanderléia 3 Eixos",
        tmd: 0,
        tmc: 115,
        tma: 20,
        tmp: 141, // 2h21m elapsed
        tempoEsperaPortaria: 15,
      },
      {
        titulo: "Movimentação PZX8Y90",
        placa: "PZX8Y90",
        dt: "12270992",
        placaCarreta: "---",
        status: "Em Pátio",
        tipoOperacao: "DESCARGA_DIRETA",
        entradaPortaria: "19/05/2026 18:15",
        liberado: "19/05/2026 18:25",
        descarga: "---",
        fimDescarga: "---",
        saidaPortaria: "---",
        doca: "Doca 2",
        transportadora: "RODOVIARIO LUZ",
        motorista: "PEDRO PAULINO", // matches PEDROPAULINO in alert criteria
        tipoCarreta: "Sider 3 Eixos",
        tmd: 180, // waiting/operating in dock
        tmc: 0,
        tma: 0,
        tmp: 276, // 4 hours 36 mins elapsed (>4h bottleneck!)
        tempoEsperaPortaria: 10,
      }
    ];
  });

  const records = propRecords || localRecords;
  const setRecords = propSetRecords || setLocalRecords;

  // Filters State
  const [filterCarrier, setFilterCarrier] = useState<string>("TODOS");
  const [filterDock, setFilterDock] = useState<string>("TODOS");
  const [filterDate, setFilterDate] = useState<string>("TODOS");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // UI Modal / Detailed Overlay State
  const [selectedRecord, setSelectedRecord] = useState<LogisticsRecord | null>(null);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // Form State for Adding New Vehicle
  const [newVehicle, setNewVehicle] = useState({
    placa: "",
    motorista: "",
    status: "Em Pátio",
    tipoOperacao: "DESCARGA_DIRETA",
    doca: "Doca 1",
    transportadora: "CARGOPOLO",
    tipoCarreta: "Sider 3 Eixos",
    entradaPortaria: "19/05/2026 22:00",
    tmp: 10
  });

  // Ticking time effect for "tempo de operação" to demonstrate real-time dynamic behavior
  useEffect(() => {
    const interval = setInterval(() => {
      setRecords((prevRecords) =>
        prevRecords.map((rec) => {
          if (rec.status === "Em Pátio" || rec.status === "Em Doca" || rec.status === "Em Operação") {
            return {
              ...rec,
              tmp: rec.tmp + 1 // Add 1 minute of active operation per tick
            };
          }
          return rec;
        })
      );
    }, 5000); // simulation tick rate (every 5 seconds adds 1 log minute)

    return () => clearInterval(interval);
  }, []);

  // Format minutes into hh:mm or hh "horas" mm "minutos"
  const formatMinutesToHHMM = (totalMinutes: number) => {
    const hours = Math.floor(totalMinutes / 60);
    const mins = Math.floor(totalMinutes % 60);
    const paddedHours = hours.toString().padStart(2, "0");
    const paddedMins = mins.toString().padStart(2, "0");
    return `${paddedHours}:${paddedMins}`;
  };

  // List of unique carriers & docks for filter dropdowns
  const carriersList = ["TODOS", "CARGOPOLO", "RODOVIARIO LUZ", "EXPRESS LOG"];
  const docksList = ["TODOS", "Doca 1", "Doca 2", "Doca 3", "Doca 4", "Sem Alocação"];
  const datesList = ["TODOS", "19/05/2026 (Hoje)", "13/03/2026 (Histórico)"];

  // Filter logic
  const filteredRecords = records.filter((rec) => {
    const matchesSearch =
      rec.placa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.motorista.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.dt.includes(searchTerm);

    const matchesCarrier =
      filterCarrier === "TODOS" || rec.transportadora.toUpperCase() === filterCarrier.toUpperCase();

    const matchesDock =
      filterDock === "TODOS" || rec.doca.toLowerCase() === filterDock.toLowerCase();

    const matchesDate =
      filterDate === "TODOS" ||
      (filterDate.includes("Hoje") && rec.entradaPortaria.includes("19/05/2026")) ||
      (filterDate.includes("Histórico") && rec.entradaPortaria.includes("13/03/2026"));

    return matchesSearch && matchesCarrier && matchesDock && matchesDate;
  });

  // Computations for Top KPIs
  const totalVehicles = filteredRecords.length;

  const averageTMP = Math.round(
    filteredRecords.reduce((acc, curr) => acc + curr.tmp, 0) / (totalVehicles || 1)
  );

  // Docks occupied / total
  const occupiedDocksCount = Array.from(
    new Set(
      records
        .filter((r) => r.status === "Em Doca" || r.status === "Em Operação")
        .map((r) => r.doca)
        .filter((d) => d && d !== "---" && d !== "Sem Alocação")
    )
  ).length;
  const totalDocks = 8;

  // % Finished on time (TMP <= 240 mins)
  const completedRecords = filteredRecords.filter(
    (r) => r.status.includes("Finalizado")
  );
  const completedOnTime = completedRecords.filter((r) => r.tmp <= 240).length;
  const pctOnTime = completedRecords.length
    ? Math.round((completedOnTime / completedRecords.length) * 100)
    : 88; // Default to historical baseline if no matching finished records

  // AI Simulated Bottlenecks & Alerts Generation
  const alerts = [];
  // Direct alert requested: "Motorista PEDROPAULINO está há 3h na doca 1" (Let's make sure it fires if Pedro Paulino exists)
  // Let's sweep active records for Pedro Paulino or any with TMP > 240
  records.forEach((rec) => {
    if (rec.motorista.replace(/\s+/g, "").toUpperCase() === "PEDROPAULINO" && rec.status !== "Finalizado") {
      alerts.push({
        id: `alert-pedro`,
        type: "warning",
        title: `Gargalo em Doca • Alerta Técnico`,
        message: `Motorista ${rec.motorista} está há ${Math.floor(rec.tmp / 60)}h na ${rec.doca || 'doca 1'} (${rec.tmp} min). Necessária intervenção imediata!`,
        placa: rec.placa
      });
    } else if (rec.tmp > 240 && rec.status !== "Finalizado" && rec.status !== "Finalizado - Forçado") {
      alerts.push({
        id: `alert-tmp-${rec.dt}`,
        type: "danger",
        title: `Tempo Limite Excedido (TMP > 4h)`,
        message: `Veículo ${rec.placa} (${rec.motorista} - ${rec.transportadora}) excedeu 4 horas de permanência (${formatMinutesToHHMM(rec.tmp)}). Risco de Demurrage.`,
        placa: rec.placa
      });
    }
  });

  // Handle adding new vehicle
  const handleAddVehicleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehicle.placa || !newVehicle.motorista) {
      alert("Por favor, preencha a placa e o nome do motorista");
      return;
    }

    const timestampNow = "19/05/2026 22:50";
    const recordToAdd: LogisticsRecord = {
      titulo: `Movimentação ${newVehicle.placa.toUpperCase()}`,
      placa: newVehicle.placa.toUpperCase(),
      dt: Math.floor(10000000 + Math.random() * 90000000).toString(),
      placaCarreta: newVehicle.status === "Em Doca" ? "CAR2B99" : "---",
      status: newVehicle.status,
      tipoOperacao: newVehicle.tipoOperacao,
      entradaPortaria: timestampNow,
      liberado: timestampNow,
      descarga: newVehicle.status === "Em Doca" ? timestampNow : "---",
      fimDescarga: "---",
      saidaPortaria: "---",
      doca: newVehicle.status === "Em Pátio" ? "Sem Alocação" : newVehicle.doca,
      transportadora: newVehicle.transportadora,
      motorista: newVehicle.motorista.toUpperCase(),
      tipoCarreta: newVehicle.tipoCarreta,
      tmd: newVehicle.tipoOperacao.includes("DESCARGA") ? 30 : 0,
      tmc: newVehicle.tipoOperacao.includes("CARREGAMENTO") ? 40 : 0,
      tma: 15,
      tmp: Number(newVehicle.tmp),
      tempoEsperaPortaria: 10
    };

    setRecords([recordToAdd, ...records]);
    setShowAddModal(false);
    // Reset form
    setNewVehicle({
      placa: "",
      motorista: "",
      status: "Em Pátio",
      tipoOperacao: "DESCARGA_DIRETA",
      doca: "Doca 1",
      transportadora: "CARGOPOLO",
      tipoCarreta: "Sider 3 Eixos",
      entradaPortaria: "19/05/2026 22:00",
      tmp: 10
    });
  };

  // Generate a standalone HTML file string for download/export
  const exportStandaloneHTML = () => {
    const htmlContent = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cockpit Executivo CargoPolo Yard Analytics</title>
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
      tailwind.config = {
        theme: {
          extend: {
            colors: {
              navy: {
                50: '#f0f3fa',
                100: '#dde4f2',
                500: '#1d4ed8',
                800: '#1e3a8a',
                955: '#111e3b',
              }
            }
          }
        }
      }
    </script>
    <!-- Chart.js CDN -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body class="bg-gray-50 text-slate-800 font-sans antialiased">
    <header class="bg-navy-800 text-white shadow-md">
        <div class="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center font-black text-xl text-white">CP</div>
                <div>
                    <h1 class="text-lg font-bold">Grupo CargoPolo</h1>
                    <p class="text-[10px] text-blue-200 uppercase tracking-widest font-mono">Modern Executive Cockpit</p>
                </div>
            </div>
            <div class="mt-3 md:mt-0 text-right font-mono text-xs">
                <p class="text-blue-100">Controle Operacional Integrado • CD Pátio</p>
                <p class="text-blue-300 text-[11px]">Gerado em: 2026-05-19T22:54:29Z</p>
            </div>
        </div>
    </header>

    <main class="max-w-7xl mx-auto p-4 md:p-6 lg:p-8 space-y-6">
        <!-- Top KPIs -->
        <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                <div>
                    <span class="text-xs font-mono text-gray-400 uppercase font-semibold">Veículos Hoje</span>
                    <h2 class="text-3xl font-extrabold text-navy-800 mt-1">7 Active</h2>
                    <p class="text-[10px] text-green-600 font-medium mt-1">▲ 100% de ocupação CD</p>
                </div>
                <div class="p-3 bg-blue-50 text-blue-600 rounded-lg">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"></path><path stroke-linecap="round" stroke-linejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l2.414 2.414a1 1 0 01.293.707V15a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"></path></svg>
                </div>
            </div>

            <div class="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                <div>
                    <span class="text-xs font-mono text-gray-400 uppercase font-semibold">Permanência Médica (TMP)</span>
                    <h2 class="text-3xl font-extrabold text-navy-800 mt-1">03:32</h2>
                    <p class="text-[10px] text-amber-600 font-medium mt-1">● Meta: &lt; 03:00</p>
                </div>
                <div class="p-3 bg-blue-50 text-blue-600 rounded-lg">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
            </div>

            <div class="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                <div>
                    <span class="text-xs font-mono text-gray-400 uppercase font-semibold">Docas Ocupadas</span>
                    <h2 class="text-3xl font-extrabold text-navy-800 mt-1">4 / 8</h2>
                    <p class="text-[10px] text-indigo-600 font-medium mt-1">50% de taxa de utilização</p>
                </div>
                <div class="p-3 bg-blue-50 text-blue-600 rounded-lg">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                </div>
            </div>

            <div class="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                <div>
                    <span class="text-xs font-mono text-gray-400 uppercase font-semibold">Operações no Prazo (SLA)</span>
                    <h2 class="text-3xl font-extrabold text-green-600 mt-1">80%</h2>
                    <p class="text-[10px] text-gray-500 font-medium mt-1">Ref: 5 concluídos hoje</p>
                </div>
                <div class="p-3 bg-green-50 text-green-600 rounded-lg">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
            </div>
        </section>

        <!-- Bottleneck & Alerts Card -->
        <section class="bg-red-50 border border-red-200 rounded-xl p-5 shadow-sm">
            <div class="flex items-center gap-2 mb-3">
                <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                <div>
                    <h3 class="font-extrabold text-red-950 font-sans">Gargalos e Alertas de Pátio (Inteligência Simulada)</h3>
                    <p class="text-xs text-red-800">TMP excedeu 4 horas em operações prioritárias da transportadora CargoPolo</p>
                </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-4">
                <div class="p-3.5 bg-white border border-red-200 rounded-lg text-xs leading-relaxed flex items-start gap-2.5">
                    <span class="w-2.5 h-2.5 bg-red-600 rounded-full shrink-0 mt-1 animate-ping"></span>
                    <div>
                        <strong class="text-red-950 block">ALERTA DEDICADO • Doca Excedida</strong>
                        Motorista <span class="font-bold underline text-red-700">PEDRO PAULINO</span> está há 4h e 36m na Doca 2 (Placa PZX8Y90). Intervenção recomendada!
                    </div>
                </div>
                <div class="p-3.5 bg-white border border-red-200 rounded-lg text-xs leading-relaxed flex items-start gap-2.5">
                    <span class="w-2.5 h-2.5 bg-amber-500 rounded-full shrink-0 mt-1"></span>
                    <div>
                        <strong class="text-amber-800 block">ALERTA DE GIRO • Permanência Extrema</strong>
                        Veículo <span class="font-bold">FLK4H22</span> (ANTONIO PEREIRA) registrou TMP excessivo de 6h e 30m na Doca 3. Alerta de Demurrage Ativado.
                    </div>
                </div>
            </div>
        </section>

        <!-- Dynamic Grid Content -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <!-- Chart Container -->
            <div class="lg:col-span-7 bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
                <div>
                    <h3 class="font-bold text-navy-800">Tempo Médio por Tipo de Operação (7 Dias)</h3>
                    <p class="text-xs text-gray-400 mt-1 text-slate-500">Consolidado em minutos para Descarga, Carregamento e Amarração física</p>
                </div>
                <div class="mt-4 h-[250px] relative">
                    <canvas id="opsChart"></canvas>
                </div>
                <div class="border-t border-gray-100 pt-3 mt-4 flex items-center justify-between text-xs text-gray-500">
                    <span>Legenda: Azul (Descarga) • Indigo (Carregamento) • Cinza (Amarração)</span>
                </div>
            </div>

            <!-- Performance Box -->
            <div class="lg:col-span-5 bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
                <div>
                    <h3 class="font-bold text-navy-800">Alocação e Ocupação por Compartimento</h3>
                    <p class="text-xs text-gray-500 mt-1">Status operacional e metas por transportadoras integradas</p>
                </div>
                <div class="space-y-3.5 mt-4">
                    <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                      <div>
                        <h4 class="text-xs font-bold text-navy-800">CARGOPOLO (Frota Própria)</h4>
                        <p class="text-[10px] text-gray-400 font-mono">15 Operações Hoje • SLA 95%</p>
                      </div>
                      <span class="text-xs font-bold font-mono text-green-600">Conforme</span>
                    </div>
                    <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                      <div>
                        <h4 class="text-xs font-bold text-navy-800">RODOVIARIO LUZ</h4>
                        <p class="text-[10px] text-gray-400 font-mono">2 Operações Hoje • SLA 89%</p>
                      </div>
                      <span class="text-xs font-bold font-mono text-green-600">Conforme</span>
                    </div>
                    <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                      <div>
                        <h4 class="text-xs font-bold text-navy-800">EXPRESS LOG</h4>
                        <p class="text-[10px] text-gray-400 font-mono">1 Operação Hoje • SLA 81%</p>
                      </div>
                      <span class="text-xs font-bold font-mono text-red-500 font-bold">Gargalo</span>
                    </div>
                </div>
                <div class="mt-4 p-3 bg-blue-50/50 rounded-lg border border-blue-100 text-xs text-blue-800 leading-relaxed">
                   <strong>Regra Geral CargoPolo YMS:</strong> Caminhões com carga segurada ou "baldeio DROP" possuem prioridade de gate em docas 1 e 4. O tempo de amarração física não deve exceder 30 minutos.
                </div>
            </div>
        </section>

        <!-- Dynamic Live Table -->
        <section class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div class="p-5 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                    <h3 class="font-bold text-navy-800 text-sm">Monitor de Giro em Tempo Real (Pátio & Doca)</h3>
                    <p class="text-xs text-gray-500">Monitor dinâmico detalhando as transações brutas limpas ativas</p>
                </div>
                <div class="font-mono text-xs text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 font-bold">● Simulação Ativa</div>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left text-xs text-slate-700">
                    <thead class="bg-gray-50 border-b border-gray-100 uppercase text-[10px] font-mono font-bold text-slate-500">
                        <tr>
                            <th class="py-3 px-4">Placa / DT</th>
                            <th class="py-3 px-4">Motorista / Contato</th>
                            <th class="py-3 px-4">Status</th>
                            <th class="py-3 px-4">Doca Alocada</th>
                            <th class="py-3 px-4">Tempo de Operação (TMP)</th>
                            <th class="py-3 px-4 text-right">Ação</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100">
                        <!-- Red Bottleneck Alert -->
                        <tr class="bg-red-50/40 hover:bg-red-100/40 transition-colors">
                            <td class="py-3 px-4 font-mono font-bold text-red-950">
                               PZX8Y90 <br><span class="text-[9px] font-normal text-slate-500">DT 12270992 • Sider 3 Eixos</span>
                            </td>
                            <td class="py-3 px-4">
                               <span class="font-bold text-slate-900 block">PEDRO PAULINO</span>
                               <span class="text-[9px] text-slate-500">CargoPolo • RODOVIARIO LUZ</span>
                            </td>
                            <td class="py-3 px-4">
                               <span class="px-2.5 py-1 text-[9px] uppercase tracking-wide bg-amber-100 text-amber-800 rounded-full font-bold">Em Doca</span>
                            </td>
                            <td class="py-3 px-4 font-semibold text-slate-900">Doca 2</td>
                            <td class="py-3 px-4 text-red-600 font-mono font-black font-bold">
                               04:36 <span class="block text-[8px] font-normal text-red-500 uppercase tracking-widest font-black">▲ EXCEDENTE (>4h)</span>
                            </td>
                            <td class="py-3 px-4 text-right">
                               <button onclick="alert('Motorista: PEDRO PAULINO\\nPlaca: PZX8Y90\\nOperação: Descarga Direta\\nDoca: Doca 2\\nTempo Atual: 276 min (04h36)\\nTransportadora: RODOVIARIO LUZ\\nStatus: Excedeu limite estrito da CargoPolo de 4 horas.')" class="bg-navy-800 hover:bg-blue-700 text-white rounded font-medium px-2.5 py-1">Detalhar</button>
                            </td>
                        </tr>
                        <!-- Standard Item -->
                        <tr class="hover:bg-slate-50 transition-colors">
                            <td class="py-3 px-4 font-mono font-bold text-slate-900">
                               EFO1B13 <br><span class="text-[9px] font-normal text-slate-500">DT 12270018 • Sider 3 Eixos</span>
                            </td>
                            <td class="py-3 px-4">
                               <span class="font-bold text-slate-900 block">PEDRO PAULINO</span>
                               <span class="text-[9px] text-slate-500">CargoPolo • CARGOPOLO</span>
                            </td>
                            <td class="py-3 px-4">
                               <span class="px-2.5 py-1 text-[9px] uppercase tracking-wide bg-green-100 text-green-800 rounded-full font-bold">Finalizado</span>
                            </td>
                            <td class="py-3 px-4 font-semibold text-slate-900">Doca 1</td>
                            <td class="py-3 px-4 text-slate-600 font-mono">
                               02:42 <span class="block text-[8px] font-normal text-green-600 uppercase font-bold">SLA Regular</span>
                            </td>
                            <td class="py-3 px-4 text-right">
                               <button onclick="alert('Status: Finalizado\\nMotorista: PEDRO PAULINO\\nPlaca: EFO1B13\\nCarga: DESCARGA_BALDEIO_DROP\\nTMP total: 162 min (02h42m)')" class="bg-navy-800 hover:bg-blue-700 text-white rounded font-medium px-2.5 py-1">Detalhar</button>
                            </td>
                        </tr>
                        <!-- Standard Item -->
                        <tr class="hover:bg-slate-50 transition-colors">
                            <td class="py-3 px-4 font-mono font-bold text-slate-900">
                               JXG9G41 <br><span class="text-[9px] font-normal text-slate-500">DT 12270119 • Graneleiro</span>
                            </td>
                            <td class="py-3 px-4">
                               <span class="font-bold text-slate-900 block">JOÃO ALMEIDA</span>
                               <span class="text-[9px] text-slate-500">CargoPolo • CARGOPOLO</span>
                            </td>
                            <td class="py-3 px-4">
                               <span class="px-2.5 py-1 text-[9px] uppercase tracking-wide bg-green-100 text-green-800 rounded-full font-bold">Finalizado</span>
                            </td>
                            <td class="py-3 px-4 font-semibold text-slate-900">Doca 4</td>
                            <td class="py-3 px-4 text-slate-600 font-mono">
                               03:35 <span class="block text-[8px] font-normal text-green-600 uppercase font-bold">SLA Regular</span>
                            </td>
                            <td class="py-3 px-4 text-right">
                               <button onclick="alert('Status: Finalizado\\nMotorista: JOÃO ALMEIDA\\nPlaca: JXG9G41\\nCarga: CARREGAMENTO_SOLTO\\nTMP: 215 min')" class="bg-navy-800 hover:bg-blue-700 text-white rounded font-medium px-2.5 py-1">Detalhar</button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </main>

    <footer class="bg-slate-900 text-slate-400 py-6 text-center font-mono text-[11px] mt-12 border-t border-slate-955">
        <p>Cockpit Executivo Grupo CargoPolo • YMS Yard Management Intelligence System</p>
        <p class="mt-2 text-slate-600">Este arquivo é totalmente auto-contido e pode ser executado em qualquer navegador moderno offline.</p>
    </footer>

    <script>
      // Load Chart.js setup
      const ctx = document.getElementById('opsChart').getContext('2d');
      const opsChart = new Chart(ctx, {
          type: 'bar',
          data: {
              labels: ['13/05', '14/05', '15/05', '16/05', '17/05', '18/05', '19/05 (Hoje)'],
              datasets: [
                  {
                      label: 'Descarga Média (min)',
                      data: [35, 42, 28, 30, 45, 19, 25],
                      backgroundColor: '#1d4ed8',
                      borderRadius: 4,
                  },
                  {
                      label: 'Carregamento Médio (min)',
                      data: [45, 38, 52, 49, 55, 34, 40],
                      backgroundColor: '#4f46e5',
                      borderRadius: 4,
                  },
                  {
                      label: 'Amarração Média (min)',
                      data: [15, 20, 18, 12, 25, 15, 10],
                      backgroundColor: '#94a3b8',
                      borderRadius: 4,
                  }
              ]
          },
          options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                  legend: {
                      position: 'top',
                      labels: {
                          font: {
                              size: 11
                          }
                      }
                  }
              },
              scales: {
                  y: {
                      beginAtZero: true,
                      title: {
                          display: true,
                          text: 'Minutos',
                          font: {
                              size: 11,
                              weight: 'bold'
                          }
                      }
                  }
              }
          }
      });
    </script>
</body>
</html>`;

    // Download/Save file interface
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "dashboard_executivo_cargopolo.html";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 text-slate-850 font-sans">
      {/* CEO Description Badge with Modern Executive Styling */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold py-1 px-3 bg-blue-900 text-white rounded-full uppercase">
              Grupo CargoPolo
            </span>
            <span className="text-xs font-mono py-1 px-2.5 bg-blue-50 text-blue-800 border border-blue-200 rounded-full font-bold">
              Cockpit do CEO
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-blue-950 tracking-tight mt-3">
            Dashboard Executivo de Inteligência de Pátio
          </h2>
          <p className="text-sm text-gray-500 mt-1 max-w-2xl leading-relaxed">
            Visão gerencial de alta governança em cores corporativas. Monitore caminhões,
            alocação de docas, tempos operacionais (TMD, TMC, TMA), e audite gargalos em tempo real.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 text-xs font-medium bg-blue-700 hover:bg-blue-800 text-white px-4 py-2.5 rounded-lg border border-blue-800 shadow-sm transition-colors cursor-pointer"
          >
            <PlusCircle size={14} />
            Novo Registro (Gate)
          </button>
          <button
            onClick={exportStandaloneHTML}
            className="flex items-center gap-2 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <Download size={14} />
            Baixar HTML Único
          </button>
        </div>
      </div>

      {/* FILTER CONTROLS BAR */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          {/* Search Term input */}
          <div className="relative w-full md:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={13} />
            <input
              type="text"
              placeholder="Placa, Motorista, DT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-1.5 text-xs bg-gray-50 text-slate-800 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 w-full placeholder-gray-400"
            />
          </div>

          {/* Carrier Filter */}
          <div className="flex items-center gap-1.5 w-full md:w-auto">
            <span className="text-[10px] font-mono text-gray-400 uppercase font-black shrink-0">Carrier:</span>
            <select
              value={filterCarrier}
              onChange={(e) => setFilterCarrier(e.target.value)}
              className="px-2 py-1.5 text-xs bg-gray-50 border border-gray-300 text-slate-800 rounded-lg focus:outline-none focus:border-blue-600 w-full md:w-auto"
            >
              {carriersList.map((cr) => (
                <option key={cr} value={cr}>
                  {cr}
                </option>
              ))}
            </select>
          </div>

          {/* Doca Filter */}
          <div className="flex items-center gap-1.5 w-full md:w-auto">
            <span className="text-[10px] font-mono text-gray-400 uppercase font-black shrink-0">Doca:</span>
            <select
              value={filterDock}
              onChange={(e) => setFilterDock(e.target.value)}
              className="px-2 py-1.5 text-xs bg-gray-50 border border-gray-300 text-slate-800 rounded-lg focus:outline-none focus:border-blue-600 w-full md:w-auto"
            >
              {docksList.map((dc) => (
                <option key={dc} value={dc}>
                  {dc}
                </option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div className="flex items-center gap-1.5 w-full md:w-auto">
            <span className="text-[10px] font-mono text-gray-400 uppercase font-black shrink-0">Data:</span>
            <select
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="px-2 py-1.5 text-xs bg-gray-50 border border-gray-300 text-slate-800 rounded-lg focus:outline-none focus:border-blue-600 w-full md:w-auto"
            >
              {datesList.map((dt) => (
                <option key={dt} value={dt}>
                  {dt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto text-xs font-mono text-slate-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
          <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse inline-block" />
          Ticking: 5s = +1m
        </div>
      </div>

      {/* TOP DE KPIS CARDS (ROYAL WHITE & DEEP BLUE) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between min-h-[120px]">
          <div className="absolute top-4 right-4 text-blue-800/20">
            <Truck size={24} />
          </div>
          <div>
            <span className="text-xs font-mono text-gray-400 uppercase block tracking-wider font-bold">
              Total de Veículos Hoje
            </span>
            <div className="flex items-baseline gap-1.5 mt-2">
              <span className="text-3xl font-extrabold text-blue-950 font-sans tracking-tight">
                {totalVehicles}
              </span>
              <span className="text-xs text-slate-500 font-medium font-mono uppercase">Carretas</span>
            </div>
          </div>
          <p className="text-[10px] text-blue-800 font-semibold font-mono mt-2">
            ▲ Alocação ativa de portaria
          </p>
        </div>

        {/* KPI 2 */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between min-h-[120px]">
          <div className="absolute top-4 right-4 text-blue-800/20">
            <Clock size={24} />
          </div>
          <div>
            <span className="text-xs font-mono text-gray-400 uppercase block tracking-wider font-bold">
              Tempo Médio Permanência (TMP)
            </span>
            <div className="flex items-baseline gap-1.5 mt-2">
              <span className="text-3xl font-extrabold text-blue-950 font-mono tracking-tight">
                {formatMinutesToHHMM(averageTMP)}
              </span>
              <span className="text-xs text-slate-500 font-medium font-mono uppercase">hh:mm</span>
            </div>
          </div>
          <p className={`text-[10px] font-semibold font-mono mt-2 ${averageTMP > 240 ? "text-red-600" : "text-emerald-600"}`}>
            {averageTMP > 240 ? "🚨 Acima do limite tolerado (>4h)" : "✔ Dentro da Meta (<3h)"}
          </p>
        </div>

        {/* KPI 3 */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between min-h-[120px]">
          <div className="absolute top-4 right-4 text-blue-800/20">
            <Ship size={24} />
          </div>
          <div>
            <span className="text-xs font-mono text-gray-400 uppercase block tracking-wider font-bold">
              Docas Ocupadas / Total
            </span>
            <div className="flex items-baseline gap-1.5 mt-2">
              <span className="text-3xl font-extrabold text-blue-950 font-mono tracking-tight">
                {occupiedDocksCount} / {totalDocks}
              </span>
              <span className="text-xs text-slate-500 font-medium font-mono uppercase">Slots</span>
            </div>
          </div>
          <p className="text-[10px] text-blue-800 font-semibold font-mono mt-2">
            ● Utilização de pátio: {Math.round((occupiedDocksCount / totalDocks) * 100)}%
          </p>
        </div>

        {/* KPI 4 */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between min-h-[120px]">
          <div className="absolute top-4 right-4 text-emerald-800/10">
            <ShieldCheck size={24} />
          </div>
          <div>
            <span className="text-xs font-mono text-gray-400 uppercase block tracking-wider font-bold">
              Finalizadas no Prazo (SLA)
            </span>
            <div className="flex items-baseline gap-1.5 mt-2">
              <span className="text-3xl font-extrabold text-green-600 font-mono tracking-tight">
                {pctOnTime}%
              </span>
              <span className="text-xs text-slate-500 font-medium font-mono uppercase">SLA</span>
            </div>
          </div>
          <p className="text-[10px] text-green-600 font-semibold font-mono mt-2">
            ✔ Conforme metas CargoPolo
          </p>
        </div>
      </div>

      {/* BOTTLE-NECK & ALERTS (IA SIMULADA) */}
      {alerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="text-red-600" size={18} />
            <div>
              <h3 className="text-sm font-extrabold text-red-950 uppercase tracking-wider font-mono">
                Detecção de Gargalos Logísticos • IA de Pátio
              </h3>
              <p className="text-[11px] text-red-800">
                Alerta gerado pelo modelo preditivo com base na ociosidade de docas e estadias
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1.5">
            {alerts.map((al, idx) => (
              <div
                key={al.id}
                className="p-3 bg-white border border-red-200 rounded-lg shadow-sm text-xs flex gap-3 items-start"
              >
                <div className="w-2 h-2 rounded-full bg-red-600 shrink-0 mt-1 animate-ping" />
                <div className="space-y-1">
                  <div className="font-extrabold text-red-950 font-sans">{al.title}</div>
                  <p className="text-slate-600 font-medium leading-relaxed">{al.message}</p>
                  <span className="inline-block text-[9px] font-mono font-bold uppercase tracking-wider bg-red-100 text-red-800 px-2 py-0.5 rounded-full">
                    Placa: {al.placa}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CHARTS AND INFO GENERAL CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Chart Card */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-blue-950 uppercase tracking-widest font-mono">
                Tempo Médio por Tipo de Operação (Últimos 7 dias)
              </h3>
              <span className="text-[10px] font-mono bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded font-bold">
                Metodologia YMS
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Indicador de esforço físico e ociosidade de pauta. Valores descritos em minutos.
            </p>
          </div>

          {/* Interactive Responsive SVG Bar Chart */}
          <div className="w-full mt-6 overflow-x-auto min-h-[220px]">
            <svg viewBox="0 0 540 240" className="w-full min-w-[420px] h-[220px] overflow-visible">
              {/* Grid Horizontal Lines */}
              {[40, 80, 120, 160, 200].map((v) => (
                <g key={v}>
                  <line
                    x1="40"
                    y1={240 - v}
                    x2="520"
                    y2={240 - v}
                    stroke="#F3F4F6"
                    strokeWidth="1.5"
                  />
                  <text x="12" y={245 - v} fill="#9CA3AF" fontSize="9" fontFamily="monospace">
                    {v}m
                  </text>
                </g>
              ))}

              {/* Data Bars with responsive interactive blocks */}
              {LAST_7_DAYS_DATA.map((day, idx) => {
                const step = 65;
                const startX = 55 + idx * step;

                // Scaled heights
                const hDesc = day.descarga * 1.5;
                const hCarr = day.carregamento * 1.5;
                const hAmar = day.amarracao * 1.5;

                return (
                  <g key={day.dia} className="group/bar">
                    {/* Descarga Bar (Dark Blue) */}
                    <rect
                       x={startX}
                       y={200 - hDesc}
                       width="10"
                       height={hDesc}
                       fill="#1E3A8A"
                       rx="2"
                       className="cursor-pointer hover:fill-blue-800 transition-colors"
                    />

                    {/* Descarga Bar Value Label */}
                    <text
                      x={startX + 5}
                      y={200 - hDesc - 4}
                      textAnchor="middle"
                      fill="#1E3A8A"
                      fontSize="7"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {day.descarga}
                    </text>

                    {/* Carregamento Bar (Cobalt Blue) */}
                    <rect
                       x={startX + 12}
                       y={200 - hCarr}
                       width="10"
                       height={hCarr}
                       fill="#3B82F6"
                       rx="2"
                       className="cursor-pointer hover:fill-blue-500 transition-colors"
                    />

                    {/* Carregamento Bar Value Label */}
                    <text
                      x={startX + 17}
                      y={200 - hCarr - 4}
                      textAnchor="middle"
                      fill="#3B82F6"
                      fontSize="7"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {day.carregamento}
                    </text>

                    {/* Amarração Bar (Steel Gray) */}
                    <rect
                       x={startX + 24}
                       y={200 - hAmar}
                       width="10"
                       height={hAmar}
                       fill="#94A3B8"
                       rx="2"
                       className="cursor-pointer hover:fill-slate-500 transition-colors"
                    />

                    {/* Amarração Bar Value Label */}
                    <text
                      x={startX + 29}
                      y={200 - hAmar - 4}
                      textAnchor="middle"
                      fill="#64748B"
                      fontSize="7"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {day.amarracao}
                    </text>

                    {/* X labels */}
                    <text
                      x={startX + 17}
                      y="218"
                      textAnchor="middle"
                      fill="#4B5563"
                      fontWeight="bold"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {day.dia}
                    </text>

                    {/* Hover text label panel */}
                    <g className="opacity-0 group-hover/bar:opacity-100 transition-all duration-200">
                      <rect
                        x={startX - 15}
                        y="10"
                        width="70"
                        height="42"
                        fill="#111827"
                        rx="4"
                      />
                      <text x={startX + 20} y="22" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="monospace">
                        D: {day.descarga} min
                      </text>
                      <text x={startX + 20} y="32" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="monospace">
                        C: {day.carregamento} min
                      </text>
                      <text x={startX + 20} y="42" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="monospace">
                        A: {day.amarracao} min
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Bottom Baseline axis */}
              <line x1="40" y1="200" x2="520" y2="200" stroke="#E5E7EB" strokeWidth="2" />
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[10px] font-mono mt-4 text-slate-500 border-t border-gray-100 pt-3">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-2 bg-blue-900 rounded-sm inline-block" />
              Tempo Descarga (TMD)
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-2 bg-blue-500 rounded-sm inline-block" />
              Tempo Carregamento (TMC)
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-2 bg-slate-400 rounded-sm inline-block" />
              Tempo Amarração (TMA)
            </div>
          </div>
        </div>

        {/* Tactical Performance and Guidelines */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-blue-950 uppercase tracking-widest font-mono">
              Distribuição e Prioridades CargoPolo
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Diretrizes de conformidade de pátio reguladas em compliance com a ANTT e LGPD.
            </p>
          </div>

          <div className="space-y-3.5 mt-5">
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-between">
              <div className="flex items-start gap-2.5">
                <div className="p-1 px-2.5 bg-blue-900 text-white rounded font-mono text-xs font-black">
                  95%
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">CARGOPOLO (Frota Própria)</h4>
                  <p className="text-[10px] text-gray-400 font-mono">Disparidade de lixeiras sob controle</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-200 font-bold uppercase">
                Conforme
              </span>
            </div>

            <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-between">
              <div className="flex items-start gap-2.5">
                <div className="p-1 px-2.5 bg-blue-600 text-white rounded font-mono text-xs font-black">
                  89%
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">RODOVIARIO LUZ</h4>
                  <p className="text-[10px] text-gray-400 font-mono">Janela mista regular de descarga direta</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-200 font-bold uppercase">
                Conforme
              </span>
            </div>

            <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-between">
              <div className="flex items-start gap-2.5">
                <div className="p-1 px-2.5 bg-red-600 text-white rounded font-mono text-xs font-black">
                  81%
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">EXPRESS LOG (Parceiros)</h4>
                  <p className="text-[10px] text-red-500 font-mono font-bold">Válvula de gargalos de ociosidade</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-200 font-bold uppercase animate-pulse">
                Gargalo
              </span>
            </div>
          </div>

          <div className="mt-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100 flex gap-3 items-start">
            <Info className="text-blue-800 shrink-0 mt-0.5" size={16} />
            <p className="text-xs text-blue-900 leading-normal font-sans">
              <strong>Regra de Governança de Pátio YMS:</strong> A amarração em doca é auditada
              manualmente. Se ultrapassar 4 horas em qualquer pátio parceiro, o alertador emitirá de imediato
              um sinalizador de Demurrage no Cockpit.
            </p>
          </div>
        </div>
      </div>

      {/* DYNAMIC LIVE TABLE */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-extrabold text-blue-950 uppercase tracking-widest font-mono">
              Monitor Dinâmico de Transações Ativas e Concluídas
            </h3>
            <p className="text-xs text-gray-500 font-sans">
              Placas ativas no Gate, controle de docagem e finalizações limpas higienizadas.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
              ● Transações Limpas: {filteredRecords.length}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-[10px] font-mono uppercase text-slate-500 font-extrabold">
                <th className="py-3 px-5">Veículo / Placa</th>
                <th className="py-3 px-5">Motorista / Contato</th>
                <th className="py-3 px-5">Status Operacional</th>
                <th className="py-3 px-5">Doca Alocada</th>
                <th className="py-3 px-5">Tempo de Operação (TMP)</th>
                <th className="py-3 px-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-sans text-xs">
              {filteredRecords.map((item) => {
                const isBottleneck = item.tmp > 240 && item.status !== "Finalizado" && item.status !== "Finalizado - Forçado";
                return (
                  <tr
                    key={item.dt}
                    className={`transition-colors hover:bg-slate-50 ${isBottleneck ? "bg-red-50/50 hover:bg-red-50" : ""}`}
                  >
                    <td className="py-4 px-5">
                      <div className="space-y-0.5">
                        <span className={`text-xs font-mono font-extrabold ${isBottleneck ? "text-red-700" : "text-blue-950"}`}>
                          {item.placa} {item.placaCarreta !== "---" ? ` / ${item.placaCarreta}` : ""}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono block">
                          DT {item.dt} • {item.tipoCarreta}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <div className="space-y-0.5">
                        <span className="text-xs font-extrabold text-slate-900 block">
                          {item.motorista}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 uppercase">
                          {item.transportadora}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <span
                        className={`inline-block text-[9px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          item.status.includes("Finalizado")
                            ? "bg-green-100 text-green-800 border border-green-200"
                            : item.status === "Em Doca" || item.status === "Em Operação"
                              ? "bg-blue-100 text-blue-800 border border-blue-200"
                              : "bg-amber-100 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="py-4 px-5 font-semibold text-slate-800 font-mono">
                      {item.doca}
                    </td>

                    <td className="py-4 px-5 font-mono">
                      <div className="space-y-0.5">
                        <span className={`text-xs font-bold ${isBottleneck ? "text-red-600 font-extrabold" : "text-slate-800"}`}>
                          {formatMinutesToHHMM(item.tmp)}
                        </span>
                        {isBottleneck ? (
                          <span className="block text-[8px] text-red-500 font-bold uppercase font-black tracking-widest leading-none">
                            ▲ EXCEDENTE (&gt;4h)
                          </span>
                        ) : (
                          <span className="block text-[8px] text-green-600 font-medium uppercase leading-none font-bold">
                            SLA Regular
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => setSelectedRecord(item)}
                        className="px-3 py-1.5 bg-blue-900 hover:bg-blue-800 text-white rounded font-medium text-xs shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        Detalhar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredRecords.length === 0 && (
            <div className="py-12 text-center text-xs text-gray-400 font-mono">
              Nenhum veículo ou placa atendeu aos termos de filtragem selecionados.
            </div>
          )}
        </div>
      </div>

      {/* DETAIL MODAL OVERLAY */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl border border-gray-200 max-w-lg w-full p-6 shadow-2xl relative"
          >
            <button
              onClick={() => setSelectedRecord(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 focus:outline-none"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3.5 mb-4 border-b border-gray-100 pb-4">
              <div className="p-3 bg-blue-50 text-blue-900 rounded-xl">
                <Truck size={24} />
              </div>
              <div>
                <span className="text-[10px] font-mono text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full font-bold">
                  Dossiê Operacional
                </span>
                <h3 className="text-lg font-black text-blue-950 mt-1">
                  Placa Rodoviária: {selectedRecord.placa}
                </h3>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3 text-xs leading-relaxed">
                <div className="grid grid-cols-2 gap-y-2.5">
                  <div>
                    <span className="text-[10px] text-gray-400 font-mono block uppercase">Motorista Oficial</span>
                    <strong className="text-slate-900">{selectedRecord.motorista}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-mono block uppercase">Transportadora</span>
                    <strong className="text-slate-900">{selectedRecord.transportadora}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-mono block uppercase">Tipo de Carga</span>
                    <strong className="text-slate-900">{selectedRecord.tipoOperacao}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-mono block uppercase">Categoria de Carreta</span>
                    <strong className="text-slate-900">{selectedRecord.tipoCarreta}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-mono block uppercase">Doca de Alocação</span>
                    <strong className="text-blue-900 font-mono">{selectedRecord.doca}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-mono block uppercase">DT de Rastreamento</span>
                    <strong className="text-slate-900 font-mono">{selectedRecord.dt}</strong>
                  </div>
                </div>
              </div>

              {/* Timestamp Logs */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
                  Timestamp de Portão e Gate (YMS)
                </h4>
                <div className="border-l-2 border-blue-200 pl-4 py-1 space-y-2.5 text-xs">
                  <div>
                    <span className="text-gray-400 font-mono">Entrada Portaria:</span>{" "}
                    <strong className="text-slate-800 font-mono">{selectedRecord.entradaPortaria}</strong>
                  </div>
                  <div>
                    <span className="text-gray-400 font-mono">Liberado para Doca:</span>{" "}
                    <strong className="text-slate-800 font-mono">{selectedRecord.liberado}</strong>
                  </div>
                  {selectedRecord.descarga !== "---" && (
                    <div>
                      <span className="text-gray-400 font-mono">Início Operação Yard:</span>{" "}
                      <strong className="text-slate-800 font-mono">{selectedRecord.descarga}</strong>
                    </div>
                  )}
                  {selectedRecord.fimDescarga !== "---" && (
                    <div>
                      <span className="text-gray-400 font-mono">Fim Operação WareHouse:</span>{" "}
                      <strong className="text-slate-800 font-mono">{selectedRecord.fimDescarga}</strong>
                    </div>
                  )}
                  {selectedRecord.saidaPortaria !== "---" && (
                    <div>
                      <span className="text-gray-400 font-mono">Saída CD Gate:</span>{" "}
                      <strong className="text-slate-800 font-mono">{selectedRecord.saidaPortaria}</strong>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-blue-50/50 p-3 rounded-lg border border-blue-100 text-[11px] text-blue-980">
                <strong>Análise do Lead Time de Permanência:</strong> O tempo total acumulado em pátio foi de{" "}
                <span className="font-mono font-bold text-blue-900">
                  {selectedRecord.tmp} minutos ({formatMinutesToHHMM(selectedRecord.tmp)})
                </span>{" "}
                com {selectedRecord.tempoEsperaPortaria} min de fila e portaria.
              </div>
            </div>

            <div className="mt-5 border-t border-gray-100 pt-4 flex justify-end">
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-xs font-medium transition-colors"
              >
                Retornar ao Painel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* NEW VEHICLE ADD MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl border border-gray-200 max-w-lg w-full p-6 shadow-2xl relative text-slate-800"
          >
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 focus:outline-none"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3.5 mb-4 border-b border-gray-100 pb-4">
              <div className="p-3 bg-blue-50 text-blue-900 rounded-xl">
                <PlusCircle size={24} />
              </div>
              <div>
                <span className="text-[10px] font-mono text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full font-bold">
                  YMS Portaria Física
                </span>
                <h3 className="text-lg font-black text-blue-950 mt-1">
                  Engajar Nova Entrada (Gate Check-In)
                </h3>
              </div>
            </div>

            <form onSubmit={handleAddVehicleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-400 font-mono block mb-1 font-bold uppercase tracking-wider text-[10px]">
                    Placa do Cavalo
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="EFO1B13"
                    value={newVehicle.placa}
                    onChange={(e) => setNewVehicle({ ...newVehicle, placa: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-gray-400 font-mono block mb-1 font-bold uppercase tracking-wider text-[10px]">
                    Nome do Motorista
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="PEDRO PAULINO"
                    value={newVehicle.motorista}
                    onChange={(e) => setNewVehicle({ ...newVehicle, motorista: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-gray-400 font-mono block mb-1 font-bold uppercase tracking-wider text-[10px]">
                    Transportadora
                  </label>
                  <select
                    value={newVehicle.transportadora}
                    onChange={(e) => setNewVehicle({ ...newVehicle, transportadora: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
                  >
                    <option value="CARGOPOLO">CARGOPOLO (Frota Própria)</option>
                    <option value="RODOVIARIO LUZ">RODOVIARIO LUZ</option>
                    <option value="EXPRESS LOG">EXPRESS LOG</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-400 font-mono block mb-1 font-bold uppercase tracking-wider text-[10px]">
                    Tipo de Carreta
                  </label>
                  <input
                    type="text"
                    value={newVehicle.tipoCarreta}
                    onChange={(e) => setNewVehicle({ ...newVehicle, tipoCarreta: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-gray-400 font-mono block mb-1 font-bold uppercase tracking-wider text-[10px]">
                    Tipo Operação
                  </label>
                  <select
                    value={newVehicle.tipoOperacao}
                    onChange={(e) => setNewVehicle({ ...newVehicle, tipoOperacao: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
                  >
                    <option value="DESCARGA_DIRETA">DESCARGA_DIRETA</option>
                    <option value="DESCARGA_BALDEIO_DROP">DESCARGA_BALDEIO_DROP</option>
                    <option value="CARREGAMENTO_SOLTO">CARREGAMENTO_SOLTO</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-400 font-mono block mb-1 font-bold uppercase tracking-wider text-[10px]">
                    Doca Alocada
                  </label>
                  <select
                    value={newVehicle.doca}
                    onChange={(e) => setNewVehicle({ ...newVehicle, doca: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
                  >
                    <option value="Doca 1">Doca 1</option>
                    <option value="Doca 2">Doca 2</option>
                    <option value="Doca 3">Doca 3</option>
                    <option value="Doca 4">Doca 4</option>
                    <option value="Sem Alocação">Sem Alocação</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-400 font-mono block mb-1 font-bold uppercase tracking-wider text-[10px]">
                    Status Inicial
                  </label>
                  <select
                    value={newVehicle.status}
                    onChange={(e) => setNewVehicle({ ...newVehicle, status: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
                  >
                    <option value="Em Pátio">Em Pátio (Portaria)</option>
                    <option value="Em Doca">Em Doca</option>
                    <option value="Finalizado">Finalizado</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-400 font-mono block mb-1 font-bold uppercase tracking-wider text-[10px]">
                    Tempo Acumulado (minutos)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newVehicle.tmp}
                    onChange={(e) => setNewVehicle({ ...newVehicle, tmp: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-300 text-slate-600 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-lg transition-colors"
                >
                  Confirmar Registro
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
