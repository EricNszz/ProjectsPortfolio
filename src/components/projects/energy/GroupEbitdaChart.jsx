import { VegaEmbed } from "react-vega";

import { years, ebitda } from "../../../data/energyData";

function GroupEbitdaChart() {
  const values = years.map((year, index) => ({
  year,
  ebitda: ebitda.group[index],
  ebitdaFormatted: `${ebitda.group[index]
  .toString()
  .replace(/\B(?=(\d{3})+(?!\d))/g, ".")} M€`,
}));

  const spec = {
    formatLocale: {
  decimal: ",",
  thousands: ".",
  grouping: [3],
  currency: ["", " €"],
},
    $schema: "https://vega.github.io/schema/vega/v6.json",

    width: 700,
    height: 280,

    padding: {
      left: 60,
      right: 20,
      top: 20,
      bottom: 40,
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
      },
    ],

    scales: [
      {
        name: "x",
        type: "band",
        domain: { data: "ebitda", field: "year" },
        range: "width",
        padding: 0.3,
      },
      {
        name: "y",
        type: "linear",
        domain: [1750, 2200],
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
        grid: true,
        gridColor: "#E6E8E3",
        gridDash: [3, 4],
        labelColor: "#777D78",
        labelFontSize: 11,
        format: ",.0f",
        tickCount: 5,
        encode: {
    labels: {
      update: {
        text: {
          signal: "replace(format(datum.value, ',.0f'), /,/g, '.')"
        }
      }
    }
  }
      },
    ],

    marks: [
      {
        type: "line",
        from: { data: "ebitda" },
        encode: {
          update: {
            x: {
              scale: "x",
              field: "year",
              band: 0.5,
            },
            y: {
              scale: "y",
              field: "ebitda",
            },
            stroke: { value: "#398B78" },
            strokeWidth: { value: 3 },
          },
        },
      },
      {
        type: "symbol",
        from: { data: "ebitda" },
        encode: {
          update: {
            x: {
              scale: "x",
              field: "year",
              band: 0.5,
            },
            y: {
              scale: "y",
              field: "ebitda",
            },
            size: { value: 90 },
            fill: { value: "#398B78" },
            stroke: { value: "#FFFFFF" },
            strokeWidth: { value: 2 },
            tooltip: {
  signal: "{'Year': datum.year, 'Group EBITDA': datum.ebitdaFormatted}",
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

export default GroupEbitdaChart;