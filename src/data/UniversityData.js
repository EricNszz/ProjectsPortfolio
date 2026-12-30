
const universityData = {

  academicYears: ["2023/24", "2024/25", "2025/26"],

  courses: [
    {
      id: "data-science",
      name: "Data Science",
      area: "Technology",
      annualData: {
        "2023/24": {
          enrolledStudents: 1280,
          revenue: 13084690,
          budget: 12482961,
          teachers: 72
        },
        "2024/25": {
          enrolledStudents: 1400,
          revenue: 14894675,
          budget: 14628194,
          teachers: 80
        },
        "2025/26": {
          enrolledStudents: 1560,
          revenue: 17166655,
          budget: 16461278,
          teachers: 88
        }
      }
    },
    {
      id: "business-admin",
      name: "Business Administration",
      area: "Economics",
      annualData: {
        "2023/24": {
          enrolledStudents: 1840,
          revenue: 14106931,
          budget: 14563454,
          teachers: 96
        },
        "2024/25": {
          enrolledStudents: 1920,
          revenue: 15202840,
          budget: 15370204,
          teachers: 100
        },
        "2025/26": {
          enrolledStudents: 2000,
          revenue: 16349195,
          budget: 16461278,
          teachers: 104
        }
      }
    },
    {
      id: "economics",
      name: "Economics and Finance",
      area: "Economics",
      annualData: {
        "2023/24": {
          enrolledStudents: 1520,
          revenue: 11653552,
          budget: 12274911,
          teachers: 84
        },
        "2024/25": {
          enrolledStudents: 1580,
          revenue: 12121183,
          budget: 12720169,
          teachers: 88
        },
        "2025/26": {
          enrolledStudents: 1640,
          revenue: 12568444,
          budget: 13275224,
          teachers: 92
        }
      }
    },
    {
      id: "digital-marketing",
      name: "Digital Marketing",
      area: "Communication",
      annualData: {
        "2023/24": {
          enrolledStudents: 960,
          revenue: 8586827,
          budget: 8321974,
          teachers: 56
        },
        "2024/25": {
          enrolledStudents: 1100,
          revenue: 9861302,
          budget: 9540127,
          teachers: 64
        },
        "2025/26": {
          enrolledStudents: 1200,
          revenue: 11035706,
          budget: 10620178,
          teachers: 68
        }
      }
    }
  ],

  monthlyRegistrations: {
  "2023/24": [
    25, 55, 930, 760,
    42, 35, 55, 310,
    1120, 850, 780, 638
  ],

  "2024/25": [
    48, 28, 720, 1080,
    35, 72, 62, 520,
    960, 1040, 690, 745
  ],

  "2025/26": [
    18, 64, 1085, 890,
    75, 42, 28, 410,
    980, 1230, 690, 663
  ]
},

  months: [
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    "Jan", "Feb", "Mar", "Apr", "May", "Jun"
  ]
};

export default universityData;
