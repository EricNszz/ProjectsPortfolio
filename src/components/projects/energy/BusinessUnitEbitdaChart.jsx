
import { VegaEmbed } from "react-vega";

import { years, businessUnits } from "../../../data/energyData";

function formatItalianNumber(value) {
  return value
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function BusinessUnitEbitdaChart() {
  const unitDefinitions = [
  {
    key: "market",
    label: "Market",
    color: "#64B5F6",
  },
  {
    key: "generationTrading",
    label: "Generation & Trading",
    color: "#E91E63",
  },
  {
    key: "environment",
    label: "Circular",
    color: "#43A047",
  },
  {
    key: "smartInfrastructures",
    label: "Smart Infrastructures",
    color: "#FBC02D",
  },
];

 const values = unitDefinitions.flatMap((unit) =>
  years.map((year, index) => {
    const value = businessUnits[unit.key][index];

    const yearTotal = unitDefinitions.reduce(
      (sum, item) => sum + businessUnits[item.key][index],
      0
    );

    const share = value / yearTotal;

    return {
      year,
      unit: unit.label,
      ebitda: value,
      share,
      shareFormatted: `${(share * 100).toFixed(1).replace(".", ",")}%`,
      ebitdaFormatted: `${formatItalianNumber(value)} M€`,
    };
  })
);

  const spec = {
    $schema: "https://vega.github.io/schema/vega/v6.json",

    width: 700,
    height: 340,

    padding: {
      left: 60,
      right: 20,
      top: 20,
      bottom: 60,
    },

    autosize: {
      type: "fit",
      contains: "padding",
      resize: true,
    },

    data: [
      {
        name: "ebitda",
        values,
        transform: [
          {
            type: "joinaggregate",
            groupby: ["year"],
            fields: ["ebitda"],
            ops: ["sum"],
            as: ["yearTotal"],
          },
          {
            type: "formula",
            as: "share",
            expr: "datum.ebitda / datum.yearTotal",
          },
          {
            type: "stack",
            groupby: ["year"],
            sort: {
              field: "unit",
              order: "ascending",
            },
            field: "share",
            as: ["y0", "y1"],
            offset: "normalize",
          },
        ],
      },
    ],

    scales: [
      {
        name: "x",
        type: "band",
        domain: years,
        range: "width",
        padding: 0.35,
      },
      {
        name: "y",
        type: "linear",
        domain: [0, 1],
        range: "height",
      },
      {
        name: "color",
        type: "ordinal",
        domain: unitDefinitions.map((unit) => unit.label),
        range: unitDefinitions.map((unit) => unit.color),
      },
    ],

    axes: [
      {
        orient: "bottom",
        scale: "x",
        domain: false,
        ticks: false,
        labelColor: "#777D78",
        labelFontSize: 12,
        labelPadding: 12,
      },
      {
        orient: "left",
        scale: "y",
        domain: false,
        ticks: false,
        grid: true,
        gridColor: "#E6E8E3",
        gridDash: [3, 4],
        labelColor: "#777D78",
        labelFontSize: 11,
        format: ".0%",
        tickCount: 5,
      },
    ],

    legends: [
      {
        fill: "color",
        orient: "bottom",
        direction: "horizontal",
        columns: 2,
        offset: 35,
        labelColor: "#777D78",
        labelFontSize: 11,
        symbolType: "square",
      },
    ],

    marks: [
  {
    type: "rect",
    from: { data: "ebitda" },
    encode: {
      update: {
        x: {
          scale: "x",
          field: "year",
        },
        width: {
          scale: "x",
          band: 1,
        },
        y: {
          scale: "y",
          field: "y1",
        },
        y2: {
          scale: "y",
          field: "y0",
        },
        fill: {
          scale: "color",
          field: "unit",
        },
        opacity: {
          signal: "datum.year === '2025' ? 1 : 0.55",
        },
        tooltip: {
          signal:
            "{'Year': datum.year, 'Business Unit': datum.unit, 'EBITDA': datum.ebitdaFormatted, 'Share': format(datum.share, '.1%')}",
        },
      },
    },
  },
  {
  type: "text",
  from: {
    data: "ebitda",
    transform: [
      {
        type: "filter",
        expr: "datum.year === '2025'",
      },
    ],
  },
  encode: {
    update: {
      x: {
        scale: "x",
        field: "year",
        band: 0.5,
      },
      y: {
        signal: "(scale('y', datum.y0) + scale('y', datum.y1)) / 2",
      },
      text: {
 field: "shareFormatted",
},
      fill: {
        value: "#26332E",
      },
      fontSize: {
        signal: "datum.unit === 'Market' ? 13 : 11",
      },
      fontWeight: {
        signal: "datum.unit === 'Market' ? 700 : 500",
      },
      align: {
        value: "center",
      },
      baseline: {
        value: "middle",
      },
    },
  },
},
],

    config: {
      axis: {
        labelFont: "DM Sans",
        titleFont: "DM Sans",
      },
    },
  };

  return (
    <div className="energy-chart">
      <VegaEmbed spec={spec} options={{ actions: false }} />
    </div>
  );
}

export default BusinessUnitEbitdaChart;
