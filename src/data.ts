import { LogisticsRecord, EntityNode, EntityEdge, DataAnomaly, DataMetricTrend } from "./types";

// Static data based directly on the provided schema & example row
export const REAL_LOGISTICS_RECORDS: LogisticsRecord[] = [
  {
    titulo: "Movimentação EFO1B13",
    placa: "EFO1B13",
    dt: "12270018",
    placaCarreta: "---",
    status: "Finalizado",
    tipoOperacao: "DESCARGA_BALDEIO_DROP",
    entradaPortaria: "13/03/2026 18:55",
    liberado: "13/03/2026 18:55",
    descarga: "13/03/2026 19:42",
    fimDescarga: "13/03/2026 20:01",
    saidaPortaria: "13/03/2026 21:37",
    doca: "Doca 1",
    transportadora: "CARGOPOLO",
    motorista: "PEDRO PAULINO",
    tipoCarreta: "Sider 3 Eixos",
    tmd: 19, // 19:42 to 20:01
    tmc: 0,
    tma: 0,
    tmp: 162, // 18:55 to 21:37
    tempoEsperaPortaria: 47, // 18:55 to 19:42
  },
  {
    titulo: "Movimentação JXG9G41",
    placa: "JXG9G41",
    dt: "12270119",
    placaCarreta: "CAR1A22",
    status: "Finalizado",
    tipoOperacao: "CARREGAMENTO_SOLTO",
    entradaPortaria: "13/03/2026 14:10",
    liberado: "13/03/2026 14:20",
    descarga: "---",
    fimDescarga: "---",
    saidaPortaria: "13/03/2026 17:45",
    doca: "Doca 4",
    transportadora: "CARGOPOLO",
    motorista: "JOÃO ALMEIDA",
    tipoCarreta: "Graneleiro",
    tmd: 0,
    tmc: 125, // 14:30 to 16:35
    tma: 35, // 16:35 to 17:10
    tmp: 215,
    tempoEsperaPortaria: 10,
  },
  {
    titulo: "Movimentação DRI5320",
    placa: "DRI5320",
    dt: "12270144",
    placaCarreta: "---",
    status: "Em Operação",
    tipoOperacao: "DESCARGA_DIRETA",
    entradaPortaria: "13/03/2026 19:10",
    liberado: "13/03/2026 19:15",
    descarga: "13/03/2026 19:50",
    fimDescarga: "---",
    saidaPortaria: "---",
    doca: "Doca 2",
    transportadora: "CARGOPOLO",
    motorista: "MARCOS SILVA",
    tipoCarreta: "Sider 2 Eixos",
    tmd: 45, // tempo de descarga decorrendo
    tmc: 0,
    tma: 0,
    tmp: 152, // tempo total decorrendo
    tempoEsperaPortaria: 35,
  },
  {
    titulo: "Movimentação GHY2A90",
    placa: "GHY2A90",
    dt: "12270155",
    placaCarreta: "CAR8F88",
    status: "Fila de Espera",
    tipoOperacao: "CARREGAMENTO_DROP",
    entradaPortaria: "13/03/2026 20:15",
    liberado: "13/03/2026 20:30",
    descarga: "---",
    fimDescarga: "---",
    saidaPortaria: "---",
    doca: "Sem Alocação",
    transportadora: "RODOVIARIO LUZ",
    motorista: "CARLOS SOUZA",
    tipoCarreta: "Baú Frigorífico",
    tmd: 0,
    tmc: 0,
    tma: 0,
    tmp: 27, // Tempo desde entrada
    tempoEsperaPortaria: 27,
  },
  {
    titulo: "Movimentação FLK4H22",
    placa: "FLK4H22",
    dt: "12270222",
    placaCarreta: "---",
    status: "Finalizado - Forçado",
    tipoOperacao: "DESCARGA_INTERNA",
    entradaPortaria: "13/03/2026 08:30",
    liberado: "13/03/2026 08:30",
    descarga: "13/03/2026 09:30",
    fimDescarga: "13/03/2026 12:45",
    saidaPortaria: "13/03/2026 15:00",
    doca: "Doca 3",
    transportadora: "EXPRESS LOG",
    motorista: "ANTONIO PEREIRA",
    tipoCarreta: "Sider 3 Eixos",
    tmd: 195, // Descarga extremamente lenta
    tmc: 0,
    tma: 0,
    tmp: 390, // Permanência excessiva
    tempoEsperaPortaria: 60,
  }
];

