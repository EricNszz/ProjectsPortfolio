
export const settlementConfig = {
  referenceDate: "2026-12-28",
  dailySampleSize: 500,
  projectedDailyInstructions: 200000,
  historicalDays: 20,
  t1ImplementationDate: "2027-10-11",
  dvpCutoff: "16:00",
  fopCutoff: "18:00",
  settlementTarget: 97,
};

export const projectionFactor =
  settlementConfig.projectedDailyInstructions /
  settlementConfig.dailySampleSize;

// Markets and instruments

export const markets = [
  {
    id: "MIL",
    name: "Euronext Milan",
    penaltyRateBp: 1,
    weight: 0.48,
    instruments: ["ENEL", "ENI", "ISP", "UCG"],
  },
  {
    id: "MOT",
    name: "MOT",
    penaltyRateBp: 0.1,
    weight: 0.25,
    instruments: ["BTP 2029", "BTP 2034", "CCT 2030"],
  },
  {
    id: "ETF",
    name: "ETFplus",
    penaltyRateBp: 0.5,
    weight: 0.20,
    instruments: ["ETF FTSE MIB", "ETF World", "ETF Euro Gov"],
  },
  {
    id: "EGM",
    name: "Growth Milan",
    penaltyRateBp: 0.25,
    weight: 0.07,
    instruments: ["EGM Alfa", "EGM Beta"],
  },
];

// Operational classifications

export const settlementTypes = ["DvP", "FoP"];

export const settlementStatuses = [
  "Settled",
  "Pending",
  "Failed",
];

export const matchingStatuses = [
  "Matched",
  "Unmatched",
];

export const workflowStatuses = [
  "Open",
  "In progress",
  "Pending validation",
  "Closed",
];

export const priorities = [
  "Normal",
  "High",
  "Critical",
];

export const failCauses = [
  "Missing securities",
  "Missing cash",
  "Instruction mismatch",
  "Late instruction",
  "Blocked account",
];

export const participants = Array.from(
  { length: 12 },
  (_, index) => ({
    id: `PART-${String(index + 1).padStart(3, "0")}`,
    name: `Participant ${String.fromCharCode(65 + index)}`,
  })
);

export const suggestedActions = {
  "Missing securities":
    "Contact the delivering participant and assess partial settlement.",
  "Missing cash":
    "Check the receiving participant's liquidity and collateral.",
  "Instruction mismatch":
    "Compare matching fields and request an instruction correction.",
  "Late instruction":
    "Confirm receipt and monitor the next settlement cycle.",
  "Blocked account":
    "Verify the reason for the account restriction before release.",
};

export const workflowActions = [
  "Take ownership",
  "Send for validation",
  "Validate and close",
  "Send reminder",
  "Propose partial settlement",
  "Escalate to Settlement Manager",
];

// Deterministic random generator

