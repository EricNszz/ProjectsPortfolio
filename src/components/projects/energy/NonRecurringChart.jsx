import { VegaEmbed } from "react-vega";
import { nonRecurringItems } from "../../../data/energyData";

function formatNumber(value) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function NonRecurringChart() {
  const values = nonRecurringItems.map((item) => ({
    label:
      item.label === "Conguagli esercizi precedenti"
        ? "Prior-year adjustments"
        : item.label === "Rilascio accantonamento rischi"
          ? "Release of risk provisions"
          : "Settlement indemnity",
    value: item.value,
    valueFormatted: `+${formatNumber(item.value)} M€`,
  }));

  const spec = {
    $schema: "https://vega.github.io/schema/vega/v6.json",
    width: 620,
    height: 160,
    padding: { left: 10, right: 65, top: 15, bottom: 10 },

    data: [{ name: "items", values }],

    scales: [
      {
        name: "y",
        type: "band",
        domain: { data: "items", field: "label" },
        range: "height",
        padding: 0.35,
      },
      {
  name: "x",
  type: "linear",
  domain: [0, 12],
  range: "width",
  nice: false,
  zero: true,
},
    ],

    marks: [
  {
    type: "rect",
    from: { data: "items" },
    encode: {
      update: {
        x: { scale: "x", value: 0 },
        x2: { scale: "x", field: "value" },
        y: { scale: "y", field: "label" },
        height: { scale: "y", band: 0.65 },
        fill: { value: "#398B78" },
        cornerRadiusEnd: { value: 3 },
        tooltip: {
          signal:
            "{'Item': datum.label, 'Contribution': datum.valueFormatted}",
        },
      },
    },
  },
  {
  type: "text",
  from: { data: "items" },
  encode: {
    update: {
      x: { scale: "x", field: "value", offset: 8 },
     y: { scale: "y", field: "label", band: 0.325 },
      text: { field: "valueFormatted" },
      fill: { value: "#454C48" },
      fontSize: { value: 12 },
      fontWeight: { value: 600 },
      align: { value: "left" },
      baseline: { value: "middle" },
    },
  },
},
],

    axes: [
      {
        orient: "left",
        scale: "y",
        domain: false,
        ticks: false,
        labelColor: "#454C48",
        labelFontSize: 12,
        labelPadding: 12,
        labelLimit: 220,
      },
    ],

    config: {
      axis: {
        labelFont: "DM Sans",
      },
    },
  };

  return (
    <div className="energy-chart energy-chart-static">
      <VegaEmbed spec={spec} options={{ actions: false }} />
    </div>
  );
}

export default NonRecurringChart;