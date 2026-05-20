import { useState, useEffect, useRef } from "react";
import {
  Layers,
  Clock,
  LayoutDashboard,
  Users,
  Smartphone,
  Eye,
  AlertOctagon,
  Database,
  Volume2,
  GitCompare,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  Menu,
  ChevronLeft,
  ChevronRight,
  Settings,
  Sliders,
  RefreshCw,
  X,
  SlidersHorizontal,
  Info,
  User,
  Sparkles,
  Heart,
  FileCode,
  Bell,
  Trash2,
  CheckCheck,
  Home,
} from "lucide-react";
import { ViewType } from "./types";
import { LOGISTICS_ENTITIES, ENTITY_EDGES, REAL_LOGISTICS_RECORDS } from "./data";
import CEOView from "./components/CEOView";
import PatioView from "./components/PatioView";
import MotoristaView from "./components/MotoristaView";
import CleanDataParser from "./components/CleanDataParser";

// Default configuration constants
const DEFAULT_LOGO = "https://raw.githubusercontent.com/Buenotec/Logo_Cargo-Polo/8edfb94d2a989ba8d1cfc95d3a90591236d684d5/logo-topo-site.png";

const DEFAULT_SETTINGS = {
  logoUrl: DEFAULT_LOGO,
  glassIntensity: "normal", // "high" | "normal" | "low"
  accentColor: "indigo", // "indigo" | "emerald" | "cyan" | "amber" | "rose" | "violet"
  slaThresholdMinutes: 240,
  numberOfDocks: 8,
  operatorName: "Engenharia de Dados",
  clockSpeedMs: 5000,
  enableAutoTick: true,
  customDashboardTitle: "CargoPolo Yard Analytics",
  showMockAlerts: true,
};

