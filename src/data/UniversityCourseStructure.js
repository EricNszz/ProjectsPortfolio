const years = ["2023/24", "2024/25", "2025/26"];

const STUDENTS_PER_CLASS = 25;

const BUDGET_STUDENTS = {
  communication: 650,
  product: 570,
  fashion: 540,
  interior: 500,
  sound: 440,
  interactive: 420,
  "visual-communication": 420,
  "spatial-design": 380,
  "fashion-direction": 340,
  "fashion-marketing": 380,
  "creative-management": 330,
  "brand-strategy": 280,
  "graphic-design": 350,
  "digital-photography": 310,
  "digital-marketing": 290
};

// Budget autonomo 2025/26: ore per classe
const BUDGET_HOURS = {
  communication: 480,
  product: 530,
  fashion: 480,
  interior: 450,
  sound: 500,
  interactive: 530,
  "visual-communication": 390,
  "spatial-design": 410,
  "fashion-direction": 390,
  "fashion-marketing": 290,
  "creative-management": 310,
  "brand-strategy": 270,
  "graphic-design": 170,
  "digital-photography": 180,
  "digital-marketing": 155
};

// Budget autonomo 2025/26: costo orario medio
const BUDGET_HOURLY_COSTS = {
  communication: 51,
  product: 50,
  fashion: 51,
  interior: 49,
  sound: 52,
  interactive: 50,
  "visual-communication": 50,
  "spatial-design": 52,
  "fashion-direction": 51,
  "fashion-marketing": 53,
  "creative-management": 50,
  "brand-strategy": 52,
  "graphic-design": 48,
  "digital-photography": 49,
  "digital-marketing": 48
};

const BUDGET_TUITION_INCREASE = 0.015;


function makeCourse(
  id,
  name,
  students,
  tuition,
  budgetVariance,
  tuitionFactors,
  teachingHours,
  hourlyCosts
) {
  // BUDGET SCENARIO 2025/26

  const budgetEnrolledStudents = BUDGET_STUDENTS[id];

  const budgetAverageTuition = Math.round(
    tuition * (1 + BUDGET_TUITION_INCREASE)
  );

  const budgetRevenue = Math.round(
    budgetEnrolledStudents * budgetAverageTuition
  );

  const budgetNumberOfClasses = Math.ceil(
    budgetEnrolledStudents / STUDENTS_PER_CLASS
  );

  const budgetHoursPerClass = BUDGET_HOURS[id];

  const budgetAverageHourlyCost = BUDGET_HOURLY_COSTS[id];

  const budgetTeachingCosts = Math.round(
    budgetNumberOfClasses *
    budgetHoursPerClass *
    budgetAverageHourlyCost
  );

  const budgetContributionMargin =
    budgetRevenue - budgetTeachingCosts;

  const budgetContributionMarginPercent =
    budgetRevenue === 0
      ? 0
      : (budgetContributionMargin / budgetRevenue) * 100;

  return {
    id,
    name,

    annualData: Object.fromEntries(
      years.map((year, index) => {
        const enrolledStudents = students[index];

        // REVENUE DRIVERS
        const averageTuition = Math.round(
          tuition * tuitionFactors[index]
        );

        const revenue = Math.round(
          enrolledStudents * averageTuition
        );

        const budget = Math.round(
          revenue / (1 + budgetVariance[index] / 100)
        );

        // TEACHING COST DRIVERS
        const numberOfClasses = Math.ceil(
          enrolledStudents / STUDENTS_PER_CLASS
        );

        const hoursPerClass = teachingHours[index];
        const averageHourlyCost = hourlyCosts[index];

        const teachingCosts = Math.round(
          numberOfClasses *
          hoursPerClass *
          averageHourlyCost
        );

        return [
          year,
          {
            enrolledStudents,
            averageTuition,
            revenue,
            budget,
            teachers: Math.max(
              5,
              Math.round(enrolledStudents / 18)
            ),
            numberOfClasses,
            hoursPerClass,
            averageHourlyCost,
            teachingCosts
          }
        ];
      })
    ),

    // INDEPENDENT BUDGET SCENARIO 2025/26
    budgetScenario: {
      year: "2025/26",
      enrolledStudents: budgetEnrolledStudents,
      averageTuition: budgetAverageTuition,
      revenue: budgetRevenue,
      numberOfClasses: budgetNumberOfClasses,
      hoursPerClass: budgetHoursPerClass,
      averageHourlyCost: budgetAverageHourlyCost,
      teachingCosts: budgetTeachingCosts,
      contributionMargin: budgetContributionMargin,
      contributionMarginPercent: budgetContributionMarginPercent
    }
  };
}


const MONTHLY_PROFILES = {
  trienni: [
    0.2, 0.3, 1.8, 1.5, 0.2, 0.15,
    0.2, 0.7, 1.9, 1.7, 1.4, 0.9
  ],

  bienni: [
    0.2, 0.25, 1.4, 1.8, 0.3, 0.2,
    0.3, 0.9, 1.6, 1.8, 1.2, 0.8
  ],

  master: [
    0.4, 0.5, 1.3, 1.7, 0.8, 0.5,
    0.6, 1.2, 1.6, 1.3, 1.0, 0.8
  ],

  evening: [
    0.4, 0.6, 1.5, 1.3, 0.5, 0.3,
    0.6, 1.0, 1.5, 1.3, 1.2, 1.3
  ]
};


