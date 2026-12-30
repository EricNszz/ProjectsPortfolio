
export const years = ["2021", "2022", "2023", "2024", "2025"];

// EBITDA per Business Unit (milioni di euro)
export const businessUnits = {
  market: [390, 382, 431, 420, 510],
  generationTrading: [668, 725, 712, 752, 765],
  smartInfrastructures: [342, 365, 372, 390, 402],
  environment: [500, 486, 518, 535, 520],
  corporate: [-60, -63, -65, -67, -72],
};

// Riconciliazione EBITDA
export const ebitda = {
  operatingUnits: [1900, 1958, 2033, 2097, 2197],
  group: [1840, 1895, 1968, 2030, 2125],
};

// Contributo alla variazione EBITDA di Gruppo 2024–2025
export const groupEbitdaBridge = [
  { label: "EBITDA 2024", value: 2030, type: "total" },
  { label: "Mercato", value: 90, type: "positive" },
  { label: "Generazione & Trading", value: 13, type: "positive" },
  { label: "Smart Infrastructures", value: 12, type: "positive" },
  { label: "Ambiente", value: -15, type: "negative" },
  { label: "Corporate", value: -5, type: "negative" },
  { label: "EBITDA 2025", value: 2125, type: "total" },
];

// Bridge EBITDA BU Mercato 2024–2025
export const marketEbitdaBridge = [
  { label: "EBITDA 2024", value: 420, type: "total" },
  { label: "Prezzi e margini", value: 130, type: "positive" },
  { label: "Componenti non ricorrenti", value: 20, type: "positive" },
  { label: "Clienti e volumi", value: -40, type: "negative" },
  { label: "Costi operativi", value: -20, type: "negative" },
  { label: "EBITDA 2025", value: 510, type: "total" },
];

// Dettaglio componenti non ricorrenti
export const nonRecurringItems = [
  { label: "Conguagli esercizi precedenti", value: 10 },
  { label: "Rilascio accantonamento rischi", value: 6 },
  { label: "Indennizzo da accordo transattivo", value: 4 },
];

// Base clienti (migliaia)
export const customers = {
  base: [3520, 3550, 3540, 3500, 3200],
  acquired: 280,
  lost: -580,
  churn: [9, 9, 9, 9, 16.6],
};

// Variazione clienti per segmento nel 2025 (migliaia)
export const customerSegmentChanges = [
  { label: "Famiglie gas", value: -210 },
  { label: "Famiglie elettricità", value: -100 },
  { label: "Clienti industriali", value: 10 },
];

// KPI e valori di sintesi
export const energyKpis = {
  groupEbitda2025: 2125,
  groupEbitdaChange: 95,
  groupEbitdaChangePercent: 4.7,

  marketEbitda2025: 510,
  marketEbitdaChange: 90,
  marketEbitdaChangePercent: 21.4,

  marketShare2024: 20.0,
  marketShare2025: 23.2,

  recurringMarketEbitda2025: 360,
  groupEbitdaWithoutFavorableFactors: 1975,

  customerChange2025: -300,
  churn2025: 16.6,
};
