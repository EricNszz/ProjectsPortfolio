
import { VegaEmbed } from "react-vega";

import { groupEbitdaBridge } from "../../../data/energyData";

function formatItalianNumber(value) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function GroupEbitdaBridgeChart() {
  const labels = {
    "EBITDA 2024": "EBITDA 2024",
    Mercato: "Market",
    "Generazione & Trading": "Generation & Trading",
    "Smart Infrastructures": "Smart Infrastructures",
    Ambiente: "Circular",
    Corporate: "Corporate",
    "EBITDA 2025": "EBITDA 2025",
  };

  let runningTotal = 0;

  const values = groupEbitdaBridge.map((item, index) => {
    const isTotal = item.type === "total";

    const start = isTotal ? 0 : runningTotal;
    const end = isTotal ? item.value : runningTotal + item.value;

    runningTotal = end;

    return {
      index,
      label: labels[item.label] || item.label,
      type: item.type,
      value: item.value,
      start,
      end,
      lower: Math.min(start, end),
      upper: Math.max(start, end),
      valueFormatted: isTotal
        ? formatItalianNumber(item.value)
        : `${item.value > 0 ? "+" : ""}${formatItalianNumber(item.value)}`,
    };
  });

  const spec = {
    $schema: "https://vega.github.io/schema/vega/v6.json",

    width: 700,
    height: 300,

    padding: {
      left: 10,
right: 10,
top: 35,
bottom: 85,
    },

    autosize: {
      type: "fit",
      contains: "padding",
      resize: true,
    },

    data: [
      {
        name: "bridge",
        values,
      },
    ],

    scales: [
      {
        name: "x",
        type: "band",
        domain: values.map((item) => item.index),
        range: "width",
        padding: 0.25,
      },
      {
        name: "y",
        type: "linear",
        domain: [0, 2250],
        range: "height",
        nice: false,
      },
      {
        name: "color",
        type: "ordinal",
        domain: ["total", "positive", "negative"],
        range: ["#8580A9", "#398B78", "#C66A62"],
      },
    ],

    axes: [
      {
        orient: "bottom",
        scale: "x",
        domain: false,
        ticks: false,
        labelColor: "#777D78",
        labelFontSize: 11,
        labelPadding: 12,
        labelLimit: 120,
        labelAngle: -15,
        encode: {
          labels: {
            update: {
              text: {
                signal: "data('bridge')[datum.value].label",
              },
            },
          },
        },
      },
      {
        orient: "left",
        scale: "y",
        domain: false,
        ticks: false,
        labels: false,
        grid: true,
        gridColor: "#E6E8E3",
        gridDash: [3, 4],
      },
    ],

    marks: [
      {
        type: "rect",
        from: { data: "bridge" },
        encode: {
          update: {
            x: {
              scale: "x",
              field: "index",
            },
            width: {
              scale: "x",
              band: 1,
            },
            y: {
              scale: "y",
              field: "upper",
            },
            y2: {
              scale: "y",
              field: "lower",
            },
            fill: {
              scale: "color",
              field: "type",
            },
            tooltip: {
              signal:
                "{'Business Unit': datum.label, 'Contribution': datum.valueFormatted + ' M€'}",
            },
          },
        },
      },
      {
        type: "text",
        from: { data: "bridge" },
        encode: {
          update: {
            x: {
              scale: "x",
              field: "index",
              band: 0.5,
            },
            y: {
              scale: "y",
              field: "upper",
              offset: -9,
            },
            text: {
              field: "valueFormatted",
            },
            fill: {
              value: "#454C48",
            },
            fontSize: {
              value: 11,
            },
            fontWeight: {
              signal: "datum.type === 'total' ? 700 : 500",
            },
            align: {
              value: "center",
            },
            baseline: {
              value: "bottom",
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

export default GroupEbitdaBridgeChart;
