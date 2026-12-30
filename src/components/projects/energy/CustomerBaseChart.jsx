
import { VegaEmbed } from "react-vega";
import { years, customers } from "../../../data/energyData";

function formatItalianNumber(value) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function CustomerBaseChart() {
  const values = years.map((year, index) => ({
    year,
    customers: customers.base[index],
    formatted: `${formatItalianNumber(customers.base[index])}k`,
    isCurrent: index === years.length - 1,
  }));

  const spec = {
    $schema: "https://vega.github.io/schema/vega/v6.json",
    width: 850,
    height: 320,
    padding: { left: 20, right: 20, top: 40, bottom: 45 },
    autosize: { type: "fit", contains: "padding", resize: true },

    data: [{ name: "customers", values }],

    scales: [
      {
        name: "x",
        type: "point",
        domain: years,
        range: "width",
        padding: 0.3,
      },
      {
        name: "y",
        type: "linear",
        domain: [3150, 3560],
        range: "height",
        nice: false,
        zero: false,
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
        labels: false,
        grid: true,
        gridColor: "#E6E8E3",
        gridDash: [3, 4],
      },
    ],

    marks: [
      {
        type: "line",
        from: { data: "customers" },
        encode: {
          update: {
            x: { scale: "x", field: "year" },
            y: { scale: "y", field: "customers" },
            stroke: { value: "#A3ADBD" },
            strokeWidth: { value: 2.5 },
          },
        },
      },
      {
        type: "symbol",
        from: { data: "customers" },
        encode: {
          update: {
            x: { scale: "x", field: "year" },
            y: { scale: "y", field: "customers" },
            size: { value: 75 },
            fill: {
              signal: "datum.isCurrent ? '#C66A62' : '#A3ADBD'",
            },
            stroke: { value: "#FFFFFF" },
            strokeWidth: { value: 1.5 },
            tooltip: {
              signal:
                "{'Year': datum.year, 'Customer base': datum.formatted}",
            },
          },
        },
      },
      {
        type: "text",
        from: { data: "customers" },
        encode: {
          update: {
            x: { scale: "x", field: "year" },
            y: { scale: "y", field: "customers", offset: -14 },
            text: { field: "formatted" },
            fill: { value: "#454C48" },
            fontSize: { value: 12 },
            fontWeight: {
              signal: "datum.isCurrent ? 700 : 500",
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

export default CustomerBaseChart;
