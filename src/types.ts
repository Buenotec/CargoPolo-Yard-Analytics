export type ViewType = "ceo" | "patio" | "motorista";

export interface LogisticsRecord {
  titulo: string;
  placa: string;
  dt: string;
  placaCarreta: string;
  status: string;
  tipoOperacao: string;
  entradaPortaria: string;
  liberado: string;
  descarga: string;
  fimDescarga: string;
  saidaPortaria: string;
  doca: string;
  transportadora: string;
  motorista: string;
  tipoCarreta: string;
  tmd: number; // Tempo Médio de Descarga (minutes)
  tmc: number; // Tempo Médio de Carregamento (minutes)
  tma: number; // Tempo Médio de Amarração (minutes)
  tmp: number; // Tempo de Permanência total (minutes)
  tempoEsperaPortaria: number; // Entry to Descarga start (minutes)
}

export interface DataMetricTrend {
  mes: string;
  tmd: number;
  tmc: number;
  tmp: number;
  eficiencia: number;
}

export interface MetricCardValue {
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  unit?: string;
}

export interface DataAnomaly {
  field: string;
  issue: string;
  impact: string;
  severity: "low" | "medium" | "high";
  recommendation: string;
}

export interface EntityNode {
  id: string;
  label: string;
  category: "Ativo" | "Humano" | "Operação" | "Infraestrutura" | "Parceiro";
  attributes: string[];
  description: string;
}

export interface EntityEdge {
  from: string;
  to: string;
  relationship: string;
}
