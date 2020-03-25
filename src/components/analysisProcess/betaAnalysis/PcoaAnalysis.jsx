import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Button } from "antd";
import * as d3 from "d3";
import $ from "jquery";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce
} from "../../../utils/tableMethods";
import {
  SelectIconColumnComponent,
  valueArr
} from "../../common/analysisCommon/FormComponent";
import { pcoaAnalysis_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import apiData from "../../../utils/params";

const { TabPane } = Tabs;
const { Panel } = Collapse;

const downloadType = {
  png: {
    type: "image/png",
    filename: "column"
  },
  pdf: {
    type: "application/pdf",
    filename: "column"
  },
  svg: {
    type: "image/svg+xml",
    filename: "column"
  }
};
const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  },
  {
    value: "下载 svg",
    type: "svg"
  },
  {
    value: "打印图表",
    type: "print"
  }
];

const long_chapter = "4_beta_div/4.1_pcoa";
const chapter = "pcoa";
let padding = { top: 50, right: 50, bottom: 50, left: 50 };
const colorsArr = ["#ff003b", "#0f00ff", "#ff00c9", "#00ff36"];
class PcoaAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      qzv_down_url: "",
      analysisMethod: "jaccard",
      downloadOptions: [],
      analysisMethodOptions: [
        {
          name: "jaccard",
          value: "jaccard"
        },
        {
          name: "bray_curtis",
          value: "bray_curtis"
        },
        {
          name: "unweighted_unifrac",
          value: "unweighted_unifrac"
        },
        {
          name: "weighted_unifrac",
          value: "weighted_unifrac"
        }
      ],
      graphicStyle: "common",
      graphicStyleOptions: [
        {
          name: "common",
          value: "common"
        },
        {
          name: "ellipse",
          value: "ellipse"
        },
        {
          name: "hull",
          value: "hull"
        }
      ],
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      reSet: false,
      loading: false,

      chartSet: {
        color_name: "first_color"
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "13",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "13",
        x_text_size: "13",
        x_text_font: "Arial",
        // x_text_rotate: "0",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "13",
        y_text_size: "13",
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },

      type: "PC1_PC2",
      startIndex: 0,
      endIndex: 1,
      inverted: false,
      title: apiData.var,
      initialData: apiData.list,

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: []
    };
    this.project_id =
      store.getState().paramData.param_data &&
      store.getState().paramData.param_data.project_id;
  }

  componentDidMount() {
    const param_data = store.getState().paramData.param_data;
    const project_id = param_data ? param_data.project_id : "";
    const treat_list = param_data ? param_data.treat_list : [];
    this.state.project_id = project_id;
    this.setState({
      treat_list: treat_list,
      treat: treat_list[0] ? treat_list[0] : ""
    });

    let param = {
      project_id: project_id,
      method: this.state.analysisMethod,
      style: this.state.graphicStyle,
      treat: treat_list[0] ? treat_list[0] : ""
    };
    this.dataFromRequest(param);
    const container = document.getElementById("pcoa-container");
    this.setState(
      {
        width: container.clientWidth,
        height: container.clientHeight
      },
      () => {
        this.drawPCA();
      }
    );
  }

  dataFromRequest = param => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.bdivApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data = res.data.table.table_data || [];
        let originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            downloadOptions: res.data.table.down_table,
            qzv_down_url: res.data.qzv_data.down_url,
            reSet: true,
            loading: false
          },
          () => {
            this.setState({
              dataSource: originalResponse.data,
              reSet: false
            });
          }
        );
      } else {
        message.error(res.data.message);
        this.setState({
          loading: false
        });
      }
    });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.setState({
      searchValue: value,
      dataSource: arr
    });
  };

  selectChange = (name, value) => {
    this.state[name] = value;
  };

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState(
      {
        columns: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };
  downloadMoreFile = () => {
    window.location.href = this.state.qzv_down_url;
  };

  selectChartChange = (value, obj_name, name) => {
    const { chartSet } = this.state;
    chartSet[name] = value;
    console.log(value);
    console.log(obj_name);
    console.log(name);
    // if () {

    // }
    this.setState({
      chartSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;

    // if (obj_name === "themeSet") {
    //   themeSet[name] = value;
    //   d3.select(".main-title-text").text(value);
    // } else if (obj_name === "xAxisSet") {
    //   xAxisSet[name] = value;
    //   d3.select(".xAxis-title-text").text(value);
    // } else {
    //   yAxisSet[name] = value;
    //   d3.select(".yAxis-title-text").text(value);
    // }
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;

    if (obj_name === "themeSet") {
      // let main_title_text = d3.select(".main-title-text");
      // if (type === "font") {
      //   themeSet["main_title_font"] = value;
      //   main_title_text.attr("font-family", value);
      // } else {
      //   themeSet["main_title_size"] = value;
      //   main_title_text.attr("font-size", value);
      // }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        // let xAxis_title_text = d3.select(".xAxis-title-text");
        // if (type === "font") {
        //   xAxisSet["x_title_font"] = value;
        //   xAxis_title_text.attr("font-family", value);
        // } else {
        //   xAxisSet["x_title_size"] = value;
        //   xAxis_title_text.attr("font-size", value);
        // }
      } else {
        // let xAxis_text = d3.selectAll(".xAxis-text");
        // if (type === "font") {
        //   xAxisSet["x_text_font"] = value;
        //   xAxis_text.attr("font-family", value);
        // } else {
        //   xAxisSet["x_text_size"] = value;
        //   xAxis_text.attr("font-size", value);
        // }
      }
    } else {
      if (style === "title") {
        // let yAxis_title_text = d3.select(".yAxis-title-text");
        // if (type === "font") {
        //   yAxisSet["y_title_font"] = value;
        //   yAxis_title_text.attr("font-family", value);
        // } else {
        //   yAxisSet["y_title_size"] = value;
        //   yAxis_title_text.attr("font-size", value);
        // }
      } else {
        // let yAxis_text = d3.selectAll(".yAxis-text");
        // if (type === "font") {
        //   yAxisSet["y_text_font"] = value;
        //   yAxis_text.attr("font-family", value);
        // } else {
        //   yAxisSet["y_text_size"] = value;
        //   yAxis_text.attr("font-size", value);
        // }
      }
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          // d3.select(".main-title-text").attr("fill", `#${hex}`);
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
          // if (name === "x_title_color") {
          //   d3.select(".xAxis-title-text").attr("fill", `#${hex}`);
          // } else {
          //   d3.selectAll(".xAxis-text").attr("fill", `#${hex}`);
          // }
        } else {
          yAxisSet[name] = `#${hex}`;
          // if (name === "y_title_color") {
          //   d3.select(".yAxis-title-text").attr("fill", `#${hex}`);
          // } else {
          //   d3.selectAll(".yAxis-text").attr("fill", `#${hex}`);
          // }
        }
        this.setState({
          themeSet: themeSet,
          xAxisSet: xAxisSet,
          yAxisSet: yAxisSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-xAxis-title",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#color-button-xAxis-text",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-yAxis-title",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#color-button-yAxis-text",
          "yAxisSet",
          "y_text_color"
        );
      });
    }
  };

  // 返回X、Y轴的区间
  processData = (data, type) => {
    let arr = [];
    data.forEach((item, index) => {
      arr.push(...item.line[type].ellipse, item.line[type].hull);
    });
    let minX = d3.min(arr, function(d) {
      return d[0];
    });
    let minY = d3.min(arr, function(d) {
      return d[1];
    });
    let maxX = d3.max(arr, function(d) {
      return d[0];
    });
    let maxY = d3.max(arr, function(d) {
      return d[1];
    });

    return {
      xDomain: [minX * 1.2, maxX * 1.2],
      yDomain: [minY * 1.2, maxY * 1.2]
    };
  };

  // 椭圆点转换
  ellipseTrans = arr => {
    for (let i = 0; i < arr.length; i++) {
      arr[i][0] = this.xScale(arr[i][0]) + padding.left;
      arr[i][1] = this.yScale(arr[i][1]) + padding.top;
    }
    return arr;
  };

  legendChild = () => {
    d3.selectAll(".legend-pca .icon-pca")
      .attr("click", "false")
      .attr("fill", "red");
    d3.selectAll(".legend-pca text")
      .attr("click", "false")
      .attr("fill", "#666");
  };

  // 画椭圆
  ellipseFn = () => {
    this.legendChild();
    d3.select(".hull-pca")
      .attr("visible", "false")
      .selectAll("polygon")
      .attr("visibility", "hidden");
    d3.select(".ellipse-pca")
      .attr("visible", "true")
      .selectAll("polygon")
      .attr("visibility", "visible");
    d3.select(".line-pca")
      .attr("visible", "true")
      .selectAll("line")
      .attr("visibility", "visible");
    d3.selectAll(".subsymbol-pca").attr("visibility", "visible");
  };

  // 画外围连线
  hullFn = () => {
    let { initialData } = this.state;
    this.legendChild();
    d3.select(".ellipse-pca")
      .attr("visible", "false")
      .selectAll("polygon")
      .attr("visibility", "hidden");
    d3.select(".line-pca")
      .attr("visible", "true")
      .selectAll(".subline-pca")
      .attr("visibility", "visible");

    d3.selectAll(".subsymbol-pca").attr("visibility", "visible");

    if (!d3.selectAll(".hull-pca polygon").empty()) {
      d3.select(".hull-pca")
        .attr("visible", "true")
        .selectAll("polygon")
        .attr("visibility", "visible");
      return;
    }
    let hull = d3.select(".hull-pca");
    initialData.forEach((item, index) => {
      hull
        .attr("visible", "true")
        .append("polygon")
        .attr("points", this.ellipseTrans(item.line[type].hull).join(" "))
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr("class", `subhull-pca${index} subhull-pca`)
        .attr("fill", `${colorsArr[index]}`)
        .attr("fill-opacity", 0.2)
        .attr("stroke", `${colorsArr[index]}`)
        .attr("stroke-opacity", 0.6)
        .attr("stroke-width", 1)
        .attr("visibility", "visible")
        .style("stroke-dasharray", "5 5 20");
    });
  };

  // 散点
  ellHullLine = () => {
    d3.selectAll(".subsymbol-pca").attr("visibility", "visible");
    d3.selectAll(".legend-pca .icon-pca")
      .attr("click", "false")
      .attr("fill", "red");
    d3.selectAll(".legend-pca text")
      .attr("click", "false")
      .attr("fill", "#666");
    d3.select(".ellipse-pca")
      .attr("visible", "false")
      .selectAll("polygon")
      .attr("visibility", "hidden");
    d3.select(".hull-pca")
      .attr("visible", "false")
      .selectAll("polygon")
      .attr("visibility", "hidden");
    d3.select(".line-pca")
      .attr("visible", "false")
      .selectAll("line")
      .attr("visibility", "hidden");
  };

  opacityChagne = i => {
    d3.selectAll(".polygon-pca").attr("opacity", 0.3);
    d3.selectAll(".subline-pca").attr("opacity", 0.3);
    d3.selectAll(".subsymbol-pca").attr("opacity", 0.3);
    d3.selectAll(".subhull-pca").attr("opacity", 0.3);
    d3.selectAll(`.polygon-pca${i}`).attr("opacity", 1);
    d3.selectAll(`.subline-pca${i}`).attr("opacity", 1);
    d3.selectAll(`.subsymbol-pca${i}`).attr("opacity", 1);
    d3.selectAll(`.subhull-pca${i}`).attr("opacity", 1);
  };
  opacityFn = () => {
    d3.selectAll(".polygon-pca").attr("opacity", 1);
    d3.selectAll(".subline-pca").attr("opacity", 1);
    d3.selectAll(".subsymbol-pca").attr("opacity", 1);
    d3.selectAll(".subhull-pca").attr("opacity", 1);
  };

  visibilityFn = (i, bool) => {
    let ellipse =
      d3.select(".ellipse-pca").attr("visible") === "true" ? true : false;
    let hull = d3.select(".hull-pca").attr("visible") === "true" ? true : false;
    let line = d3.select(".line-pca").attr("visible") === "true" ? true : false;
    d3.selectAll(`.text-pca${i}`)
      .attr("fill", `${bool ? "#ccc" : "#666"}`)
      .attr("click", bool);
    d3.selectAll(`.icon-pca${i}`)
      .attr("fill", `${bool ? "#ccc" : "red"}`)
      .attr("click", bool);
    d3.selectAll(`.polygon-pca${i}`).attr(
      "visibility",
      `${ellipse ? (bool ? "hidden" : "visible") : "hidden"}`
    );
    d3.selectAll(`.subhull-pca${i}`).attr(
      "visibility",
      `${hull ? (bool ? "hidden" : "visible") : "hidden"}`
    );
    d3.selectAll(`.subline-pca${i}`).attr(
      "visibility",
      `${line ? (bool ? "hidden" : "visible") : "hidden"}`
    );
    d3.selectAll(`.subsymbol-pca${i}`).attr(
      "visibility",
      `${bool ? "hidden" : "visible"}`
    );
  };
  // 网格线X轴、网格线Y轴
  gridXY = () => {
    let { width, height } = this.state;
    // 网格线X轴
    d3.selectAll(".xAxis-pca .tick")
      .append("line")
      .attr("class", ".x-grid-pca")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", 0)
      .attr("y2", -(height - padding.top - padding.bottom))
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1);
    // 网格线Y轴
    d3.selectAll(".yAxis-pca .tick")
      .append("line")
      .attr("class", ".y-grid-pca")
      .attr("x1", 0)
      .attr("y1", -0.12)
      .attr("x2", width - padding.left - padding.right)
      .attr("y2", 0)
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1);
  };

  // X轴、Y轴外围线
  lineOuter = () => {
    // X轴的最外线
    let lineXAxis = svg.append("g").attr("class", "line-xAxis-pca");
    // Y轴的最外线
    let lineYAxis = svg.append("g").attr("class", "line-yAxis-pca");
    lineXAxis
      .append("line")
      .attr("x1", this.xScale(this.xDomain[0]) + padding.left)
      .attr("y1", this.yScale(this.yDomain[1]) + padding.top)
      .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y2", this.yScale(this.yDomain[1]) + padding.top)
      .attr("stroke", "red")
      .attr("stroke-width", 1);

    lineYAxis
      .append("line")
      .attr("x1", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
      .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y2", this.yScale(this.yDomain[1]) + padding.top)
      .attr("stroke", "red")
      .attr("stroke-width", 1);
  };
  // X轴、Y轴零点线
  lineCenter = () => {
    // X轴的零点
    let lineXAxisCenter = svg.append("g").attr("class", "line-center-pca");
    // Y轴的零点
    let lineYAxisCenter = svg.append("g").attr("class", "line-center-pca");
    lineXAxisCenter
      .append("line")
      .attr("x1", this.xScale(this.xDomain[0]) + padding.left)
      .attr("y1", this.yScale(0) + padding.top)
      .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y2", this.yScale(0) + padding.top)
      .attr("stroke", "red")
      .attr("stroke-width", 1);

    lineYAxisCenter
      .append("line")
      .attr("x1", this.xScale(0) + padding.left)
      .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
      .attr("x2", this.xScale(0) + padding.left)
      .attr("y2", this.yScale(this.yDomain[1]) + padding.top)
      .attr("stroke", "red")
      .attr("stroke-width", 1);
  };

  // X轴坐标样式
  xAxisStyle = () => {
    // X轴的坐标样式
    d3.selectAll(".xAxis-pca text")
      .attr("fill", "blue")
      .attr("font-size", 12)
      .attr("font-family", "宋体");
    // .attr("transform", "rotate(30, 0, 13) ")
    // .attr("text-anchor", "start");
  };
  // Y轴坐标样式
  yAxisStyle = () => {
    d3.selectAll(".yAxis-pca text")
      .attr("fill", "blue")
      .attr("font-size", 12)
      .attr("font-family", "宋体");
  };

  // 主题标题
  themeTitle = () => {
    let themeTitle = svg.append("g").attr("class", "t-title-pca");
    themeTitle
      .append("text")
      .text("主题111111111")
      .attr("x", "50%")
      .attr("y", 50)
      .attr("text-anchor", "middle")
      .attr("fill", "blue")
      .attr("font-size", 14)
      .attr("font-family", "宋体");
  };
  // X轴标题
  themeTitle = () => {
    let xAxisTitle = svg.append("g").attr("class", "x-title-pca");
    xAxisTitle
      .append("text")
      .text("2222")
      .text("X轴111111111")
      .attr("x", "50%")
      .attr("y", `${height - 10}`)
      .attr("text-anchor", "middle")
      .attr("fill", "blue")
      .attr("font-size", 14)
      .attr("font-family", "宋体");
  };
  // Y轴标题
  themeTitle = () => {
    let yAxisTitle = svg.append("g").attr("class", "y-title-pca");
    yAxisTitle
      .append("text")
      .text("Y轴22222")
      .attr("x", "10")
      .attr("y", "50%")
      .attr("dominant-baseline", "middle")
      .attr("text-anchor", "middle")
      .attr("transform", "rotate(90)")
      .attr("transform-origin", "10px center")
      .attr("fill", "blue")
      .attr("font-size", 14)
      .attr("font-family", "宋体");
  };
  // 画图
  drawPCA = () => {
    let _this = this;
    let { initialData, type, startIndex, endIndex, width, height } = this.state;
    let container = d3.select("#pcoa-container");
    let svg = container
      .append("svg")
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("class", "svg-pca");

    // x、y轴范围
    this.xDomain = this.processData(initialData, type).xDomain;
    this.yDomain = this.processData(initialData, type).yDomain;
    // x轴取值范围
    this.xScale = d3
      .scaleLinear()
      .domain(this.xDomain)
      .range([0, width - padding.left - padding.right]);

    // y轴取值范围
    this.yScale = d3
      .scaleLinear()
      .domain(this.yDomain)
      .range([height - padding.top - padding.bottom, 0]);
    // x轴
    let xAxis = d3.axisBottom().scale(this.xScale);
    // y轴
    let yAxis = d3.axisLeft().scale(this.yScale);

    // 画X轴
    svg
      .append("g")
      .attr("class", "xAxis-pca")
      .attr(
        "transform",
        "translate(" + padding.left + ", " + (height - padding.top) + ")"
      )
      .call(xAxis);

    // 画Y轴
    svg
      .append("g")
      .attr("class", "yAxis-pca")
      .attr("transform", "translate(" + padding.left + ", " + padding.top + ")")
      .call(yAxis);

    // 椭圆
    let ellipse = svg
      .append("g")
      .attr("class", "ellipse-pca")
      .attr("visible", "true")
      .attr("fill-opacity", 0);

    // 外围连线
    let hull = svg
      .append("g")
      .attr("class", "hull-pca")
      .attr("visible", "false");

    // 线段
    let line = svg
      .append("g")
      .attr("class", "line-pca")
      .attr("visible", "true");

    // 画圈
    let symbol = svg.append("g").attr("class", "symbol-pca");

    // 提示信息
    let tooltip = d3
      .select("body")
      .append("div")
      .attr("class", "svgtooltip")
      .style("visibility", "hidden");

    initialData.forEach((item, index) => {
      // 图例
      let legend = svg
        .append("g")
        .attr("class", `legend-pca${index} legend-pca`)
        .attr(
          "transform",
          "translate(" + (width - padding.left) + ", " + (50 + 20 * index) + ")"
        );
      legend
        .append("path")
        .attr(
          "d",
          d3
            .symbol()
            .type(d3.symbolCircle)
            .size(110)
        )
        .attr("click", "false")
        .attr("cursor", "pointer")
        .attr("class", `icon-pca${index} icon-pca`)
        .attr("fill", `${colorsArr[index]}`);
      legend
        .append("text")
        .text(11)
        .attr("font-size", 12)
        .attr("fill", "#666")
        .attr("cursor", "pointer")
        .attr("class", `text-pca${index} text-pca`)
        .attr("click", "false")
        .attr("x", 10)
        .attr("y", 5);

      // 椭圆
      ellipse
        .append("polygon")
        .attr("points", this.ellipseTrans(item.line[type].ellipse).join(" "))
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr("class", `polygon-pca${index} polygon-pca`)
        .attr("fill", `${colorsArr[index]}`)
        .attr("fill-opacity", 0.2)
        .attr("color", `${colorsArr[index]}`)
        .attr("stroke", `${colorsArr[index]}`)
        .attr("stroke-opacity", 0.6)
        .style("stroke-dasharray", "5 5 20");

      // 连线
      line
        .selectAll(".line-pca")
        .append("g")
        .data(item.data)
        .enter()
        .append("line")
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr("x1", this.xScale(item.center[0][startIndex]) + padding.left)
        .attr("y1", this.yScale(item.center[0][endIndex]) + padding.top)
        .attr("x2", d => {
          return this.xScale(Number(d[startIndex + 1])) + padding.left;
        })
        .attr("y2", d => {
          return this.yScale(Number(d[endIndex + 1])) + padding.top;
        })
        .attr("class", `subline-pca${index} subline-pca`)
        .attr("stroke", `${colorsArr[index]}`)
        .attr("stroke-opacity", 0.3);
      // 符号
      symbol
        .selectAll(".symbol-pca")
        .append("g")
        .data(item.data)
        .enter()
        .append("path")
        .attr(
          "d",
          d3
            .symbol()
            .type(d3.symbolCircle)
            .size(50)
        )
        .attr("color", `${colorsArr[index]}`)
        .attr("group", item.group)
        .attr("fill", `${colorsArr[index]}`)
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr("class", `subsymbol-pca${index} subsymbol-pca`)
        .attr("transform", (d, i) => {
          return (
            "translate(" +
            (this.xScale(Number(d[startIndex + 1])) + padding.left) +
            ", " +
            (this.yScale(Number(d[endIndex + 1])) + padding.top) +
            ")"
          );
        });
    });

    // symbol mouseover、mouseout
    d3.selectAll(".symbol-pca path")
      .on("mouseover", function(d, i) {
        d3.select(this).attr("d", d3.symbol().size(100));
        d3.select(".svgtooltip")
          .html(
            `<div>X轴：${d[startIndex + 1]}</div><div>Y轴：${
              d[endIndex + 1]
            }</div><div>
             group: ${d3.select(this).attr("group")}</div><div>sample: ${
              d[0]
            }</div>`
          )
          .style("left", `${d3.event.pageX + 15}px`)
          .style("top", `${d3.event.pageY - 27}px`)
          .style("background", "rgba(255, 255,  255, .8)")
          .style("visibility", "visible")
          .style("border-color", d3.select(this).attr("color"));
      })
      .on("mouseout", function(d, i) {
        d3.select(this).attr(
          "d",
          d3
            .symbol()
            .type(d3.symbolCircle)
            .size(50)
        );
        d3.select(".svgtooltip").style("visibility", "hidden");
      });

    d3.selectAll(".legend-pca")
      .on("mouseover", function(d, i) {
        d3.select(this)
          .select("text")
          .attr("fill", "#000")
          .style("font-weight", "bold");
        _this.opacityChagne(i);
      })
      .on("mouseout", function(d, i) {
        d3.select(this)
          .select("text")
          .attr("fill", "#666")
          .style("font-weight", "normal");
        _this.opacityFn();
      });

    d3.selectAll(".legend-pca text").on("click", function(d, i) {
      var bool =
        d3.selectAll(`.text-pca${i}`).attr("click") === "false" ? true : false;
      _this.visibilityFn(i, bool);
    });
    d3.selectAll(".legend-pca .icon-pca").on("click", function(d, i) {
      var bool =
        d3.selectAll(`.text-pca${i}`).attr("click") === "false" ? true : false;
      _this.visibilityFn(i, bool);
    });
  };
  submitClick = () => {
    let smap = [];
    let { treat, resultArr } = this.state;
    if (!resultArr.length) return;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      treat: treat,
      arr: resultArr
    };
    arr = arr.filter((item, index) => item.status === true);
    arr.forEach((item, index) => {
      item.list.forEach((val, i) => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (!smap.length) {
      message.warn("对应分组不能为空！");
      return;
    }
    handleFetchPostJson(processApi.new_specaccum, {
      project_id: this.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap
    }).then(res => {
      if (res && res.data.code === 2000) {
        message.success("运行成功！");
        this.setState({
          recordValue: res.data.rnumber
        });
        this.specaccumPlot({
          project_id: this.project_id,
          record: res.data.rnumber
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    // console.log(params);
    if (!params) return;
    let { arr, ...other } = params;
    this.setState({
      ...other,
      resultArr: arr
    });
  };
  // 分析记录
  recordSelect = value => {
    // console.log(value);
    let params = {
      project_id: this.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.specaccumPlot(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const { arange_data, line_data, boxplot_data } = this.state;
    // if (!arange_data.length && !line_data.length && !boxplot_data.length) {
    //   message.error("暂无数据！");
    //   return;
    // }
    // if (type === "print") {
    //   this.chartInstance.print();
    // } else {
    //   this.chartInstance.exportChart(downloadType[type]);
    // }
  };
  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      plainOptions,
      dataSource,
      columns,
      reSet,
      downloadOptions,
      loading,
      newPlan,
      recordValue,
      resultArr
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Beta多样性分析"
          secondTitle="距离矩阵与PCoA分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab">
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    图(Figures)
                  </span>
                }
                key="firstTab"
              >
                <div
                  className="project-overview"
                  style={{
                    minHeight: "480px",
                    overflow: "auto",
                    display: "inline-table",
                    width: "100%",
                    height: "100%"
                  }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr
                      }}
                    />
                  </div>
                  <div
                    id="pcoa-container"
                    style={{
                      width: "100%",
                      height: "calc(100% - 52px)"
                    }}
                  ></div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="距离矩阵表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    reSet={reSet}
                    downloadOptions={downloadOptions}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                  <div style={{ position: "relative", top: "-100px" }}>
                    <a onClick={this.downloadMoreFile}>点击下载qzv文件</a>
                    <p style={{ marginTop: "10px" }}>
                      将该文件拖入
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href="https://view.qiime2.org/"
                      >
                        https://view.qiime2.org/
                      </a>
                      ，可实现可视化
                    </p>
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1">
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={pcoaAnalysis_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        newPlan: newPlan,
                        chapter: chapter,
                        createPlan: this.createPlan,
                        long_chapter: long_chapter,
                        project_id: this.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet
                      }}
                    />
                  </div>
                  <div className="button-container">
                    <Button
                      className={`${
                        resultArr.length ? "button-container-custom" : ""
                      }`}
                      onClick={this.submitClick}
                    >
                      运行
                    </Button>
                  </div>
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3" onChange={this.collapseChange}>
                <div className="right-process-overview chart-adjustment-conatiner">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                  >
                    <Panel
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectIconColumnComponent
                            value={chartSet.color_name}
                            labelName="图表颜色"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name"
                              )
                            }
                          />
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="文本样式"
                          bg_color={themeSet.main_title_color}
                          color_button={"color-button"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "themeSet",
                              "main_title"
                            )
                          }
                          fontsizeValue={themeSet.main_title_size}
                          fontValue={themeSet.main_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "themeSet");
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={xAxisSet.x_title_color}
                          color_button={"color-button-xAxis-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "xAxisSet", "x_title")
                          }
                          fontsizeValue={xAxisSet.x_title_size}
                          fontValue={xAxisSet.x_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "xAxisSet",
                              "title"
                            );
                          }}
                        />

                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={xAxisSet.x_text_color}
                          color_button={"color-button-xAxis-text"}
                          type="tag"
                          isRotate={false}
                          // rotateValue={xAxisSet.x_text_rotate}
                          fontsizeValue={xAxisSet.x_text_size}
                          fontValue={xAxisSet.x_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "xAxisSet",
                              "tag"
                            );
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={yAxisSet.y_title_color}
                          color_button={"color-button-yAxis-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "yAxisSet", "y_title")
                          }
                          fontsizeValue={yAxisSet.y_title_size}
                          fontValue={yAxisSet.y_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "yAxisSet",
                              "title"
                            );
                          }}
                        />

                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={yAxisSet.y_text_color}
                          color_button={"color-button-yAxis-text"}
                          type="tag"
                          // rotateValue={yAxisSet.y_text_rotate}
                          fontsizeValue={yAxisSet.y_text_size}
                          fontValue={yAxisSet.y_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "yAxisSet",
                              "tag"
                            );
                          }}
                        />
                      </div>
                    </Panel>
                  </Collapse>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default PcoaAnalysis;
