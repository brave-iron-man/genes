import React from "react";
import { IconFont } from "../../src/components/common/IconFontComponent";

const font_list = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];

const font_list_image = [
  { name: "serif", value: "serif" },
  { name: "sans", value: "sans" },
  { name: "mono", value: "mono" }
];

const fontsize_list = [10, 11, 12, 13, 14, 15, 16];
const fontRange_list = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

const rotate_common_list = [0, 30, 45, 60, 90];

const markersArr = [
  {
    name: <IconFont icon="icon-o" style={{ color: "#aaa" }} />,
    value: "scatter"
  },
  {
    name: <IconFont icon="icon-T" style={{ color: "#aaa" }} />,
    value: "triangle"
  },
  {
    name: <IconFont icon="icon-S" style={{ color: "#aaa" }} />,
    value: "square"
  },
  {
    name: <IconFont icon="icon-Wireframe_square" style={{ color: "#aaa" }} />,
    value: "square1"
  },
  {
    name: <IconFont icon="icon-wireframe_circle" style={{ color: "#aaa" }} />,
    value: "scatter1"
  },
  {
    name: <IconFont icon="icon-plus" style={{ color: "#aaa" }} />,
    value: "cross"
  },
  {
    name: <IconFont icon="icon-Wireframe_triangle" style={{ color: "#aaa" }} />,
    value: "triangle1"
  },
  {
    name: (
      <IconFont icon="icon-multiplication_sign" style={{ color: "#aaa" }} />
    ),
    value: "cross1"
  },
  {
    name: <IconFont icon="icon-asterisk" style={{ color: "#aaa" }} />,
    value: "rice"
  }
];

// ======================== 云图汇start ==========================
// 小工具暂无数据图片
const nodataImg = require("@img/plot_nodata.png");

// ChrCircos图图表类型列表
const chrCircosChartType = [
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
const toolTypeArr = [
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
const productArr = [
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
const hotRecentArr = [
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

// chrCircos图图表类型
const chrCircosType = {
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
const barplotWidthDisplay = {
  width: ["flex", "none"],
  custom: ["none", "flex"]
};

// chrCircos图着色方式
const trackColorDisplay = {
  1: ["flex", "none"],
  0: ["none", "flex"]
};

// chrCircos图间距
const chrMarginDisplay = {
  track_margin: ["flex", "none"],
  chr_margin: ["none", "flex"]
};

const couldBannerList = [
  { id: 1, banner_link: require("@img/cloud_default_banner.webp") }
];

// ======================== 云图汇end ==========================

// ======================== style start ========================
const marginBottom0 = {
  marginBottom: 0
};

const heightCalc268 = {
  height: "calc(100% - 268px)"
};

const marginTop5 = {
  marginTop: 5
};

const marginRight5 = {
  marginRight: 5
};

const fontSize24 = {
  fontSize: 24
};

const fontSize22 = {
  fontSize: 22
};

const widthPercent60 = {
  width: "60%"
};

const grid = {
  display: "grid"
};

const placeItemsCenter = {
  placeItems: "center"
};
// ======================== style end ==========================

// ======================== img start ==========================

// 邀请有礼icon
const inviteIcon = require("@img/invitation_gift.gif");

// 用户等级图片
const userLevelImg = require("@img/grade.png");
// ======================== img end   ==========================

// 头部导航栏路由
const headerRouteList = [
  {
    title: "云分析",
    route: "/analysis/overView"
  },
  {
    title: "云图汇",
    route: "/chart/ChartOverview"
  },

  {
    title: "云学院",
    route: "/cloudClassroom"
  }
];

// 登录与注册路由
const loginRegisterList = [
  {
    title: "登录",
    route: "/login"
  },
  {
    title: "注册",
    route: "/register"
  }
];

// 个人中心
const personCenterList = [
  {
    type: "person",
    title: "个人中心",
    route: "/backend/overviewInfo",
    icon: "icon-personal_center"
  },
  {
    type: "message",
    title: "消息中心",
    route: "/backend/mailWrap/mail",
    icon: "icon-message_linear1"
  },
  {
    type: "video",
    title: "视频中心",
    route: "/video/manage",
    routeHistory: "/video/history",
    icon: "icon-g_management"
  },
  {
    type: "login",
    title: "退出登录",
    icon: "icon-quit",
    route: "/login"
  }
];

export {
  font_list,
  font_list_image,
  fontsize_list,
  fontRange_list,
  rotate_common_list,
  markersArr,
  chrCircosChartType,
  toolTypeArr,
  productArr,
  hotRecentArr,
  chrCircosType,
  barplotWidthDisplay,
  trackColorDisplay,
  chrMarginDisplay,
  couldBannerList,
  marginBottom0,
  heightCalc268,
  marginTop5,
  headerRouteList,
  loginRegisterList,
  marginRight5,
  fontSize24,
  fontSize22,
  inviteIcon,
  userLevelImg,
  personCenterList,
  nodataImg,
  widthPercent60,
  grid,
  placeItemsCenter
};
