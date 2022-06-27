import ChrCircos from "../components/plot/ChrCircos";

// ChrCircos图图表类型列表
export const chrCircosChartType = [
  {
    value: "scatter",
    title: "散点图",
    icon: require("./../image/g_scatter.svg"),
    iconActive: require("./../image/scatter.svg")
  },
  {
    value: "line",
    title: "折线图",
    icon: require("./../image/g_polyline.svg"),
    iconActive: require("./../image/polyline.svg")
  },
  {
    value: "barplot",
    title: "柱状图",
    icon: require("./../image/g_histogram.svg"),
    iconActive: require("./../image/histogram.svg")
  },
  {
    value: "heatmap",
    title: "热图",
    icon: require("./../image/g_heatmap.svg"),
    iconActive: require("./../image/heatmap.svg")
  }
];
