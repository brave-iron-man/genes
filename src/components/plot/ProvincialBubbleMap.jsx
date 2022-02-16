import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import $ from "jquery";
import * as d3 from "d3";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorModalOtherComponent from "../common/plotCommon/ColorModalOtherComponent";

import { mapColors, mapColorsIcon } from "./../../utils/colorsSet";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  storageFn,
  getSvgElBox,
  downloadImg,
  columnsData,
  familyStaticArr,
  parseIntToFixed,
  fontSizeStaticArr
} from "../../utils/utils";
import {
  TableModal,
  NodeSizeInput,
  SingleCheckbox,
  SelectComponent,
  TooltipComponent,
  ZoomOutComponent,
  discreteColorsArr,
  ThemeSetComponent,
  CloudTitleComponent,
  ChartColorsComponent,
  CustomColorComponent,
  SelectInputComponent,
  TableSubmitComponent,
  DownloadMenuComponent,
  TitleTooltipFnComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection,
  PureFileUploadComponent,
  DiscreteGradientComponent,
  MultiCheckedIconComponent
} from "../common/plotCommon/PlotComponent";
import {
  valueArr,
  SlideSwitch,
  RadioWordwrap,
  heatMapColor,
  heatMapcoloArr,
  InputAddonComponent,
  MultiSelectComponent,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";

import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";

import { chinaGeoJson, provinceData } from "./../../utils/chinaMap";
import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";
const { Panel } = Collapse;
let timer = null;
let timerResize = null;
let timerSelect = null;
let currentProvince = null;
const opacityRe = /^((0(\.|(\.\d{0,1})?))|1)?$/;

const southchinasea = require("./../../image/svgFile/southchinasea.svg");

const mapBubbleColorArr = [3, 4, 5, 6, 7, 8];

const titleTooltipStyle = { marginTop: 25 };

const colorRule = {
  3: [0, 4, 7],
  4: [1, 3, 5, 7],
  5: [0, 2, 4, 6, 7],
  6: [0, 1, 3, 4, 6, 7],
  7: [0, 1, 2, 4, 5, 6, 7],
  8: [0, 1, 2, 3, 4, 5, 6, 7]
};

function getColorRule(color, rule) {
  let arr = [];
  colorRule[rule].forEach(item => {
    arr.push(color[item]);
  });
  return arr;
}
const getPercentFn = (rule = 3) => {
  let arr = [];
  let range = parseIntToFixed(100 / (rule - 1));
  for (let i = 0; i < rule; i++) {
    let value = range * i;
    arr.push(i === rule - 1 ? 100 : value);
  }
  return arr;
};

const getRangeFn = (data, rule) => {
  let range = [];
  let arr = JSON.parse(JSON.stringify(data));
  arr.sort((a, b) => a.count - b.count);
  let value = parseInt(arr.length / (rule - 1));
  for (let i = 0; i < rule; i++) {
    let index = value * i;
    let bool = i === rule - 1;
    range.push(arr[bool ? arr.length - 1 : index].count);
  }
  return range;
};

function bubbleDragMove(d) {
  d3.select(this)
    .select("circle")
    .attr("cx", d3.event.x)
    .attr("cy", d3.event.y);
  d3.select(this)
    .select("text")
    .attr("x", d3.event.x)
    .attr("y", d3.event.y + 2);
}

function labelDragMove(d) {
  d3.select(this).attr("x", d3.event.x).attr("y", d3.event.y);
}

function linearDragMove(d) {
  let currentObj = d3.select(this).node().getBBox();
  d3.select(this).attr(
    "transform",
    `translate(${d3.event.x - currentObj.width / 2 + d3.event.dx}, ${
      d3.event.y - currentObj.height / 2 + d3.event.dy
    })`
  );
}

const getElWH = selector => {
  if (d3.select(selector).empty()) return;
  return d3.select(selector).node().getBBox();
};

const createDefs = (svg, id, selector, data, colors) => {
  let defs = svg
    .append("defs")
    .append("linearGradient")
    .attr("x1", "0%")
    .attr("y1", "0%")
    .attr("x2", "0%")
    .attr("y2", "100%")
    .attr("id", id);

  defs
    .selectAll(selector)
    .data(data)
    .enter()
    .append("stop")
    .style("stop-opacity", 1)
    .style("stop-color", (d, i) => colors[i].color)
    .attr("offset", (d, i) => `${data[i]}%`);
};

const createLinear = params => {
  let linearEl = params.svg
    .append("g")
    .style("cursor", "pointer")
    .style("display", params.enable ? "block" : "none")
    .attr("class", params.type === "map" ? "map-g-linear" : "bubble-g-linear")
    .call(d3.drag().on("drag", linearDragMove).on(".drag", null));

  linearEl
    .append("text")
    .text(params.title)
    .attr("y", 15)
    .attr("fill", params.fontColor)
    .attr("font-size", params.fontSize)
    .attr("font-family", params.fontFamily);

  linearEl
    .append("rect")
    .attr("width", 20)
    .attr("height", 100)
    .attr("y", 30)
    .attr("fill-opacity", params.opacity)
    .style(
      "fill",
      `url(#${params.type === "map" ? "mapLinear" : "bubbleLinear"})`
    );

  linearEl
    .selectAll(`${params.type === "map" ? ".map-linear" : ".bubble-linear"}`)
    .data(params.data)
    .enter()
    .append("text")
    .text(d => d.name)
    .attr("x", 25)
    .attr("y", (d, i) => params.linear[i] + 30)
    .attr("dominant-baseline", "middle");
};

let zoom = d3.zoom().scaleExtent([0.5, 10]).on("zoom", zoomed);

function zoomed() {
  if (currentProvince && d3.event.sourceEvent) {
    tooltipInfo(
      currentProvince.name,
      currentProvince.count,
      d3.event.sourceEvent.pageY,
      d3.event.sourceEvent.pageX
    );
  }
  d3.selectAll(".bm-svg-zoom").attr("transform", d3.event.transform);
}

function tooltipInfo(
  province,
  value,
  top,
  left,
  el = ".pcii-bullet-tooltip",
  removeClass = "hide"
) {
  $(el)
    .removeClass(removeClass)
    .text(province + " " + value)
    .css({
      top: top + 10 + "px",
      left: left + 10 + "px"
    });
}

const bubbleDefaultSize = 20;
const bubbleTypeArr = ["2D", "3D"];

const blurObj = {
  map_opacity: 1,
  bubble_opacity: 0.6
};

const bubbleSizeType = [
  {
    name: "当前值",
    value: "value"
  },
  {
    name: "默认大小",
    value: "default"
  }
];

const mapBubbleArr = [
  {
    name: "渐变",
    value: "gradient"
  },
  {
    name: "多色",
    value: "multi"
  },
  {
    name: "单色",
    value: "single"
  }
];

export default class ProvincialBubbleMap extends Component {
  state = {
    tab: 0,
    error: "",
    update: false,
    project_id: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    zoomIn: false,
    columns: [],
    dataSource: [],
    map_data: [],
    bubble_data: [],
    map_data_color: [],
    bubble_data_color: [],
    modalVisible: false,
    scale: 0.65,

    map_linear: [],
    map_range: [],
    bubble_range: [],
    bubble_linear: [],
    mapMultiColor: discreteColorsCollection["DEF"],
    bubbleMultiColor: discreteColorsCollection["AAAS"],
    mapGradientColor: getColorRule(mapColors["Life_green"], 8),
    bubbleGradientColor: getColorRule(mapColors["Vitality_bl"], 5),

    map_opacity: 1,
    map_color_rule: 8,
    map_bubble_type: "map",
    map_pattern: "gradient",
    map_multi_color: "DEF",
    map_single_color: "#d9c8fa",
    map_sideline_color: "#999",
    map_gradient_color: "Life_green",

    bubble_type: "2D",
    bubble_opacity: 0.6,
    bubble_color_rule: 5,
    bubble_enable: true,
    bubble_size_type: "value",
    bubble_pattern: "single",
    bubble_multi_color: "AAAS",
    bubble_single_color: "#ffffff",
    bubble_gradient_color: "Vitality_bl",

    main_title: "",
    main_title_size: 14,
    main_title_font: "宋体",
    main_title_color: "#000000",

    label_size: 12,
    label_enable: false,
    label_font: "宋体",
    label_color: "#000000",

    number_size: 12,
    number_font: "Arial",
    number_enable: true,
    number_color: "#000000",

    legend_map_enable: true,
    legend_map_title_size: 12,
    legend_map_title: "地图图例",
    legend_map_title_font: "宋体",
    legend_map_title_color: "#000000",

    legend_bubble_enable: true,
    legend_bubble_title_size: 12,
    legend_bubble_title: "气泡图例",
    legend_bubble_title_font: "宋体",
    legend_bubble_title_color: "#000000"
  };

  componentDidMount() {
    this.container = document.querySelector("#pci-img-bullet");
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("ProvincialBubbleMap")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("ProvincialBubbleMap")),
          zoomIn: false
        },
        () => {
          this.bulletChart();
        }
      );
    } else {
      this.sampleFn("default");
    }
    $(window).bind("resize", this.resizeFn);
  }

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          submitState: 0,
          cloudFile: false,
          plot_file_path: this.props.args.path
        },
        () => {
          this.cloudFileFn(this.props.args.path);
        }
      );
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    clearTimeout(timerResize);
    clearTimeout(timerSelect);
    sessionStorage.removeItem("ProvincialBubbleMap");
    $(window).unbind("resize", this.resizeFn);
  }

  // 示例接口
  sampleFn = type => {
    let { mapGradientColor, bubbleGradientColor } = this.state;
    handleFetchGet(api.common_sample + "?plot_type=ProvincialBubbleMap")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path,
              ...this.dataInit(data.json.plot_data, this.state)
            };
            // obj.map_data_color = this.dataColorFn(mapGradientColor);
            // obj.bubble_data_color = this.dataColorFn(bubbleGradientColor);
          }
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.bulletChart();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };

  // 云端接口
  cloudFileFn = path => {
    handleFetchPostJson(fetch.select_pdata, {
      select_path: path
    })
      .then(({ data }) => {
        let stateObj = {};
        let disappear = {};
        if (data.code === 2000) {
          let dataObj = columnsData(data);
          stateObj = {
            submitState: 0,
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: dataObj.columns,
            dataSource: dataObj.data,
            plot_file_path: data.data_path
          };
          disappear = {
            error: "",
            uploadState: false
          };
        } else {
          stateObj = {
            uploadState: false,
            error: data.message
          };
        }
        this.setState(stateObj, () => {
          if (data.code !== 2000) return;
          timer = setTimeout(() => {
            this.setState(disappear);
          }, 3000);
        });
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 本地上传
  localUpload = (type, data) => {
    if (type === "error") {
      this.setState({
        error: data
      });
    } else {
      if (data.code === 2000) {
        const tableObj = columnsData(data);
        this.setState(
          {
            submitState: 0,
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: tableObj.columns,
            dataSource: tableObj.data,
            plot_file_path: data.file_save_path
          },
          () => {
            timer = setTimeout(() => {
              this.setState({
                error: "",
                uploadState: false
              });
            }, 3000);
          }
        );
      } else {
        this.setState({
          error: data.message
        });
      }
    }
  };

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.common_result, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              tab: 1,
              project_id: id,
              submitState: 2,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path,
              ...this.dataInit(data.plot_data.plot_data, data.param_data)
              // map_data_color: this.dataColorFn(
              //   data.param_data.mapGradientColor
              // ),
              // bubble_data_color: this.dataColorFn(
              //   data.param_data.bubbleGradientColor
              // )
            },
            () => {
              this.bulletChart();
              sessionStorage.setItem(
                "ProvincialBubbleMap",
                JSON.stringify(this.state)
              );
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 提交分析
  submitImg = () => {
    const { submitState, plot_file_path } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.common_plot, {
      data_file: plot_file_path,
      plot_name: "ProvincialBubbleMap",
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            tab: 1,
            project_id: data.project_id,
            ...this.dataInit(data.plot_data.plot_data, this.state)
          };
          message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              this.updateFn();
              this.bulletChart();
              sessionStorage.setItem(
                "ProvincialBubbleMap",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch(err => {
        this.setState({
          submitState: 0
        });
        message.error("提交失败！");
      });
  };

  // 更新
  updateFn = () => {
    const { project_id } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          sessionStorage.setItem(
            "ProvincialBubbleMap",
            JSON.stringify(this.state)
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  resizeFn = () => {
    this.setState({
      update: true,
      width: this.container.clientWidth
    });
    clearTimeout(timerResize);
    timerResize = setTimeout(() => {
      clearTimeout(timerResize);
      if (this.state.update) {
        if (!d3.select("#pci-img-bullet svg").empty()) {
          this.bulletChart();
        }
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  dataFn = (
    obj = {},
    pattern,
    singleColor,
    multiColors,
    gradientColors,
    minMaxRange
  ) => {
    if (!obj.data) return;
    let arr = [];
    let colors;
    if (pattern === "gradient") {
      colors = d3.scaleLinear().domain(minMaxRange).range(gradientColors);
    }
    obj.data.forEach((item, index) => {
      arr.push({
        ...item,
        selected: obj.fixed ? item.selected : !index,
        color:
          pattern === "single"
            ? singleColor
            : pattern === "multi"
            ? multiColors[index % multiColors.length]
            : colors(item.count)
      });
    });
    return arr;
  };

  getGradientRange = (data, rule) => {
    let range = [];
    let arr = JSON.parse(JSON.stringify(data));
    arr.sort((a, b) => {
      return a.count - b.count;
    });
    range = [];
    return range;
  };

  provinceDataFn = data => {
    let arr = [];
    provinceData.forEach((item, index) => {
      let i = data.findIndex(val => item.name.indexOf(val.name) !== -1);
      arr.push({
        ...item,
        count: i === -1 ? 0 : data[i].count
      });
    });

    return {
      map_data: JSON.parse(JSON.stringify(arr)),
      bubble_data: JSON.parse(JSON.stringify(arr))
    };
  };

  dataColorFn = (colors, data) => {
    let arr = [];
    data.forEach((item, index) => {
      let type = typeof item === "object";
      arr.push({
        color: colors[index],
        name: type ? item.name : item,
        selected: type ? item.selected : !index
      });
    });
    return arr;
  };

  getColorFn = colors => {
    let arr = [];
    colors.forEach(item => {
      arr.push(item.color);
    });
    return arr;
  };

  dataInit = (data, params = {}) => {
    let obj = {};
    let {
      map_pattern,
      mapMultiColor,
      map_color_rule,
      map_single_color,
      mapGradientColor,

      bubble_pattern,
      bubbleMultiColor,
      bubble_color_rule,
      bubble_single_color,
      bubbleGradientColor
    } = params;
    let provinceObj = this.provinceDataFn(data);

    obj = {
      ...provinceObj,
      map_linear: getPercentFn(map_color_rule),
      bubble_linear: getPercentFn(bubble_color_rule),
      map_range: getRangeFn(provinceObj.map_data, map_color_rule),
      bubble_range: getRangeFn(provinceObj.bubble_data, bubble_color_rule)
    };

    obj.map_data_color = this.dataColorFn(mapGradientColor, obj.map_range);
    obj.bubble_data_color = this.dataColorFn(
      bubbleGradientColor,
      obj.bubble_range
    );

    obj.map_data = this.dataFn(
      { data: provinceObj.map_data },
      map_pattern,
      map_single_color,
      mapMultiColor,
      mapGradientColor,
      obj.map_range
    );
    obj.bubble_data = this.dataFn(
      { data: provinceObj.bubble_data },
      bubble_pattern,
      bubble_single_color,
      bubbleMultiColor,
      bubbleGradientColor,
      obj.bubble_range
    );
    return obj;
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 文件上传选择
  fileTab = index => {
    if (index === 2) {
      this.setState({
        cloudFile: true
      });
      this.props.args.cloudFile(1);
    } else if (index === 3) {
      this.sampleFn("default");
    }
  };

  // 选择类
  selectChange = (value, name, type) => {
    let obj = {};
    let {
      map_data,
      bubble_data,
      map_single_color,
      bubble_single_color,
      mapMultiColor,
      bubbleMultiColor,
      mapGradientColor,
      bubbleGradientColor,
      maxValue,
      minValue,
      map_range,
      bubble_range,
      map_data_color,
      bubble_data_color,
      map_pattern,
      bubble_pattern,
      map_color_rule,
      bubble_color_rule,
      map_gradient_color,
      bubble_gradient_color
    } = this.state;
    if (name === "map_pattern" || name === "bubble_pattern") {
      obj[name === "map_pattern" ? "map_data" : "bubble_data"] = this.dataFn(
        {
          data: name === "map_pattern" ? map_data : bubble_data,
          fixed: true
        },
        value,
        name === "map_pattern" ? map_single_color : bubble_single_color,
        name === "map_pattern" ? mapMultiColor : bubbleMultiColor,
        name === "map_pattern" ? mapGradientColor : bubbleGradientColor,
        name === "map_pattern" ? map_range : bubble_range
      );
    } else if (name === "map_multi_color" || name === "bubble_multi_color") {
      obj[name === "map_multi_color" ? "map_data" : "bubble_data"] =
        this.dataFn(
          {
            data: name === "map_multi_color" ? map_data : bubble_data
          },
          name === "map_multi_color" ? map_pattern : bubble_pattern,
          name === "map_multi_color" ? map_single_color : bubble_single_color,
          discreteColorsCollection[value],
          name === "map_multi_color" ? mapGradientColor : bubbleGradientColor,
          name === "map_multi_color" ? map_range : bubble_range
        );
      obj[name === "map_multi_color" ? "mapMultiColor" : "bubbleMultiColor"] =
        discreteColorsCollection[value];
    } else if (
      name === "map_gradient_color" ||
      name === "bubble_gradient_color"
    ) {
      let dataColors = getColorRule(
        mapColors[value],
        name === "map_gradient_color" ? map_color_rule : bubble_color_rule
      );
      obj[name === "map_gradient_color" ? "map_data" : "bubble_data"] =
        this.dataFn(
          {
            data: name === "map_gradient_color" ? map_data : bubble_data
          },
          name === "map_gradient_color" ? map_pattern : bubble_pattern,
          name === "map_gradient_color"
            ? map_single_color
            : bubble_single_color,
          name === "map_gradient_color" ? mapMultiColor : bubbleMultiColor,
          dataColors,
          name === "map_gradient_color" ? map_range : bubble_range
        );

      obj[
        name === "map_gradient_color"
          ? "mapGradientColor"
          : "bubbleGradientColor"
      ] = dataColors;
      obj[
        name === "map_gradient_color" ? "map_data_color" : "bubble_data_color"
      ] = this.dataColorFn(
        dataColors,
        name === "map_gradient_color" ? map_range : bubble_range
      );
    } else if (name === "map_color_rule" || name === "bubble_color_rule") {
      let range = getRangeFn(
        name === "map_color_rule" ? map_data : bubble_data,
        value
      );
      let colorName =
        name === "map_color_rule" ? map_gradient_color : bubble_gradient_color;
      let colorArr = getColorRule(mapColors[colorName], value);
      obj = {
        [name === "map_color_rule" ? "map_range" : "bubble_range"]: range,
        [name === "map_color_rule" ? "map_linear" : "bubble_linear"]:
          getPercentFn(value),
        [name === "map_color_rule"
          ? "mapGradientColor"
          : "bubbleGradientColor"]: colorArr,
        [name === "map_color_rule" ? "map_data_color" : "bubble_data_color"]:
          this.dataColorFn(colorArr, range)
      };
      obj[name === "map_color_rule" ? "map_data" : "bubble_data"] = this.dataFn(
        {
          data: name === "map_color_rule" ? map_data : bubble_data,
          fixed: true
        },
        name === "map_color_rule" ? map_pattern : bubble_pattern,
        name === "map_color_rule" ? map_single_color : bubble_single_color,
        name === "map_color_rule" ? mapMultiColor : bubbleMultiColor,
        colorArr,
        range
      );
    }

    this.setState(
      {
        ...obj,
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
          this.bulletChart();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
  };

  inputChange = (value, name) => {
    if (!opacityRe.test(value)) return;
    this.setState(
      {
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
          this.bulletChart();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
  };

  inputBlur = (value, type) => {
    if (!this.state[type]) {
      this.setState(
        {
          [type]: blurObj[type]
        },
        () => {
          this.updateFn();
          this.bulletChart();
        }
      );
    }
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-map-color",
          "chartSet",
          "map_single_color"
        );
        this.bindColpickMethods(
          "#chartSet-bubble-color",
          "chartSet",
          "bubble_single_color"
        );
        this.bindColpickMethods(
          "#chartSet-map-sideline-color",
          "chartSet",
          "map_sideline_color"
        );
      });
    }
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#themeSet-title-color",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#labelSet-label-color",
          "labelSet",
          "label_color"
        );
      });
    }
    if (key.includes("numberSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#numberSet-label-color",
          "numberSet",
          "number_color"
        );
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#legendSet-map-title-color",
          "legendSet",
          "legend_map_title_color"
        );
        this.bindColpickMethods(
          "#legendSet-bubble-title-color",
          "legendSet",
          "legend_bubble_title_color"
        );
      });
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        let stateObj = {};
        if (name === "map_single_color" || name === "bubble_single_color") {
          let data = name === "map_single_color" ? "map_data" : "bubble_data";
          stateObj[data] = this.dataFn(
            { data: obj[data], fixed: true },
            name === "map_single_color"
              ? this.state.map_pattern
              : this.state.bubble_pattern,
            "#" + hex
          );
        }
        this.setState(
          {
            ...stateObj,
            [name]: "#" + hex
          },
          () => {
            this.updateFn();
            this.bulletChart();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  // 绘图放大
  zoomInFn = () => {
    let { zoomIn } = this.state;
    this.setState(
      {
        zoomIn: !zoomIn,
        scale: zoomIn ? 0.65 : 0.45
      },
      () => {
        this.bulletChart();
      }
    );
  };

  // 下载
  downloadButton = type => {
    const { map_data } = this.state;
    if (!map_data.length) return;
    let svg = document.querySelector("#pci-img-bullet svg");
    downloadImg(
      svg,
      "省级气泡地图",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  customColorChange = value => {
    this.setState({
      modalVisible: true,
      map_bubble_type: value
    });
  };

  selectColorCallback = (type, colors, color_name) => {
    let obj = {};
    let {
      map_bubble_type,
      map_pattern,
      bubble_pattern,
      map_data,
      bubble_data,
      maxValue,
      minValue,
      map_range,
      bubble_range,

      map_single_color,
      map_multi_color,
      mapMultiColor,
      mapGradientColor,

      bubble_single_color,
      bubble_multi_color,
      bubbleMultiColor,
      bubbleGradientColor
    } = this.state;
    if (type === "ok") {
      if (map_bubble_type === "map") {
        obj = {
          [map_pattern === "multi" ? "map_data" : "map_data_color"]: colors,
          [map_pattern === "multi" ? "map_multi_color" : "map_gradient_color"]:
            color_name,
          [map_pattern === "multi" ? "mapMultiColor" : "mapGradientColor"]:
            this.getColorFn(colors)
        };
        if (map_pattern === "gradient") {
          obj.map_data = this.dataFn(
            { data: map_data, fixed: true },
            "gradient",
            map_single_color,
            map_pattern === "multi" ? obj.mapMultiColor : mapMultiColor,
            map_pattern === "multi" ? mapGradientColor : obj.mapGradientColor,
            map_range
          );
        }
      } else {
        obj = {
          [bubble_pattern === "multi" ? "bubble_data" : "bubble_data_color"]:
            colors,
          [bubble_pattern === "multi"
            ? "bubble_multi_color"
            : "bubble_gradient_color"]: color_name,
          [bubble_pattern === "multi"
            ? "bubbleMultiColor"
            : "bubbleGradientColor"]: this.getColorFn(colors)
        };
        if (bubble_pattern === "gradient") {
          obj.bubble_data = this.dataFn(
            { data: bubble_data, fixed: true },
            "gradient",
            bubble_single_color,
            bubble_pattern === "multi"
              ? obj.bubbleMultiColor
              : bubbleMultiColor,
            bubble_pattern === "multi"
              ? bubbleGradientColor
              : obj.bubbleGradientColor,
            bubble_range
          );
        }
      }
    }
    this.setState(
      {
        ...obj,
        modalVisible: false
      },
      () => {
        if (type === "ok") {
          this.updateFn();
          this.bulletChart();
        }
      }
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      zoomIn,
      update,
      columns,
      maxValue,
      minValue,
      map_data,
      cloudFile,
      submitTxt,
      project_id,
      dataSource,
      bubble_data,
      submitState,
      modalVisible,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,
      map_data_color,
      bubble_data_color,

      ...other
    } = this.state;
    return {
      ...other
    };
  };

  // 绘图方法
  bulletChart = () => {
    let {
      scale,
      map_data,
      bubble_data,

      map_linear,
      map_pattern,
      map_multi_color,
      map_single_color,
      map_gradient_color,

      map_data_color,
      bubble_data_color,
      map_opacity,
      bubble_type,
      bubble_linear,
      bubble_enable,
      bubble_opacity,
      bubble_pattern,
      bubble_size_type,
      bubble_multi_color,
      map_sideline_color,
      bubble_single_color,
      bubble_gradient_color,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      label_font,
      label_size,
      label_color,
      label_enable,

      number_font,
      number_size,
      number_color,
      number_enable,

      legend_map_title,
      legend_map_enable,
      legend_map_title_size,
      legend_map_title_font,
      legend_map_title_color,

      legend_bubble_title,
      legend_bubble_enable,
      legend_bubble_title_size,
      legend_bubble_title_font,
      legend_bubble_title_color
    } = this.state;
    if (!map_data.length) return;
    let svg;
    let width = this.container.offsetWidth;
    let height = this.container.offsetHeight;
    let bubbleType = bubble_type === "2D" ? true : false;
    let titleH = getSvgElBox(main_title_size, main_title);
    let titleSpace = main_title ? titleH.height + 10 : 0;
    let projection = d3
      .geoMercator()
      .center([104, 37])
      .scale(width * scale)
      .translate([width / 2, height / 2]);

    let path = d3.geoPath().projection(projection);

    if (!d3.select(".bubble-map-svg").empty()) {
      d3.select(".bubble-map-svg").remove();
    }

    svg = d3
      .select("#pci-img-bullet")
      .append("svg")
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("class", "bubble-map-svg");

    if (!bubbleType) {
      if (bubble_pattern === "single") {
        let defs = svg
          .append("defs")
          .append("radialGradient")
          .attr("id", "bubble-radial-gradient")
          .attr("cx", "50%")
          .attr("cy", "50%")
          .attr("r", "50%")
          .attr("fx", "50%")
          .attr("fy", "50%");

        defs
          .append("stop")
          .attr("offset", "0")
          .style("stop-color", bubble_single_color)
          .style("stop-opacity", "0");
        defs
          .append("stop")
          .attr("offset", "1")
          .style("stop-color", bubble_single_color)
          .style("stop-opacity", "1");
      } else {
        let defs = svg
          .append("g")
          .selectAll("defs")
          .data(bubble_data)
          .enter()
          .append("defs")
          .append("radialGradient")
          .attr("id", (d, i) => d.name)
          .attr("cx", "50%")
          .attr("cy", "50%")
          .attr("r", "50%")
          .attr("fx", "50%")
          .attr("fy", "50%");

        defs
          .append("stop")
          .attr("offset", "0")
          .style("stop-color", d => d.color)
          .style("stop-opacity", "0");
        defs
          .append("stop")
          .attr("offset", "1")
          .style("stop-color", d => d.color)
          .style("stop-opacity", "1");
      }
    }

    if (map_pattern === "gradient") {
      createDefs(
        svg,
        "mapLinear",
        ".map-linear-stop",
        map_linear,
        map_data_color
      );
      createDefs(
        svg,
        "bubbleLinear",
        ".bubble-linear-stop",
        bubble_linear,
        bubble_data_color
      );
    }
    if (bubble_pattern === "gradient") {
      createDefs(
        svg,
        "bubbleLinear",
        ".bubble-linear-stop",
        bubble_linear,
        bubble_data_color
      );
    }

    if (main_title) {
      svg
        .append("g")
        .attr("class", "bm-svg-zoom")
        .append("text")
        .text(main_title)
        .style("cursor", "pointer")
        .attr("text-anchor", "middle")
        .attr("fill", main_title_color)
        .attr("font-size", main_title_size)
        .attr("font-family", main_title_font)
        .attr("x", width / 2)
        .attr("y", titleH.height + 40)
        .call(d3.drag().on("drag", labelDragMove).on(".drag", null));
    }

    svg
      .append("g")
      .attr("class", "bm-svg-zoom bm-svg-map")
      .selectAll("path")
      .data(chinaGeoJson.features)
      .enter()
      .append("path")
      .attr("d", path)
      .style("fill-opacity", map_opacity)
      .style("fill", (d, i) => map_data[i].color)
      .style("stroke", map_sideline_color)
      .on("mousemove", function (d, i) {
        tooltipInfo(
          map_data[i].name,
          map_data[i].count,
          d3.event.pageY,
          d3.event.pageX
        );
        d3.select(this).style("fill-opacity", map_opacity == 0.5 ? 0.7 : 0.5);
        currentProvince = map_data[i];
      })
      .on("mouseout", function (d, i) {
        currentProvince = null;
        $(".pcii-bullet-tooltip").addClass("hide");
        d3.select(this).style(
          "fill-opacity",
          map_opacity
          // map_pattern === "single" ? map_opacity : 1
        );
      });

    let bubble = svg
      .append("g")
      .attr("class", "bm-svg-zoom")
      .style("cursor", "pointer")
      .selectAll(".circle-text")
      .data(bubble_data)
      .enter()
      .append("g")
      .on("mousemove", function (d, i) {
        currentProvince = d;
        tooltipInfo(d.name, d.count, d3.event.pageY, d3.event.pageX);
      })
      .on("mouseout", function () {
        currentProvince = null;
        $(".pcii-bullet-tooltip").addClass("hide");
      })
      .call(d3.drag().on("drag", bubbleDragMove).on(".drag", null));

    bubble
      .append("circle")
      .style("display", `${bubble_enable ? "block" : " none"}`)
      .attr("cx", d => projection([d.long, d.lat])[0])
      .attr("cy", d => projection([d.long, d.lat])[1])
      .attr(
        "r",
        d =>
          Math.sqrt(
            bubble_size_type === "default" ? bubbleDefaultSize : d.count
          ) * 3
      )
      .attr("stroke-width", bubbleType ? 1 : 0)
      .attr("fill-opacity", bubble_opacity)
      .attr("stroke", d => d.color)
      .style("fill", (d, i) => {
        return bubbleType
          ? d.color
          : bubble_pattern === "single"
          ? "url(#bubble-radial-gradient)"
          : `url(#${d.name})`;
      });

    bubble
      .append("text")
      .style("display", `${number_enable ? "block" : " none"}`)
      .text(d => d.count || "")
      .attr("x", d => projection([d.long, d.lat])[0])
      .attr("y", d => projection([d.long, d.lat])[1] + 2)
      .attr("fill", number_color)
      .attr("text-anchor", "middle")
      .attr("font-size", number_size)
      .attr("font-family", number_font)
      .attr("dominant-baseline", "middle");

    svg
      .append("g")
      .attr("class", "bm-svg-zoom")
      .style("display", `${label_enable ? "block" : " none"}`)
      .selectAll("text")
      .data(bubble_data)
      .enter()
      .append("text")
      .text(d => d.name)
      .attr("x", d => projection([d.long, d.lat])[0])
      .attr("y", d => {
        let y;
        let n = d.count ? getSvgElBox(number_size, "00").height : 0;
        let l = getSvgElBox(label_size, "安徽").height;
        let r =
          Math.sqrt(
            bubble_size_type === "default" ? bubbleDefaultSize : d.count
          ) * 3;
        y =
          !bubble_enable && !number_enable
            ? 0
            : bubble_enable && number_enable
            ? r
              ? r + l / 2
              : n
            : bubble_enable
            ? r
              ? r + l / 2
              : 0
            : number_enable
            ? n
            : 0;
        return projection([d.long, d.lat])[1] + y;
      })
      .attr("fill", label_color)
      .style("cursor", "pointer")
      .attr("font-size", label_size)
      .attr("text-anchor", "middle")
      .attr("font-family", label_font)
      .attr("dominant-baseline", "middle")
      .call(d3.drag().on("drag", labelDragMove).on(".drag", null));

    let southSeaLocation = projection([map_data[31].long, map_data[31].lat]);
    let southSea = svg.append("g").attr("class", "bm-svg-zoom");
    d3.xml(southchinasea).then(function (_svg) {
      southSea.node().append(_svg.getElementsByTagName("g")[0]);
      d3.select("#southsea")
        .style("fill", "#ccc")
        .style("stroke", "#666")
        .style("stroke-width", "1px")
        .attr(
          "transform",
          `translate(${southSeaLocation[0] + 20}, ${
            southSeaLocation[1] + 20
          }) scale(0.7)`
        )
        .selectAll("path")
        .attr("fill-opacity", map_opacity);
      d3.selectAll(".figule_hainan").attr("fill", map_data[20].color);
      d3.selectAll(".figule_taiwan").attr("fill", map_data[31].color);
      d3.selectAll(".figule_guangdong").attr("fill", map_data[18].color);
    });

    if (map_pattern === "gradient" || bubble_pattern === "gradient") {
      if (map_pattern === "gradient") {
        createLinear({
          svg,
          type: "map",
          data: map_data_color,
          linear: map_linear,
          opacity: map_opacity,
          title: legend_map_title,
          enable: legend_map_enable,
          fontSize: legend_map_title_size,
          fontFamily: legend_map_title_font,
          fontColor: legend_map_title_color
        });
      }
      if (bubble_pattern === "gradient") {
        createLinear({
          svg,
          type: "bubble",
          data: bubble_data_color,
          linear: bubble_linear,
          opacity: bubble_opacity,
          title: legend_bubble_title,
          enable: legend_bubble_enable,
          fontSize: legend_bubble_title_size,
          fontFamily: legend_bubble_title_font,
          fontColor: legend_bubble_title_color
        });
      }
      const map = d3.select(".bm-svg-map").node().getBBox();
      const current = getElWH(
        `.${map_pattern === "gradient" ? "map" : "bubble"}-g-linear`
      );

      let left = (this.container.offsetWidth - map.width) / 2;
      let top = (this.container.offsetHeight - map.height) / 2;
      let tX = left > current.width + 5 ? left - current.width - 5 : 5;
      let tY = this.container.offsetHeight - top - current.height;

      if (map_pattern === "gradient") {
        d3.select(".map-g-linear").attr(
          "transform",
          `translate(${tX},
            ${
              bubble_pattern === "gradient"
                ? tY - getElWH(".bubble-g-linear").height - 10
                : tY
            }
          )`
        );
      }

      if (bubble_pattern === "gradient") {
        d3.select(".bubble-g-linear").attr(
          "transform",
          `translate(${tX},
            ${tY}
          )`
        );
      }
    }
    svg.call(zoom);
    //直接缩放
    svg.call(zoom.transform, d3.zoomIdentity.translate(0, 0));
    //多少时间内完成缩放
    svg
      .transition()
      .duration(1000)
      .call(zoom.transform, d3.zoomIdentity.translate(0, 0));
  };

  render() {
    const {
      tab,
      error,
      submitTxt,
      sample_path,
      uploadState,
      submitState,
      isFontweight,
      plot_file_path,

      zoomIn,
      columns,
      dataSource,
      map_data,
      bubble_data,
      map_data_color,
      bubble_data_color,

      map_bubble_type,

      map_pattern,
      map_opacity,
      map_color_rule,
      map_multi_color,
      map_single_color,
      map_gradient_color,

      bubble_type,
      bubble_enable,
      bubble_opacity,
      bubble_pattern,
      bubble_size_type,
      bubble_color_rule,
      map_sideline_color,
      bubble_multi_color,
      bubble_single_color,
      bubble_gradient_color,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      label_font,
      label_size,
      label_color,
      label_enable,

      number_font,
      number_size,
      number_color,
      number_enable,

      legend_map_title,
      legend_map_enable,
      legend_map_title_size,
      legend_map_title_font,
      legend_map_title_color,

      legend_bubble_title,
      legend_bubble_enable,
      legend_bubble_title_size,
      legend_bubble_title_font,
      legend_bubble_title_color,

      modalVisible
    } = this.state;
    return (
      <div className="plot">
        <div className="bullet-container-tooltip hide">
          <div className="bc-tooltip-target">
            <span className="bct-target-name"></span>
            <span className="bct-target-value"></span>
          </div>
          <div className="bc-tooltip-real">
            <span className="bct-real-name"></span>
            <span className="bct-real-value"></span>
          </div>
        </div>
        <div className="plot-content">
          <ColorModalOtherComponent
            color_name={
              map_bubble_type === "map"
                ? map_pattern === "multi"
                  ? map_multi_color
                  : map_gradient_color
                : bubble_pattern === "multi"
                ? bubble_multi_color
                : bubble_gradient_color
            }
            modalVisible={modalVisible}
            category_color={
              map_bubble_type === "map"
                ? map_pattern === "multi"
                  ? map_data
                  : map_data_color
                : bubble_pattern === "multi"
                ? bubble_data
                : bubble_data_color
            }
            colorIconArr={
              map_bubble_type === "map"
                ? map_pattern === "multi"
                  ? discreteColorsArr
                  : mapColorsIcon
                : bubble_pattern === "multi"
                ? discreteColorsArr
                : mapColorsIcon
            }
            colorValueObj={
              map_bubble_type === "map"
                ? map_pattern === "multi"
                  ? discreteColorsCollection
                  : mapColors
                : bubble_pattern === "multi"
                ? discreteColorsCollection
                : mapColors
            }
            selectColorCallback={this.selectColorCallback}
          />
          <ZoomOutComponent zoomOut={zoomIn} zoomOutFn={this.zoomInFn} />
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="省级气泡地图"
              helpTitle="查看帮助"
              downloadState={true}
              zoomIn={this.zoomInFn}
              fullscreenState={true}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div
              style={{ display: "flex", alignItems: "center" }}
              className="pc-item1-img"
            >
              <div
                id="pci-img-bullet"
                className={`pci-img-bullet ${
                  zoomIn ? " pci-img-svg--zoom" : ""
                }`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  minWidth: 500,
                  minHeight: 300,
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  background: "#fff"
                }}
              ></div>
            </div>
            <div
              className="pcii-bullet-tooltip hide"
              style={{
                position: "fixed",
                padding: "4px 6px",
                borderRadius: 4,
                color: "#fff",
                background: "rgba(0, 0, 0, 0.5)"
              }}
            ></div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            <PureFileUploadComponent
              tab={tab}
              error={error}
              fileTab={this.fileTab}
              uploadState={uploadState}
              sample_path={sample_path}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
            />

            <TableSubmitComponent
              tab={tab}
              columns={columns}
              textareaHide={true}
              tooltipVisible={true}
              submitTxt={submitTxt}
              dataSource={dataSource}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              submitState={submitState}
              onCancelBtn={false}
              tooltipStyle={{
                marginBottom: 10
              }}
              tableBoxStyle={{
                marginTop: 0
              }}
              tooltipTxt="下框仅展示部分上传数据"
            />

            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={key => this.collapseChange(key)}
              >
                <Panel
                  key="chartSet"
                  header={
                    <TooltipComponent content="图表设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <div
                    style={{
                      marginLeft: 25,
                      marginBottom: 15,
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)"
                    }}
                  >
                    地图
                  </div>
                  <RadioWordwrap
                    value={map_pattern}
                    labelName="颜色模式"
                    radioArr={mapBubbleArr}
                    radioStyle={{
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value =>
                      this.selectChange(value, "map_pattern")
                    }
                  />
                  <CustomColorComponent
                    colorBg={map_single_color}
                    labelName="图表颜色"
                    colorClass="chartSet-map-color"
                    customColorStyle={{
                      display: map_pattern === "single" ? "flex" : "none",
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  <SelectComponent
                    labelName="颜色范围"
                    value={map_color_rule}
                    selectArr={mapBubbleColorArr}
                    selectChange={value =>
                      this.selectChange(value, "map_color_rule")
                    }
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      display: map_pattern === "gradient" ? "flex" : "none",
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      marginRight: 37
                    }}
                  />
                  <ChartColorsComponent
                    labelName="图表颜色"
                    customColor={true}
                    selectValue={
                      map_pattern === "multi"
                        ? map_multi_color
                        : map_gradient_color
                    }
                    colorArrIcon={
                      map_pattern === "multi"
                        ? discreteColorsArr
                        : mapColorsIcon
                    }
                    selectChange={value =>
                      this.selectChange(
                        value,
                        map_pattern === "multi"
                          ? "map_multi_color"
                          : "map_gradient_color"
                      )
                    }
                    customColorChange={() => this.customColorChange("map")}
                    selectStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    chartColorsBox={{
                      display: map_pattern === "single" ? "none" : "flex",
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={Number(map_opacity)}
                    sliderChange={value =>
                      this.selectChange(value, "map_opacity", "slider")
                    }
                    inputValue={map_opacity.toString()}
                    inputBlur={e =>
                      this.inputBlur(e.target.value, "map_opacity")
                    }
                    inputChange={e =>
                      this.inputChange(e.target.value, "map_opacity", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 7
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 210
                    }}
                    inputWrapStyle={{
                      width: 210
                    }}
                  />
                  <CustomColorComponent
                    colorBg={map_sideline_color}
                    labelName="边线颜色"
                    colorClass="chartSet-map-sideline-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  <div
                    style={{
                      marginLeft: 25,
                      marginTop: 15,
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)"
                    }}
                  >
                    气泡
                  </div>
                  <SingleCheckbox
                    labelName="气泡"
                    checkedName="显示"
                    checked={bubble_enable}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    singleBoxStyle={{
                      marginTop: 25,
                      marginBottom: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "bubble_enable")
                    }
                  />
                  <RadioWordwrap
                    value={bubble_type}
                    labelName="气泡类型"
                    radioArr={bubbleTypeArr}
                    radioStyle={{
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value =>
                      this.selectChange(value, "bubble_type")
                    }
                  />
                  <RadioWordwrap
                    value={bubble_size_type}
                    labelName="气泡大小"
                    radioArr={bubbleSizeType}
                    radioStyle={{
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value =>
                      this.selectChange(value, "bubble_size_type")
                    }
                  />
                  <RadioWordwrap
                    value={bubble_pattern}
                    labelName="颜色模式"
                    radioArr={mapBubbleArr}
                    radioStyle={{
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value =>
                      this.selectChange(value, "bubble_pattern")
                    }
                  />
                  <SelectComponent
                    labelName="颜色范围"
                    value={bubble_color_rule}
                    selectArr={mapBubbleColorArr}
                    selectChange={value =>
                      this.selectChange(value, "bubble_color_rule")
                    }
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      display: bubble_pattern === "gradient" ? "flex" : "none",
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      marginRight: 37
                    }}
                  />
                  <CustomColorComponent
                    colorBg={bubble_single_color}
                    labelName="汽包颜色"
                    colorClass="chartSet-bubble-color"
                    customColorStyle={{
                      display: bubble_pattern === "single" ? "flex" : "none",
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  <ChartColorsComponent
                    labelName="汽包颜色"
                    customColor={true}
                    selectValue={
                      bubble_pattern === "multi"
                        ? bubble_multi_color
                        : bubble_gradient_color
                    }
                    colorArrIcon={
                      bubble_pattern === "multi"
                        ? discreteColorsArr
                        : mapColorsIcon
                    }
                    selectChange={value =>
                      this.selectChange(
                        value,
                        bubble_pattern === "multi"
                          ? "bubble_multi_color"
                          : "bubble_gradient_color"
                      )
                    }
                    customColorChange={() => this.customColorChange("bubble")}
                    selectStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    chartColorsBox={{
                      display: bubble_pattern === "single" ? "none" : "flex",
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={Number(bubble_opacity)}
                    sliderChange={value =>
                      this.selectChange(value, "bubble_opacity", "slider")
                    }
                    inputValue={bubble_opacity.toString()}
                    inputBlur={e =>
                      this.inputBlur(e.target.value, "bubble_opacity")
                    }
                    inputChange={e =>
                      this.inputChange(
                        e.target.value,
                        "bubble_opacity",
                        "input"
                      )
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 7
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 210
                    }}
                    inputWrapStyle={{
                      width: 210
                    }}
                  />
                </Panel>
                <Panel
                  key="themeSet"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    inputValue={main_title}
                    colorBg={main_title_color}
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    colorClass="themeSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "main_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "themeSet");
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  key="labelSet"
                  header={
                    <TooltipComponent content="标签设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <SingleCheckbox
                    labelName="标签"
                    checkedName="显示"
                    checked={label_enable}
                    labelNameStyle={{
                      width: 100,
                      marginRight: 5
                    }}
                    singleBoxStyle={{
                      marginBottom: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "label_enable")
                    }
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={label_color}
                    sizeValue={label_size}
                    familyArr={familyStaticArr}
                    familyValue={label_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="labelSet-label-color"
                    selectChange={(value, type) => {
                      let font = type === "size" ? "label_size" : "label_font";
                      this.selectChange(value, font, "labelSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                  />
                </Panel>
                <Panel
                  key="numberSet"
                  header={
                    <TooltipComponent content="数值设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <SingleCheckbox
                    labelName="数值"
                    checkedName="显示"
                    checked={number_enable}
                    labelNameStyle={{
                      width: 100,
                      marginRight: 5
                    }}
                    singleBoxStyle={{
                      marginBottom: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "number_enable")
                    }
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={number_color}
                    sizeValue={number_size}
                    familyValue={number_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorClass="numberSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "number_size" : "number_font";
                      this.selectChange(value, font, "numberSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <TitleTooltipFnComponent
                    title="地图"
                    tooltip="仅在渐变下有效"
                  />
                  <SingleCheckbox
                    labelName="图例"
                    checkedName="显示"
                    checked={legend_map_enable}
                    disabled={map_pattern !== "gradient"}
                    labelNameStyle={{
                      width: 100,
                      marginRight: 5
                    }}
                    singleBoxStyle={{
                      marginBottom: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "legend_map_enable")
                    }
                  />
                  <ThemeSetComponent
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    inputValue={legend_map_title}
                    colorBg={legend_map_title_color}
                    sizeValue={legend_map_title_size}
                    familyValue={legend_map_title_font}
                    colorClass="legendSet-map-title-color"
                    inputDisabled={map_pattern !== "gradient"}
                    selectDisabled={map_pattern !== "gradient"}
                    colorDisabled={map_pattern !== "gradient"}
                    inputChange={e =>
                      this.selectChange(e.target.value, "legend_map_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_map_title_size"
                          : "legend_map_title_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  <TitleTooltipFnComponent
                    title="汽包"
                    tooltip="仅在渐变下有效"
                    titleTooltipStyle={titleTooltipStyle}
                  />
                  <SingleCheckbox
                    labelName="图例"
                    checkedName="显示"
                    checked={legend_bubble_enable}
                    disabled={bubble_pattern !== "gradient"}
                    labelNameStyle={{
                      width: 100,
                      marginRight: 5
                    }}
                    singleBoxStyle={{
                      marginBottom: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(
                        e.target.checked,
                        "legend_bubble_enable"
                      )
                    }
                  />
                  <ThemeSetComponent
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    inputValue={legend_bubble_title}
                    colorBg={legend_bubble_title_color}
                    sizeValue={legend_bubble_title_size}
                    familyValue={legend_bubble_title_font}
                    colorClass="legendSet-bubble-title-color"
                    inputDisabled={bubble_pattern !== "gradient"}
                    selectDisabled={bubble_pattern !== "gradient"}
                    colorDisabled={bubble_pattern !== "gradient"}
                    inputChange={e =>
                      this.selectChange(e.target.value, "legend_bubble_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_bubble_title_size"
                          : "legend_bubble_title_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
