import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Smartphone, 
  RotateCw, 
  CheckCircle2, 
  Clock, 
  Grid, 
  Bell, 
  User, 
  MapPin, 
  AlertTriangle,
  FileText,
  Truck,
  Phone,
  Maximize2,
  Minimize2,
  CheckCircle,
  QrCode,
  X
} from "lucide-react";

interface Operacao {
  id: string;
  placa: string;
  motorista: string;
  status: "EM PATIO" | "EM DOCA" | "FINALIZADO";
  doca: string;
  tempo: string;
  transportadora: string;
}

export default function MotoristaView() {
  // Mobile App Inner Navigation Tabs
  const [mobileTab, setMobileTab] = useState<"operacoes" | "docas" | "alertas" | "perfil">("operacoes");
  
  // Exclusive Fullscreen Mobile Mode toggle (Perfect for mobile display test!)
  const [isPureMobile, setIsPureMobile] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [helpRequested, setHelpRequested] = useState(false);
  const [showQrCodeModal, setShowQrCodeModal] = useState(false);

  // Simulated operations using actual mock data matching user specifications (BTR5261, PEDRO PAULINO, etc.)
  const [operacoes, setOperacoes] = useState<Operacao[]>([
    {
      id: "op-1",
      placa: "BTR5261",
      motorista: "PEDRO PAULINO",
      status: "EM DOCA",
      doca: "Doca 3",
      tempo: "145 min",
      transportadora: "CargoPolo Transportes"
    },
    {
      id: "op-2",
      placa: "GHY2A90",
      motorista: "Carlos Souza",
      status: "EM PATIO",
      doca: "Nenhuma (Estacionamento)",
      tempo: "28 min",
      transportadora: "Veloce Logística"
    },
    {
      id: "op-3",
      placa: "PTG1895",
      motorista: "Marcelo Reis",
      status: "EM PATIO",
      doca: "Nenhuma (Estacionamento)",
      tempo: "75 min",
      transportadora: "TransGeral"
    },
    {
      id: "op-4",
      placa: "BYP0987",
      motorista: "Julio Nogueira",
      status: "FINALIZADO",
      doca: "Doca 1 (Saída)",
      tempo: "310 min",
      transportadora: "CargoPolo Transportes"
    }
  ]);

  // Status for 8 docks as specified by the user
  const [docasData, setDocasData] = useState([
    { id: 1, status: "Ocupada", placa: "BYP0987", color: "border-rose-500 text-rose-400 bg-rose-500/10" },
    { id: 2, status: "Livre", placa: "Disponível", color: "border-emerald-500 text-emerald-400 bg-emerald-500/10" },
    { id: 3, status: "Ag. Amarração", placa: "BTR5261", color: "border-amber-500 text-amber-400 bg-amber-500/10" },
    { id: 4, status: "Ocupada", placa: "MKL4920", color: "border-rose-500 text-rose-400 bg-rose-500/10" },
    { id: 5, status: "Livre", placa: "Disponível", color: "border-emerald-500 text-emerald-400 bg-emerald-500/10" },
    { id: 6, status: "Ag. Amarração", placa: "PTG1895", color: "border-amber-500 text-amber-400 bg-amber-500/10" },
    { id: 7, status: "Livre", placa: "Disponível", color: "border-emerald-500 text-emerald-400 bg-emerald-500/10" },
    { id: 8, status: "Livre", placa: "Disponível", color: "border-emerald-500 text-emerald-400 bg-emerald-500/10" },
  ]);

  // Alertas / Notificações
  const [alertas, setAlertas] = useState([
    {
      id: "alt-1",
      titulo: "Pronto para Amarração ⚠️",
      mensagem: "Sua carga está pronta para amarração e lona na Doca 3. Por favor, prossiga à cabine de segurança do pátio.",
      timestamp: "Há 2 min",
      urgente: true
    },
    {
      id: "alt-2",
      titulo: "Alerta de Limite Escopo 🚨",
      mensagem: "Tempo de espera excedido no pátio logístico (Setor E). Fale com o operador de pátio ou pressione Chamar Ajuda.",
      timestamp: "Há 15 min",
      urgente: true
    },
    {
      id: "alt-3",
      titulo: "Vistoria Realizada ✅",
      mensagem: "Check-in e vistoria física concluídos sem inconformidades.",
      timestamp: "Há 1 h",
      urgente: false
    }
  ]);

  // Simulating refresh state
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      // Simulate slight data updates
      setOperacoes(prev => 
        prev.map(op => {
          if (op.placa === "BTR5261") {
            const minutes = parseInt(op.tempo) + 2;
            return { ...op, tempo: `${minutes} min` };
          }
          return op;
        })
      );
      setIsRefreshing(false);
    }, 800);
  };

  const activeAppStyle = "w-full max-w-[370px] bg-slate-950 text-gray-100 rounded-[36px] border-[8px] border-slate-900 shadow-2xl relative overflow-hidden flex flex-col aspect-[9/19]";
  const pureAppStyle = "w-full max-w-md bg-slate-950 text-gray-100 min-h-[100vh] border-0 rounded-none shadow-none flex flex-col";

  return (
    <div className={`space-y-6 ${isPureMobile ? "p-0" : ""}`}>
      
      {/* Visual Header - Hidden when Pure Mobile is enabled */}
      {!isPureMobile && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[10px] font-mono py-1 px-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full font-bold uppercase tracking-widest">
              Navegação e Usabilidade Otimizada
            </span>
            <h2 className="text-2xl font-bold text-gray-100 tracking-tight">
              App Mobile CargoPolo
            </h2>
            <p className="text-sm text-gray-400 max-w-2xl leading-relaxed">
              Desenvolvemos abaixo uma simulação visual ultrafiel do smartphone do motorista.
              <strong className="text-indigo-400"> Gostaria de testar apenas a tela do celular?</strong> Clique no botão de <strong className="text-indigo-300">Modo Tela Cheia Mobile</strong> abaixo para ocupar a tela e ver como ele ficaria exclusivamente no seu dispositivo móvel!
            </p>
          </div>

          <button
            onClick={() => setIsPureMobile(true)}
            className="px-4 py-3 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-xs font-bold font-mono text-white rounded-xl flex items-center justify-center gap-2.5 transition-all cursor-pointer self-start md:self-center shadow-lg shadow-indigo-500/20 shrink-0 border border-indigo-500/30"
          >
            <Maximize2 size={14} />
            MUDAR PARA MODO MOBILE EXCLUSIVO
          </button>
        </div>
      )}

      {/* Main Container */}
      <div className={`flex justify-center items-center ${isPureMobile ? "min-h-screen bg-slate-950 p-0" : "py-4"}`}>
        
        {/* Fullscreen Floating Controls if Pure Mobile is True */}
        {isPureMobile && (
          <div className="fixed top-3 left-3 z-50">
            <button
              onClick={() => setIsPureMobile(false)}
              className="px-3 py-2 bg-slate-900/90 hover:bg-slate-800 text-gray-300 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 shadow-xl border border-gray-800 transition-all active:scale-95 text-white"
            >
              <Minimize2 size={13} />
              Voltar ao Painel
            </button>
          </div>
        )}

        {/* App Frame Generator */}
        <div className={isPureMobile ? pureAppStyle : activeAppStyle}>
          
          {/* Top Notch of Smartphone (only if inside physical frame mode) */}
          {!isPureMobile && (
            <div className="absolute top-0 inset-x-0 h-7 bg-slate-900 z-50 flex justify-center items-end pb-1">
              <div className="w-24 h-4 bg-slate-950 rounded-b-xl flex items-center justify-center gap-1 border-x border-b border-slate-900">
                <span className="w-1.5 h-1.5 bg-gray-850 rounded-full" />
                <span className="w-8 h-0.5 bg-gray-800 rounded-full inline-block" />
              </div>
            </div>
          )}

          {/* APP HEADER */}
          <div className="bg-indigo-950/95 border-b border-indigo-900/40 p-4 pt-10 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              <img 
                src="https://raw.githubusercontent.com/Buenotec/Logo_Cargo-Polo/8edfb94d2a989ba8d1cfc95d3a90591236d684d5/logo-topo-site.png" 
                alt="CargoPolo Logo" 
                className="h-7 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
              <div className="border-l border-indigo-800/60 pl-2">
                <p className="text-[10px] text-indigo-300 font-bold tracking-tight uppercase leading-none">Motorista</p>
                <p className="text-[8px] text-gray-455 mt-0.5">YMS Terminal</p>
              </div>
            </div>
            
            {/* Quick help trigger */}
            <button
              onClick={() => setHelpRequested(prev => !prev)}
              className={`p-1.5 rounded-lg border text-[10px] flex items-center gap-1.5 font-bold transition-all active:scale-95 cursor-pointer font-mono ${
                helpRequested 
                  ? "bg-rose-500/15 border-rose-500/30 text-rose-300 animate-pulse" 
                  : "bg-slate-900 border-gray-800 text-gray-300 hover:text-white"
              }`}
            >
              <Phone size={10} />
              Ajuda
            </button>
          </div>

          {/* HELP OVERLAY BANNER */}
          {helpRequested && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-rose-950/90 border-b border-rose-500/30 text-rose-200 px-4 py-2.5 text-[10px] font-mono flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                <span>Suporte solicitado! O pátio responderá em instantes.</span>
              </div>
              <a href="tel:1198765432" className="text-white underline font-bold">LIGAR AGORA</a>
            </motion.div>
          )}

          {/* TAB SCENE CONTAINER */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* TAB 1: OPERAÇÕES */}
            {mobileTab === "operacoes" && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-mono text-indigo-400 uppercase tracking-widest font-black">
                    Minhas Operações
                  </span>
                  <button
                    onClick={handleRefresh}
                    disabled={isRefreshing}
                    className="p-1 px-2.5 bg-slate-900 border border-gray-850 hover:border-gray-700 active:scale-95 disabled:opacity-50 text-[10px] text-gray-300 font-mono font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCw size={11} className={isRefreshing ? "animate-spin" : ""} />
                    {isRefreshing ? "..." : "Atualizar"}
                  </button>
                </div>

                {/* Operations List Cards */}
                <div className="space-y-3.5">
                  {operacoes.map((op) => {
                    let statusColor = "bg-amber-500/10 text-amber-400 border-amber-500/20";
                    if (op.status === "EM DOCA") statusColor = "bg-rose-500/10 text-rose-400 border-rose-500/20";
                    if (op.status === "FINALIZADO") statusColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";

                    return (
                      <div 
                        key={op.id} 
                        className={`bg-slate-900/80 border rounded-2xl p-4.5 space-y-3 shadow-lg hover:border-indigo-500/30 transition-all ${
                          op.placa === "BTR5261" ? "border-indigo-500/40 bg-indigo-950/20" : "border-slate-800/80"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-base font-black font-mono text-white tracking-wide flex items-center gap-1.5">
                            <Truck size={15} className="text-indigo-400" />
                            {op.placa}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${statusColor}`}>
                            {op.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-y-2.5 gap-x-2 text-[11px] border-t border-gray-900/60 pt-3">
                          <div>
                            <span className="text-gray-500 block uppercase font-mono text-[9px]">Motorista</span>
                            <span className="font-bold text-gray-200">{op.motorista}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase font-mono text-[9px]">Doca Associada</span>
                            <span className="font-mono font-bold text-indigo-300">{op.doca}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase font-mono text-[9px]">Permanência</span>
                            <span className="font-bold flex items-center gap-1 text-gray-200">
                              <Clock size={11} className="text-gray-400" />
                              {op.tempo}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase font-mono text-[9px]">Transporte</span>
                            <span className="text-gray-300 truncate font-semibold block">{op.transportadora}</span>
                          </div>
                        </div>

                        {op.placa === "BTR5261" && (
                          <div className="space-y-2.5 pt-1.5 border-t border-gray-900/40">
                            <div className="bg-indigo-950/50 border border-indigo-500/20 p-2 text-[10px] text-indigo-200 rounded-xl leading-relaxed flex items-center gap-2">
                              <CheckCircle size={14} className="text-indigo-400 shrink-0" />
                              <span>Favor apresentar seu QR Code na guarita de saída quando finalizar.</span>
                            </div>

                            <button
                              onClick={() => setShowQrCodeModal(true)}
                              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-xs font-bold font-mono text-white rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md border border-indigo-500/20"
                            >
                              <QrCode size={14} />
                              ABRIR QR CODE DE LIBERAÇÃO
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* TAB 2: STATUS DAS DOCAS */}
            {mobileTab === "docas" && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div>
                  <span className="text-[11px] font-mono text-indigo-400 uppercase tracking-widest font-black">
                    Status das Docas (Pátio Central)
                  </span>
                  <p className="text-[10px] text-gray-500 mt-1">Status operacional em tempo real de todas as 8 docas</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {docasData.map((doca) => (
                    <div 
                      key={doca.id} 
                      className={`p-3.5 rounded-xl border flex flex-col justify-between h-24 shadow-sm ${doca.color}`}
                    >
                      <span className="text-xs font-mono font-bold">DOCA {doca.id}</span>
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-tight block">
                          {doca.status}
                        </span>
                        <span className="text-[11px] font-mono text-white tracking-widest mt-0.5 block truncate">
                          {doca.placa}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* TAB 3: ALERTAS */}
            {mobileTab === "alertas" && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-mono text-indigo-400 uppercase tracking-widest font-black">
                    Central de Alertas
                  </span>
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                </div>

                <div className="space-y-3">
                  {alertas.map((alt) => (
                    <div 
                      key={alt.id} 
                      className={`p-4.5 rounded-2xl border text-xs leading-relaxed space-y-1.5 ${
                        alt.urgente 
                          ? "bg-rose-950/15 border-rose-500/30 text-rose-200" 
                          : "bg-slate-900 border-gray-800 text-gray-300"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-sm tracking-tight">{alt.titulo}</span>
                        <span className="text-[9px] text-gray-500 font-mono">{alt.timestamp}</span>
                      </div>
                      <p className="text-gray-450 leading-relaxed">{alt.mensagem}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* TAB 4: PERFIL */}
            {mobileTab === "perfil" && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-5"
              >
                <span className="text-[11px] font-mono text-indigo-400 uppercase tracking-widest font-black block">
                  Perfil do Motorista
                </span>

                <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 text-center space-y-3 relative overflow-hidden">
                  <div className="w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/30 font-sans text-xl font-bold text-indigo-400 flex items-center justify-center mx-auto">
                    PP
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-gray-100 uppercase">PEDRO PAULINO</h4>
                    <span className="text-[11px] font-mono text-gray-400">Motorista Classificado • Categoria E</span>
                  </div>
                </div>

                <div className="bg-slate-900/60 border border-slate-900 rounded-2xl p-4 divide-y divide-gray-900 text-xs">
                  <div className="flex justify-between py-3">
                    <span className="text-gray-450">Transportadora</span>
                    <span className="font-semibold text-gray-200 text-right">CargoPolo Logística SA</span>
                  </div>
                  <div className="flex justify-between py-3">
                    <span className="text-gray-450">Telefone</span>
                    <span className="font-mono font-semibold text-gray-200">(11) 98123-4567</span>
                  </div>
                  <div className="flex justify-between py-3">
                    <span className="text-gray-450">Veículo Ativo</span>
                    <span className="font-mono font-bold text-indigo-400">BTR5261 (Volvo FH 540)</span>
                  </div>
                  <div className="flex justify-between py-3">
                    <span className="text-gray-450">Operação Atual</span>
                    <span className="text-amber-400 font-bold">Aguardando Amarração (Doca 3)</span>
                  </div>
                </div>
              </motion.div>
            )}

          </div>

          {/* SIMULATED QR CODE MODAL DIALOG */}
          <AnimatePresence>
            {showQrCodeModal && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-slate-950/98 z-50 flex flex-col justify-center items-center p-6 text-center space-y-6"
              >
                <div className="w-full flex justify-end absolute top-12 right-6">
                  <button 
                    onClick={() => setShowQrCodeModal(false)}
                    className="p-2 bg-slate-900/80 border border-gray-850 text-gray-400 hover:text-white rounded-full active:scale-90 transition-all cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono py-1 px-2.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full font-bold uppercase tracking-widest">
                    QR CODE DE LIBERAÇÃO
                  </span>
                  <h3 className="text-xl font-bold text-white tracking-tight">Acesso Autorizado</h3>
                  <p className="text-xs text-gray-450 max-w-xs mx-auto">
                    Apresente o código de barras abaixo no scanner óptico da guarita ou para o operador de pátio.
                  </p>
                </div>

                {/* VISUAL QR CODE DESIGN GRAPHICS */}
                <div className="bg-white p-5 rounded-3xl shadow-2xl relative border-4 border-indigo-500/30 flex items-center justify-center">
                  <svg className="w-48 h-48 text-slate-900" viewBox="0 0 100 100" fill="currentColor">
                    {/* QR Code Outer Frame Finders */}
                    <rect x="5" y="5" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="12" y="12" width="11" height="11" />

                    <rect x="70" y="5" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="77" y="12" width="11" height="11" />

                    <rect x="5" y="70" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="12" y="77" width="11" height="11" />

                    {/* QR Code Randomized High Fidelity Pixels */}
                    <rect x="36" y="5" width="6" height="6" />
                    <rect x="48" y="5" width="12" height="6" />
                    <rect x="36" y="17" width="6" height="12" />
                    <rect x="54" y="17" width="6" height="6" />
                    
                    <rect x="5" y="36" width="6" height="6" />
                    <rect x="17" y="36" width="12" height="6" />
                    <rect x="5" y="48" width="6" height="12" />
                    
                    <rect x="36" y="36" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="43" y="43" width="4" height="4" />

                    <rect x="70" y="36" width="6" height="12" />
                    <rect x="88" y="36" width="6" height="6" />
                    <rect x="76" y="48" width="18" height="6" />

                    <rect x="36" y="70" width="6" height="6" />
                    <rect x="48" y="70" width="6" height="18" />
                    <rect x="36" y="82" width="12" height="6" />

                    <rect x="70" y="70" width="12" height="6" />
                    <rect x="88" y="70" width="6" height="18" />
                    <rect x="70" y="82" width="6" height="12" />
                  </svg>
                  
                  {/* Subtle Scan Overlay Line */}
                  <div className="absolute inset-y-0 inset-x-5 h-0.5 bg-red-500 shadow-[0_0_12px_#ef4444] animate-bounce top-1/2" />
                </div>

                <div className="space-y-1 bg-slate-900 border border-slate-800 p-3 rounded-2xl w-full max-w-xs mx-auto">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-gray-500 uppercase">PLACA</span>
                    <span className="font-bold text-white">BTR5261</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-gray-500 uppercase">TELEFONE</span>
                    <span className="font-bold text-gray-300">(11) 98123-4567</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-gray-500 uppercase">EMISSÃO</span>
                    <span className="font-bold text-indigo-400">19/05/2026 23:59</span>
                  </div>
                </div>

                <button
                  onClick={() => setShowQrCodeModal(false)}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-xs font-bold font-mono text-white rounded-xl transition-all cursor-pointer"
                >
                  FECHAR QR CODE
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* BOTTOM NAVIGATION TABS SIMULATION */}
          <div className="bg-slate-950/95 border-t border-gray-900 p-2.5 pb-6 grid grid-cols-4 gap-1 relative z-40">
            <button
              onClick={() => setMobileTab("operacoes")}
              className={`flex flex-col items-center justify-center gap-1.5 py-2 rounded-xl transition-all cursor-pointer ${
                mobileTab === "operacoes" 
                  ? "bg-indigo-600/10 text-indigo-400 font-bold shadow-sm" 
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <Truck size={17} />
              <span className="text-[9px] font-mono">Operações</span>
            </button>

            <button
              onClick={() => setMobileTab("docas")}
              className={`flex flex-col items-center justify-center gap-1.5 py-2 rounded-xl transition-all cursor-pointer ${
                mobileTab === "docas" 
                  ? "bg-indigo-600/10 text-indigo-400 font-bold shadow-sm" 
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <Grid size={17} />
              <span className="text-[9px] font-mono text-center leading-none">Docas</span>
            </button>

            <button
              onClick={() => setMobileTab("alertas")}
              className={`flex flex-col items-center justify-center gap-1.5 py-2 rounded-xl transition-all cursor-pointer relative ${
                mobileTab === "alertas" 
                  ? "bg-indigo-600/10 text-indigo-400 font-bold shadow-sm" 
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <Bell size={17} />
              <span className="absolute top-1.5 right-6.5 w-1.5 h-1.5 bg-rose-500 rounded-full" />
              <span className="text-[9px] font-mono">Alertas</span>
            </button>

            <button
              onClick={() => setMobileTab("perfil")}
              className={`flex flex-col items-center justify-center gap-1.5 py-2 rounded-xl transition-all cursor-pointer ${
                mobileTab === "perfil" 
                  ? "bg-indigo-600/10 text-indigo-400 font-bold shadow-sm" 
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <User size={17} />
              <span className="text-[9px] font-mono">Perfil</span>
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}
