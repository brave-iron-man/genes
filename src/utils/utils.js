import React from "react";
import * as d3 from "d3";
import { message } from "antd";
import { IconFont } from "../components/common/IconFontComponent";

// 空字符串
export const sRe = /\s/g;

// 非全局空字符窜
export const eRe = /\s/;

//判断手机号
export const telRe = /^1[3456789]\d{9}$/;

// 判断手机号是否为0~11位数字
export const isElevenNum = /^1\d{0,10}$/;

//6验证码
export const verifyRe = /^\d{6}$/;

// 判断是否为0~6位数字(验证码)
export const isSixVerify = /^\d{0,6}$/;

//判断\S 6~32
export const userLenRe = /^[_\w\u4e00-\u9fa5]{6,32}$/i;

//判断\S(多个)
export const userRe = /^[_\w\u4e00-\u9fa5]+$/i;
// export const userRe = /^\S+$/g;

//中文
export const chineseRe = /[\u4e00-\u9fa5]/;

//非纯数字
export const notNumRe = /\D+/g;

export const noNumRe = /\D+/;

//纯数字
export const reD = /^\d+$/;

// 密码(6~20)
export const passwordLenRe =
  /^(?![0-9]+$)(?![a-z]+$)(?![A-Z]+$)(?![`~!@#$%^&*()_+<>?:"{},.\/;'[\]]+$)(?!([^(0-9a-zA-Z`~!@#$%^&*()_+<>?:"{},.\/;'[\])])+$)^.{6,20}$/;

//密码不包括长度
export const passwordRe =
  /^(?![0-9]+$)(?![a-z]+$)(?![A-Z]+$)(?![`~!@#$%^&*()_+<>?:"{},.\/;'[\]]+$)(?!([^(0-9a-zA-Z`~!@#$%^&*()_+<>?:"{},.\/;'[\])])+$)^.{0,}$/;

//英文特殊字符
export const reEn = /[`~!@#$%^&*()_+<>?:"{},.\/;'[\]]/;

//数值、字母、英文特殊字符、空字符串
export const excludeOther = /[^0-9a-zA-Z`~!@#$%^&*()_+<>?:"{},.\/;'[\]]/;

// 邮箱
export const emailRe =
  /^([A-Za-z0-9_\-\.])+\@([A-Za-z0-9_\-\.])+\.([A-Za-z]{2,4})$/;

// 判断是否有多个空格
export const isEmpty = /\s+/;

// 邮箱输入字符
export const emailInputRe = /^[a-zA-Z0-9_@\-\.]*$/;

// 文件夹名
export const folder = /^[a-zA-Z0-9-_\u4e00-\u9fa5\.]+$/;

// 禁止上传格式文件
export const forbidFile =
  /\.(php|php3|php5|phtml|asp|aspx|ascx|jsp|cfm|cfc|pl|bat|exe|dll|cgi|reg)$/i;

// 交互图形router's name
export const interacteRouter = [
  "BarPlot",
  "PiePlot",
  "VennPlot",
  "ChordPlot",
  "NetWorkPlot",
  "MutuBoxPlot",
  "ScatterPlot",
  "InteAbundancePlot",
  "InteStripBarplot",
  "InteHeatMap"
];

//保留两位小数
export const keepTwoDec = dot => {
  dot = dot.toString();
  if (dot.indexOf(".") !== -1) {
    let arr = [];
    arr = dot.split(".");
    if (arr[1].length >= 2) {
      return arr[0] + "." + arr[1].substr(0, 2);
    } else {
      return arr[0] + "." + arr[1] + "0";
    }
  } else {
    return dot + ".00";
  }
};

//替换手机号中间五位
export const reReplace = str => {
  if (!str) return;
  if (typeof str != "string") {
    str = str.toString();
  }
  return str.replace(/(\d{3})(\d{5})(\d{3})/, "$1*****$3");
};

//替换反斜杠"/"
export const backslash = str => {
  if (!str) return;
  if (typeof str != "string") {
    str = str.toString();
  }
  return str.replace(/\//, "");
};

// 截取文件链接后缀前的内容
export const urlPrefix = str => {
  if (!str) return;
  if (typeof str != "string") {
    str = str.toString();
  }
  return str.substr(0, str.lastIndexOf("."));
};

//去掉协议域名及端口号
export const urlPathname = (origin, url) => {
  // origin：去掉的内容，url：链接
  if (!origin || !url) return;
  if (typeof origin != "string") {
    origin = origin.toString();
  } else if (typeof url != "string") {
    url = url.toString();
  }
  return url.substr(origin.length);
};

//去掉#
export const colorPrefix = str => {
  if (!str) return;
  if (typeof str != "string") {
    str = str.toString();
  }
  return str.replace(/#/, "");
};

//localStorage保存和获取
export const storageFn = function (key, value) {
  if (key && value) {
    if (typeof key != "string") {
      key = key.toString();
    }
    if (typeof value == "object") {
      value = value.toString();
    }
    localStorage.setItem(key, value);
  } else if (key && !value) {
    if (typeof key != "string") {
      key = key.toString();
    }
    return localStorage.getItem(key);
  }
};

//localStorage移除
export const storageDel = function (key) {
  if (!key) return;
  if (typeof key != "string") {
    key = key.toString();
  }
  localStorage.removeItem(key);
};

//数据表格
export const columnsData = arg => {
  if (!arg.show_data.length) {
    return {
      columns: [],
      data: []
    };
  }
  let columns = [],
    data = [],
    json = {};

  arg.show_data[0].forEach((val, index) => {
    columns.push({
      title: val || "#",
      dataIndex: val || "#",
      key: val || "#"
    });
  });
  arg.show_data.slice(1).forEach((val, index) => {
    for (let i = 0; i < val.length; i++) {
      json[arg.show_data[0][i] || "#"] = val[i];
    }
    json["key"] = index;
    data.push(json);
    json = {};
  });
  return {
    columns: columns,
    data: data
  };
};

// 表格数据(以索引为标识)
export const columnsDataIndex = data => {
  let columns = [];
  let dataSource = [];
  if (data && data.length) {
    data.forEach((item, index) => {
      let obj = {};
      item.forEach((val, i) => {
        if (columns.length !== item.length) {
          columns.push({
            title: i.toString(),
            dataIndex: i.toString(),
            align: "center"
          });
        }
        obj[i] = val;
      });
      dataSource.push(obj);
    });
  }
  return {
    columns,
    dataSource
  };
};

//uuid的生成
export const uuid = () => {
  var s = [];
  var hexDigits = "0123456789abcdef";
  for (var i = 0; i < 36; i++) {
    s[i] = hexDigits.substr(Math.floor(Math.random() * 0x10), 1);
  }
  s[14] = "4"; // bits 12-15 of the time_hi_and_version field to 0010
  s[19] = hexDigits.substr((s[19] & 0x3) | 0x8, 1); // bits 6-7 of the clock_seq_hi_and_reserved to 01
  s[8] = s[13] = s[18] = s[23] = "-";
  var uuid = s.join("");
  return uuid;
};

// 图表颜色;默认brgb
export const plotColor = [
  "Accent",
  "BrBG",
  "Dark2",
  "Paired",
  "Pastel1",
  "Pastel2",
  "PiYG",
  "PRGn",
  "PuOr",
  "RdBu",
  "RdGy",
  "RdYlBu",
  "RdYlGn",
  "Set1",
  "Set2",
  "Set3",
  "Spectral"
];
//主标题字体
export const fontFamily = ["serif", "sans", "mono"];
//主标题字体大小
export const fontSize = ["12", "13", "14", "15", "16"];
// 交互字体类型
export const fontFamilyJS = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];
// 旋转角度
export const angle = [
  "10",
  "15",
  "20",
  "25",
  "30",
  "35",
  "40",
  "45",
  "50",
  "55",
  "60",
  "65"
];
// 形状宽度
export const width = ["0.2", "0.5", "1", "1.2", "1.5", "1.8", "2"];
//形状类型
export const border = ["1", "2", "3", "4", "5"];
// 旋转角度
export const rotate = ["0", "45", "90"];
// 图片下载按钮
export const download =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAUCAYAAACEYr13AAABDklEQVQ4T+2TsU7DMBCG/QeEmDP5ffIEDAkDEoIB2wPyBBvDSbDRBXWIjyViqFSx9LHyAJkQgkNGtGpD0kSwdKg33/3+5Lv/Dqp1mNkrpZ7a8XgXEe+cm67nsAeoHehBCOEewF2XbUMxEXn4LiGE8AjgZujBel5EJs6521UPmDkOyPUYCICpMSYO3EYTEUJgAFcDkGdrrV1qNlwgokRrXQE474G8GGMuAUgnIAbzPD/IsmwG4LQFmdd1fUZEn1t3ISaJ6FBr/Qrg5GeJFmma5kVRfLR/9muQlgIiOtJaL+ISRpC19r2rrF5AFFdVddw0jXjv3/oauxUwytKyLC/GCLs0SZIImHllyV9A/wZ8ASlvfx7cfxlRAAAAAElFTkSuQmCC";
// export const download = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAOCAYAAAAbvf3sAAAABGdBTUEAALGPC/xhBQAAAMJJREFUKBVjZEADs2bN2vr//38vkDAjI+O2tLQ0b2QlTMgcEBumGJ0NU4ehASaBix6EGhiBoZIF9OhEoJtZcLkbKv4HGGr5jCAOUJMLUNMqIFMQKolOvQcqDgMG8R6wBpAsUJMakNoM1Aii4QCo8BaQ4wtUDKIZ4BpAnKVLlwp+/fp1FVCTC1iSkXEPNzd3WHR09HsQHwRQNIAE9u/fz3L79m2QnxhUVVXzHR0d/4DYZAPGGTNmwNMOIVNAaYvUmP4PAPdeQ1bG91/LAAAAAElFTkSuQmCC';

// 项目中各种文件icon
export const fileType = {
  gif: "img-icon",
  svg: "img-icon",
  jpg: "img-icon",
  jpeg: "img-icon",
  bmp: "img-icon",
  png: "img-icon",
  doc: "doc-icon",
  docx: "doc-icon",
  xls: "xls-icon",
  xlsx: "xls-icon",
  ppt: "ppt-icon",
  pptx: "ppt-icon",
  pdf: "pdf-icon",
  eps: "eps-icon",
  txt: "txt-icon",
  csv: "txt-icon",
  tsv: "txt-icon",
  wmv: "video-icon",
  mov: "video-icon",
  mp4: "video-icon",
  avi: "video-icon",
  flv: "video-icon",
  rm: "video-icon",
  htm: "html-icon",
  html: "html-icon",
  zip: "compress-icon",
  rar: "compress-icon",
  bz2: "compress-icon",
  gz: "compress-icon",
  tar: "compress-icon",
  fastq: "fq-icon",
  fq: "fq-icon",
  directory: "directory-icon",
  unknown: "unknown-icon"
};

export const customPanelStyle = {
  border: 0,
  overflow: "hidden",
  fontSize: "14px",
  fontFamily: "PingFang",
  fontWeight: "bold",
  color: "rgba(0,0,0,0.6)",
  width: "99%"
};

// 数组排序
export const sort = array => {
  if (Object.prototype.toString.call(array) !== "[object Array]") return array;
  array.sort((a, b) => {
    if (a > b) {
      return 1;
    } else if (a < b) {
      return -1;
    } else {
      return 0;
    }
  });
  return array;
};

// 样品信息
export const sampleRe = /^[a-zA-Z]+([a-zA-Z_0-9]+)?$/;

// 开发、正式域名
export const baseUrlJson = {
  development: "http://47.103.176.40:9999/api/v1/",
  // development: "https://www.genescloud.cn:9090/api/v1/",
  production: "https://www.genescloud.cn/api/v1/"
};

// 替换个人、公共路径头
/**
 * @param {String|Object} obj
 */
export const perPubPath = obj => {
  if (!obj) {
    return;
  }
  // 返回路径
  let path;
  // 默认判断的头部
  let starts = "data/public";
  if (Object.prototype.toString.call(obj) === "[object String]") {
    let bool = obj.startsWith(starts);
    path = bool ? "公共数据" : "个人数据";
    let i = bool ? 2 : 3;
    let arr = obj.split("/");
    for (i; i < arr.length; i++) {
      path += "/" + arr[i];
    }
  } else if (Object.prototype.toString.call(obj) === "[object Object]") {
    // url: 路径
    // starts：判断头部
    // separator：分隔符
    // type: 个人数据、公共数据
    let { url, starts, separator } = obj;
    separator = separator || "/";
    if (!url) {
      return;
    } else if (starts && type) {
      let arr = url.split(starts);
      return type + arr[1];
    } else {
    }
  } else {
    path = obj;
  }
  return path;
};

// 获取文件后缀
export const getFileSuffix = name => {
  // name.txt => [".txt", index: 4, input: "name.txt", groups: undefined]
  let arr = /\.[^\.]+$/.exec(name);
  return arr[0];
};

// 复杂icon
export const fontIconSymbolArr = [
  'Circos图'
  // "SwissProt",
  // "StreamGraph",
  // "CalendarPlot",
  // "SunburstChart",
  // "InteBreakBarplot",
  // "PolarAreaPlot",
  // "ActiveChordPlot",
  // "InteOriHeatmap",
  // "CylinderPlot",
  // "ridgeline_Plot",
  // "InteFunnelPlot",
  // "InteConfLine",
  // "PyramidDiagram",
  // "HighBoxplot",
  // "InteSunPlot",
  // "BubblePlot",
  // "NtgaleRosePlot",
  // "RadialBarPlot",
  // "SectorPlot",
  // "RectangleTreePlot",
  // "BulletPlot",
  // "ParallelPlot",
  // "PodsViolinPlot",
  // "Surface3DPlot",
  // "DensityPlot",
  // "LineRegPlot",
  // "RingPlot",
  // "ErrorLinePlot",
  // "PosNegBarplot",
  // "LineChart",
  // "NonLineRegPlot",
  // "CircleStackPlot",
  // "PolarScatterPlot",
  // "ColorBubblePlot",
  // "MultiAngleRadar",
  // "StepPlot",
  // "NestBarPlot",
  // "PolarBoxPlot",
  // "GanttPlot",
  // "ColFacetPlot",
  // "WafflePlot",
  // "ParetoPlot",
  // "PriSecPiePlot",
  // "RectangleBoxPlot",
  // "RoundStackBarPlot",
  // "StackAreaPlot",
  // "BackgroundBarplot"
];

// 字体库名转换
export const fontTransform = {
  chartOverview: "icon-chart",
  BoxPlot: "icon-boxplot",
  HeatMap: "icon-heatmap",
  FlowerPlot: "icon-flowerplot",
  TreePlot: "icon-tree",
  BarPlot: "icon-drawing-pieplot",
  PiePlot: "icon-pieplot",
  VennPlot: "icon-venn",
  ChordPlot: "icon-chord",
  NetWorkPlot: "icon-network",
  PCAPlot: "icon-pca",
  PCA3DPlot: "icon-3dpca",
  PieNetWorkPlot: "icon-pienetwork",
  MutuBoxPlot: "icon-Interaction",
  NMDSPlot: "icon-nmds",
  AbundancePlot: "icon-abundance",
  ScatterPlot: "icon-scatter_plot",
  InteAbundancePlot: "icon-abundance",
  InteStripBarplot: "icon-strip_chart",
  InteHeatMap: "icon-heatmap",
  CARD: "icon-CARD",
  VFDB: "icon-VFDB",
  RDA: "icon-cca",
  CCA: "icon-cca",
  PCoAenvfit: "icon-cca",
  IntePCA: "icon-pca1",
  InteCorMap: "icon-cor_pearson",
  Volcano: "icon-ViolinPlot",
  InteRadar: "icon-InteRadar",
  ViolinPlot: "icon-Violin_illustration",
  AssoNetWorkPlot: "icon-huaban86",
  SankeyPlot: "icon-SankeyPlot",
  GOenrich: "icon-GO",
  KEGGenrich: "icon-KEGG",
  NR: "icon-NR",
  SwissProt: "icon-SW",
  ArcDiagram: "icon-ArcDiagram",
  StreamGraph: "icon-Streamgraph",
  PlateletsPie: "icon-PieFlowerPlot",
  CalendarPlot: "icon-calendarPlot",
  CircleCorPlot: "icon-ArcDiagram1",
  SunburstChart: "icon-SunburstChart",
  RadarBarPlot: "icon-RadialStackedBar",
  HexagonHeatmap: "icon-Six-sidedheatmap",
  TreeChordDiagram: "icon-TreeChordDiagram",
  Spiralheatmap: "icon-Spiralheatmap",
  Sunburst: "icon-Sunburst",
  TDBarPlot: "icon-3D_histogram",
  SpiralHeatmap: "icon-Spiralheatmap",
  CorPlot: "icon-static_heat_map",
  InteWaterfallPlot: "icon-waterfall_chart",
  circular_tree: "icon-circular_tree",
  CirclePhyTree: "icon-circular_tree",
  InteAreaPlot: "icon-area_chart",
  ActiveChordPlot: "icon-Interactive_chord_diagram",
  PolarAreaPlot: "icon-Polarcoordinates",
  RaceBarplot: "icon-running_bar_graph",
  InteBreakBarplot: "icon-broken_axis_column_1",
  forest: "icon-forest",
  InteOriHeatmap: "icon-heat_map_legend",
  TraceSankeyPlot: "icon-raceable_sanke",
  CylinderPlot: "icon-cylinder_gauge",
  InteWordCloud: "icon-word_cloud_1",
  TimeLinePlot: "icon-Gradient_line",
  InteLayerAreaPlot: "icon-ridgeline_Plot",
  ComDensityPlot: "icon-combination_1",
  ErrorBarplot: "icon-error_map_1",
  SigBoxplot: "icon-boxplot_significance",
  CorHeatmap: "icon-corheatmap",
  WordCloud: "icon-word_cloud",
  CloudRain: "icon-c_yunyu",
  InteFunnelPlot: "icon-funnel1",
  VerticalLollipop: "icon-lollipop",
  InteRingPlot: "icon-donut_chart",
  MatchstickPlot: "icon-matches",
  DumbbellPlot: "icon-dumbbel",
  InteConfLine: "icon-confidence_line",
  PyramidDiagram: "icon-pyramid",
  HighBoxplot: "icon-Advanced_box_plot",
  InteSunPlot: "icon-Sunburst1",
  BubblePlot: "icon-Bubble_chart",
  NtgaleRosePlot: "icon-a-Rosediagram",
  RadialBarPlot: "icon-yu_jue",
  SectorPlot: "icon-pie_chart1",
  RectangleTreePlot: "icon-Rectangular_tree_diagram",
  MultiBubblePlot: "icon-multi_bubble_chart",
  BulletPlot: "icon-bullet",
  LineHistPlot: "icon-folding_column",
  ParallelPlot: "icon-parallel_lines",
  ROCPlot: "icon-ROC",
  PodsViolinPlot: "icon-pod",
  Surface3DPlot: "icon-a-Curvedsurface",
  SwarmPlot: "icon-Clustering1",
  DensityPlot: "icon-c_density_map",
  UniaxBubblePlot: "icon-single_axis",
  GroupBoxPlot: "icon-a-grouped_box_plot",
  LineRegPlot: "icon-Linear_regression",
  RingPlot: "icon-ring_graph",
  ErrorLinePlot: "icon-error_line",
  PosNegBarplot: "icon-Negative_bar_graph",
  LineChart: "icon-line_chart",
  NonLineRegPlot: "icon-non-linear_regression_plot",
  CircleStackPlot: "icon-circle_stacking",
  PolarScatterPlot: "icon-polar_coordinate_scatter",
  ColorBubblePlot: "icon-color_axis_bubbles",
  MultiAngleRadar: "icon-multi-angle_radar-403",
  StepPlot: "icon-ladder-406",
  PolarBoxPlot: "icon-polar_coordinate_box_line_1",
  GanttPlot: "icon-gantt_chart",
  NestBarPlot: "icon-Nested_column_chart",
  ColFacetPlot: "icon-column_facet",
  WafflePlot: "icon-waffle_diagram",
  ParetoPlot: "icon-pareto_chart-432",
  PriSecPiePlot: "icon-polar_coordinate_box_line",
  RectangleBoxPlot: "icon-Rectangular_box",
  RoundStackBarPlot: "icon-rounded_histogram",
  StackAreaPlot: "",
  BackgroundBarplot: ""
};

export const fontFatherArr = {
  散点图: "icon-scatter_plot",
  面积图: "icon-area_chart",
  柱状图: "icon-drawing-pieplot",
  饼状图: "icon-pieplot",
  箱线图: "icon-boxplot",
  折线图: "icon-line_chart",
  密度图: "icon-combination_1",
  树状图: "icon-tree",
  词云图: "icon-word_cloud",
  热图: "icon-heatmap",
  桑基图: "icon-SankeyPlot",
  关系图: "icon-ArcDiagram",
  注释类: "icon-annotation",
  富集分析: "icon-enrichment1",
  降维分析: "icon-cca",
  韦恩图: "icon-venn",
  Circos图: "icon-circos"
};


export const fontFamilyImgArr = [];
export const fontFamilyImgObj = {
  Circos图: require('./../image/circos.svg')
}

// 匹配h1、h2标签、属性、内容
export const h12 = /<h[12].*>.*<\/h[12]>/g;
// 获取标签里的内容
export const getHtmlTxt = /[^><]+(?=<\/.+>)/gi;
// export const getHtmlTxt = /[^><]+(?=<\/.+>)/gim;

// 技术和运营管理项目状态转换
export const colorStatus = params => {
  let obj = {};
  if (params === "通过" || params === "释放成功") {
    obj = {
      class: "project-success",
      icon: "check-circle"
    };
  } else if (params === "释放中") {
    obj = {
      class: "project-going",
      icon: ""
    };
  } else if (params === "待审核" || params === "待释放") {
    obj = {
      class: "project-wait",
      icon: "clock-circle"
    };
  } else {
    obj = {
      class: "project-fail",
      icon: "close-circle"
    };
  }
  return obj;
};

export const groupTranform = params => {
  if (!params || !Object.keys(params).length) return;
  let arr = [];
  let key = Object.keys(params)[0];
  params[key].forEach((item, index) => {
    let childKey = Object.keys(item)[0];
    arr.push({
      group: childKey,
      status: true,
      list: []
    });
    item[childKey].forEach((val, i) => {
      arr[index].list.push({
        value: val,
        status: true
      });
    });
  });
  // console.log(arr);
  return arr;
};

export const downloadImg = (
  el,
  prefix,
  type,
  width,
  height,
  method,
  message
) => {
  const xml = new XMLSerializer().serializeToString(el);
  method("transformer/svg", {
    source: xml,
    prefix: prefix,
    type: type,
    size: [width, height]
  })
    .then(res => {
      if (res.data.errMsg === "ok") {
        window.location.href = res.data.file_url;
      } else {
        message.error("下载失败！");
      }
    })
    .catch(err => {
      message.error("下载失败！");
    });
};

// 单位转换
export const unitConversion = times => {
  if (times !== 0 && !times) return;
  let time = times;
  if (time >= 1000 && time < 10000) {
    time = (time / 1000).toFixed(1) + "k";
  } else if (time >= 10000) {
    time = (time / 10000).toFixed(1) + "w";
  }
  return time;
};

// 成功异步记录提示
export const recordMsgSuccess = rnumber => {
  message.success(
    <span
      style={{
        display: "inline-block",
        textAlign: "left",
        verticalAlign: "top"
      }}
    >
      分析任务已提交，请稍后选择刷新！ <br />
      <span style={{ marginLeft: -25 }}>记录号为：{rnumber}</span>
    </span>
  );
};

// 云图汇异步成功提示
export const cloudPlotMsgSuccess = id => {
  message.config({
    top: 150
  });
  message.success(
    <span>
      分析任务编号：{id}, 请稍后点击此图标
      <span
        style={{
          display: "inline-block",
          width: 20,
          height: 24,
          marginLeft: 5,
          lineHeight: "22px",
          textAlign: "center",
          background: "#f0f0f0"
        }}
      >
        <IconFont
          icon="icon-view_result2"
          style={{ fontSize: 14, color: "#53a9ff" }}
        />
      </span>
      "查看结果"
    </span>,
    () => {
      message.destroy();
    }
  );
};
// 图例宽度累加求和
export const widthSum = (arr, count) => {
  if (!count) return 0;
  let num = 0;
  for (let i = 0; i < count; i++) {
    num += arr[i][0] + 15;
  }
  return num;
};

// PCA的icon类型
export const symbolArr = [
  {
    name: (
      <IconFont
        icon="icon-round"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: "circle"
  },
  {
    name: (
      <IconFont
        icon="icon-square"
        style={{ color: "#ccc", fontSize: 12, marginLeft: 2 }}
      />
    ),
    value: "square"
  },
  {
    name: (
      <IconFont icon="icon-triangle" style={{ color: "#ccc", fontSize: 13 }} />
    ),
    value: "triangle"
  },
  {
    name: <IconFont icon="icon-symbolcross" style={{ color: "#ccc" }} />,
    value: "cross"
  },
  {
    name: (
      <IconFont
        icon="icon-symbolstar"
        style={{ color: "#ccc", fontSize: 18 }}
      />
    ),
    value: "star"
  },
  {
    name: (
      <IconFont
        icon="icon-symboldiamond"
        style={{ color: "#ccc", fontSize: 20, marginLeft: -2 }}
      />
    ),
    value: "diamond"
  },
  {
    name: <IconFont icon="icon-symbolwye" style={{ color: "#ccc" }} />,
    value: "wye"
  }
];

export const symbolIcon = {
  circle: d3.symbolCircle,
  cross: d3.symbolCross,
  diamond: d3.symbolDiamond,
  square: d3.symbolSquare,
  star: d3.symbolStar,
  triangle: d3.symbolTriangle,
  wye: d3.symbolWye
};

export const symbolR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

// PCA正常状态下的大小
export const realR = {
  1: 10,
  2: 20,
  3: 30,
  4: 40,
  5: 50,
  6: 60,
  7: 70,
  8: 80,
  9: 90,
  10: 100
};

// PCA hover时的大小
export const hoverR = {
  1: 15,
  2: 30,
  3: 45,
  4: 60,
  5: 75,
  6: 90,
  7: 105,
  8: 120,
  9: 135,
  10: 150
};

export const fontFamilyArr = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];

export const fontSizeArr = [
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20"
];
export const parseNewick = a => {
  for (
    var e = [], r = {}, s = a.split(/\s*(;|\(|\)|,|:)\s*/), t = 0;
    t < s.length;
    t++
  ) {
    var n = s[t];
    switch (n) {
      case "(":
        var c = {};
        (r.branchset = [c]), e.push(r), (r = c);
        break;
      case ",":
        var c = {};
        e[e.length - 1].branchset.push(c), (r = c);
        break;
      case ")":
        r = e.pop();
        break;
      case ":":
        break;
      default:
        var h = s[t - 1];
        ")" == h || "(" == h || "," == h
          ? (r.name = n)
          : ":" == h && (r.length = parseFloat(n));
    }
  }
  return r;
};

const parseObj = {
  data: {},
  error: "文件数据有问题！"
};

export const parseNewickBox = str => {
  if (!str || Object.prototype.toString.call("str") !== "[object String]") {
    return parseObj;
  } else {
    try {
      let data = parseNewick(str);
      let arr = Object.keys(data);
      if (!arr.length || arr.length === 1) {
        return parseObj;
      } else {
        return {
          data: data,
          error: ""
        };
      }
    } catch (err) {
      return parseObj;
    }
  }
};

export const homeScreen = () => {
  !(function () {
    "use strict";
    // ===== pointer library =====
    var screen = {};
    (function () {
      (this.elem = document.getElementById("home-screen")), (this.width = 0);
      this.height = 0;
      this.resize = function () {
        this.width = +this.elem.offsetWidth;
        this.height = +this.elem.offsetHeight;
      };
      this.elem.onselectstart = function () {
        return false;
      };
      this.elem.ondragstart = function () {
        return false;
      };
      window.addEventListener("resize", this.resize.bind(this), false);
      this.resize();
      this.pointer = {
        x: 0,
        y: 0,
        dx: 0,
        dy: 0,
        touchMode: false,
        center: function (s) {
          this.dx *= s;
          this.dy *= s;
          endX = endY = 0;
        }
      };
      var started = false,
        startX = 0,
        startY = 0,
        endX = 0,
        endY = 0;
      this.addEvent = function (e, fn) {
        for (var i = 0, events = e.split(","); i < events.length; i++) {
          this.elem.addEventListener(events[i], fn.bind(this.pointer), false);
        }
      };
      this.addEvent("mousemove,touchmove", function (e) {
        e.preventDefault();
        this.touchMode = e.targetTouches;
        var pointer = this.touchMode ? this.touchMode[0] : e;
        this.x = pointer.clientX;
        this.y = pointer.clientY;
        if (started) {
          this.dx = endX - (this.x - startX);
          this.dy = endY - (this.y - startY);
        }
      });
      this.addEvent("mousedown,touchstart", function (e) {
        e.preventDefault();
        this.touchMode = e.targetTouches;
        var pointer = this.touchMode ? this.touchMode[0] : e;
        startX = this.x = pointer.clientX;
        startY = this.y = pointer.clientY;
        started = true;
        setTimeout(
          function () {
            if (
              !started &&
              Math.abs(startX - this.x) < 11 &&
              Math.abs(startY - this.y) < 11
            ) {
              if (this.tap) this.tap(e);
            }
          }.bind(this),
          200
        );
      });
      this.addEvent("mouseup,touchend,touchcancel", function (e) {
        e.preventDefault();
        endX = this.dx;
        endY = this.dy;
        started = false;
      });
    }.apply(screen));
    var pointer = screen.pointer;
    var transform =
      typeof document.body.style.webkitTransform != "undefined"
        ? "-webkit-transform"
        : "transform";
    //
    // ===== tweens engine =====
    //
    var tweens = {};
    (function () {
      var tweens = [];
      var proto = {
        normalPI: function () {
          if (Math.abs(this.target - this.value) > Math.PI) {
            if (this.target < this.value) this.value -= 2 * Math.PI;
            else this.value += 2 * Math.PI;
          }
        },
        setTarget: function (target, speedMod) {
          this.speedMod = speedMod ? speedMod : 1;
          this.target = target;
          if (this.isAngle) {
            this.target = this.target % (2 * Math.PI);
            this.normalPI();
          }
          if (this.running && this.oldTarget === target) return;
          this.oldTarget = target;
          this.running = true;
          this.prog = 0;
          this.from = this.value;
          this.dist = -(this.target - this.from) * 0.5;
        },
        ease: function () {
          if (!this.running) return;
          var s = this.speedMod * this.steps * 1.2;
          if (this.prog++ < s) {
            this.value =
              this.dist * (Math.cos(Math.PI * (this.prog / s)) - 1) + this.from;
            if (this.isAngle) this.normalPI();
          } else {
            this.running = false;
            this.value = this.target;
          }
        }
      };
      this.add = function (steps, initValue, initValueTarget, isAngle) {
        var tween = Object.create(proto);
        tween.target = initValueTarget || 0;
        tween.value = initValue || 0;
        tween.steps = steps;
        tween.isAngle = isAngle || false;
        tween.speedMod = 1;
        tween.setTarget(tween.target);
        tweens.push(tween);
        return tween;
      };
      this.iterate = function () {
        for (var i = 0, len = tweens.length; i < len; i++) {
          tweens[i].ease();
        }
      };
    }.apply(tweens));
    //
    // ===== css3D engine =====
    //
    var cube = document.getElementById("home-screen-cube");
    var faces = document.querySelectorAll(".hs-cube-face");
    // ---- read computed matrix ----
    var getComputedMatrix = function (elem) {
      var computedStyle = getComputedStyle(elem, null);
      var val = computedStyle.transform || computedStyle.webkitTransform;
      return val.split(/\s*[(),]\s*/).slice(1, -1);
    };
    // ---- initial transformation ----
    for (var i = 0, len = faces.length; i < len; i++) {
      var face = faces[i];
      face.style.transform = face.getAttribute("data-transform");
      // face.style[transform] = face.getAttribute("data-transform");
    }
    // ---- target photo ----
    pointer.tap = function (e) {
      if (e.target.className.indexOf("hsc-face-img") >= 0) {
        camera.setTarget(e.target.parentNode);
      } else if (e.target.className.indexOf("hs-cube-face") >= 0) {
        var t =
          e.target.alt == "" ? e.target : document.getElementById(e.target.alt);
        camera.setTarget(t);
      }
    };
    // ---- set camera -----
    var camera = {
      globalRX: 0,
      globalRY: 0,
      z: tweens.add(100, 0, 0),
      rx: tweens.add(100, 0, 0, true),
      ry: tweens.add(100, 0, 0, true),
      targeted: null,
      setTarget: function (elem) {
        // read transformation matrix
        var matrix = getComputedMatrix(elem);
        // determine target angles
        var rotateY = Math.asin(-matrix[2]);
        var rotateX = Math.atan2(+matrix[6], +matrix[10]);
        if (rotateY) rotateY -= Math.PI;
        if (rotateX) rotateX -= Math.PI;
        // set target
        if (this.targeted) {
          this.targeted.style.outline = "rgba(255,255,255,1) solid 10px";
        }
        if (this.targeted != elem) {
          this.z.setTarget(600);
          if (elem.id == "4") {
            document.getElementById("7").style.visibility = "hidden";
          }
          if (elem.id == "7") {
            this.z.setTarget(-200);
            document.getElementById("7").style.visibility = "visible";
          }
          elem.style.outline = "rgba(255,255,255,1) solid 10px";
          this.targeted = elem;
        } else {
          this.z.setTarget(0);
          if (elem.id == "7") {
            camera.setTarget(document.getElementById("1"));
            return;
          }
          this.targeted = null;
        }
        // set target angles
        this.rx.setTarget(rotateX);
        this.ry.setTarget(rotateY);
      },
      move: function () {
        tweens.iterate();
        if (pointer.touchMode) {
          // interaction on touch mobiles
          var x = -pointer.dy * 0.001;
          var y = pointer.dx * 0.001;
          pointer.center(0.98);
        } else {
          // interaction with mouse
          var x = -(pointer.y - screen.height * 0.5) * 0.001;
          var y = +(pointer.x - screen.width * 0.5) * 0.001;
        }
        // ease global angles
        this.globalRX += (x - this.globalRX) * 0.1;
        this.globalRY += (y - this.globalRY) * 0.1;
        // cube transformation
        cube.style[transform] =
          "translateZ(" +
          this.z.value +
          "px) rotateX(" +
          (this.rx.value + this.globalRX) +
          "rad) rotateY(" +
          (this.ry.value + this.globalRY) +
          "rad)";
      }
    };
    // main loop
    var run = function () {
      requestAnimationFrame(run);
      camera.move();
    };
    run();
  })();
};

export const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 图片"
  },
  {
    type: "svg",
    txt: "下载 SVG 图片"
  }
];

export const gradienLineColors = {
  interpolateRdPu: d3.interpolateRdPu,
  interpolateCool: d3.interpolateCool,
  interpolateWarm: d3.interpolateWarm,
  interpolateTurbo: d3.interpolateTurbo,
  interpolateGreys: d3.interpolateGreys,
  interpolateYlOrRd: d3.interpolateYlOrRd,
  interpolateYlGnBu: d3.interpolateYlGnBu,
  interpolateSinebow: d3.interpolateSinebow,
  interpolateRainbow: d3.interpolateRainbow
};

export const lineShapeStatic = [
  {
    value: "solid",
    name: (
      <img
        src={require("../image/straigh_line.png")}
        // src={require("../../../image/straigh_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "dashed",
    name: (
      <img
        src={require("../image/short_straight_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "dotted",
    name: <img src={require("../image/point.png")} style={{ width: 180 }} />
  },
  {
    value: "dashdot",
    name: <img src={require("../image/dash_dot.png")} style={{ width: 180 }} />
  },
  {
    value: "longdashdot",
    name: <img src={require("../image/long_dash.png")} style={{ width: 180 }} />
  }
];

// 后端绘图字体样式
export const familyStaticArr = [
  "Arial",
  "Helvetica",
  "Times New Roman",
  "黑体",
  "宋体"
];

// 后端绘图字体大小
export const fontSizeStaticArr = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

// 颜色名称转换
export const colorNameObj = {
  first_color: "AAAS",
  second_color: "Lancet",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  seventh_color: "NPG"
};

// 获取url参数
export const GetQueryValue = queryName => {
  var reg = new RegExp("(^|&)" + queryName + "=([^&]*)(&|$)", "i");
  var r = window.location.search.substr(1).match(reg);
  if (r != null) {
    return decodeURI(r[2]);
  } else {
    return null;
  }
};

export const intelligentChapter = {
  expression: {
    title: "表达量分析",
    route: "/transcriptomeProcess/expressionAnalysis/expression"
  },
  correlation: {
    title: "相关性分析",
    route: "/transcriptomeProcess/expressionAnalysis/correlation"
  },
  PCA: {
    title: "PCA分析",
    route: "/transcriptomeProcess/expressionAnalysis/PCA"
  },
  diffExp: {
    title: "差异表达分析",
    route: "/transcriptomeProcess/diffExpAnalysis/diffExp"
  },
  diffStats: {
    title: "差异表达结果统计",
    route: "/transcriptomeProcess/diffExpAnalysis/diffStats"
  },
  volcano: {
    title: "火山图",
    route: "/transcriptomeProcess/diffExpAnalysis/volcano"
  },
  TRStaticHeatmap: {
    title: "聚类分析",
    route: "/transcriptomeProcess/diffExpAnalysis/heatmapAnalysis"
  },
  trend: {
    title: "趋势分析",
    route: "/transcriptomeProcess/diffExpAnalysis/trend"
  },
  venn: {
    title: "差异基因韦恩图",
    route: "/transcriptomeProcess/diffExpAnalysis/groupDiffVeen"
  },
  genomeCircos: {
    title: "基因组圈图",
    route: "/transcriptomeProcess/diffExpAnalysis/genomeCircos"
  },
  PPI: {
    title: "蛋白网络互作分析",
    route: "/transcriptomeProcess/diffExpAnalysis/PPI"
  },
  goEnrichment: {
    title: "GO富集分析",
    route: "/transcriptomeProcess/enrichment/goEnrichment"
  },
  keggEnrichment: {
    title: "KEGG富集分析",
    route: "/transcriptomeProcess/enrichment/keggEnrichment"
  },
  diffExpTf: {
    title: "差异表达转录因子分布",
    route: "/transcriptomeProcess/tf/diffExpTf"
  }
};

// 保留有效位
export const customToFixed = (str, n = 4) => {
  if (!str) return;
  if (typeof str !== "string" && typeof str !== "number") return;
  str = str + "";
  let arr = str.split(".");
  return `${arr[0]}.${arr.length === 1 ? "0" : arr[1].slice(0, n)}`;
};

export const getSvgElBox = (fontSize, text) => {
  var text;
  try {
    text = d3
      .select("body")
      .append("svg")
      .attr("class", "get-fontsize-wh")
      .append("text")
      .attr("font-size", fontSize + "px")
      .text(text || "");
    return text.node().getBBox();
  } finally {
    if (text) d3.select(".get-fontsize-wh").remove();
  }
};

export const parseIntToFixed = (value, e = 10) => {
  if (!["number", "string"].includes(typeof value)) return;
  return parseInt(value * e) / e;
};
