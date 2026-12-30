const numberFormatter = new Intl.NumberFormat("it-IT", {
  useGrouping: true,
  minimumFractionDigits: 0,
  maximumFractionDigits: 1
});

const integerFormatter = new Intl.NumberFormat("it-IT", {
  useGrouping: true,
  maximumFractionDigits: 0
});

const currencyFormatter = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
  useGrouping: true,
  maximumFractionDigits: 0
});

export function formatNumber(value) {
  return numberFormatter.format(value);
}

export function formatInteger(value) {
  return integerFormatter.format(value);
}

export function formatCurrency(value) {
  return currencyFormatter.format(value);
}

export function formatCompactCurrency(value) {
  const absoluteValue = Math.abs(value);

  if (absoluteValue >= 1_000_000) {
    return `${numberFormatter.format(value / 1_000_000)} M €`;
  }

  if (absoluteValue >= 1_000) {
    return `${numberFormatter.format(value / 1_000)} K €`;
  }

  return currencyFormatter.format(value);
}
export function formatPercent(value) {
  return `${numberFormatter.format(value)}%`;
}