function buildMonthlyWeights(courseId, groupId, yearIndex) {
  const profile = MONTHLY_PROFILES[groupId];

  const seed = [...courseId].reduce(
    (sum, character) => sum + character.charCodeAt(0),
    0
  );

  return profile.map((baseWeight, monthIndex) => {
    const variation =
      1 +
      0.24 * Math.sin(
        seed * 0.17 + monthIndex * 1.31 + yearIndex * 1.87
      ) +
      0.12 * Math.cos(
        seed * 0.11 + monthIndex * 0.73 - yearIndex * 1.29
      );

    return Math.max(0.08, baseWeight * variation);
  });
}


const courseGroups = [
  {
    id: "trienni",
    name: "TRIENNI",
    courses: [
      makeCourse(
        "communication",
        "Design della Comunicazione",
        [560, 600, 650],
        8000,
        [9, -7, 11],
        [0.98, 1.02, 1.01],
        [520, 500, 450],
        [58, 50, 50]
      ),
      makeCourse(
        "product",
        "Product Design",
        [520, 560, 590],
        8000,
        [-6, 10, -8],
        [1, 1.015, 1.0],
        [560, 550, 510],
        [60, 51, 50]
      ),
      makeCourse(
        "fashion",
        "Fashion Design",
        [480, 520, 535],
        8000,
        [7, -9, 8],
        [0.97, 0.98, 0.99],
        [540, 500, 455],
        [59, 49, 50]
      ),
      makeCourse(
        "interior",
        "Interior Design",
        [440, 480, 495],
        8000,
        [-10, 6, -5],
        [0.99, 1.0, 0.98],
        [500, 465, 430],
        [58, 49, 49]
      ),
      makeCourse(
        "sound",
        "Sound Design",
        [400, 440, 425],
        8000,
        [8, -5, 10],
        [0.98, 0.97, 1.04],
        [480, 520, 450],
        [62, 50, 52]
      ),
      makeCourse(
        "interactive",
        "Interactive Media Design",
        [400, 400, 420],
        8000,
        [-5, 8, -11],
        [1, 0.98, 1.05],
        [510, 560, 480],
        [61, 49, 51]
      )
    ]
  },
  {
    id: "bienni",
    name: "BIENNI",
    courses: [
      makeCourse(
        "visual-communication",
        "Visual Communication Design",
        [360, 400, 420],
        10000,
        [-9, 7, -6],
        [0.98, 1.0, 1.02],
        [420, 400, 370],
        [65, 50, 51]
      ),
      makeCourse(
        "spatial-design",
        "Interior & Spatial Design",
        [340, 360, 380],
        10000,
        [6, -10, 9],
        [1, 0.98, 1.0],
        [440, 420, 405],
        [66, 52, 51]
      ),
      makeCourse(
        "fashion-direction",
        "Fashion & Creative Direction",
        [300, 320, 340],
        10000,
        [-7, 11, -8],
        [0.97, 0.98, 1.03],
        [400, 380, 360],
        [68, 50, 52]
      )
    ]
  },
  {
    id: "master",
    name: "MASTER",
    courses: [
      makeCourse(
        "fashion-marketing",
        "Fashion Marketing & Communication",
        [320, 360, 390],
        14000,
        [11, -6, 9],
        [0.98, 1.0, 0.97],
        [300, 285, 265],
        [72, 52, 51]
      ),
      makeCourse(
        "creative-management",
        "Creative Industries Management",
        [300, 320, 315],
        14000,
        [-8, 10, -7],
        [1, 1.02, 1.0],
        [290, 320, 285],
        [70, 49, 51]
      ),
      makeCourse(
        "brand-strategy",
        "Brand Strategy & Communication",
        [260, 280, 270],
        14000,
        [6, -9, 12],
        [0.97, 0.98, 1.04],
        [280, 260, 250],
        [73, 51, 53]
      )
    ]
  },
  {
    id: "evening",
    name: "CORSI SERALI",
    courses: [
      makeCourse(
        "graphic-design",
        "Graphic Design",
        [340, 360, 350],
        4000,
        [-10, 8, -6],
        [0.98, 0.97, 1.03],
        [180, 175, 160],
        [48, 48, 49]
      ),
      makeCourse(
        "digital-photography",
        "Digital Photography",
        [300, 320, 315],
        4000,
        [7, -11, 9],
        [1, 1.015, 1.0],
        [170, 190, 160],
        [50, 50, 49]
      ),
      makeCourse(
        "digital-marketing",
        "Digital Marketing",
        [280, 280, 280],
        4000,
        [-6, 9, -10],
        [0.97, 0.95, 0.95],
        [160, 150, 145],
        [49, 47, 49]
      )
    ]
  }
].map(group => ({
  ...group,

  courses: group.courses.map(course => ({
    ...course,

    monthlyWeights: Object.fromEntries(
      years.map((year, index) => [
        year,
        buildMonthlyWeights(course.id, group.id, index)
      ])
    )
  }))
}));

export default courseGroups;