// 1. Entities analysis (Question 1)
export const LOGISTICS_ENTITIES: EntityNode[] = [
  {
    id: "veig",
    label: "Veículo",
    category: "Ativo",
    attributes: ["Placa", "PlacaCarreta", "Placacarreta2", "TipoCarreta", "Rodo"],
    description: "Ativos de transporte rodoviário físico. Composto pelo cavalo mecânico e as carretas acopladas."
  },
  {
    id: "moto",
    label: "Motorista",
    category: "Humano",
    attributes: ["Motorista (Nome)", "CPF", "Telefone"],
    description: "Indivíduo encarregado da condução física, check-in e segurança da carga rodoviária."
  },
  {
    id: "oper",
    label: "Operação (DT)",
    category: "Operação",
    attributes: ["DT", "Status", "TipoOperacao", "SKU", "Qtd", "Fornecedor", "Produto"],
    description: "A transação principal de fluxo. Vincula a carga (SKU/Produto) aos transportadores e à janela de tempo de descarga ou carga."
  },
  {
    id: "infra",
    label: "Pátio / Doca",
    category: "Infraestrutura",
    attributes: ["Doca", "EntradaPortaria", "SaidaPortaria", "Liberado"],
    description: "Pontos físicos de controle no Centro de Distribuição. Onde ocorrem o processamento e a descarga logística."
  },
  {
    id: "transp",
    label: "Transportadora",
    category: "Parceiro",
    attributes: ["Transportadora", "UsuarioEntrada", "EmailEntrada"],
    description: "A empresa operadora do frete contratada, responsável pela escala comercial do motorista e veículo."
  }
];

export const ENTITY_EDGES: EntityEdge[] = [
  { from: "moto", to: "veig", relationship: "Conduz / Acopla" },
  { from: "veig", to: "infra", relationship: "Estaciona na Doca / Entra no Gate" },
  { from: "oper", to: "infra", relationship: "Agenda Slot de Operação" },
  { from: "transp", to: "moto", relationship: "Contrata / Escalona" },
  { from: "transp", to: "oper", relationship: "Fatura a Viagem / DT" },
  { from: "oper", to: "veig", relationship: "Alocada no Baú / Cabine" }
];

// 4. Data Anomaly audit parameters (Question 4)
export const SCHEMA_ANOMALIES: DataAnomaly[] = [
  {
    field: "Atributos de Tempo Mutuamente Exclusivos Vazios",
    issue: "Campos como 'InicioCarregamento' e 'FimAmarracao' ficam vazios em operações de descarga (ex. DESCARGA_BALDEIO).",
    impact: "Dificuldade em normalizar tabelas; fórmulas de soma recebem nulos de sistema gerando erros de agregação.",
    severity: "medium",
    recommendation: "Dividir a persistência de registros em subtipos de transações 'Carga' e 'Descarga', ou utilizar valores nulos de controle (como NaN/NULL estritos)."
  },
  {
    field: "Duplicidade Inconsistente de Registros (PlacaCarreta / Placacarreta2)",
    issue: "Presença de dois campos para placa de carreta com ortografias de caixa diferente, e 'OCORRENCIA2' desalinhada dos logs principais.",
    impact: "Incompatibilidade relacional. Desperdício de armazenamento e confusão para analistas de BI.",
    severity: "high",
    recommendation: "Aplicar ETL agressivo removendo colunas colaterais duplicadas e unificar em um único formato normalizado: placa_carreta_principal."
  },
  {
    field: "Campos 'Rodo' / 'Desc' / 'Personalizar' sem metadados",
    issue: "Colunas com valores unitários como '1' ou strings vazias, sem padronização descritiva ou tipo estrito.",
    impact: "Geração de ruído semântico. Dados inúteis para decisões executivas e perda de desempenho do banco de dados.",
    severity: "low",
    recommendation: "Eliminar colunas sem correspondência direta a processos logísticos de pátio reais."
  },
  {
    field: "CPF e Telefone não mascarados ou ausentes",
    issue: "Motoristas sem CPF registrado na linha de exemplo logístico ou strings cruas sem tratamento de conformidade LGPD.",
    impact: "Risco grave de segurança de dados e falha no contato direto do motorista do pátio com a central.",
    severity: "high",
    recommendation: "Configurar máscara obrigatória de entrada de RG/CPF na portaria física e gerar hashes de proteção de dados no backup de logística."
  }
];

// Historical trend data for chart widget
export const LOGISTICS_TREND_DATA: DataMetricTrend[] = [
  { mes: "Dez/25", tmd: 28, tmc: 42, tmp: 195, eficiencia: 76 },
  { mes: "Jan/26", tmd: 24, tmc: 38, tmp: 180, eficiencia: 81 },
  { mes: "Fev/26", tmd: 26, tmc: 41, tmp: 185, eficiencia: 79 },
  { mes: "Mar/26", tmd: 19, tmc: 34, tmp: 162, eficiencia: 88 },
  { mes: "Abr/26", tmd: 20, tmc: 32, tmp: 154, eficiencia: 91 }
];