function createRandomGenerator(seed = 7) {
  let state = seed;

  return function random() {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function pickRandom(array, random) {
  return array[Math.floor(random() * array.length)];
}

function pickWeighted(items, random) {
  const totalWeight = items.reduce(
    (sum, item) => sum + item.weight,
    0
  );

  let threshold = random() * totalWeight;

  for (const item of items) {
    threshold -= item.weight;

    if (threshold <= 0) {
      return item;
    }
  }

  return items[items.length - 1];
}

function generateBusinessDates() {
  const dates = [];
  const current = new Date(
    `${settlementConfig.referenceDate}T12:00:00Z`
  );

  while (dates.length < settlementConfig.historicalDays) {
    const weekday = current.getUTCDay();

    if (weekday !== 0 && weekday !== 6) {
      dates.unshift(current.toISOString().slice(0, 10));
    }

    current.setUTCDate(current.getUTCDate() - 1);
  }

  return dates;
}

export const businessDates = generateBusinessDates();

// Instruction generation

function generateInstruction(id, day, businessDate, random) {
  const market = pickWeighted(markets, random);
  const participant = pickRandom(participants, random);
  const instrument = pickRandom(market.instruments, random);

  const settlementType =
    random() < 0.84 ? "DvP" : "FoP";

  // Controlled operational distribution
  const settlementRoll = random();

  let settlementStatus;

  if (settlementRoll < 0.968) {
    settlementStatus = "Settled";
  } else if (settlementRoll < 0.979) {
    settlementStatus = "Pending";
  } else {
    settlementStatus = "Failed";
  }

  const cause =
    settlementStatus === "Failed"
      ? pickWeighted(
          [
            { value: "Missing securities", weight: 0.30 },
            { value: "Missing cash", weight: 0.27 },
            { value: "Instruction mismatch", weight: 0.20 },
            { value: "Late instruction", weight: 0.13 },
            { value: "Blocked account", weight: 0.10 },
          ],
          random
        ).value
      : null;

  const matchingStatus =
    cause === "Instruction mismatch" ||
    cause === "Late instruction"
      ? "Unmatched"
      : random() < 0.992
        ? "Matched"
        : "Unmatched";

  const priority =
    settlementStatus === "Failed" && random() < 0.12
      ? "Critical"
      : settlementStatus === "Failed" && random() < 0.45
        ? "High"
        : "Normal";

  const ageDays =
    settlementStatus === "Failed"
      ? 1 + Math.floor(Math.pow(random(), 1.7) * 7)
      : 0;

  let workflowStatus = "Closed";

  if (settlementStatus === "Failed") {
    const workflowRoll = random();

    workflowStatus =
      workflowRoll < 0.38
        ? "Open"
        : workflowRoll < 0.76
          ? "In progress"
          : "Pending validation";
  }

  if (
    settlementStatus === "Pending" &&
    matchingStatus === "Unmatched"
  ) {
    workflowStatus = "Open";
  }

  const valueM =
    0.05 + Math.pow(random(), 2.5) * 4;

  const settlementProgress =
    settlementStatus === "Settled"
      ? 1
      : settlementStatus === "Pending" && random() < 0.18
        ? 0.5
        : 0;

  return {
    id: `ST${String(10000 + id).padStart(6, "0")}`,
    day,
    businessDate,

    market: market.name,
    marketId: market.id,
    instrument,
    participant: participant.name,
    participantId: participant.id,

    settlementType,
    settlementStatus,
    matchingStatus,
    workflowStatus,
    priority,

    failCause: cause,
    ageDays,

    valueM,
    penaltyRateBp: market.penaltyRateBp,
    settlementProgress,

    isFail: settlementStatus === "Failed",
    isOpen: workflowStatus !== "Closed",
  };
}

function generateSettlementData() {
  const random = createRandomGenerator(7);
  const data = [];

  businessDates.forEach((businessDate, day) => {
    for (
      let index = 0;
      index < settlementConfig.dailySampleSize;
      index++
    ) {
      data.push(
        generateInstruction(
          data.length,
          day,
          businessDate,
          random
        )
      );
    }
  });

  return data;
}

export const settlementInstructions =
  generateSettlementData();

// Financial calculations

export function calculatePenalty(instruction) {
  return (
    instruction.valueM *
    1_000_000 *
    instruction.penaltyRateBp /
    10_000
  );
}

export function projectCount(sampleCount) {
  return sampleCount * projectionFactor;
}

export function projectValue(sampleValueM) {
  return sampleValueM * projectionFactor;
}

export function formatNumber(value, decimals = 0) {
  return new Intl.NumberFormat("it-IT", {
    useGrouping: true,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatMillions(value) {
  return `${formatNumber(value, 0)} M€`;
}
export function formatFinancialValue(valueM) {
  const absoluteValue = Math.abs(valueM);

  if (absoluteValue >= 1000) {
    return `${formatNumber(valueM / 1000, 2)} bn €`;
  }

  return formatMillions(valueM);
}

