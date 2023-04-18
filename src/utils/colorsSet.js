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
  Yellow_gre: [
    "#dddf00",
    "#d4d700",
    "#bfd200",
    "#AACC00",
    "#80B918",
    "#55a630",
    "#2b9348",
    "#007F5F"
  ],
  Vitality_bl: [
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
    name: "Yellow_gre",
    value: "Yellow_gre",
    icon: "icon-yellow_green"
  },
  {
    name: "Vitality_bl",
    value: "Vitality_bl",
    icon: "icon-Vitality_blue"
  },
  {
    name: "Cyan",
    value: "Cyan",
    icon: "icon-Cyan"
  }
];

const discreateColorIconSpecies = [
  {
    name: "Classic",
    value: "Classic",
    icon: "icon-Classic"
  },
  {
    name: "Mystery",
    value: "Mystery",
    icon: "icon-Mystery"
  },
  {
    name: "Nature",
    value: "Nature",
    icon: "icon-Nature"
  },
  {
    name: "Red_green",
    value: "Red_green",
    icon: "icon-Red_green"
  },
  {
    name: "Summer",
    value: "Summer",
    icon: "icon-Summer"
  },
  {
    name: "Vitality",
    value: "Vitality",
    icon: "icon-Vitality"
  },
  {
    name: "Refresh",
    value: "Refresh",
    icon: "icon-Refresh"
  },
  {
    name: "Funny",
    value: "Funny",
    icon: "icon-Funny"
  }
];
const discreateColorSpecies = {
  Classic: [
    "#FF6A00",
    "#FFD11A",
    "#99A7FF",
    "#5FC6FF",
    "#ABDF67",
    "#56D6B6",
    "#80B3FF",
    "#C06CEB",
    "#FF6262",
    "#815293",
    "#FFCA80",
    "#FF9933"
  ],
  Mystery: [
    "#3369FF",
    "#36D2B8",
    "#7258F3",
    "#DB8D76",
    "#47B359",
    "#8545E6",
    "#E0B18B",
    "#0095FF",
    "#52CC8F",
    "#6675FF",
    "#CC516E",
    "#5CA9E6"
  ],
  Nature: [
    "#0F8299",
    "#12B3B3",
    "#6CD99F",
    "#ACE673",
    "#FFDB4D",
    "#4C993D",
    "#91B362",
    "#40886A",
    "#84C2B7",
    "#278C78",
    "#35CF80",
    "#99B3CC"
  ],
  Red_green: [
    "#187679",
    "#E6382E",
    "#FFD119",
    "#C27F35",
    "#FE685F",
    "#887A81",
    "#CC525C",
    "#FA9A4B",
    "#44BBA4",
    "#A7A09F",
    "#5C9966",
    "#86BF8B"
  ],
  Summer: [
    "#FF735A",
    "#5BCCB6",
    "#4782B3",
    "#EB7BC0",
    "#FFAA33",
    "#FED840",
    "#AB80F5",
    "#EACC93",
    "#5C9966",
    "#A0C896",
    "#EB8D8E",
    "#CEAFAF"
  ],
  Vitality: [
    "#2E8AE6",
    "#36aee4",
    "#17D8E6",
    "#3DCC9C",
    "#8ADD7A",
    "#C0E673",
    "#FEDF66",
    "#FEB266",
    "#FA7D64",
    "#e7688f",
    "#b45fbb",
    "#717cdc"
  ],
  Refresh: [
    "#F3C625",
    "#439A60",
    "#6DBDF2",
    "#4670C2",
    "#FF9139",
    "#D1A7A7",
    "#F35F25",
    "#ECBA82",
    "#8F6DD0",
    "#C24664",
    "#CF8395",
    "#A69374"
  ],
  Funny: [
    "#7C54FF",
    "#FED840",
    "#2D928F",
    "#69DFDC",
    "#FFA367",
    "#BDB6E4",
    "#5AA4C9",
    "#98D9AD",
    "#5490DE",
    "#C574D5",
    "#FF5C5C",
    "#8FC5CC"
  ]
};

