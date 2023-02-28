// ChrCircos图图表类型列表
export const chrCircosChartType = [
  {
    value: "heatmap",
    title: "热图",
    icon: require("./../image/g_heatmap.svg"),
    iconActive: require("./../image/heatmap.svg")
  },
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
  }
];

// 小工具类型
export const toolTypeArr = [
  {
    value: "全部",
    checked: true
  },
  {
    value: "热图",
    checked: false
  },
  {
    value: "降维分析",
    checked: false
  },
  {
    value: "箱线图",
    checked: false
  },
  {
    value: "关系图",
    checked: false
  },
  {
    value: "韦恩图",
    checked: false
  },
  {
    value: "密度图",
    checked: false
  },
  {
    value: "富集分析",
    checked: false
  },
  {
    value: "柱状图",
    checked: false
  },
  {
    value: "散点图",
    checked: false
  },
  {
    value: "面积图",
    checked: false
  },
  {
    value: "饼状图",
    checked: false
  },
  {
    value: "折线图",
    checked: false
  },
  {
    value: "树状图",
    checked: false
  },
  {
    value: "桑基图",
    checked: false
  },
  {
    value: "词云图",
    checked: false
  },
  {
    value: "注释类",
    checked: false
  },
  {
    value: "Circos图",
    checked: false
  },
  {
    value: "差异分析",
    checked: false
  }
];

// 小工具产品类型
export const productArr = [
  {
    value: "全部",
    checked: true
  },
  {
    value: "通用",
    checked: false
  },
  {
    value: "微生物",
    checked: false
  },
  {
    value: "转录组",
    checked: false
  }
];

// 小工具最新最热表头
export const hotRecentArr = [
  {
    checked: true,
    type: "count",
    icon: "icon-hot",
    title: "最热图表",
    class: "ssc-style-li-txt",
    activeClass: "sscs-li-txt-active"
  },
  {
    type: "ctime",
    checked: false,
    title: "最近更新",
    icon: "icon-time",
    class: "ssc-style-li-txt",
    activeClass: "sscs-li-txt-active"
  }
];
