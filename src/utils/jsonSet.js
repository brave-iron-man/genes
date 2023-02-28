// chrCircos图图表类型
export const chrCircosType = {
  scatter: {
    value: "",
    type: "scatter",
    point_shape: "scatter",
    point_size: 5,
    color_name: "#FF3333"
  },
  line: {
    value: "",
    type: "line",
    line_width: 1,
    line_dash: "solid",
    color_name: "#3366FF"
  },
  barplot: {
    value: "",
    type: "barplot",
    barplot_width: 0.5,
    color_name: "AAAS"
  },
  heatmap: {
    value: [],
    type: "heatmap",
    heatmap_border: "#FFFFFF",
    color_name: "Gwr"
  }
};

// chrCircos图宽度系数
export const barplotWidthDisplay = {
  width: ["flex", "none"],
  custom: ["none", "flex"]
};

// chrCircos图着色方式
export const trackColorDisplay = {
  1: ["flex", "none"],
  0: ["none", "flex"]
};

// chrCircos图间距
export const chrMarginDisplay = {
  track_margin: ["flex", "none"],
  chr_margin: ["none", "flex"]
};

// 分页字段
export const pageSize20 = {
  page: 1,
  pageSize: 20
};