const gradientColor_second = [
  {
    name: "BrBG",
    value: "BrBG",
    icon: "icon-brbg"
  },
  {
    name: "PiYG",
    value: "PiYG",
    icon: "icon-piyg"
  },
  {
    name: "RdBu",
    value: "RdBu",
    icon: "icon-rdbu"
  },
  {
    name: "bl2rd",
    value: "bl2rd",
    icon: "icon-blrd"
  },
  {
    name: "gnbu",
    value: "gnbu",
    icon: "icon-gnbu"
  },
  {
    name: "Gwr",
    value: "Gwr",
    icon: "icon-gwr"
  },
  {
    name: "matlablike",
    value: "matlablike",
    icon: "icon-matlablike"
  },
  {
    name: "Bwr",
    value: "Bwr",
    icon: "icon-bwr"
  }
];

const vennDiscreteColorSet = {
  AAAS: [
    "rgba(59, 73, 146, 1)",
    "rgba(238, 0, 0, 1)",
    "rgba(0, 139, 69, 1)",
    "rgba(99, 24, 121, 1)",
    "rgba(0, 130, 128, 1)",
    "rgba(187, 0, 33, 1)"
  ],
  Lancet: [
    "rgba(0, 70, 139, 1)",
    "rgba(237, 0, 0, 1)",
    "rgba(66, 181, 64, 1)",
    "rgba(0, 153, 180, 1)",
    "rgba(146, 94, 159, 1)",
    "rgba(253, 175, 145, 1)"
  ],
  NEJM: [
    "rgba(188, 60, 41, 1)",
    "rgba(0, 114, 181, 1)",
    "rgba(225, 135, 39, 1)",
    "rgba(32, 133, 78, 1)",
    "rgba(120, 118, 177, 1)",
    "rgba(111, 153, 173, 1)"
  ],
  JAMA: [
    "rgba(55, 78, 85, 1)",
    "rgba(223, 143, 68, 1)",
    "rgba(0, 161, 213, 1)",
    "rgba(178, 71, 69, 1)",
    "rgba(121, 175, 151, 1)",
    "rgba(106, 101, 153, 1)"
  ],
  report: [
    "rgba(191, 91, 23, 1)",
    "rgba(240, 2, 127, 1)",
    "rgba(56, 108, 176, 1)",
    "rgba(253, 192, 134, 1)",
    "rgba(190, 174, 212, 1)",
    "rgba(127, 201, 127, 1)"
  ],
  DEF: [
    "rgba(255, 102, 0, 1)",
    "rgba(255, 255, 102, 1)",
    "rgba(0, 153, 102, 1)",
    "rgba(255, 102, 102, 1)",
    "rgba(102, 102, 0, 1)",
    "rgba(204, 255, 204, 1)"
  ],
  NPG: [
    "rgba(230, 75, 53, 1)",
    "rgba(77, 187, 213, 1)",
    "rgba(0, 160, 135, 1)",
    "rgba(60, 84, 136, 1)",
    "rgba(243, 155, 127, 1)",
    "rgba(132, 145, 180, 1)"
  ]
};
const heatMapGradientColors = {
  BrBG: ["#8C510A", "#F5F1E7", "#01665E"],
  PiYG: ["#C51B7D", "#F8F0F4", "#4D9221"],
  RdBu: ["#B2182B", "#F8EFE9", "#2166AC"],
  bl2rd: ["#0000FF", "#0CE2F2", "#FF0000"],
  gnbu: ["#084081", "#6AC1C8", "#F7FCF0"],
  Gwr: ["#0000FF", "#ffffff", "#FF0000"],
  matlablike: ["#0000AA", "#A1FFDB", "#AA0000"],
  Bwr: ["#3399CC", "#ffffff", "#FF6666"]
};

export {
  gradientColor_first,
  gradientColor_second,
  discreteColors_first,
  discreteColors_second,
  discreateColorSpecies,
  discreateColorIconSpecies,
  mapColors,
  mapColorsIcon,
  vennDiscreteColorSet,
  heatMapGradientColors
};
