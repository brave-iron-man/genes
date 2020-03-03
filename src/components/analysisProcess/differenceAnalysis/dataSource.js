const dataSource = [
  { day: "Mo", hour: "1a", value: 1, id: 1 },
  { day: "Mo", hour: "2a", value: 2, id: 2 },
  { day: "Mo", hour: "3a", value: 3, id: 3 },
  { day: "Mo", hour: "4a", value: 4, id: 4 },
  { day: "Mo", hour: "5a", value: 5, id: 5 },
  { day: "Mo", hour: "6a", value: 6, id: 6 },
  { day: "Mo", hour: "7a", value: 7, id: 7 },
  { day: "Mo", hour: "8a", value: 8, id: 8 },
  { day: "Mo", hour: "9a", value: 9, id: 9 },
  { day: "Mo", hour: "10a", value: 10, id: 10 },
  { day: "Mo", hour: "11a", value: 1.2, id: 11 },
  { day: "Mo", hour: "12a", value: 1.22, id: 12 },

  { day: "Tu", hour: "1a", value: 10.2, id: 13 },
  { day: "Tu", hour: "2a", value: 20.3, id: 14 },
  { day: "Tu", hour: "3a", value: 2.4, id: 15 },
  { day: "Tu", hour: "4a", value: 35.6, id: 16 },
  { day: "Tu", hour: "5a", value: 32.6, id: 17 },
  { day: "Tu", hour: "6a", value: 60.4, id: 18 },
  { day: "Tu", hour: "7a", value: 70.3, id: 19 },
  { day: "Tu", hour: "8a", value: 80.2, id: 20 },
  { day: "Tu", hour: "9a", value: 91.2, id: 21 },
  { day: "Tu", hour: "10a", value: 1.3, id: 22 },
  { day: "Tu", hour: "11a", value: 13.4, id: 23 },
  { day: "Tu", hour: "12a", value: 12.2, id: 24 },

  { day: "We", hour: "1a", value: 1.4, id: 25 },
  { day: "We", hour: "2a", value: 3.5, id: 26 },
  { day: "We", hour: "3a", value: 4.66, id: 27 },
  { day: "We", hour: "4a", value: 9.3, id: 28 },
  { day: "We", hour: "5a", value: 5.3, id: 29 },
  { day: "We", hour: "6a", value: 6.4, id: 30 },
  { day: "We", hour: "7a", value: 7.5, id: 31 },
  { day: "We", hour: "8a", value: 8.1, id: 32 },
  { day: "We", hour: "9a", value: 3.5, id: 33 },
  { day: "We", hour: "10a", value: 0.3, id: 34 },
  { day: "We", hour: "11a", value: 3.4, id: 35 },
  { day: "We", hour: "12a", value: 1.4, id: 36 },

  { day: "Th", hour: "1a", value: 5.3, id: 37 },
  { day: "Th", hour: "2a", value: 7.8, id: 38 },
  { day: "Th", hour: "3a", value: 7.8, id: 39 },
  { day: "Th", hour: "4a", value: 3.4, id: 40 },
  { day: "Th", hour: "5a", value: 2.4, id: 41 },
  { day: "Th", hour: "6a", value: 6.5, id: 42 },
  { day: "Th", hour: "7a", value: 7.5, id: 43 },
  { day: "Th", hour: "8a", value: 8.3, id: 44 },
  { day: "Th", hour: "9a", value: 0.9, id: 45 },
  { day: "Th", hour: "10a", value: 2.3, id: 46 },
  { day: "Th", hour: "11a", value: 3.4, id: 47 },
  { day: "Th", hour: "12a", value: 5.4, id: 48 },

  { day: "Fr", hour: "1a", value: 10, id: 49 },
  { day: "Fr", hour: "2a", value: 20, id: 50 },
  { day: "Fr", hour: "3a", value: 30, id: 51 },
  { day: "Fr", hour: "4a", value: 40, id: 52 },
  { day: "Fr", hour: "5a", value: 50, id: 53 },
  { day: "Fr", hour: "6a", value: 60, id: 54 },
  { day: "Fr", hour: "7a", value: 73.2, id: 55 },
  { day: "Fr", hour: "8a", value: 8.3, id: 56 },
  { day: "Fr", hour: "9a", value: 9.5, id: 57 },
  { day: "Fr", hour: "10a", value: 4.3, id: 58 },
  { day: "Fr", hour: "11a", value: 3.4, id: 59 },
  { day: "Fr", hour: "12a", value: 3.4, id: 60 },

  { day: "Sa", hour: "1a", value: 10, id: 61 },
  { day: "Sa", hour: "2a", value: 20, id: 62 },
  { day: "Sa", hour: "3a", value: 30, id: 63 },
  { day: "Sa", hour: "4a", value: 40, id: 64 },
  { day: "Sa", hour: "5a", value: 50, id: 65 },
  { day: "Sa", hour: "6a", value: 60, id: 66 },
  { day: "Sa", hour: "7a", value: 70, id: 67 },
  { day: "Sa", hour: "8a", value: 80, id: 68 },
  { day: "Sa", hour: "9a", value: 90, id: 69 },
  { day: "Sa", hour: "10a", value: 100, id: 70 },
  { day: "Sa", hour: "11a", value: 110, id: 71 },
  { day: "Sa", hour: "12a", value: 120, id: 72 },

  { day: "Su", hour: "1a", value: 10, id: 73 },
  { day: "Su", hour: "2a", value: 1.3, id: 74 },
  { day: "Su", hour: "3a", value: 3.3, id: 75 },
  { day: "Su", hour: "4a", value: 4.5, id: 76 },
  { day: "Su", hour: "5a", value: 5.3, id: 77 },
  { day: "Su", hour: "6a", value: 6.2, id: 78 },
  { day: "Su", hour: "7a", value: 7.5, id: 79 },
  { day: "Su", hour: "8a", value: 8.7, id: 80 },
  { day: "Su", hour: "9a", value: 9.2, id: 81 },
  { day: "Su", hour: "10a", value: 1.3, id: 82 },
  { day: "Su", hour: "11a", value: 12.3, id: 83 },
  { day: "Su", hour: "12a", value: 12.3, id: 84 }
];

const importanceData = [
  {
    name: "Mo",
    value: "0.08"
  },
  {
    name: "Tu",
    value: "0.06"
  },
  {
    name: "We",
    value: "0.05"
  },
  {
    name: "Th",
    value: "0.04"
  },
  {
    name: "Fr",
    value: "0.03"
  },
  {
    name: "Sa",
    value: "0.02"
  },
  {
    name: "Su",
    value: "0.01"
  }
];

export { dataSource, importanceData };
