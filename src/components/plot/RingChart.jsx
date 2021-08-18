import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";

import $ from "jquery";
import * as d3 from "d3";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  storageFn,
  columnsData,
  downloadImg,
  familyStaticArr,
  fontSizeStaticArr
} from "../../utils/utils";
import {
  TableModal,
  NodeSizeInput,
  SelectComponent,
  TooltipComponent,
  ZoomOutComponent,
  ThemeSetComponent,
  CloudTitleComponent,
  ChartTypeComponent,
  FileUploadComponent,
  CustomColorComponent,
  SelectInputComponent,
  TableSubmitComponent,
  ChartColorsComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  PureFileUploadComponent,
  discreteColorsCollection,
  DiscreteGradientComponent,
  MultiCheckedIconComponent
} from "../common/plotCommon/PlotComponent";
import {
  valueArr,
  SlideSwitch,
  RadioWordwrap,
  InputAddonComponent,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";

import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";

import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";
const { Panel } = Collapse;

let timer = null;
let timerResize = null;
let timerInput = null;
const percentRe = /^((0(\.|(\.\d{0,2})?))|1)?$/;

const ringFormat = ".2s";
const nodeStyleObj = {
  0: "circle",
  1: "square",
  2: "arc"
};
const stickyNodeArr = [
  {
    name: "紧凑",
    value: true
  },
  {
    name: "稀疏",
    value: false
  }
];
const lineLink = [
  {
    name: "添加",
    value: true
  },
  {
    name: "不添加",
    value: false
  }
];
const reverseZero = [
  {
    name: "是",
    value: true
  },
  {
    name: "否",
    value: false
  }
];
const sortArr = [
  {
    name: "升序",
    value: "asc"
  },
  {
    name: "降序",
    value: "desc"
  }
];
const legendLocation = [
  {
    name: "圆内",
    value: "center"
  },
  {
    name: "圆外",
    value: "outside"
  }
];
function seq(start, length) {
  return Array.from({ length: length }).map((d, i) => start + i);
}
function getElBox(fontSize, text) {
  var text;
  try {
    text = d3
      .select("body")
      .append("svg")
      .attr("class", "get-fontsize-wh")
      .append("text")
      .attr("font-size", fontSize)
      .text(text || "M");
    return text.node().getBBox();
  } finally {
    if (text) d3.select(".get-fontsize-wh").remove();
  }
}
let uniqueId = new String(Date.now() * Math.random()).replace(".", "");
export default class RingChart extends Component {
  state = {
    tab: 0,
    error: "",
    zoomIn: false,
    update: false,
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    uploadState: false,
    plot_file_path: "",
    isFontweight: false,
    submitTxt: "提交绘图",
    project_id: "",

    keys: [],
    columns: [],
    plot_data: [],
    dataSource: [],

    width: 0,
    outer: 0,
    height: 0,
    inner: 50,
    name: "name",
    isArc: false,
    isSeq: false,

    palette: [],
    percent: 0.64,
    showLine: false,
    stickyNode: true,
    nodeStyle: "circle",
    nodeStyleArr: [
      {
        type: "circle",
        checked: true,
        title: "圆形图",
        icon: "icon-torus",
        iconActive: "icon-g_torus"
      },
      {
        type: "square",
        checked: false,
        title: "正方形图",
        icon: "icon-g_square_circle",
        iconActive: "icon-square_circle"
      },
      {
        type: "arc",
        checked: false,
        title: "圆弧图",
        icon: "icon-g_arc",
        iconActive: "icon-arc"
      }
    ],
    nodeColor: "second_color",

    sort: "desc",
    reverse: false,
    showZero: false,

    legend_text_size: 13,
    legend_text_font: "Arial",
    legend_text_color: "#666666",
    legend_text_location: "center",

    tick_fontSize: 13,
    tick_color: "#666666",

    fixedNodeRadius: 0,
    chartType: "rankmap",
    clickAction: "highlight"

    // qtr: 1,
    // enabled: true,
  };

  _min = 0;
  _max = 0;
  max = 0;
  node = 0;
  _ranks = null;
  _chartData = null;
  _sortedKeys = null;

  _g = null;
  _dots = null;
  _lines = null;
  _yTicks = null;
  _legendBox = null;
  _legendItems = null;

  _y = null;
  _xl = null;
  _xb = null;
  _color = null;
  _focus = null;
  _bandwidth = { x: 0, y: 0 };

  componentDidMount() {
    this.container = document.querySelector(".pci-img-svg");
    this.maxContainer = document.querySelector(".pc-item1-img");
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
    } else if (sessionStorage.getItem("ringChart")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("ringChart"))
        },
        () => {
          this.setState(
            {
              ...this._stateParams()
            },
            () => {
              this._render();
            }
          );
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
    clearTimeout(timerInput);
    clearTimeout(timerResize);
    $(window).unbind("resize", this.resizeFn);
    sessionStorage.removeItem("ringChart");
  }

  // 获取示例
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=InteRingPlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            let keys = Object.keys(data.json.plot_data[0]);
            keys = keys.filter(item => item !== "name");
            const tableObj = columnsData(data.data);
            obj = {
              keys,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_data: data.json.plot_data,
              plot_file_path: data.data.data_path
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.setState(
                {
                  ...this._stateParams()
                },
                () => {
                  this._render();
                }
              );
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取示例数据失败！");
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
          let dataObj = columnsData({
            show_data: data.show_data
          });
          stateObj = {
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

  // 结果预览
  resultPreview = id => {
    let { nodeStyleArr } = this.state;
    handleFetchPostJson(api.common_result, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          nodeStyleArr = nodeStyleArr.map(item =>
            item.type === data.param_data.nodeStyle ? true : false
          );
          let keys = Object.keys(data.plot_data.plot_data[0]);
          keys = keys.filter(item => item !== "name");
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              keys,
              tab: 1,
              submitState: 2,
              project_id: id,
              ...data.param_data,
              nodeStyleArr,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_data: data.plot_data.plot_data,
              plot_file_path: data.data_file.path
            },
            () => {
              this.setState(
                {
                  ...this._stateParams()
                },
                () => {
                  this._render();
                }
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
    }
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.common_plot, {
      plot_name: "InteRingPlot",
      data_file: plot_file_path,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          let keys = Object.keys(data.plot_data.plot_data[0]);
          keys = keys.filter(item => item !== "name");
          this.setState(
            {
              keys,
              tab: 1,
              project_id: data.project_id,
              plot_data: data.plot_data.plot_data
            },
            () => {
              this.setState(
                {
                  ...this._stateParams()
                },
                () => {
                  this._render();
                }
              );
            }
          );
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("ringChart", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        message.error("提交失败！");
        this.setState({
          submitState: 0
        });
      });
  };

  // 更新
  updateFn = () => {
    const { project_id, plot_data } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          if (!plot_data.length) return;
          history.replace(location.pathname);
          sessionStorage.setItem("ringChart", JSON.stringify(this.state));
          this.setState(
            {
              ...this._stateParams()
            },
            () => {
              this._render();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      zoomIn,
      update,
      cloudFile,
      submitTxt,
      project_id,
      submitState,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,

      keys,
      columns,
      plot_data,
      dataSource,

      width,
      outer,
      height,
      inner,
      name,
      isArc,
      isSeq,
      nodeStyleArr,

      tick_color,
      tick_fontSize,

      fixedNodeRadius,
      chartType,
      clickAction,

      ...other
    } = this.state;
    return other;
  };

  resizeFn = () => {
    this.setState({
      update: true
    });
    clearTimeout(timerResize);
    timerResize = setTimeout(() => {
      clearTimeout(timerResize);
      if (this.state.update) {
        this.setState(
          {
            ...this._stateParams()
          },
          () => {
            this._render();
          }
        );
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  // 拖拽
  dragFn = () => {
    let countX = 0;
    let countY = 0;
    var drag = document.querySelector("#dragIcon");
    var dragBox = document.querySelector("#panel");
    drag.onmousedown = function (ev) {
      let lastX = null;
      let lastY = null;
      document.onmousemove = function (ev) {
        let e = ev || window.event;

        if (lastX === null || lastY === null) {
          lastX = e.clientX;
          lastY = e.clientY;
          return;
        }

        if ($(document).width() > document.documentElement.clientWidth) {
          if (lastX > e.clientX) {
            countX = 0;
          } else {
            countX += 10;
          }
        } else {
          countX = 0;
        }

        if ($(document).height() > document.documentElement.clientHeight) {
          if (lastY > e.clientY) {
            countY = 0;
          } else {
            countY += 10;
          }
        } else {
          countY = 0;
        }

        dragBox.style.width = e.clientX + countX + 5 + "px";
        dragBox.style.height = e.clientY + countY + 5 + "px";
        $(document).scrollLeft($(document).width());
        $(document).scrollTop($(document).height());
        lastX = e.clientX;
        lastY = e.clientY;
      };

      document.onmouseup = function () {
        document.onmousemove = document.onmouseup = null;
      };
    };
  };

  // 绘图
  _render = () => {
    let { width, height, plot_data } = this.state;

    if (!plot_data.length) return;
    let tWidth = 0;
    let tHeight = 0;
    if (this.container.offsetWidth > width) {
      tWidth = (this.container.offsetWidth - width) / 2;
    }
    if (this.container.offsetHeight > height) {
      tHeight = (this.container.offsetHeight - height) / 2;
    }
    !d3.select(".ring-chart-svg").empty() &&
      d3.select(".ring-chart-svg").remove();
    this.svg = d3
      .select(".pci-img-svg")
      .append("svg")
      .attr("class", "ring-chart-svg")
      .attr("width", width)
      .attr("height", height)
      .style("background", "#fff")
      .attr("transform", `translate(${tWidth}, ${tHeight})`)
      .on("click", () => {
        d3.event.stopPropagation();
      });
    this._process();
    this._initScales();
    this._renderChart();
    this._renderLegend();
  };

  _stateParams = () => {
    let {
      keys,
      percent,
      nodeColor,
      nodeStyle,
      chartType,
      legend_text_size,
      legend_text_location
    } = this.state;
    let height = 0,
      scale = 0,
      inner = 0,
      palette = [],
      legendNum = 0,
      legendWidth = 0,
      legendTotalW = 0,
      legendTotalH = 0,
      legendMaxWidth = 0,
      legendWidthArr = [],
      boxW = this.container.offsetWidth,
      boxH = this.container.offsetHeight,
      width = (height = boxW > boxH ? boxH : boxW),
      legendH = getElBox(legend_text_size, keys[0]).height;

    keys.forEach((item, index) => {
      let width = getElBox(legend_text_size, item).width;
      if ((index + 1) % 8 === 0 && index !== item.length - 1) {
        legendWidthArr.push(legendMaxWidth);
        legendMaxWidth = 0;
      } else {
        if (width >= legendMaxWidth) {
          legendMaxWidth = width;
        }
        if (index === keys.length - 1) {
          legendWidthArr.push(legendMaxWidth);
        }
      }
    });

    legendNum = keys.length > 8 ? 8 : keys.length;
    legendTotalH = legendH * legendNum + (legendNum - 1) * 5;
    legendWidthArr.forEach((item, index) => {
      let step = index ? 1 : 0;
      legendTotalW += item + legendH + 5 + 10 * step;
    });

    legendWidth = legendTotalW > legendTotalH ? legendTotalW : legendTotalH;

    if (legend_text_location === "center") {
      if (width > (legendWidth + 100) * 3) {
        inner = Math.floor(width / 3);
        scale = inner - legendWidth;
      } else {
        scale = 100;
        inner = legendWidth + 100;
        width = height = (legendWidth + 100) * 3;
        // boxW = width > boxW ? width : boxW;
        // boxH = width > boxH ? width : boxH;
      }
    } else {
      if (width > (legendWidth + 100) * 3 + legendWidth + 20) {
        inner = Math.floor((width - legendWidth - 20) / 3);
        height = inner * 3;
      } else {
        inner = legendWidth + 100;
        width = (legendWidth + 100) * 3 + legendWidth + 20;
        height = (legendWidth + 100) * 3;
        // boxW = width > boxW ? width : boxW;
        // boxH = width > boxH ? width : boxH;
      }
      scale = inner - 50;
    }

    inner = inner - (1 - percent) * scale - 50;
    keys.forEach((item, index) => {
      palette.push(valueArr[nodeColor][index % (keys.length - 1)]);
    });
    return {
      inner,
      // scale,
      width,
      height,
      palette,
      // keys: legendArr,
      isArc: nodeStyle === "arc",
      isSeq: chartType === "heatmap",
      outer: Math.min(height, height) - (getElBox(legend_text_size).height + 10)
    };
  };

  _process = () => {
    let { sort, name, keys, plot_data, chartType, showZero } = this.state;
    const ascending = sort === "asc";
    const cd = plot_data.map(d => {
      const tick = d[name];
      const row = {
        tick: tick,
        values: keys.map(key => {
          const value = +d[key];

          if (value < this._min) {
            this._min = value;
          } else if (value > this._max) {
            this._max = value;
          }

          return { tick, key, value };
        })
      };

      const sorting =
        chartType === "rankmap" ? row.values : row.values.map(r => r);
      if (ascending) {
        sorting.sort((a, b) => a.value - b.value);
      } else {
        sorting.sort((a, b) => b.value - a.value);
      }

      const len = sorting.length;
      sorting.forEach((d, i) => (d.rank = ascending ? len - i : i + 1));

      return row;
    });

    if (chartType === "rankmap") {
      this._sortedKeys = cd[0].values.map(d => d.key);
      this._ranks = this._sortedKeys.map(key => ({
        key: key,
        series: cd.map(row => {
          var index = row.values.findIndex(_ => _.key === key);
          if (!showZero && row.values[index].value === 0) index = -1;
          return {
            tick: row.tick,
            index: index
          };
        })
      }));
    }

    this._chartData = cd;
  };

  _initScales = () => {
    let {
      keys,
      inner,
      outer,
      isArc,
      palette,
      chartType,
      showZero,
      stickyNode,
      fixedNodeRadius
    } = this.state;
    if (fixedNodeRadius) {
      this.node = fixedNodeRadius;
    } else {
      const r1 = (2 * Math.PI * inner) / this._chartData.length / 2,
        r2 = (outer / 2 - inner) / (keys.length * 2);
      this.node = Math.min(r1, r2);
    }

    this._xl = d3
      .scaleLinear()
      .domain([0, this._chartData.length])
      .range([0, 360]);

    this._xb = d3
      .scaleBand()
      .domain(seq(0, this._chartData.length))
      .range([0, 2 * Math.PI]);

    this.max =
      isArc || !stickyNode ? outer / 2 : inner + this.node * 2 * keys.length;

    if (showZero) {
      this._y = d3
        .scaleBand()
        .domain(seq(0, keys.length))
        .range([inner, this.max]);
    } else {
      const u = (this.max - inner) / (keys.length + 1);

      this._y = d3
        .scaleBand()
        .domain(seq(-1, keys.length + 1))
        .range([inner - u, this.max]);
    }

    if (chartType === "rankmap") {
      this._color = d3.scaleOrdinal().domain(keys).range(palette);
    } else {
      this._color = d3
        .scaleSequential(palette)
        .domain([this._min, this._max])
        .nice();
    }

    this._bandwidth.x = this._xb.bandwidth();
    this._bandwidth.y = this._y.bandwidth();
  };

  _renderChart = () => {
    let { isArc, height, chartType } = this.state;
    this._g = this.svg
      .append("g")
      .attr("class", "ring-chart")
      .attr("transform", `translate(${height / 2},${height / 2})`);

    if (chartType === "rankmap") this._renderLines();
    if (isArc) {
      this._renderArcs();
    } else {
      this._renderDots();
    }

    this._dots
      .append("title")
      .text(d => `${d.tick} - ${d.key}\nRank: ${d.rank}\nValue: ${d.value}`);

    this._attachEvents(this._dots);

    this._renderAxis();
    if (chartType === "heatmap") this._renderAxisY();
  };

  _renderLines = () => {
    let { isArc, showLine } = this.state;
    var a = 0,
      r = 0;
    if (isArc) {
      a = this._bandwidth.x / 2;
      r = this._bandwidth.y / 2;
    }

    const line = d3
      .lineRadial()
      .curve(d3.curveLinearClosed)
      .angle((d, i) => this._xb(i) + a)
      .radius(d => this._y(d.index) + r);

    const opacity = showLine ? 1 : 0;
    this._lines = this._g
      .selectAll(".line")
      .data(this._ranks)
      .join("path")
      .attr("class", "line")
      .attr("fill", "none")
      .attr("opacity", opacity)
      .attr("stroke", (d, i) => this._color(this._sortedKeys[i]))
      .attr("stroke-width", 2)
      .attr("d", d => line(d.series));
  };

  _renderArcs = () => {
    const arc = d3
      .arc()
      .innerRadius((d, i) => {
        return this._y(i);
      })
      .outerRadius((d, i) => this._y(i) + this._bandwidth.y)
      .startAngle(d => this._xb(d.index))
      .endAngle(d => this._xb(d.index) + this._bandwidth.x);

    this._dots = this._g
      .append("g")
      .selectAll("g")
      .data(this._chartData)
      .join("g")
      .selectAll("path")
      .data((d, i) => d.values.map(v => Object.assign({ index: i }, v)))
      .join("path")
      .attr("fill", d => this._getColor(d))
      .attr("d", arc);
  };

  _renderDots = () => {
    let { inner, nodeStyle, stickyNode } = this.state;
    const x = 2 * this.node;

    const g = this._g
      .append("g")
      .selectAll("g")
      .data(this._chartData)
      .join("g")
      .attr("transform", (d, i) => `rotate(${this._xl(i) - 90})`);

    if (nodeStyle === "circle") {
      this._dots = g
        .selectAll("circle")
        .data(d => d.values)
        .join("circle")
        .attr("fill", d => this._getColor(d))
        .attr("cx", (d, i) => (stickyNode ? i * x + inner : this._y(i)))
        .attr("r", this.node);
    } else {
      const w = this.node * 2,
        hb = this._bandwidth.y / 2;

      this._dots = g
        .selectAll("rect")
        .data(d => d.values)
        .join("rect")
        .attr("fill", d => this._getColor(d))
        .attr("x", (d, i) => (stickyNode ? i * x + inner : this._y(i)) - hb)
        .attr("y", stickyNode ? -this.node : -hb)
        .attr("width", w)
        .attr("height", w);
    }
  };

  _renderAxis = () => {
    let { inner, tick_color, tick_fontSize } = this.state;
    const id = "axis_" + uniqueId,
      scale = d3
        .scaleLinear()
        .domain([0, this._chartData.length - 1])
        .range([0, 100 - 100 / this._chartData.length]);

    this._drawCircle(id, this.max);
    const ticks = scale.ticks();
    this._g
      .selectAll(".tick")
      .data(ticks)
      .join("g")
      .style("font-size", tick_fontSize + "px")
      .attr("class", "tick")
      .attr("transform", "rotate(90)")
      .call(g =>
        g
          .append("line")
          .attr("stroke", tick_color)
          .attr("stroke-dasharray", "1,2")
          .attr("x1", -inner)
          .attr("x2", -this.max)
          // .attr("x2", -radius.max - 10)
          .attr("transform", d => `rotate(${(360 * scale(d)) / 100})`)
      )
      .call(g =>
        g
          .append("text")
          .attr("dx", 3)
          .attr("dy", -2)
          // .attr("dy", -5)
          .attr("fill", tick_color)
          .append("textPath")
          .attr("xlink:href", "#" + id)
          .attr("startOffset", d => scale(d) + "%")
          .text((d, i) => {
            const s = this._chartData[d].tick;
            return s;
          })
      );
  };

  _drawCircle = (id, radius) => {
    this._g
      .append("path")
      .attr("id", id)
      .attr("fill", "none")
      .attr("stroke", "none")
      .attr(
        "d",
        "M 0, 0 " +
          "m " +
          -radius +
          ",0 " +
          "a " +
          radius +
          "," +
          radius +
          " 0 0,1 " +
          radius * 2 +
          ",0 " +
          "a " +
          radius +
          "," +
          radius +
          " 0 0,1 " +
          -radius * 2 +
          ",0 "
      );
  };

  _renderAxisY = () => {
    let { keys, tick_color, tick_fontSize } = this.state;
    keys.forEach((d, i) => {
      const id = `axisY${i}_${uniqueId}`;
      this._drawCircle(id, this._y(i));
    });

    this._yTicks = this._g
      .append("g")
      .style("font-size", tick_fontSize)
      .attr("transform", "rotate(90)")
      .selectAll("text")
      .data(keys)
      .join("g")
      .style("visibility", "hidden")
      .call(g => {
        g.append("text")
          .attr("dx", "0.5em")
          .attr("stroke", "white")
          .attr("stroke-width", 2)
          .attr("fill", "none")
          .call(t => {
            t.append("textPath")
              .attr("xlink:href", (d, i) => `#axisY${i}_${uniqueId}`)
              .text(d => d);
          })
          .clone(true)
          .attr("stroke", "none")
          .attr("fill", tick_color);
      });
  };

  _renderLegend = () => {
    let {
      keys,
      sSeq,
      height,
      legend_text_color,
      legend_text_font,
      legend_text_size,
      legend_text_location
    } = this.state;
    const w = 15,
      spacing = 5,
      format = d3.format(ringFormat),
      h = getElBox(legend_text_size).height;

    this._legendBox = this.svg
      .append("g")
      .attr("class", "ring-legend")
      .attr("fill", legend_text_color)
      .style("font-family", legend_text_font)
      .style("font-size", legend_text_size + "px");

    let lArr = [];
    let maxWidth = 0;
    const items = keys.map(d => ({ key: d }));

    items.forEach((item, index) => {
      let width = getElBox(legend_text_size, item.key).width;
      if ((index + 1) % 8 === 0 && index !== items.length - 1) {
        lArr.push(maxWidth);
        maxWidth = 0;
      } else {
        if (width >= maxWidth) {
          maxWidth = width;
        }
        if (index === items.length - 1) {
          lArr.push(maxWidth);
        }
      }
    });

    const legendContainer = (this._legendItems = this._legendBox
      .selectAll("g")
      .data(items)
      .join("g")
      .attr("class", "ring-sublegend")
      .style("cursor", "pointer")
      .attr("transform", (d, i) => {
        let spaceX = 0;
        let step = Math.floor(i / 8);
        let arr = lArr.slice(0, step);
        arr.forEach(item => {
          spaceX += item + h + spacing + 10;
        });
        // return `translate(${0}, ${i * (h + spacing)})`;
        return `translate(${spaceX}, ${(i % 8) * (h + spacing)})`;
      })
      .call(g =>
        g
          .append("rect")
          .attr("fill", d => (sSeq ? this._color(d.f) : this._color(d.key)))
          .attr("rx", 4)
          .attr("ry", 4)
          .attr("width", h)
          .attr("height", h)
      )
      .call(g =>
        g
          .append("text")
          .attr("dy", "1em")
          // .style("dominant-baseline", "text-before-edge")
          .attr("transform", `translate(${h + spacing}, 0)`)
          .text((d, i) => {
            if (sSeq) {
              return i < items.length - 1
                ? `${format(d.f)} - ${format(d.c)}`
                : `> ${format(d.f)}`;
            } else {
              return d.key;
            }
          })
      ));

    // d3.select(".ring-legend")
    //   .insert("g")
    //   .attr("class", "kkkk")
    //   .attr("transform", "translate(0, 0)")
    //   .append("text")
    //   .text("DddDddDddDdd")
    //   .style("font-size", "20px");

    this._attachEvents(legendContainer);

    // var centered = this._legend.centered;
    const box = this._legendBox.node().getBBox();
    // threshold = options.inner - this.node;

    // if (box.width / 2 >= threshold || box.height / 2 >= threshold)
    //   centered = false;
    // if (centered) {

    if (legend_text_location === "center") {
      this._legendBox.attr(
        "transform",
        `translate(${(height - box.width) / 2},${(height - box.height) / 2})`
      );
    } else {
      const left = height / 2 + this._y.range()[1] + h + 15,
        top = height / 2 - this._y.range()[1] + 13;

      this._legendBox.attr("transform", `translate(${left},${top})`);
    }
  };

  _attachEvents = selections => {
    let { clickAction } = this.state;
    selections
      .attr("opacity", 1)
      .on("click", (e, d) => {
        if (clickAction === "none") return;

        const f = this._focus;
        if (f && (f === e || (f.key && f.key === e.key))) {
          this._focus = null;
          this._cancel();
        } else {
          this._focus = e;
          this._highlight(e);
        }
        d3.event.stopPropagation();
      })
      .on("mouseenter", (e, d) => {
        if (!this._focus) {
          this._highlight(e);
        }
      })
      .on("mouseleave", (e, d) => {
        if (!this._focus) this._cancel();
      });

    this.svg.on("click.eric.ringchart." + uniqueId, () => {
      if (clickAction === "none") return;
      this._focus = null;
      this._cancel();
    });
  };

  _highlight = d => {
    let { sSeq, showLine } = this.state;
    if (sSeq) {
      const t = this._dots.transition().duration(500);
      if (d.key) {
        t.attr("opacity", _ => (_.key === d.key ? 1 : 0.2));
        this._yTicks.style("visibility", _ =>
          _ === d.key ? "visible" : "hidden"
        );
      } else
        t.attr("opacity", _ => (_.value >= d.f && _.value < d.c ? 1 : 0.2));
    } else {
      this._dots
        .transition()
        .duration(500)
        .attr("opacity", _ => (_.key === d.key ? 1 : 0.2));
      if (this._lines) {
        const opacity = showLine ? 0.2 : 0;
        this._lines
          .transition()
          .duration(250)
          .attr("opacity", _ => (_.key === d.key ? 1 : opacity));
      }
      if (this._yTicks)
        this._yTicks.style("visibility", _ =>
          _ === d.key ? "visible" : "hidden"
        );
      if (this._legendItems) {
        this._legendItems
          .select("text")
          .attr("fill", _ => (_.key === d.key ? "#222" : "#666"));
      }
    }
  };

  _cancel = () => {
    let { showLine } = this.state;
    this._dots.transition().duration(500).attr("opacity", 1);
    if (this._lines) {
      const opacity = showLine ? 1 : 0;
      this._lines.transition().duration(250).attr("opacity", opacity);
    }
    if (this._yTicks) this._yTicks.style("visibility", "hidden");
    if (this._legendItems)
      this._legendItems.select("text").attr("fill", "#666");
  };

  _getColor = d => {
    let { sSeq, showZero } = this.state;
    return !showZero && d.value === 0
      ? "none"
      : this._color(sSeq ? d.value : d.key);
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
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

  // 选择框类
  selectChange = (value, type) => {
    let { keys, plot_data, nodeStyleArr } = this.state;
    if (type === "chartType") {
      nodeStyleArr.forEach(item => {
        item.checked = false;
      });
      nodeStyleArr[value].checked = true;
      this.setState(
        {
          nodeStyleArr,
          nodeStyle: nodeStyleObj[value]
        },
        () => {
          this.updateFn();
        }
      );
    } else {
      if (type === "reverse") {
        plot_data.reverse();
        keys.reverse();
      }
      this.setState(
        {
          keys,
          plot_data,
          [type]: value
        },
        () => {
          this.updateFn();
        }
      );
    }
  };

  // 输入框类
  inputChange = (value, type, subType) => {
    if (subType === "input") {
      if (!percentRe.test(value)) return;
    }
    this.setState(
      {
        [type]: value
      },
      () => {
        clearTimeout(timerInput);
        timerInput = setTimeout(() => {
          this.updateFn();
          // this._render();
        }, 1000);
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#legendSet-text-color",
          "legendSet",
          "legend_text_color"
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
        if (obj_name === "themeSet") {
          d3.select(".t-title-pca text").attr("fill", `#${hex}`);
        } else if (obj_name === "xAxisSet") {
          if (name === "x_title_color") {
            d3.select(".x-title-pca text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".xAxis-pca text").attr("fill", `#${hex}`);
          }
        } else if (obj_name === "yAxisSet") {
          if (name === "y_title_color") {
            d3.select(".y-title-pca text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".yAxis-pca text").attr("fill", `#${hex}`);
          }
        }
        this.setState(
          {
            [name]: "#" + hex
          },
          () => {
            // this._render();
            this.updateFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) return;
    let svg = document.querySelector(".ring-chart-svg");
    // console.log(typeof svg);
    let xml = new XMLSerializer().serializeToString(svg);
    // console.log(xml);

    xml = xml.replace(/transform/, "data");

    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "交互环形图",
      type: type,
      size: [svg.clientWidth, svg.clientHeight]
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

  // 绘图放大
  zoomInFn = () => {
    let { zoomIn } = this.state;
    this.setState(
      {
        zoomIn: !zoomIn
      },
      () => {
        this.setState(
          {
            ...this._stateParams()
          },
          () => {
            this._render();
          }
        );
      }
    );
  };

  // 退出放大
  zoomOutFn = () => {
    this.setState(
      {
        zoomIn: false
      },
      () => {
        this.setState(
          {
            ...this._stateParams()
          },
          () => {
            this._render();
          }
        );
      }
    );
  };

  render() {
    const {
      tab,
      error,
      submitTxt,
      uploadState,
      submitState,
      sample_path,
      isFontweight,
      plot_file_path,

      height,
      zoomIn,
      columns,
      dataSource,

      sort,
      percent,
      reverse,
      showZero,
      showLine,
      nodeColor,
      stickyNode,
      nodeStyleArr,

      legend_text_font,
      legend_text_color,
      legend_text_size,
      legend_text_location
    } = this.state;

    return (
      <div className="plot">
        <div className="plot-content">
          <ZoomOutComponent zoomOut={zoomIn} zoomOutFn={this.zoomInFn} />
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="交互环形图"
              helpTitle="查看帮助"
              helpBool={true}
              downloadState={true}
              zoomIn={this.zoomInFn}
              fullscreenState={true}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div className="pc-item1-img">
              <div
                id="pci-img-svg"
                onClick={this.zoomOutFn}
                style={{
                  position: "absolute",
                  // position: "static",
                  width: "100%",
                  height: "100%"
                  // overflow: "auto"
                }}
                className={`pci-img-svg ${zoomIn ? " pci-img-svg--zoom" : ""}`}
              >
                {/* <Icon type="drag" className="pciis-svg-drag" /> */}
                {/* <div className="pcii-svg-drag">
                  <Icon type="drag" className="pciis-drag-icon" />
                </div> */}
              </div>
              {/* <Icon
                type="drag"
                style={{
                  position: "absolute",
                  right: 0,
                  bottom: 0
                }}
              /> */}
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            {/* 上传+表格+提交按钮 */}
            <FileUploadComponent
              tab={tab}
              error={error}
              columns={columns}
              textareaHide={true}
              submitTxt={submitTxt}
              tooltipVisible={true}
              fileTab={this.fileTab}
              dataSource={dataSource}
              uploadState={uploadState}
              sample_path={sample_path}
              submitState={submitState}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
              tooltipTxt="下框仅展示部分上传数据"
            />

            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                onChange={this.collapseChange}
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
              >
                <Panel
                  key="chartSet"
                  header={
                    <TooltipComponent content="图表设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ChartColorsComponent
                    labelName="图表颜色"
                    selectValue={nodeColor}
                    selectChange={value =>
                      this.selectChange(value, "nodeColor")
                    }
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
                      paddingLeft: 25
                    }}
                  />
                  <ChartTypeComponent
                    iconArr={nodeStyleArr}
                    chartTypeBox={{
                      alignItems: "center",
                      paddingLeft: 25,
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      diplay: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    iconWrapStyle={{
                      marginBottom: 0
                    }}
                    selectChart={index => this.selectChange(index, "chartType")}
                  />
                  <RadioWordwrap
                    value={stickyNode}
                    labelName="节点距离"
                    radioArr={stickyNodeArr}
                    radioStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    radioGroupSubStyle={{
                      marginRight: 10
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value =>
                      this.selectChange(value, "stickyNode")
                    }
                  />
                  <RadioWordwrap
                    value={showLine}
                    labelName="连接线"
                    radioArr={lineLink}
                    radioStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    radioGroupSubStyle={{
                      marginRight: 10
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "showLine")}
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.01}
                    sliderMax={1}
                    labelName="内圆半径"
                    sliderValue={Number(percent)}
                    sliderChange={value =>
                      this.inputChange(value, "percent", "slider")
                    }
                    inputValue={percent.toString()}
                    inputChange={e =>
                      this.inputChange(e.target.value, "percent", "input")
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
                      marginTop: -7
                    }}
                    labelNameStyle={{
                      marginRight: 0
                    }}
                    inputStyle={{ width: 62 }}
                  />
                </Panel>

                <Panel
                  key="numberSet"
                  header={
                    <TooltipComponent content="数值设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <RadioWordwrap
                    value={sort}
                    labelName="排序方式"
                    radioArr={sortArr}
                    radioStyle={{
                      paddingLeft: 25
                    }}
                    radioGroupSubStyle={{
                      marginRight: 10
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "sort")}
                  />
                  <RadioWordwrap
                    value={reverse}
                    labelName="数据反转"
                    radioArr={reverseZero}
                    radioStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    radioGroupSubStyle={{
                      marginRight: 10
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "reverse")}
                  />
                  <RadioWordwrap
                    value={showZero}
                    labelName="显示空值"
                    radioArr={reverseZero}
                    radioStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    radioGroupSubStyle={{
                      marginRight: 10
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "showZero")}
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={legend_text_color}
                    sizeValue={legend_text_size}
                    familyValue={legend_text_font}
                    colorClass="legendSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_text_size"
                          : "legend_text_font";
                      this.selectChange(value, font, "legendSet");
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
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                  />
                  <div
                    style={{
                      marginLeft: 25,
                      paddingTop: 25
                    }}
                  >
                    图例位置
                  </div>
                  <RadioWordwrap
                    value={legend_text_location}
                    labelName="位置"
                    radioArr={legendLocation}
                    radioStyle={{
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    radioGroupSubStyle={{
                      marginRight: 10
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value =>
                      this.selectChange(value, "legend_text_location")
                    }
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
