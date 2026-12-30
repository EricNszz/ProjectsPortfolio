
const experiences = [
  {
    id: "education",
    name: "Education",
    years: 3.5,
    durationLabel: "3,5 years",
    type: "core",
    description: "Analisi economiche, amministrative e gestionali.",
    color: "#D7A6A0",
    companies: [
      {
        id: "marangoni",
        name: "Istituto Marangoni",
        years: 2,
        durationLabel: "2 years",
        color: "#C8B9B0",
        logo: `${import.meta.env.BASE_URL}logos/Istituto%20Marangoni.webp`
      },
      {
        id: "ied",
        name: "IED",
        years: 1.5,
        durationLabel: "1.5 years",
        color: "#C77F85",
        logo: `${import.meta.env.BASE_URL}logos/IED.webp`
      }
    ],
    activities: [
      "Revenue analysis",
      "Budget vs Actual",
      "Variance analysis",
      "Financial KPIs"
    ]
  },
  {
    id: "utilities",
    name: "Utilities",
    years: 2,
    durationLabel: "2 years",
    type: "core",
    description: "Analisi economiche e performance nel settore energetico.",
    color: "#80AFA4",
    companies: [
      {
        id: "greenflex",
        name: "GreenFlex",
        years: 1.5,
        durationLabel: "1.5 years",
        color: "#398B59",
        logo: `${import.meta.env.BASE_URL}logos/GreenFlex.svg`
      },
      {
        id: "a2a",
        name: "A2A",
        years: 0.5,
        durationLabel: "6 months",
        color: "#009FDA",
        logo: `${import.meta.env.BASE_URL}logos/A2A.png`
      }
    ],
    activities: [
      "Energy cost analysis",
      "Price and tariff analysis",
      "Price-Volume-Mix",
      "Forecasting"
    ]
  },
  {
    id: "settlement",
    name: "Securities Settlement",
    years: 0.5,
    durationLabel: "6 months",
    type: "complementary",
    description: "Esperienza professionale nel settore del regolamento titoli.",
    color: "#BDB1D4",
    companies: [
      {
        id: "borsa",
        name: "Borsa Italiana – Euronext Group",
        years: 0.5,
        durationLabel: "6 months",
        color: "#BDB1D4",
        logo: `${import.meta.env.BASE_URL}logos/Borsa%20Italiana.png`
      }
    ],
    activities: []
  }
];

export const displayYears = 6;

export default experiences;
