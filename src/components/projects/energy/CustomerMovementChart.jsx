import { VegaEmbed } from "react-vega";
import { customers } from "../../../data/energyData";

function formatItalianNumber(value) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function CustomerMovementChart() {
  const opening = customers.base[3];
  const closing = customers.base[4];

  const values = [
    {
      label: "2024 customer base",
      lower: 3000,
      upper: opening,
      type: "total",
      valueFormatted: `${formatItalianNumber(opening)}k`,
    },
    {
      label: "New customers",
      lower: opening,
      upper: opening + customers.acquired,
      type: "positive",
      valueFormatted: `+${formatItalianNumber(customers.acquired)}k`,
    },
    {
      label: "Lost customers",
      lower: opening + customers.acquired + customers.lost,
      upper: opening + customers.acquired,
      type: "negative",
      valueFormatted: `${formatItalianNumber(customers.lost)}k`,
    },
    {
      label: "2025 customer base",
      lower: 3000,
      upper: closing,
      type: "total",
      valueFormatted: `${formatItalianNumber(closing)}k`,
    },
  ];

  const spec = {
    $schema: "https://vega.github.io/schema/vega/v6.json",
    width: 850,
    height: 300,
    padding: { left: 20, right: 20, top: 35, bottom: 75 },

    data: [{ name: "movements", values }],

    scales: [
      {
        name: "x",
        type: "band",
        domain: { data: "movements", field: "label" },
        range: "width",
        padding: 0.3,
      },
      {
        name: "y",
        type: "linear",
        domain: [3000, 3900],
        range: "height",
        nice: false,
        zero: false,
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
        labelLimit: 150,
        labelAngle: 0,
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
        from: { data: "movements" },
        encode: {
          enter: {
            x: { scale: "x", field: "label" },
            width: { scale: "x", band: 1 },
            fill: { scale: "color", field: "type" },
          },
          update: {
            y: { scale: "y", field: "upper" },
            y2: { scale: "y", field: "lower" },
            tooltip: {
              signal:
                "{'Movement': datum.label, 'Customers': datum.valueFormatted + 'k'}",
            },
          },
        },
      },
      {
        type: "text",
        from: { data: "movements" },
        encode: {
          enter: {
            x: { scale: "x", field: "label", band: 0.5 },
            fill: { value: "#454C48" },
            fontSize: { value: 12 },
            align: { value: "center" },
            baseline: { value: "bottom" },
          },
          update: {
            y: { scale: "y", field: "upper", offset: -9 },
            text: { field: "valueFormatted" },
            fontWeight: {
              signal: "datum.type === 'total' ? 700 : 500",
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
    <div className="energy-chart energy-chart-static">
      <VegaEmbed spec={spec} options={{ actions: false }} />
    </div>
  );
}

export default CustomerMovementChart;