export default function App() {
  const [showLanding, setShowLanding] = useState(true);
  
  // Sync status concept indicator
  const [isSynced, setIsSynced] = useState(false);
  const [syncError, setSyncError] = useState(false);

  // Settings state, loading from localStorage or fallback
  const [settings, setSettings] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("yms_settings");
      if (saved) {
        try {
          return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
        } catch (e) {
          return DEFAULT_SETTINGS;
        }
      }
    }
    return DEFAULT_SETTINGS;
  });

  // Navigation active state
  const [activeTab, setActiveTab] = useState<"answers" | "ceo" | "patio" | "motorista" | "etl" | "config">("answers");

  // Notifications state
  const [notifications, setNotifications] = useState<any[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("yms_notifications");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          // ignore error
        }
      }
    }
    return [
      {
        id: "1",
        title: "Alerta de SLA Excedido 🚨",
        message: "O motorista Pedro Paulino da Doca 2 excedeu o SLA de operação (276 min de permanência no pátio).",
        timestamp: "Há 2 min",
        read: false,
        type: "alert",
        targetTab: "patio"
      },
      {
        id: "2",
        title: "Gate de Entrada Liberado 🏗️",
        message: "O veículo com placa GHY2A90 (Carlos Souza) foi autorizado na triagem física.",
        timestamp: "Há 10 min",
        read: false,
        type: "info",
        targetTab: "patio"
      },
      {
        id: "3",
        title: "Doca Operacional Atualizada ✅",
        message: "Doca 5 passou do estado 'Em Descarga' para 'Livre/Disponível' em tempo recorde.",
        timestamp: "Há 45 min",
        read: true,
        type: "success",
        targetTab: "ceo"
      }
    ];
  });

  // Logistics operations state (Unified and shared across tabs + machines)
  const [records, setRecords] = useState<any[]>(() => {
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
        tmp: 141,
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
        motorista: "PEDRO PAULINO",
        tipoCarreta: "Sider 3 Eixos",
        tmd: 180,
        tmc: 0,
        tma: 0,
        tmp: 276,
        tempoEsperaPortaria: 10,
      }
    ];
  });

  // Synchronize state down to server (Writes updates)
  const saveStateSync = async (updatedSettings: any, updatedNotifications: any[], updatedRecords: any[]) => {
    try {
      const targetPayload = {
        settings: updatedSettings,
        notifications: updatedNotifications,
        records: updatedRecords,
        localClientTime: new Date().toISOString()
      };
      const response = await fetch("/api/shared-state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(targetPayload)
      });
      if (response.ok) {
        setIsSynced(true);
        setSyncError(false);
      } else {
        setSyncError(true);
      }
    } catch (err) {
      console.error("Failed to push sync state:", err);
      setSyncError(true);
    }
  };

  // Save changes to settings
  const updateSettings = (updates: Partial<typeof DEFAULT_SETTINGS>) => {
    const updated = { ...settings, ...updates };
    setSettings(updated);
    localStorage.setItem("yms_settings", JSON.stringify(updated));
    // Dispatch state updates to other components
    window.dispatchEvent(new Event("storage"));
    saveStateSync(updated, notifications, records);
  };

  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [notificationFilter, setNotificationFilter] = useState<"all" | "unread">("all");

  const saveNotifications = (newNotificationList: any[]) => {
    setNotifications(newNotificationList);
    localStorage.setItem("yms_notifications", JSON.stringify(newNotificationList));
    saveStateSync(settings, newNotificationList, records);
  };

  // Updater for mutual operations
  const updateRecords = (updater: any) => {
    setRecords((prev) => {
      const updated = typeof updater === "function" ? updater(prev) : updater;
      saveStateSync(settings, notifications, updated);
      return updated;
    });
  };

  // Keep current state references to avoid useEffect dependency triggering
  const settingsRef = useRef(settings);
  const notificationsRef = useRef(notifications);
  const recordsRef = useRef(records);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    notificationsRef.current = notifications;
  }, [notifications]);

  useEffect(() => {
    recordsRef.current = records;
  }, [records]);

  // Server state pull effect (Tuning for real-time collaboration across machines without dependency cycles)
  useEffect(() => {
    let active = true;

    const pullState = async () => {
      try {
        const res = await fetch("/api/shared-state");
        if (!res.ok) {
          throw new Error(`Invalid response status: ${res.status}`);
        }
        
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error(`Expected JSON response, but received content-type: '${contentType}'`);
        }

        const data = await res.json();
        
        if (!active) return;
        
        if (data && data.status === "empty") {
          // Push initial data to server if empty
          await saveStateSync(settingsRef.current, notificationsRef.current, recordsRef.current);
        } else if (data && data.settings && data.notifications && data.records) {
          // Compare with local to avoid rendering overhead
          const serverSettingsStr = JSON.stringify(data.settings);
          const serverNotificationsStr = JSON.stringify(data.notifications);
          const serverRecordsStr = JSON.stringify(data.records);

          if (serverSettingsStr !== JSON.stringify(settingsRef.current)) {
            setSettings(data.settings);
            localStorage.setItem("yms_settings", serverSettingsStr);
          }
          if (serverNotificationsStr !== JSON.stringify(notificationsRef.current)) {
            setNotifications(data.notifications);
            localStorage.setItem("yms_notifications", serverNotificationsStr);
          }
          if (serverRecordsStr !== JSON.stringify(recordsRef.current)) {
            setRecords(data.records);
          }
          setIsSynced(true);
          setSyncError(false);
        }
      } catch (err) {
        console.error("Failed to pull state:", err);
        setSyncError(true);
      }
    };

    // Initial load
    pullState();

    // Set polling interval for periodic update pulling to sync foreign machines
    const interval = setInterval(pullState, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const addNotification = (title: string, message: string, type: "info" | "success" | "alert", targetTab: "answers" | "ceo" | "patio" | "motorista" | "etl" | "config") => {
    const newNotif = {
      id: Date.now().toString(),
      title,
      message,
      timestamp: "Agora mesmo",
      read: false,
      type,
      targetTab
    };
    saveNotifications([newNotif, ...notifications]);
  };

  // Automated notification system simulations
  useEffect(() => {
    if (!settings.enableAutoTick) return;

    const phrases = [
      { title: "Doca 3 Ocupada 🏗️", message: "Veículo de placa MKL4920 iniciou posicionamento na Doca 3 para descarga.", type: "info", tab: "patio" },
      { title: "Chamada de Doca Ativa 📱", message: "Motorista Marcelo Reis acionado via SMS/Painel para entrar no Gate.", type: "success", tab: "motorista" },
      { title: "Alerta de SLA de Gate 🚨", message: "TMC do veículo de placa PTG1895 excedeu a média esperada em 15% na Doca 6.", type: "alert", tab: "ceo" },
      { title: "Auditoria de Registro Concluída 🧼", message: "Aba Estúdio de ETL normalizou com sucesso 12 registros ruidosos automaticamente.", type: "success", tab: "etl" },
      { title: "Check-In Realizado no Gate ✅", message: "Nova carreta de placa RQS2B40 cadastrada na portaria do condomínio logístico.", type: "info", tab: "patio" }
    ];

    const interval = setInterval(() => {
      const index = Math.floor(Math.random() * phrases.length);
      const chosen = phrases[index];
      const newNotif = {
        id: Date.now().toString(),
        title: chosen.title,
        message: chosen.message,
        timestamp: "Agora mesmo",
        read: false,
        type: chosen.type,
        targetTab: chosen.tab
      };
      setNotifications(prev => {
        const updated = [newNotif, ...prev].slice(0, 20); // Keep last 20
        localStorage.setItem("yms_notifications", JSON.stringify(updated));
        return updated;
      });
    }, 15000); // simulation interval

    return () => clearInterval(interval);
  }, [settings.enableAutoTick, settings.clockSpeedMs]);

  // Sidebar controls
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Direct logo parser helper (helps parse github browser urls into direct image pointers)
  const getDirectLogoUrl = (url: string) => {
    if (!url) return "";
    let clean = url.trim();
    if (clean.includes("github.com") && clean.includes("/blob/")) {
      clean = clean.replace("github.com", "raw.githubusercontent.com").replace("/blob/", "/");
    }
    return clean;
  };

  const logoUrlDirect = getDirectLogoUrl(settings.logoUrl);

  // Theme Accent Mapping for responsive aesthetics
  const accentColors = {
    indigo: {
      text: "text-indigo-400",
      bgSelected: "bg-indigo-500/15 border-indigo-500 text-indigo-300 font-bold",
      indicator: "bg-indigo-500",
      btn: "bg-indigo-600 hover:bg-indigo-700 text-white",
      border: "border-indigo-500/20",
      pill: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
      badge: "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
      badgeGlow: "shadow-indigo-500/20",
    },
    emerald: {
      text: "text-emerald-400",
      bgSelected: "bg-emerald-500/15 border-emerald-500 text-emerald-300 font-bold",
      indicator: "bg-emerald-500",
      btn: "bg-emerald-600 hover:bg-emerald-700 text-white",
      border: "border-emerald-500/20",
      pill: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      badge: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
      badgeGlow: "shadow-emerald-500/20",
    },
    cyan: {
      text: "text-cyan-400",
      bgSelected: "bg-cyan-500/15 border-cyan-500 text-cyan-300 font-bold",
      indicator: "bg-cyan-500",
      btn: "bg-cyan-600 hover:bg-cyan-700 text-white",
      border: "border-cyan-500/20",
      pill: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
      badge: "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20",
      badgeGlow: "shadow-cyan-500/20",
    },
    amber: {
      text: "text-amber-400",
      bgSelected: "bg-amber-500/15 border-amber-500 text-amber-355 text-amber-300 font-bold",
      indicator: "bg-amber-500",
      btn: "bg-amber-600 hover:bg-amber-700 text-white",
      border: "border-amber-500/20",
      pill: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      badge: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
      badgeGlow: "shadow-amber-500/20",
    },
    rose: {
      text: "text-rose-400",
      bgSelected: "bg-rose-500/15 border-rose-500 text-rose-300 font-bold",
      indicator: "bg-rose-500",
      btn: "bg-rose-600 hover:bg-rose-700 text-white",
      border: "border-rose-500/20",
      pill: "bg-rose-500/10 text-rose-400 border-rose-500/20",
      badge: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
      badgeGlow: "shadow-rose-500/20",
    },
    violet: {
      text: "text-violet-400",
      bgSelected: "bg-violet-500/15 border-violet-500 text-violet-300 font-bold",
      indicator: "bg-violet-500",
      btn: "bg-violet-600 hover:bg-violet-700 text-white",
      border: "border-violet-500/20",
      pill: "bg-violet-500/10 text-violet-400 border-violet-500/20",
      badge: "bg-violet-500/10 text-violet-400 border border-violet-500/20",
      badgeGlow: "shadow-violet-500/20",
    },
  };

  const activeTheme = accentColors[settings.accentColor as keyof typeof accentColors] || accentColors.indigo;

  // Glassmorphism design intensities mapping
  const glassIntensities = {
    high: "bg-slate-950/20 border-r border-white/10 shadow-2xl backdrop-blur-2xl shadow-indigo-500/5",
    normal: "bg-slate-905/35 border-r border-slate-900/80 backdrop-blur-lg shadow-xl shadow-black/45",
    low: "bg-slate-950 border-r border-slate-900 shadow-none",
  };

  const glassStyle = glassIntensities[settings.glassIntensity as keyof typeof glassIntensities] || glassIntensities.normal;

  const neonGlows = {
    indigo: "border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.65)] hover:shadow-[0_0_25px_rgba(99,102,241,0.95)] hover:border-indigo-400 bg-indigo-950/80 text-indigo-300",
    emerald: "border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.65)] hover:shadow-[0_0_25px_rgba(16,185,129,0.95)] hover:border-emerald-400 bg-emerald-950/80 text-emerald-300",
    cyan: "border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.65)] hover:shadow-[0_0_25px_rgba(6,182,212,0.95)] hover:border-cyan-400 bg-cyan-950/80 text-cyan-300",
    amber: "border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.65)] hover:shadow-[0_0_25px_rgba(245,158,11,0.95)] hover:border-amber-400 bg-amber-950/80 text-amber-300",
    rose: "border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.65)] hover:shadow-[0_0_25px_rgba(244,63,94,0.95)] hover:border-rose-400 bg-rose-950/80 text-rose-300",
    violet: "border-violet-500 shadow-[0_0_15px_rgba(139,92,246,0.65)] hover:shadow-[0_0_25px_rgba(139,92,246,0.95)] hover:border-violet-400 bg-violet-950/80 text-violet-300",
  };

  const activeNeon = neonGlows[settings.accentColor as keyof typeof neonGlows] || neonGlows.indigo;

  const navNeonStyles = {
    indigo: {
      selected: "border-indigo-500 bg-indigo-950/70 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.55)] scale-[1.03] translate-x-1.5 font-bold",
      hover: "hover:border-indigo-500/40 hover:bg-slate-900/45 hover:text-indigo-300 hover:shadow-[0_0_12px_rgba(99,102,241,0.3)] hover:scale-[1.01] hover:translate-x-0.5",
    },
    emerald: {
      selected: "border-emerald-500 bg-emerald-950/70 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.55)] scale-[1.03] translate-x-1.5 font-bold",
      hover: "hover:border-emerald-500/40 hover:bg-slate-900/45 hover:text-emerald-300 hover:shadow-[0_0_12px_rgba(16,185,129,0.3)] hover:scale-[1.01] hover:translate-x-0.5",
    },
    cyan: {
      selected: "border-cyan-500 bg-cyan-950/70 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.55)] scale-[1.03] translate-x-1.5 font-bold",
      hover: "hover:border-cyan-500/40 hover:bg-slate-900/45 hover:text-cyan-300 hover:shadow-[0_0_12px_rgba(6,182,212,0.3)] hover:scale-[1.01] hover:translate-x-0.5",
    },
    amber: {
      selected: "border-amber-500 bg-amber-950/70 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.55)] scale-[1.03] translate-x-1.5 font-bold",
      hover: "hover:border-amber-500/40 hover:bg-slate-900/45 hover:text-amber-300 hover:shadow-[0_0_12px_rgba(245,158,11,0.3)] hover:scale-[1.01] hover:translate-x-0.5",
    },
    rose: {
      selected: "border-rose-500 bg-rose-950/70 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.55)] scale-[1.03] translate-x-1.5 font-bold",
      hover: "hover:border-rose-500/40 hover:bg-slate-900/45 hover:text-rose-300 hover:shadow-[0_0_12px_rgba(244,63,94,0.3)] hover:scale-[1.01] hover:translate-x-0.5",
    },
    violet: {
      selected: "border-violet-500 bg-violet-950/70 text-violet-300 shadow-[0_0_15px_rgba(139,92,246,0.55)] scale-[1.03] translate-x-1.5 font-bold",
      hover: "hover:border-violet-500/40 hover:bg-slate-900/45 hover:text-violet-300 hover:shadow-[0_0_12px_rgba(139,92,246,0.3)] hover:scale-[1.01] hover:translate-x-0.5",
    }
  };

  const currentNavNeon = navNeonStyles[settings.accentColor as keyof typeof navNeonStyles] || navNeonStyles.indigo;

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationClick = (notif: any) => {
    // Mark as read
    const updated = notifications.map(n => n.id === notif.id ? { ...n, read: true } : n);
    saveNotifications(updated);
    
    // Navigate with fluid selection tabs
    setActiveTab(notif.targetTab);
    setShowNotificationMenu(false);
  };

  const markAllAsRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    saveNotifications(updated);
  };

  const clearAllNotifications = () => {
    saveNotifications([]);
  };

  const deleteNotification = (id: string, e: any) => {
    e.stopPropagation();
    const updated = notifications.filter(n => n.id !== id);
    saveNotifications(updated);
  };

  const triggerTestNotification = () => {
    const titles = ["Alerta de Portaria 🚛", "Erro de Conexão no ETL 🧼", "Nova Doca Vinculada 🏗️", "Meta Batida! 🎯"];
    const messages = [
      "Motorista acionou o botão de pânico virtual para solicitar suporte do armazém.",
      "Inconsistência identificada nas taxas de faturamento da rodovia local corrigidas com sucesso.",
      "A Doca de número 3 acaba de ser autorizada para operações de transbordo urgente.",
      "Faturamento acumulado diário do pátio CargoPolo transpôs a régua nominal em 114%!"
    ];
    const types: ("info" | "success" | "alert")[] = ["alert", "info", "success", "success"];
    const tabs: ("answers" | "ceo" | "patio" | "motorista" | "etl" | "config")[] = ["patio", "etl", "patio", "ceo"];
    
    const randomIdx = Math.floor(Math.random() * titles.length);
    addNotification(titles[randomIdx], messages[randomIdx], types[randomIdx], tabs[randomIdx]);
  };

  // Ref to close notification menu when clicking outside
  const bellRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
        setShowNotificationMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (showLanding) {
    return (
      <div className="min-h-screen bg-slate-950 text-gray-100 flex flex-col justify-between relative overflow-hidden font-sans select-none">
        
        {/* ULTRA MODERN TRUCK VIDEO BACKGROUND - highly transparent & blended */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover opacity-15 mix-blend-screen scale-105 filter saturate-50 brightness-75 contrast-125"
          >
            <source
              src="https://assets.mixkit.co/videos/preview/mixkit-semi-truck-driving-on-a-highway-at-sunset-41160-large.mp4"
              type="video/mp4"
            />
            <source
              src="https://assets.mixkit.co/videos/preview/mixkit-delivery-truck-driving-down-the-highway-34751-large.mp4"
              type="video/mp4"
            />
          </video>
          {/* Cybernetic Dark Overlay & Radial Mask to isolate focus to center */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,#020617_85%)]" />
        </div>

        {/* Ambient Neon Glows */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/15 rounded-full blur-[165px] animate-pulse duration-[8000ms] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-500/15 rounded-full blur-[165px] animate-pulse duration-[6000ms] pointer-events-none" />
        
        {/* Tech Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_65%,transparent_100%)] opacity-25 pointer-events-none z-1" />
        
        {/* Horizon glowing scanning line */}
        <div className="absolute top-1/3 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-500/35 to-transparent animate-pulse pointer-events-none z-1" />

        {/* HEADER */}
        <header className="w-full max-w-7xl mx-auto px-6 py-5 flex justify-between items-center relative z-20">
          <div className="flex items-center gap-2.5 bg-slate-900/40 border border-slate-800/60 p-1.5 px-3.5 rounded-full backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping absolute" />
            <span className="w-2 h-2 rounded-full bg-emerald-500 relative" />
            <span className="text-[10px] font-mono tracking-widest text-indigo-300 font-bold uppercase">
              YMS CENTRAL PORTAL • CARGOPOLO YARD
            </span>
          </div>
          <a
            href="https://grupocargopolo.com.br/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-mono hover:text-white text-gray-400 hover:border-slate-700 transition-all tracking-tight flex items-center gap-1.5 bg-slate-900/60 border border-slate-800/80 px-4 py-2 rounded-full backdrop-blur-md hover:shadow-lg hover:shadow-indigo-950/20"
          >
            Acessar Site Oficial
            <ArrowRight size={10} className="text-gray-500 hover:text-indigo-400 transition-colors" />
          </a>
        </header>

        {/* HERO MAIN CONTAINER */}
        <main className="flex-1 flex flex-col items-center justify-center text-center px-4 relative z-10 w-full max-w-4xl mx-auto space-y-12">
          
          {/* Custom logo structure with premium dynamic shadows */}
          <div className="space-y-7 max-w-2xl">
            <div className="inline-block relative p-1.5 transform transition-all duration-700 hover:scale-[1.02]">
              {/* Spinning rainbow border glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 rounded-3xl blur-xl opacity-60 animate-pulse" />
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 rounded-3xl opacity-20" />
              
              <div className="relative bg-slate-950/80 border border-slate-800/80 p-8 md:p-10 rounded-3xl shadow-3xl flex flex-col items-center backdrop-blur-xl">
                <img
                  src="https://raw.githubusercontent.com/Buenotec/Logo_Cargo-Polo/8edfb94d2a989ba8d1cfc95d3a90591236d684d5/logo-topo-site.png"
                  alt="Grupo CargoPolo Logo"
                  className="max-h-24 w-auto object-contain filter drop-shadow-[0_0_20px_rgba(99,102,241,0.25)]"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-400/20 rounded-full">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" />
                <span className="text-[10px] uppercase font-mono font-bold text-indigo-300 tracking-[0.2em]">
                  TECNOLOGIA SASC &amp; YARD MANAGEMENT SYSTEMS
                </span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight select-none">
                Inteligência de Pátio<br/>
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-violet-300 to-cyan-400">
                  Em Tempo Real
                </span>
              </h1>
              <p className="text-xs md:text-sm text-gray-400 max-w-xl mx-auto leading-relaxed font-normal">
                Faça a gestão completa do fluxo de portaria, pátio logístico e tempos de permanência. Veja status de docas, chame motoristas diretamente e integre dados em tempo real sob conformidade da ANTT.
              </p>
            </div>
          </div>

          {/* Dynamic Interactive Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 w-full max-w-3xl px-4">
            {[
              { 
                title: "Logística Integrada", 
                desc: "Gestão inteligente de pátio unindo portaria, transportadoras e expedição.",
                icon: "🏗️"
              },
              { 
                title: "Monitoramento Ativo", 
                desc: "SLA estrito de docas e controle de permanência de cada veículo em tempo real.",
                icon: "⏱️"
              },
              { 
                title: "SASC & Tecnologia", 
                desc: "Rastreabilidade e sincronização cloud para múltiplas telas e terminais simultâneos.",
                icon: "⚡"
              }
            ].map((feat, index) => (
              <div 
                key={index}
                className="bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/80 hover:border-indigo-500/40 rounded-2xl p-5 text-left transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-950/30 group backdrop-blur-md"
              >
                <div className="text-xl mb-3">{feat.icon}</div>
                <h3 className="text-xs font-bold text-gray-200 uppercase tracking-tight mb-1.5 flex items-center gap-1.5 font-mono group-hover:text-indigo-300 transition-colors">
                  {feat.title}
                </h3>
                <p className="text-[11px] text-gray-400 font-light leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>

          {/* Action Trigger Start Button */}
          <div className="space-y-4 pt-2">
            <button
              onClick={() => setShowLanding(false)}
              className="group relative px-12 py-5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-mono text-xs font-black rounded-2xl tracking-[0.2em] transition-all cursor-pointer shadow-[0_0_30px_rgba(79,70,229,0.35)] hover:shadow-[0_0_45px_rgba(79,70,229,0.6)] border border-indigo-400/30 uppercase flex items-center gap-3 mx-auto"
            >
              <span>Entrar no Painel YMS</span>
              <ArrowRight size={13} className="text-white group-hover:translate-x-1.5 transition-transform" />
            </button>
            <p className="text-[10px] text-gray-500 font-mono tracking-tight">
              Acesso seguro e sincronização multi-dispositivo habilitada
            </p>
          </div>

        </main>

        {/* FOOTER */}
        <footer className="w-full py-5 border-t border-slate-900 bg-slate-950/80 relative z-20 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center text-[10px] font-mono text-gray-500 gap-3">
            <span>© 2026 Grupo CargoPolo. Em conformidade regulatória com a ANTT e padrões YMS.</span>
            <div className="flex gap-4">
              <span>SASC &amp; Inteligência</span>
              <span className="text-gray-650">v2.5.0</span>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-gray-100 flex flex-col md:flex-row font-sans selection:bg-indigo-500/30 selection:text-white overflow-hidden">
      
      {/* BACKGROUND GRAPHIC ACCENTS */}
      <div className="pointer-events-none absolute -top-40 left-1/4 h-[500px] w-[500px] rounded-full bg-indigo-500/5 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/2 right-0 h-[600px] w-[600px] rounded-full bg-cyan-500/5 blur-[150px]" />

      {/* MOBILE HEADER BAR */}
      <header className="md:hidden border-b border-gray-900 bg-slate-950/90 backdrop-blur-md px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          {logoUrlDirect ? (
            <img
              src={logoUrlDirect}
              alt="CargoPolo Group"
              className="h-7 w-auto object-contain brightness-100 contrast-105"
              onError={(e) => {
                // Return fallback if fails
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-7 h-7 rounded-md bg-indigo-600 flex items-center justify-center text-white font-black text-xs">
              CP
            </div>
          )}
          <span className="text-xs font-bold text-gray-100 uppercase tracking-tight font-mono">
            {settings.customDashboardTitle}
          </span>
        </div>
        
        <div className="flex items-center gap-2.5">
          {/* MOBILE NOTIFICATION HUB */}
          <div className="relative" ref={bellRef}>
            <button
              onClick={() => setShowNotificationMenu(!showNotificationMenu)}
              className="p-1.5 rounded-lg bg-gray-905 border border-gray-800 text-gray-300 hover:text-white transition-all flex items-center justify-center relative cursor-pointer"
              title="Notificações"
            >
              <Bell size={16} className={`${unreadCount > 0 ? "animate-bounce" : ""}`} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-rose-500 text-white rounded-full text-[9px] font-black flex items-center justify-center border border-slate-950">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotificationMenu && (
              <div className="absolute right-0 mt-2 w-72 xs:w-80 bg-slate-950/95 border border-gray-800 rounded-xl shadow-2xl backdrop-blur-xl z-50 text-xs text-left animate-slide-in p-3.5 overflow-hidden">
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-900">
                  <span className="font-bold text-gray-100 font-mono text-[10px]">ALERTAS LOGÍSTICOS</span>
                  <button 
                    onClick={() => setShowNotificationMenu(false)}
                    className="text-gray-500 hover:text-gray-300"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="flex items-center justify-between py-1.5 text-[9px] text-gray-400 font-mono border-b border-gray-950">
                  <button onClick={() => setNotificationFilter("all")} className={notificationFilter === "all" ? activeTheme.text : ""}>Todas</button>
                  <button onClick={() => setNotificationFilter("unread")} className={notificationFilter === "unread" ? activeTheme.text : ""}>Não lidas</button>
                  <button onClick={markAllAsRead} className="text-emerald-400">Marcar lidas</button>
                </div>

                <div className="max-h-60 overflow-y-auto py-1 divide-y divide-gray-900/35 space-y-1.5">
                  {notifications.filter(n => notificationFilter === "all" || !n.read).length === 0 ? (
                    <p className="py-4 text-center text-gray-500 text-[10px]">Sem novidades.</p>
                  ) : (
                    notifications
                      .filter(n => notificationFilter === "all" || !n.read)
                      .map(notif => (
                        <div
                          key={notif.id}
                          onClick={() => handleNotificationClick(notif)}
                          className="p-2 rounded hover:bg-slate-900 border border-transparent hover:border-gray-800 cursor-pointer text-[10px] space-y-0.5"
                        >
                          <div className="flex justify-between items-center">
                            <span className={`font-bold ${notif.read ? "text-gray-500" : "text-white"}`}>{notif.title}</span>
                            <span className="text-[8px] text-gray-650">{notif.timestamp}</span>
                          </div>
                          <p className="text-gray-400 text-[9.5px] leading-tight">{notif.message}</p>
                        </div>
                      ))
                  )}
                </div>

                <div className="pt-2 border-t border-gray-900 flex justify-end">
                  <button
                    onClick={triggerTestNotification}
                    className="px-2 py-1 text-[9px] bg-indigo-600 hover:bg-indigo-700 text-white font-mono rounded font-bold"
                  >
                    Simular Alerta
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-1.5 rounded-lg bg-gray-900 text-gray-300 hover:text-white border border-gray-800 focus:outline-none"
          >
            <Menu size={18} />
          </button>
        </div>
      </header>

      {/* MOBILE DRAWER SIDEBAR (OVERLAY) */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop screen lock */}
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />

          {/* Left panel */}
          <div className="relative w-72 max-w-xs bg-slate-950 border-r border-gray-900 h-full p-5 flex flex-col justify-between z-10 animate-slide-in">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-gray-900">
                <div className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-xs font-mono uppercase text-gray-500 tracking-wider">
                    YMS Operations
                  </span>
                </div>
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1.5 text-gray-500 hover:text-gray-300"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Navigation vertical list */}
              <nav className="space-y-1">
                {[
                  { id: "answers", label: "💡 FAQ / Diagnóstico", icon: HelpCircle },
                  { id: "ceo", label: "📊 1. Cockpit do CEO (Web)", icon: LayoutDashboard },
                  { id: "patio", label: "🏗️ 2. Gerente de Pátio", icon: Users },
                  { id: "motorista", label: "📱 3. App Mobile", icon: Smartphone },
                  { id: "etl", label: "🧼 4. Estúdio de ETL & Auditoria", icon: Database },
                  { id: "config", label: "⚙️ 5. Painel de Configurações", icon: SlidersHorizontal },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id as any);
                        setMobileSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-3 text-xs rounded-lg transition-all border ${
                        activeTab === item.id
                          ? activeTheme.bgSelected
                          : "border-transparent text-gray-400 hover:text-gray-200"
                      }`}
                    >
                      <Icon size={14} className={activeTab === item.id ? activeTheme.text : "text-gray-400"} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
                <div className="h-px bg-gray-900 my-2" />
                <button
                  onClick={() => {
                    setShowLanding(true);
                    setMobileSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 text-xs rounded-lg transition-all border border-transparent text-indigo-300 hover:text-white hover:bg-slate-900/40 cursor-pointer"
                >
                  <Home size={14} className="text-indigo-400" />
                  <span>🏠 Voltar à Capa / Home</span>
                </button>
              </nav>

              {/* Image Logo Placement Inside Drawer */}
              {logoUrlDirect && (
                <div className="pt-4 border-t border-gray-900/60 flex flex-col items-center">
                  <span className="text-[9px] font-mono text-gray-600 uppercase tracking-widest mb-2 font-bold block self-start">
                    Membro Monitorado
                  </span>
                  <div className="w-full bg-slate-900/40 p-3 rounded-lg border border-gray-800/80 flex justify-center">
                    <img
                      src={logoUrlDirect}
                      alt="Logo CargoPolo"
                      className="max-h-12 max-w-full object-contain filter contrast-105 brightness-95"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-gray-900 pt-4 text-center text-[10px] font-mono text-gray-500">
              <p>{settings.customDashboardTitle}</p>
              <p className="text-[8px] text-gray-650 mt-1">Ref: {settings.operatorName}</p>
            </div>
          </div>
        </div>
      )}

      {/* DESKTOP GLASSMORPHIC LEFT SIDEBAR */}
      <aside
        className={`hidden md:flex flex-col justify-between shrink-0 relative transition-all duration-300 z-30 ${sidebarOpen ? "w-72" : "w-20"} ${glassStyle}`}
      >
        {/* Sidebar Collapse Toggle trigger with active interactive neon styling */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={`absolute -right-3.5 top-6 p-1.5 rounded-full border focus:outline-none transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer z-40 shadow-xl ${activeNeon} animate-pulse hover:animate-none`}
          title={sidebarOpen ? "Ocultar aba lateral" : "Abrir aba lateral"}
        >
          {sidebarOpen ? <ChevronLeft size={13} className="stroke-[3]" /> : <ChevronRight size={13} className="stroke-[3]" />}
        </button>

        {/* Sidebar Content container */}
        <div className="flex flex-col flex-1 p-5 space-y-7 overflow-y-auto overflow-x-hidden">
          
          {/* Top Title/Identity Card */}
          <div className="flex flex-col gap-3 pb-5 border-b border-gray-900/40">
            <div className="flex items-center gap-3.5">
              <div className={`p-2 rounded-xl flex items-center justify-center transition-all ${activeTheme.bgSelected} shrink-0`}>
                <Layers size={18} className={activeTheme.text} />
              </div>
              {sidebarOpen && (
                <div className="animate-fade-in">
                  <span className="text-[9px] font-mono uppercase text-gray-500 tracking-wider block font-bold">
                    YMS Intelligence
                  </span>
                  <h1 className="text-xs font-extrabold text-gray-100 leading-tight">
                    {settings.customDashboardTitle}
                  </h1>
                </div>
              )}
            </div>

            {/* CargoPolo Logo container placed gracefully between Title and Navigation menu when sidebar is open */}
            {sidebarOpen && (
              <div className="mt-1.5 p-2.5 bg-slate-900/35 border border-gray-800/60 rounded-xl flex items-center justify-center animate-fade-in">
                <img
                  src="https://raw.githubusercontent.com/Buenotec/Logo_Cargo-Polo/8edfb94d2a989ba8d1cfc95d3a90591236d684d5/logo-topo-site.png"
                  alt="CargoPolo Logo"
                  className="max-h-12 w-auto object-contain filter contrast-105 brightness-95"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
          </div>

          {/* Navigation vertical list with icons */}
          <nav className="space-y-1.5 flex-1 select-none">
            {[
              { id: "answers", label: "💡 FAQ Diagnóstico", icon: HelpCircle, tooltip: "Documentação de Dados" },
              { id: "ceo", label: "📊 1. Cockpit do CEO", icon: LayoutDashboard, tooltip: "SLA & Visão Comercial" },
              { id: "patio", label: "🏗️ 2. Gerente de Pátio", icon: Users, tooltip: "Operação física do pátio" },
              { id: "motorista", label: "📱 3. App Mobile", icon: Smartphone, tooltip: "Chamada de Cabine Mobile" },
              { id: "etl", label: "🧼 4. Estúdio de ETL & Auditoria", icon: Database, tooltip: "Normalização de Registros" },
              { id: "config", label: "⚙️ 5. Configurações", icon: SlidersHorizontal, tooltip: "Ajustar Parâmetros" },
            ].map((item) => {
              const Icon = item.icon;
              const isSelected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg border text-xs cursor-pointer transition-all duration-300 group relative active:scale-95 ${
                    isSelected
                      ? currentNavNeon.selected
                      : `border-transparent text-gray-400 ${currentNavNeon.hover}`
                  }`}
                  title={!sidebarOpen ? item.tooltip : undefined}
                >
                  <Icon
                    size={15}
                    className={`transition-all shrink-0 ${
                      isSelected ? activeTheme.text : "text-gray-400 group-hover:scale-110"
                    }`}
                  />
                  {sidebarOpen && (
                    <span className="truncate transition-all animate-fade-in font-medium">
                      {item.label}
                    </span>
                  )}

                  {/* Indicators dots for active selections on collapsed state */}
                  {!sidebarOpen && isSelected && (
                    <span className={`absolute right-1 w-1.5 h-1.5 rounded-full ${activeTheme.indicator}`} />
                  )}
                </button>
              );
            })}
            <div className="h-px bg-gray-900/60 my-2" />
            <button
              onClick={() => setShowLanding(true)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-lg border border-transparent text-indigo-400 hover:text-white cursor-pointer transition-all duration-300 group relative active:scale-95 hover:bg-slate-900/40"
              title={!sidebarOpen ? "Voltar à Capa YMS" : undefined}
            >
              <Home
                size={15}
                className="transition-all shrink-0 text-indigo-400 group-hover:scale-110"
              />
              {sidebarOpen && (
                <span className="truncate transition-all animate-fade-in font-medium">
                  🏠 Voltar à Capa / Home
                </span>
              )}
            </button>
          </nav>

          {/* Company Image Logo below the Tabs list in Sidebar */}
          {logoUrlDirect && (
            <div className="pt-4 border-t border-gray-950 flex flex-col items-center">
              {sidebarOpen && (
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest font-black mb-2 self-start">
                  Logo Integrada
                </span>
              )}
              <div
                className={`w-full bg-slate-900/30 p-2 border border-slate-900/90 rounded-lg flex items-center justify-center transition-all ${
                  sidebarOpen ? "min-h-16 h-18" : "w-10 h-10 p-1 bg-slate-900/20"
                }`}
                title="Logo de Pátio Parceiro"
              >
                <img
                  src={logoUrlDirect}
                  alt="Logo Parceira"
                  className={`max-h-full max-w-full object-contain transition-all contrast-110 brightness-100`}
                  onError={(e) => {
                    // Fail gracefully
                    (e.currentTarget as HTMLImageElement).style.opacity = '0.3';
                  }}
                />
              </div>
            </div>
          )}

        </div>

        {/* Sidebar Footer with Supervisor ID card */}
        <div className="p-4 border-t border-gray-900/40 bg-slate-950/20 font-mono">
          {sidebarOpen ? (
            <div className="flex items-center gap-2.5 bg-slate-900/40 p-2.5 rounded-lg border border-gray-900/50 animate-fade-in">
              <div className="w-6 h-6 rounded-full bg-indigo-550/10 flex items-center justify-center text-[10px] text-gray-400 border border-gray-800 shrink-0">
                <User size={11} className={activeTheme.text} />
              </div>
              <div className="truncate text-[10px]">
                <span className="text-gray-500 block uppercase text-[8px] font-bold">Operador Ativo</span>
                <span className="text-gray-300 font-bold truncate">{settings.operatorName}</span>
              </div>
            </div>
          ) : (
            <div className="flex justify-center text-gray-500 cursor-help" title={`Operador: ${settings.operatorName}`}>
              <User size={13} className={activeTheme.text} />
            </div>
          )}
        </div>
      </aside>

      {/* CORE WORKSPACE CONTENT AREA */}
      <main className="flex-1 flex flex-col min-h-screen overflow-y-auto bg-slate-950">
        
        {/* UPPER STATUS & DETAILS BAR (For Desktop) */}
        <header className="hidden md:flex border-b border-gray-900/60 bg-slate-950/40 backdrop-blur-md px-6 py-4 items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase font-mono tracking-widest text-gray-500 font-bold">
              Yard Control Room
            </span>
            <div className="h-4 w-px bg-gray-900" />
            <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
              <span className={`w-2 h-2 rounded-full ${activeTheme.indicator}`} />
              <span>Tema: <strong className="capitalize">{settings.accentColor}</strong></span>
              <span className="text-gray-650">•</span>
              <span>SLA Target: <strong className="text-rose-400">{settings.slaThresholdMinutes}m</strong></span>
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs font-mono text-gray-400">
            {isSynced ? (
              <div className="flex items-center gap-1.5 bg-indigo-950/50 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 text-[10px]" title="Sincronizado na Nuvem da CargoPolo (Salvo entre máquinas)">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
                <span>Nuvem Sincronizada</span>
              </div>
            ) : syncError ? (
              <div className="flex items-center gap-1.5 bg-rose-950/50 text-rose-400 px-2 py-0.5 rounded border border-rose-500/10 text-[10px]" title="Falha ao sincronizar com o servidor">
                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full" />
                <span>Modo Offline</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-gray-900/50 text-gray-500 px-2 py-0.5 rounded border border-gray-800 text-[10px]">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-pulse" />
                <span>Sincronizando...</span>
              </div>
            )}
            <span>Operador: <strong>{settings.operatorName}</strong></span>
            <div className="flex items-center gap-1.5 bg-emerald-950/50 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/10 text-[10px]">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span>Simulação Ativa ({settings.clockSpeedMs / 1000}s)</span>
            </div>
            
            {/* NOTIFICATION HUB DROPDOWN */}
            <div className="relative" ref={bellRef}>
              <button
                onClick={() => setShowNotificationMenu(!showNotificationMenu)}
                className="p-2 rounded-xl bg-slate-900 border border-gray-800 text-gray-300 hover:text-white hover:border-gray-700 transition-all flex items-center justify-center relative cursor-pointer"
                title="Notificações de Pátio"
              >
                <Bell size={16} className={`${unreadCount > 0 ? "animate-bounce" : ""}`} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-black flex items-center justify-center border border-slate-950">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotificationMenu && (
                <div className="absolute right-0 mt-2 w-[420px] bg-slate-950/95 border border-gray-800 rounded-2xl shadow-2xl backdrop-blur-xl z-50 text-xs text-left animate-slide-in p-4 overflow-hidden">
                  {/* Header decoration */}
                  <div className="flex items-center justify-between pb-3 border-b border-gray-900">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <h4 className="font-bold text-gray-100 uppercase tracking-tight font-mono">Alertas Operacionais</h4>
                    </div>
                    <button 
                      onClick={() => setShowNotificationMenu(false)}
                      className="p-1 rounded-md text-gray-500 hover:text-gray-300"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {/* Action Toolbar */}
                  <div className="flex items-center justify-between py-2 text-[10px] text-gray-400 font-mono border-b border-gray-900/60">
                    <div className="flex gap-2.5">
                      <button 
                        onClick={() => setNotificationFilter("all")}
                        className={`hover:text-white font-bold ${notificationFilter === "all" ? activeTheme.text : ""}`}
                      >
                        Todas ({notifications.length})
                      </button>
                      <span className="text-gray-800">|</span>
                      <button 
                        onClick={() => setNotificationFilter("unread")}
                        className={`hover:text-white font-bold ${notificationFilter === "unread" ? activeTheme.text : ""}`}
                      >
                        Não lidas ({unreadCount})
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={markAllAsRead}
                        className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                      >
                        <CheckCheck size={11} /> Ler Todas
                      </button>
                      <span className="text-gray-800">•</span>
                      <button 
                        onClick={clearAllNotifications}
                        className="hover:text-rose-400 transition-colors flex items-center gap-1.5"
                      >
                        <Trash2 size={11} /> Limpar
                      </button>
                    </div>
                  </div>

                  {/* Notifications list */}
                  <div className="max-h-[320px] overflow-y-auto py-2 divide-y divide-gray-900/30 space-y-2">
                    {notifications.filter(n => notificationFilter === "all" || !n.read).length === 0 ? (
                      <div className="py-8 text-center text-gray-500 font-mono text-[11px] space-y-2">
                        <p>Nenhuma notificação encontrada no momento.</p>
                        <p className="text-[9px] text-gray-650">Use o simulador abaixo para gerar avisos instantly.</p>
                      </div>
                    ) : (
                      notifications
                        .filter(n => notificationFilter === "all" || !n.read)
                        .map(notif => {
                          let IndicatorIcon = Info;
                          let colorClass = "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
                          if (notif.type === "alert") {
                            IndicatorIcon = AlertOctagon;
                            colorClass = "text-rose-400 bg-rose-500/10 border-rose-500/20";
                          } else if (notif.type === "success") {
                            IndicatorIcon = CheckCircle;
                            colorClass = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                          }

                          return (
                            <div
                              key={notif.id}
                              onClick={() => handleNotificationClick(notif)}
                              className={`p-2.5 rounded-xl border transition-all cursor-pointer flex gap-3 text-[11px] group relative ${
                                notif.read 
                                  ? "bg-slate-900/10 border-transparent hover:bg-slate-900/30 text-gray-400" 
                                  : "bg-slate-900/60 border-gray-800/80 hover:border-indigo-500/30 text-gray-200 shadow-sm"
                              }`}
                            >
                              <div className={`p-1.5 rounded-lg border self-start ${colorClass}`}>
                                <IndicatorIcon size={14} />
                              </div>
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold tracking-tight text-gray-100 group-hover:text-indigo-300 transition-colors">
                                    {notif.title}
                                  </span>
                                  <span className="text-[9px] text-gray-500 font-mono shrink-0">{notif.timestamp}</span>
                                </div>
                                <p className="leading-relaxed text-gray-400 group-hover:text-gray-300">
                                  {notif.message}
                                </p>
                                <div className="flex justify-between items-center pt-1">
                                  <span className="text-[10px] text-indigo-400 font-mono hover:underline uppercase font-bold">
                                    Ir para página correspondente →
                                  </span>
                                  <button
                                    onClick={(e) => deleteNotification(notif.id, e)}
                                    className="p-1 rounded text-gray-500 hover:text-rose-450 hover:bg-rose-500/10 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                    title="Remover"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>

                  {/* Footer actions with Manual Simulator Trigger */}
                  <div className="pt-3 border-t border-gray-900 flex justify-between items-center">
                    <span className="text-[9px] text-gray-500 font-mono">Fluxo Ativo de Pátio</span>
                    <button
                      onClick={triggerTestNotification}
                      className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-500/30 font-bold font-mono text-[10px] flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-lg shadow-indigo-500/20"
                    >
                      <Sparkles size={11} /> Forçar Alerta Simulado
                    </button>
                  </div>
                </div>
              )}
            </div>

            <span className="text-gray-650">•</span>
            <span className="text-gray-600">Ref: May 2026</span>
          </div>
        </header>

        {/* CONTAINER WORKSPACE FOR SELECTIVE TAB COMPONENT */}
        <section className="flex-1 p-4 md:p-6 lg:p-8 space-y-8 max-w-7xl w-full mx-auto pb-16">
          
          {/* Active View renders dynamically */}
          {activeTab === "answers" && (
            <div className="space-y-8 animate-fade-in">
              {/* Quick Summary Introduction */}
              <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-xl p-6">
                <span className={`text-xs font-mono py-1 px-2.5 rounded-full ${activeTheme.pill}`}>
                  Relatório de Arquitetura Logística
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-white mt-3">
                  Diagnóstico de Abordagem de Modelagem & Engenharia de Dados
                </h2>
                <p className="text-gray-400 text-sm mt-1 max-w-4xl leading-relaxed">
                  Análise técnica detalhada respondendo às quatro diretrizes logísticas solicitadas
                  pelo Grupo CargoPolo. Descubra abaixo a engenharia de dados proposta, modelagem de
                  entidades e resoluções para anomalias no fluxo operacional.
                </p>
              </div>

              {/* Answer Item 1: Entities */}
              <div className="bg-gray-900/40 border border-gray-850 rounded-xl p-6 space-y-5">
                <div className="flex gap-3.5 items-start">
                  <div className={`p-2 rounded-lg ${activeTheme.badge}`}>
                    <Database size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
                      <span className={`${activeTheme.text} font-mono`}>01.</span> Entidades Principais de Pátio
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                      Com base no CSV logístico, isolamos o modelo de dados normalizado em 5 entidades nucleares
                      correlacionadas:
                    </p>
                  </div>
                </div>

                {/* Entity Cards Visualizer Grid */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {LOGISTICS_ENTITIES.map((ent) => (
                    <div
                      key={ent.id}
                      className="bg-gray-950 p-4 rounded-xl border border-gray-850 flex flex-col justify-between"
                    >
                      <div>
                        <span className="text-[10px] font-mono py-0.5 px-2 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-full float-right">
                          {ent.category}
                        </span>
                        <h4 className="text-sm font-bold text-gray-200 mt-2">{ent.label}</h4>
                        <p className="text-[11px] text-gray-400 mt-1.5 leading-relaxed">
                          {ent.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-900">
                        <span className="text-[9px] font-mono text-gray-500 block uppercase tracking-wider mb-1">
                          Campos Mapeados:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {ent.attributes.map((attr) => (
                            <span
                              key={attr}
                              className="text-[9px] bg-gray-900 text-gray-400 py-0.5 px-1.5 rounded font-mono"
                            >
                              {attr}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Entity Relations Matrix View */}
                <div className="bg-gray-950 p-4 rounded-xl border border-gray-850">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block mb-2.5">
                    Mapeamento Relacional e Chaves Estrangeiras (Diagrama de Fluxo)
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                    {ENTITY_EDGES.map((edge, idx) => (
                      <div
                        key={idx}
                        className="bg-gray-900/60 p-3 rounded-lg border border-gray-850 flex flex-col justify-between text-center"
                      >
                        <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase">
                          {edge.from.toUpperCase()}
                        </span>
                        <div className="py-2.5 text-xs text-gray-200 font-medium">
                          {edge.relationship}
                        </div>
                        <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase border-t border-gray-850/60 pt-1.5">
                          {edge.to.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Answer Item 2: Temporal Metrics */}
              <div className="bg-gray-900/40 border border-gray-850 rounded-xl p-6">
                <div className="flex gap-3.5 items-start mb-5">
                  <div className={`p-2 rounded-lg ${activeTheme.badge}`}>
                    <Clock size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
                      <span className={`${activeTheme.text} font-mono`}>02.</span> Métricas de Tempo Críticas para o CD CargoPolo
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                      Como engenheiro de dados, as métricas de tempo calculadas são fundamentais para auditar a saúde de
                      giro de docas do centro de distribuição:
                    </p>
                  </div>
                </div>

                {/* Structured Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-950 p-4 rounded-xl border border-gray-850 space-y-2">
                    <span className="text-[10px] font-mono py-1 px-2.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full font-black">
                      TMP - Tempo Médio de Permanência
                    </span>
                    <p className="text-xs text-indigo-300 font-mono mt-2">
                      Fórmula cálculo: <code className="bg-gray-900 text-gray-300 p-0.5 rounded">SaidaPortaria - EntradaPortaria</code>
                    </p>
                    <p className="text-xs text-gray-400 leading-normal">
                      <strong>Importância Executiva:</strong> Representa o "Lead Time" interno de permanência do
                      motorista no centro de distribuição. Valores altos aumentam custos de "Demurrage" (estadia) e
                      diminuem a atratividade do pátio para transportadoras parceiras.
                    </p>
                  </div>

                  <div className="bg-gray-950 p-4 rounded-xl border border-gray-850 space-y-2">
                    <span className="text-[10px] font-mono py-1 px-2.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full font-black">
                      TMD - Tempo Médio de Descarga
                    </span>
                    <p className="text-xs text-indigo-300 font-mono mt-2">
                      Fórmula cálculo: <code className="bg-gray-900 text-gray-300 p-0.5 rounded">FimDescarga - Descarga</code>
                    </p>
                    <p className="text-xs text-gray-400 leading-normal">
                      <strong>Importância Executiva:</strong> Mede o tempo de dedicação braçal à manipulação da carga
                      por equipe de armazém. Um gargalo nesta métrica expõe problemas de ergonomia, baixa produtividade
                      dos analistas de descarga ou problemas operacionais no maquinário da doca.
                    </p>
                  </div>

                  <div className="bg-gray-950 p-4 rounded-xl border border-gray-850 space-y-2">
                    <span className="text-[10px] font-mono py-1 px-2.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-full font-black">
                      TMC - Tempo Médio de Carregamento
                    </span>
                    <p className="text-xs text-indigo-300 font-mono mt-2">
                      Fórmula cálculo: <code className="bg-gray-900 text-gray-300 p-0.5 rounded">FimCarregamento - InicioCarregamento</code>
                    </p>
                    <p className="text-xs text-gray-400 leading-normal">
                      <strong>Importância Executiva:</strong> Avalia a eficiência de expedição faturada da CargoPolo.
                      Demoras de carregamento bloqueiam vagas de docas, causando filas adicionais e riscos de atrasos
                      de fretes comerciais de entrega ao consumidor final.
                    </p>
                  </div>
                </div>
              </div>

              {/* Answer Item 3: Proposed Client Dashboards */}
              <div className="bg-gray-900/40 border border-gray-850 rounded-xl p-6">
                <div className="flex gap-3.5 items-start mb-5">
                  <div className={`p-2 rounded-lg ${activeTheme.badge}`}>
                    <Eye size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
                      <span className={`${activeTheme.text} font-mono`}>03.</span> Três Visões Especializadas Sugeridas
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                      Para engajar todos os elos do processo logístico, sugerimos a distribuição do painel em 3 perfis complementares:
                    </p>
                  </div>
                </div>

                {/* View Cards grid showing simulated navigation tips */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div
                    onClick={() => setActiveTab("ceo")}
                    className="bg-gray-950 p-5 rounded-xl border border-gray-850/85 hover:border-indigo-500/40 transition-all cursor-pointer group space-y-4"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-mono text-gray-500 uppercase">Perfil 01 • CEO CargoPolo</span>
                      <ArrowRight size={12} className="text-gray-500 group-hover:text-indigo-400 transition-colors" />
                    </div>
                    <h4 className="text-base font-bold text-gray-200 group-hover:text-indigo-400 transition-colors">
                      Foco Comercial & SLA Executivo
                    </h4>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Visualizações financeiras consolidadas, performance de faturamento das transportadoras, score das
                      janelas de agendamento e alertas regulatórios globais de conformidade com prazos.
                    </p>
                    <div className="text-[10px] font-mono text-indigo-400 bg-indigo-500/5 p-2 rounded">
                      Clique para testar a experiência de CEO no cockpit.
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab("patio")}
                    className="bg-gray-950 p-5 rounded-xl border border-gray-850/85 hover:border-indigo-500/40 transition-all cursor-pointer group space-y-4"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-mono text-gray-500 uppercase">Perfil 02 • Gerente de Pátio</span>
                      <ArrowRight size={12} className="text-gray-500 group-hover:text-indigo-400 transition-colors" />
                    </div>
                    <h4 className="text-base font-bold text-gray-200 group-hover:text-indigo-400 transition-colors">
                      Pátio Físico & Controle do Gate (Grid)
                    </h4>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Painel operacional em tempo real indicando docas ativas e livres, tempo decorrido de motorista,
                      status de fila na portaria física, controle de portões de entrada coletando as placas físicas.
                    </p>
                    <div className="text-[10px] font-mono text-indigo-400 bg-indigo-500/5 p-2 rounded">
                      Clique para testar a experiência de Controle de Pátio.
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab("motorista")}
                    className="bg-gray-950 p-5 rounded-xl border border-gray-850/85 hover:border-indigo-500/40 transition-all cursor-pointer group space-y-4"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-mono text-gray-500 uppercase">Perfil 03 • Motorista no Celular</span>
                      <ArrowRight size={12} className="text-gray-500 group-hover:text-indigo-400 transition-colors" />
                    </div>
                    <h4 className="text-base font-bold text-gray-200 group-hover:text-indigo-400 transition-colors">
                      Navegação Limpa de Cabine (Mobile)
                    </h4>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Checklist ultra simplificado em tela mobile permitindo ao motorista conferir sua senha de DT, doca
                      alocada, tempo decorrendo em descarga/carga, e botão de chamada de ajuda dos gerentes de pátio.
                    </p>
                    <div className="text-[10px] font-mono text-indigo-400 bg-indigo-500/5 p-2 rounded">
                      Clique para testar a experiência simulada do Motorista.
                    </div>
                  </div>
                </div>
              </div>

              {/* Answer Item 4: Anomaly Diagnosis */}
              <div className="bg-gray-900/40 border border-gray-850 rounded-xl p-6">
                <div className="flex gap-3.5 items-start mb-5">
                  <div className={`p-2 rounded-lg ${activeTheme.badge}`}>
                    <AlertOctagon size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
                      <span className={`${activeTheme.text} font-mono`}>04.</span> Inconsistências de Banco de Dados Mapeadas
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                      Nossa modelagem de ETL revelou os seguintes problemas críticos de estrutura no CSV fornecido:
                    </p>
                  </div>
                </div>

                {/* Grid of issues */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-950 p-4 rounded-xl border border-gray-850 space-y-2">
                    <span className="text-[10px] font-mono text-rose-400 font-bold uppercase block">
                      🔴 Colunas Paralelas Mutuamente Exclusivas Vazias
                    </span>
                    <p className="text-xs text-gray-450 leading-relaxed">
                      Como a tabela tenta registrar em um único arquivo plano tanto processos de <strong>Descarga</strong> quanto de <strong>Carregamento</strong>, colunas como <code className="text-gray-200 bg-gray-900 p-0.5 rounded">InicioCarregamento</code> e <code className="text-gray-200 bg-gray-900 p-0.5 rounded">FimAmarracao</code> ficam totalmente vazias (nulas) na descarga, gerando desperdício e problemas de formatação.
                    </p>
                  </div>

                  <div className="bg-gray-950 p-4 rounded-xl border border-gray-850 space-y-2">
                    <span className="text-[10px] font-mono text-rose-400 font-bold uppercase block">
                      🔴 Ruídos e Redundâncias Nominais
                    </span>
                    <p className="text-xs text-gray-450 leading-relaxed">
                      Presença de duplicidades desnecessárias nas colunas, como <code className="text-gray-200 bg-gray-900 p-0.5 rounded">PlacaCarreta</code> e <code className="text-gray-200 bg-gray-900 p-0.5 rounded">Placacarreta2</code>, colunas de numeração estática irrelevantes como <code className="text-gray-200 bg-gray-900 p-0.5 rounded">Rodo</code> (valor indexado '1') que representam tabelação inativa e poluem pipelines de BI.
                    </p>
                  </div>
                </div>

                <div className="mt-5 p-4 bg-indigo-950/10 border border-indigo-500/20 rounded-xl flex gap-3.5 items-center">
                  <Database className="text-indigo-400 shrink-0" size={18} />
                  <p className="text-xs text-indigo-300">
                    <strong>Recomendação Técnica de ETL:</strong> Visite a aba <strong>🧼 4. Estúdio de ETL & Auditoria</strong> no topo. Lá, fornecemos um processador local e um auditor inteligente treinado integrado à API Gemini que mapeia na hora a inconsistência de qualquer linha que você colar!
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "ceo" && <CEOView records={records} setRecords={updateRecords} />}
          {activeTab === "patio" && <PatioView records={records} setRecords={updateRecords} />}
          {activeTab === "motorista" && <MotoristaView />}
          {activeTab === "etl" && <CleanDataParser />}

          {/* DYNAMIC SETTINGS CONFIGURATIONS PANEL */}
          {activeTab === "config" && (
            <div className="space-y-8 animate-fade-in">
              
              {/* Settings Header */}
              <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <span className={`text-xs font-mono py-1 px-2.5 rounded-full ${activeTheme.pill}`}>
                    Painel Administrativo
                  </span>
                  <h2 className="text-2xl font-bold tracking-tight text-white mt-3">
                    Central de Configurações Geral YMS
                  </h2>
                  <p className="text-gray-400 text-sm mt-1 max-w-2xl">
                    Altere parâmetros de runtime, personalize a identidade visual da empresa, modifique a logo, mude cores,
                    glassmorphism e regras de SLA que regulam as visões de pátio em tempo real.
                  </p>
                </div>
                <button
                  onClick={() => {
                    updateSettings(DEFAULT_SETTINGS);
                    alert("Configurações originais de fábrica do Grupo CargoPolo restauradas com sucesso!");
                  }}
                  className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-gray-300 hover:text-white rounded-lg text-xs font-semibold border border-gray-800 transition-colors"
                >
                  Restaurar Originais (Padrão)
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Visual Identity & Logo Configuration Box */}
                <div className="bg-gray-900/40 border border-gray-850 rounded-xl p-6 space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                      <Sparkles size={16} />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-gray-200">
                      I. Identidade Visual & Branding
                    </h3>
                  </div>

                  <div className="space-y-4">
                    
                    {/* Input for Logo URL */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-gray-300">
                        Link de Imagem do Logotipo (PNG / SVG)
                      </label>
                      <input
                        type="text"
                        value={settings.logoUrl}
                        onChange={(e) => updateSettings({ logoUrl: e.target.value })}
                        className="px-3.5 py-2 text-xs bg-slate-950 text-gray-100 border border-gray-800 rounded-lg focus:outline-none focus:border-indigo-500 w-full placeholder-gray-600 font-mono"
                        placeholder="Insira a URL da logo"
                      />
                      <span className="text-[10px] text-gray-500 italic">
                        Insira links de imagens públicas do GitHub ou repositórios seguros (suporta conversor automático para pastas raw).
                      </span>
                    </div>

                    {/* Auto Github Resolver Checker Alert */}
                    {settings.logoUrl.includes("github.com") && !settings.logoUrl.includes("raw.github") && (
                      <div className="p-2 bg-emerald-950/20 text-emerald-400 border border-emerald-500/15 rounded text-[10px] leading-snug">
                        💡 <strong>Parsed Automático:</strong> Detectamos um endereço de visualização do GitHub. O sistema redirecionará para a imagem direta do repositório para evitar quebras em tempo real.
                      </div>
                    )}

                    {/* Logo Preview Arena */}
                    <div className="bg-slate-950/80 p-4 border border-gray-800 rounded-lg flex flex-col items-center gap-3">
                      <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">
                        Pré-visualização Ativa da Logo
                      </span>
                      {logoUrlDirect ? (
                        <div className="p-3 bg-slate-900 border border-gray-800 rounded flex items-center justify-center min-h-20 max-w-full">
                          <img
                            src={logoUrlDirect}
                            alt="Visual Preview"
                            className="max-h-16 max-w-full object-contain filter contrast-105 brightness-100"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              alert("Não foi possível carregar a imagem deste endereço. Verifique sua URL.");
                            }}
                          />
                        </div>
                      ) : (
                        <span className="text-xs text-gray-600 font-mono">Nenhuma imagem carregada</span>
                      )}
                    </div>

                    {/* Customize Header Branding Name */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-gray-300">Título do Painel de Controle</label>
                      <input
                        type="text"
                        value={settings.customDashboardTitle}
                        onChange={(e) => updateSettings({ customDashboardTitle: e.target.value })}
                        className="px-3.5 py-2 text-xs bg-slate-950 text-gray-100 border border-gray-800 rounded-lg focus:outline-none focus:border-indigo-500 w-full"
                        placeholder="Nome personalizado de exibição"
                      />
                    </div>
                  </div>
                </div>

                {/* Aesthetics & Glassmorphism Theme Settings Panel */}
                <div className="bg-gray-900/40 border border-gray-850 rounded-xl p-6 space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                      <Sliders size={16} />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-gray-200">
                      II. Estilo e Efeitos de Tema (Glass Effect)
                    </h3>
                  </div>

                  <div className="space-y-5">
                    
                    {/* Choice of Theme Accent Colors */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-300 block">Cor de Destaque da Marca (Accent)</label>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: "indigo", name: "Índigo/Metrô", color: "bg-indigo-500" },
                          { id: "emerald", name: "Esmeralda", color: "bg-emerald-500" },
                          { id: "cyan", name: "Ciano", color: "bg-cyan-500" },
                          { id: "amber", name: "Âmbar/Sinal", color: "bg-amber-500" },
                          { id: "rose", name: "Rubi/Alerta", color: "bg-rose-500" },
                          { id: "violet", name: "Violeta", color: "bg-violet-500" },
                        ].map((choice) => (
                          <button
                            key={choice.id}
                            onClick={() => updateSettings({ accentColor: choice.id })}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs cursor-pointer transition-all ${
                              settings.accentColor === choice.id
                                ? "bg-slate-900 border-white/20 text-white font-bold"
                                : "border-gray-800 text-gray-400 hover:text-gray-200"
                            }`}
                          >
                            <span className={`w-2.5 h-2.5 rounded-full ${choice.color}`} />
                            <span>{choice.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Choice of Backdrop Blur Glass Intensity */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-300 block">Intensidade do Efeito Glass (Vidro Fosco)</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: "high", title: "Glass Elevado (Translúcido)", text: "Destaque total de blur" },
                          { id: "normal", title: "Médio / Padrão (Suave)", text: "Leve e sofisticado" },
                          { id: "low", title: "Sólido (Matte)", text: "Opaco de alto contraste" },
                        ].map((choice) => (
                          <button
                            key={choice.id}
                            onClick={() => updateSettings({ glassIntensity: choice.id })}
                            className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                              settings.glassIntensity === choice.id
                                ? `bg-slate-900 border-indigo-500/50 text-gray-200`
                                : "border-gray-800 text-gray-400 hover:border-gray-700 hover:text-gray-300"
                            }`}
                          >
                            <span className="text-xs font-bold block">{choice.title}</span>
                            <span className="text-[10px] text-gray-500 mt-1">{choice.text}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Operator Logged Account Custom Name */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-gray-300">Identidade do Operador de Plantão</label>
                      <input
                        type="text"
                        value={settings.operatorName}
                        onChange={(e) => updateSettings({ operatorName: e.target.value })}
                        className="px-3.5 py-2 text-xs bg-slate-950 text-gray-100 border border-gray-800 rounded-lg focus:outline-none focus:border-indigo-500 w-full font-mono"
                        placeholder="Ex: Engenheiro de Dados Principal"
                      />
                    </div>
                  </div>
                </div>

                {/* Logistics Operational Rules & Parameters */}
                <div className="bg-gray-900/40 border border-gray-850 rounded-xl p-6 space-y-5 lg:col-span-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                      <SlidersHorizontal size={16} />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-gray-200">
                      III. Parâmetros Operacionais e Regras de Negócio do CD
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* SLA Limit Threshold Hours Slider */}
                    <div className="bg-slate-950/60 p-4 border border-gray-850 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-gray-350 block">Métrica Alerta SLA (Meta TMP)</label>
                        <span className="text-xs font-black font-mono text-rose-400">{settings.slaThresholdMinutes} Minutos</span>
                      </div>
                      <input
                        type="range"
                        min="60"
                        max="480"
                        step="15"
                        value={settings.slaThresholdMinutes}
                        onChange={(e) => updateSettings({ slaThresholdMinutes: parseInt(e.target.value) })}
                        className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                      />
                      <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                        <span>1 hora (60m)</span>
                        <span className="text-indigo-400">{(settings.slaThresholdMinutes / 60).toFixed(1)} horas</span>
                        <span>8 horas (480m)</span>
                      </div>
                      <p className="text-[10px] text-gray-500 leading-snug">
                        As placas ativas operando há mais minutos que esse valor serão sinalizadas visivelmente com status de gargalo crítico para intervenção.
                      </p>
                    </div>

                    {/* Docks Occupancy Settings */}
                    <div className="bg-slate-950/60 p-4 border border-gray-850 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-gray-350 block">Capacidade Total de Docas</label>
                        <span className="text-xs font-black font-mono text-indigo-400">{settings.numberOfDocks} Docas</span>
                      </div>
                      <input
                        type="range"
                        min="4"
                        max="16"
                        step="1"
                        value={settings.numberOfDocks}
                        onChange={(e) => updateSettings({ numberOfDocks: parseInt(e.target.value) })}
                        className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                      />
                      <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                        <span>4 Docas (Min)</span>
                        <span>8 Docas</span>
                        <span>16 Docas (Max)</span>
                      </div>
                      <p className="text-[10px] text-gray-500 leading-snug">
                        Afeta a taxa de ocupação virtual calculada no painel principal, permitindo simular as ampliações de canais de recebimento.
                      </p>
                    </div>

                    {/* Simulation Auto Tick update speed */}
                    <div className="bg-slate-950/60 p-4 border border-gray-850 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-gray-350 block">Tick da Simulação Virtual</label>
                        <span className="text-xs font-black font-mono text-cyan-400">
                          {settings.enableAutoTick ? `${settings.clockSpeedMs / 1000} Segundos` : "Bloqueado"}
                        </span>
                      </div>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateSettings({ enableAutoTick: true })}
                          className={`flex-1 py-1 px-2.5 rounded text-xs font-mono font-bold ${
                            settings.enableAutoTick ? "bg-cyan-600/10 text-cyan-400 border border-cyan-500/20" : "bg-gray-900 text-gray-500"
                          }`}
                        >
                          Ativo (Rodando)
                        </button>
                        <button
                          onClick={() => updateSettings({ enableAutoTick: false })}
                          className={`flex-1 py-1 px-2.5 rounded text-xs font-mono font-bold ${
                            !settings.enableAutoTick ? "bg-amber-600/10 text-amber-400 border border-amber-500/20" : "bg-gray-900 text-gray-500"
                          }`}
                        >
                          Pausado
                        </button>
                      </div>

                      <div className="space-y-1 pt-1">
                        <span className="text-[9px] font-mono text-gray-500 block">Velocidade de Acúmulo de Minutos:</span>
                        <div className="flex gap-1.5">
                          {[3000, 5000, 10000, 20000].map((ms) => (
                            <button
                              key={ms}
                              onClick={() => {
                                updateSettings({ clockSpeedMs: ms });
                                alert(`Frequência de atualização redefinida para ${ms / 1000}s!`);
                              }}
                              disabled={!settings.enableAutoTick}
                              className={`flex-1 text-[10px] font-mono py-1 rounded border transition-colors ${
                                settings.clockSpeedMs === ms && settings.enableAutoTick
                                  ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/20"
                                  : "bg-gray-900/40 border-gray-850 text-gray-500 disabled:opacity-45"
                              }`}
                            >
                              {ms / 1000}s
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
              
              {/* Compliance info banner */}
              <div className="bg-gray-900/40 border border-gray-850 p-5 rounded-xl text-center space-y-2">
                <span className="text-[11px] font-mono text-slate-500 text-center block leading-relaxed">
                  © 2026 Grupo CargoPolo Yard Management Systems. Painel de simulação em conformidade regulatória com a ANTT. Todos os dados alterados em tempo real permanecem armazenados no escopo seguro do navegador via localStorage persistente.
                </span>
                <span className="text-[10px] text-gray-650 font-mono inline-flex items-center gap-1">
                  <Sparkles size={11} className={activeTheme.text} />
                  Desenvolvido por Engenharia de Dados Portuária • Versão de Diagnóstico de Pátio v2.1
                </span>
              </div>

            </div>
          )}

        </section>

        {/* Persistent Page Footer */}
        <footer className="border-t border-gray-900 py-12 mt-auto bg-gray-950/40 text-[11px] text-gray-500 font-mono">
          <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
            <p>Grupo CargoPolo Yard Management Systems (YMS) • Estúdio de Data Engineering</p>
            <p className="text-gray-605">Ref Logística: Sider de 2 e 3 eixos e fluxo estrutural de carretas na Baixada Santista</p>
          </div>
        </footer>

      </main>
    </div>
  );
}
