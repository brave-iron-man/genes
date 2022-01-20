// 渐变色
const gradientColor_first = [
  { name: "autumn", icon: "icon-autumn", value: "autumn" },
  { name: "cool", icon: "icon-cool", value: "cool" },
  { name: "gray", icon: "icon-gray", value: "gray" },
  { name: "hot", icon: "icon-hot1", value: "hot" },
  { name: "spring", icon: "icon-spring", value: "spring" },
  { name: "OrRd", icon: "icon-OrRd", value: "OrRd" },
  { name: "plasma", icon: "icon-plasma", value: "plasma" },
  { name: "summer", icon: "icon-summer", value: "summer" },
  { name: "winter", icon: "icon-winter", value: "winter" },
  { name: "bwr", icon: "icon-bwr1", value: "bwr" },
  { name: "BrBG", icon: "icon-BrBG", value: "BrBG" },
  { name: "coolwarm", icon: "icon-coolwarm", value: "coolwarm" },
  { name: "PiYG", icon: "icon-PiYG", value: "PiYG" },
  { name: "Spectral", icon: "icon-spectral", value: "Spectral" }
];

// 离散色
const discreteColors_first = [
  {
    name: "Science",
    value: "AAAS",
    icon: "icon-aaas"
  },
  {
    name: "NPG",
    value: "NPG",
    icon: "icon-npg"
  },
  {
    name: "Lancet",
    value: "Lancet",
    icon: "icon-lancet"
  },
  {
    name: "NEJM",
    value: "NEJM",
    icon: "icon-nejm"
  },
  {
    name: "JAMA",
    value: "JAMA",
    icon: "icon-jama"
  },
  {
    name: "Report1",
    value: "report",
    icon: "icon-report"
  },
  {
    name: "Report2",
    value: "DEF",
    icon: "icon-def-"
  }
];

const discreteColors_second = [
  { name: "Set1", icon: "icon-Set1", value: "Set1" },
  { name: "Set2", icon: "icon-set2", value: "Set2" },
  { name: "tab10", icon: "icon-tab10", value: "tab10" },
  { name: "tab20", icon: "icon-tab20", value: "tab20" },
  { name: "brg", icon: "icon-brg", value: "brg" },
  { name: "CMRmap", icon: "icon-CMRmap", value: "CMRmap" },
  { name: "gist_ncar", icon: "icon-gist_ncar", value: "gist_ncar" },
  { name: "hsv", icon: "icon-hsv", value: "hsv" },
  { name: "gnuplot", icon: "icon-gnuplot", value: "gnuplot" },
  { name: "jet_r", icon: "icon-jet", value: "jet_r" },
  { name: "rainbow", icon: "icon-rainbow1", value: "rainbow" },
  { name: "terrain", icon: "icon-terrain", value: "terrain" },
  { name: "turbo", icon: "icon-turbo1", value: "turbo" }
];

const mapColors = {
  Pink_purple: [
    "#FDD7D5",
    "#FBC2C5",
    "#EB7AAA",
    "#E04B9B",
    "#CF268F",
    "#A81183",
    "#810277",
    "#60006F"
  ],
  Naturals: [
    "#FBD1BB",
    "#FBCFBB",
    "#F9C190",
    "#F58F42",
    "#F37E21",
    "#D28019",
    "#C06815",
    "#A1510D"
  ],
  Red_orange: [
    "#ffd998",
    "#ffb770",
    "#FD8B3D",
    "#f35f2f",
    "#e83222",
    "#d41717",
    "#b40f0f",
    "#950707"
  ],
  Life_green: [
    "#ffac20",
    "#fecf6e",
    "#fce49d",
    "#fbf8cb",
    "#e1f0d2",
    "#a6de93",
    "#50c343",
    "#20ac5b"
  ],
  Yellow_green: [
    "#dddf00",
    "#d4d700",
    "#bfd200",
    "#AACC00",
    "#80B918",
    "#55a630",
    "#2b9348",
    "#007F5F"
  ],
  Vitality_blue: [
    "#C1E8FF",
    "#65C8FF",
    "#27B2FF",
    "#0097FF",
    "#007CFF",
    "#005EFF",
    "#003CFF",
    "#001AFB"
  ],
  Cyan: [
    "#72efdd",
    "#64dfdf",
    "#56cfe1",
    "#48bfe3",
    "#5390d9",
    "#5e60ce",
    "#6930c3",
    "#7400B8"
  ]
};

const mapColorsIcon = [
  {
    name: "Pink_purple",
    value: "Pink_purple",
    icon: "icon-Pink_purple"
  },
  {
    name: "Naturals",
    value: "Naturals",
    icon: "icon-Naturals"
  },
  {
    name: "Red_orange",
    value: "Red_orange",
    icon: "icon-Red_orange"
  },
  {
    name: "Life_green",
    value: "Life_green",
    icon: "icon-Life_green"
  },
  {
    name: "Yellow_green",
    value: "Yellow_green",
    icon: "icon-yellow_green"
  },
  {
    name: "Vitality_blue",
    value: "Vitality_blue",
    icon: "icon-Vitality_blue"
  },
  {
    name: "Cyan",
    value: "Cyan",
    icon: "icon-Cyan"
  }
];

export {
  gradientColor_first,
  discreteColors_first,
  discreteColors_second,
  mapColors,
  mapColorsIcon
};
