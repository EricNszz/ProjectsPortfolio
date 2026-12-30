
import { VegaEmbed } from "react-vega";
import { marketEbitdaBridge } from "../../../data/energyData";

function formatItalianNumber(value) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function MarketEbitdaBridgeChart() {
  const labels = {
    "EBITDA 2024": "EBITDA 2024",
    "Prezzi e margini": "Prices and margins",
    "Componenti non ricorrenti": "Non-recurring items",
    "Clienti e volumi": "Customers and volumes",
    "Costi operativi": "Operating costs",
    "EBITDA 2025": "EBITDA 2025",
  };

  let runningTotal = 0;

  const values = marketEbitdaBridge.map((item, index) => {
    const isTotal = item.type === "total";
    const start = isTotal ? 0 : runningTotal;
    const end = isTotal ? item.value : runningTotal + item.value;

    runningTotal = end;

    return {
      index,
      label: labels[item.label] || item.label,
      type: item.type,
      value: item.value,
      lower: Math.min(start, end),
      upper: Math.max(start, end),
      valueFormatted: isTotal
        ? `${formatItalianNumber(item.value)}k`
        : `${item.value > 0 ? "+" : ""}${formatItalianNumber(item.value)}k`,
    };
  });

  const spec = {
    $schema: "https://vega.github.io/schema/vega/v6.json",
    width: 850,
    height: 300,
    padding: { left: 20, right: 20, top: 35, bottom: 75 },
    autosize: { type: "fit", contains: "padding", resize: true },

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
        domain: values.map((item) => item.label),
        range: "width",
        padding: 0.25,
      },
      {
        name: "y",
        type: "linear",
        domain: [0, 600],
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
        labelLimit: 140,
        labelAngle: -10,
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
            x: { scale: "x", field: "label" },
            width: { scale: "x", band: 1 },
            y: { scale: "y", field: "upper" },
            y2: { scale: "y", field: "lower" },
            fill: { scale: "color", field: "type" },
            tooltip: {
              signal:
                "{'EBITDA driver': datum.label, 'Contribution': datum.valueFormatted + ' M€'}",
            },
          },
        },
      },
      {
        type: "text",
        from: { data: "bridge" },
        encode: {
          update: {
            x: { scale: "x", field: "label", band: 0.5 },
            y: { scale: "y", field: "upper", offset: -9 },
            text: { field: "valueFormatted" },
            fill: { value: "#454C48" },
            fontSize: { value: 11 },
            fontWeight: {
              signal: "datum.type === 'total' ? 700 : 500",
            },
            align: { value: "center" },
            baseline: { value: "bottom" },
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

export default MarketEbitdaBridgeChart;
