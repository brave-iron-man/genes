import React, { Component } from "react";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import ColorMpdalComponent from "../../common/plotCommon/ColorModalComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  SelectIconColumnComponent,
  valueArr,
  coloArr,
  SelectAnalysisComponent,
  RadioAnalysisComponent,
  IconFoldComponent,
  CheckboxComponent,
  SelectComponent,
  RadioComponent
} from "../../common/analysisCommon/FormComponent";
import {
  removeColPickMethod,
  getGroupMethod
} from "../../../utils/tableMethods";
import store from "../../../redux/config/Store";
import { sparseCurve_data } from "../../../utils/collapseData";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import $ from "jquery";
import { history } from "../../../App";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const indexOptionArr = [
  { name: "Chao1", value: "Chao1" },
  { name: "Faith_pd", value: "Faith_pd" },
  { name: "Goods_coverage", value: "Goods_coverage" },
  { name: "Observed_species", value: "Observed_species" },
  { name: "Pielou_e", value: "Pielou_e" },
  { name: "Shannon", value: "Shannon" },
  { name: "Simpson", value: "Simpson" }
];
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
    value: "表格文件",
    type: "table"
  }
];
const long_chapter = "3_alpha_div/3.2_rarefaction";
const chapter = "rarefaction";

class SparseCurve extends Component {
  constructor(props) {
    super(props);
    this.state = {
      chartSet: {
        color_name: "first_color",
        add_border: true,
        bar_width: "0.8",
        isDisplay: true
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
        x_text_rotate: "0",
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
      legendSet: {
        legend_title: "",
        legend_title_color: "#000000",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_text_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12"
      },
      width: 0,
      height: 0,
      margin: {
        top: 40,
        right: 90,
        bottom: 50,
        left: 120
      },
      chartData: [],
      x_max_value: 0,
      y_max_value: 0,
      y_min_value: 0,
      linesWidth: 2, //箱线图的上边线与下边线定义的宽度值
      rectWidth: 6, //中间矩形的宽度值
      index: "Chao1",
      type: "group",
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      treat: "",
      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      resultArr: [],
      renameArr: [],
      renameVisible: false,
      updateing: false,
      isFold: false,
      legend_max_length: 0,
      delGroup: "",

      colorCycle: false,
      category_color: [],
      colorOrigin: [],
      modalVisible: false
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    let requestParams = {};
    let { state } = this.props.location;
    if (state && state.state === "successful") {
      this.setState({
        activeKey: "2",
        recordValue: state.name
      });
      requestParams = {
        record: state.name
      };
    }
    this.sequence({
      ...requestParams,
      project_id: this.state.project_id
    });
    this.rarefactionPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      requestParams = {};
      let recordParams = "origin";
      let { state } = this.props.location;
      if (data.route !== location.pathname) return;
      if (
        data.operateType === "recordDelete" ||
        data.operateType === "setDelete"
      ) {
        if (state) {
          history.push(location.pathname);
        }
        return;
      } else if (data.operateType === "taskDelete") {
        if (state && state.state === "successful") {
          history.push(state.route);
        }
      } else if (data.operateType === "taskRoute") {
        requestParams =
          data.state === "successful"
            ? {
                record: data.name
              }
            : {};
        recordParams = data.state === "successful" ? data.name : "origin";
      }
      this.setState(preState => ({
        recordValue: recordParams,
        activeKey: data.state === "successful" ? "2" : preState.activeKey
      }));
      this.sequence({
        ...requestParams,
        project_id: this.state.project_id
      });
    });
  }

  resizeChange = name => {
    const resize_node = document.getElementById("left-process-content");
    const { chartSet, category_color, renameArr, chartData } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          const legend_max_length =
            d3.max(chartData, d => {
              return d.line.length;
            }) *
              8 +
            45;
          const groupDetail = getGroupMethod(
            chartData.length,
            20,
            legend_max_length,
            legend_max_length
          );

          let color = valueArr[chartSet.color_name];
          let backup_color = [...valueArr[chartSet.color_name]];
          groupDetail.arr.forEach((item, index) => {
            if (index >= 2) {
              color = color.concat(backup_color);
            }
          });

          renameArr.forEach((item, index) => {
            let obj = {};
            obj["color"] = color[index];
            obj["name"] = item;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
          });

          this.setState(
            {
              colorOrigin: color,
              category_color: category_color1,
              colorCycle: color.length > 50 ? true : false,
              resetColor: true
            },
            () => {
              this.state.resetColor = false;
            }
          );
        }

        this.setState(
          {
            width: clientWidth * 0.6,
            height: clientHeight * 0.78
          },
          () => {
            if (!this.state.message_tip) {
              this.createSparseCurve();
            }
          }
        );
      }
    }
  };

  foldCallBack = value => {
    this.setState(
      {
        isFold: value
      },
      () => {
        if (!this.state.message_tip) {
          this.resizeChange();
        }
      }
    );
  };

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  radioChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    if (name == "color_name") {
      this.resizeChange("color_name");
      this.setState({
        chartSet: chartSet
      });
    } else {
      this.createSparseCurve();
    }
  };

  checkboxChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["add_border"] = value;
    this.setState(
      {
        chartSet: chartSet
      },
      () => {
        this.createSparseCurve();
      }
    );
  };

  radioChartChange = (value, name) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    this.setState(
      {
        chartSet: chartSet
      },
      () => {
        this.createSparseCurve();
      }
    );
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      d3.select(".main-title-text").text(value);
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      d3.select(".xAxis-title-text").text(value);
    } else if (obj_name === "yAxisSet") {
      yAxisSet[name] = value;
      d3.select(".yAxis-title-text").text(value);
    } else {
      legendSet[name] = value;
      d3.select(".legend-title").text(value);
    }
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      let main_title_text = d3.select(".main-title-text");
      if (type === "font") {
        themeSet["main_title_font"] = value;
        main_title_text.attr("font-family", value);
      } else {
        themeSet["main_title_size"] = value;
        main_title_text.attr("font-size", value);
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        let xAxis_title_text = d3.select(".xAxis-title-text");
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
          xAxis_title_text.attr("font-family", value);
        } else {
          xAxisSet["x_title_size"] = value;
          xAxis_title_text.attr("font-size", value);
        }
      } else {
        let xAxis_text = d3.selectAll(".xAxis-text");
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
          xAxis_text.attr("font-family", value);
        } else {
          xAxisSet["x_text_size"] = value;
          xAxis_text.attr("font-size", value);
        }
      }
    } else if (obj_name === "yAxisSet") {
      if (style === "title") {
        let yAxis_title_text = d3.select(".yAxis-title-text");
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
          yAxis_title_text.attr("font-family", value);
        } else {
          yAxisSet["y_title_size"] = value;
          yAxis_title_text.attr("font-size", value);
        }
      } else {
        let yAxis_text = d3.selectAll(".yAxis-text");
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
          yAxis_text.attr("font-family", value);
        } else {
          yAxisSet["y_text_size"] = value;
          yAxis_text.attr("font-size", value);
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet["legend_title_font"] = value;
          d3.select(".legend-title").attr("font-family", value);
        } else {
          legendSet["legend_title_size"] = value;
          d3.select(".legend-title").attr("font-size", value);
        }
      } else {
        if (type === "font") {
          legendSet["legend_text_font"] = value;
          d3.selectAll(".legend-text-details").attr("font-family", value);
        } else {
          legendSet["legend_text_size"] = value;
          d3.selectAll(".legend-text-details").attr("font-size", value);
        }
      }
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          d3.select(".main-title-text").attr("fill", `#${hex}`);
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
          if (name === "x_title_color") {
            d3.select(".xAxis-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".xAxis-text").attr("fill", `#${hex}`);
          }
        } else if (obj_name === "yAxisSet") {
          yAxisSet[name] = `#${hex}`;
          if (name === "y_title_color") {
            d3.select(".yAxis-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".yAxis-text").attr("fill", `#${hex}`);
          }
        } else {
          legendSet[name] = `#${hex}`;
          if (name === "legend_title_color") {
            d3.select(".legend-title").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".legend-text-details").attr("fill", `#${hex}`);
          }
        }
        this.setState({
          themeSet: themeSet,
          xAxisSet: xAxisSet,
          yAxisSet: yAxisSet,
          legendSet: legendSet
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
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-legend-title",
          "legendSet",
          "legend_title_color"
        );
        this.bindColpickMethods(
          "#color-button-legend-text",
          "legendSet",
          "legend_text_color"
        );
      });
    }
  };

  showRename = obj => {
    this.setState(obj);
    if (obj.renameArr && obj.renameArr.length) {
      const { chartData, margin } = this.state;
      obj.renameArr.forEach((item, index) => {
        chartData[index].line = item;
      });
      const legend_max_length =
        d3.max(chartData, d => {
          return d.line.length;
        }) *
          8 +
        45;
      const groupDetail = getGroupMethod(
        chartData.length,
        20, //每组个数
        legend_max_length, //marginRight 向右移动的margin.right
        legend_max_length //addRight 每组加上一个right
      );
      const columnLength = chartData.length;
      groupDetail.arr.forEach((item, index) => {
        if (index == 0) {
          if (columnLength <= item.all) {
            margin["right"] = item.marginRight + 15;
          }
        } else {
          if (
            columnLength > groupDetail.arr[index - 1].all &&
            columnLength <= item.all
          ) {
            margin["right"] = item.marginRight + 15;
          }
        }
      });

      this.setState(
        {
          renameArr: obj.renameArr,
          chartData: chartData,
          groupDetail: groupDetail,
          margin: margin,
          legend_max_length: legend_max_length
        },
        () => {
          this.resizeChange("color_name");
        }
      );
    }
  };

  createSparseCurve = () => {
    const {
      width,
      height,
      margin,
      x_max_value,
      y_max_value,
      y_min_value,
      chartData,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      groupDetail,
      legend_max_length,
      category_color
    } = this.state;

    d3.selectAll(".charts").select("svg").remove();
    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "sparse-curve")
      .attr("width", width + margin.right)
      .attr("height", height);
    const xScale = d3
      .scaleLinear()
      .range([margin.left, width])
      .domain([-(x_max_value * 0.1), x_max_value + x_max_value * 0.1]);
    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([
        y_min_value - 0.1 * (y_max_value - y_min_value),
        y_max_value + 0.1 * (y_max_value - y_min_value)
      ]);
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickPadding(6)
      .tickSizeOuter(
        chartSet.add_border ? margin.top + margin.bottom - height : 0
      );
    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickPadding(6)
      .tickSizeOuter(chartSet.add_border ? margin.left - width : 0);

    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .attr("class", "xAxis-container")
      .call(xAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "xAxis-text")
          .attr("fill", xAxisSet.x_text_color)
          .attr("font-size", xAxisSet.x_text_size)
          .attr("font-family", xAxisSet.x_title_font);
      });
    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .attr("class", "yAxis-container")
      .call(yAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "yAxis-text")
          .attr("fill", yAxisSet.y_text_color)
          .attr("font-size", yAxisSet.y_text_size)
          .attr("font-family", yAxisSet.y_text_font);
      });

    svg
      .append("g")
      .attr("class", "main-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.left) / 2 + margin.left},${
          margin.top / 2
        })`
      )
      .append("text")
      .text(themeSet.main_title)
      .attr("class", "main-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeSet.main_title_color)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font);

    svg
      .append("g")
      .attr("class", "xAxis-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.left) / 2 + margin.left},${
          height - margin.bottom / 2 + 20
        })`
      )
      .append("text")
      .text(xAxisSet.x_title)
      .attr("class", "xAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeSet.main_title_color)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font);

    svg
      .append("g")
      .attr("class", "yAxis-title-container")
      .attr(
        "transform",
        `translate(${margin.left / 2},${
          (height - margin.top - margin.bottom) / 2 + margin.top
        }) rotate(-90)`
      )
      .append("text")
      .text(yAxisSet.y_title)
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeSet.main_title_color)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font);

    let lineGenOrigin = d3
      .line()
      .x(function (d) {
        return xScale(d.x);
      })
      .y(function (d) {
        return yScale(0);
      });

    let lineGen = d3
      .line()
      .x(function (d) {
        return xScale(d.x);
      })
      .y(function (d) {
        return yScale(d.y);
      });
    // .curve(d3.curveCatmullRom.alpha(0.5));

    let line_container = svg.append("g").attr("class", "line-container");

    chartData.forEach((item, index) => {
      line_container
        .append("g")
        .attr("class", `line-detail${index}`)
        .append("path")
        .attr("d", lineGenOrigin(item.lineValue))
        .transition()
        .duration(1500)
        .attr("d", lineGen(item.lineValue))
        .attr("stroke", () => {
          return category_color[index].color;
        })
        .attr("stroke-width", chartSet.bar_width)
        .attr("fill", "none")
        .style("cursor", "pointer");
      // .style("stroke-dasharray", "10, 10, 4, 4");
    });

    chartData.forEach(item => {
      item["boxSpot"] = [];
      item.boxValue.forEach(data => {
        const obj = {};
        obj["x"] = xScale(data.x);
        obj["y1"] = yScale(data.y1);
        obj["y2"] = yScale(data.y2);
        obj["y3"] = yScale(data.y3);
        obj["y4"] = yScale(data.y4);
        obj["y5"] = yScale(data.y5);
        item["boxSpot"].push(obj);
      });
    });

    let box_container = svg.append("g").attr("class", "box-container");

    if (chartSet.isDisplay) {
      chartData.forEach((item, index) => {
        let box_container_detail = box_container
          .append("g")
          .attr("class", `box-detail${index}`);
        item.boxSpot.forEach(data => {
          this.drawBoxMethods(
            box_container_detail,
            data,
            index,
            category_color
          );
        });
      });
    }

    //下面是图例
    svg
      .append("g")
      .attr("class", "legend-title-container")
      .attr("transform", `translate(${width + 15},${margin.top + 10})`)
      .append("text")
      .text(legendSet.legend_title)
      .attr("class", "legend-title")
      .attr("text-anchor", "start")
      .attr("font-size", legendSet.legend_title_size)
      .attr("font-family", legendSet.legend_title_font)
      .attr("fill", legendSet.legend_title_color);

    let legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr("transform", `translate(${width + 15},${margin.top + 20})`);

    for (let i = 0; i < chartData.length; i++) {
      let rect_details = legend_container
        .append("rect")
        .attr("class", `line-legend${i}`)
        .style("cursor", "pointer")
        .attr("width", 20)
        .attr("height", 6)
        .attr("isClick", "true")
        .attr("index", i)
        .attr("fill", category_color[i].color)
        .attr("stroke", category_color[i].color)
        .on("click", function (e) {
          const index = parseInt(d3.select(this).attr("index"));
          if (d3.select(this).attr("isClick") === "true") {
            d3.select(this).attr("isClick", "false").attr("fill", "#ffffff");
            d3.selectAll(`.line-detail${index}`).attr("visibility", "hidden");
          } else {
            d3.select(this)
              .attr("isClick", "true")
              .attr("fill", category_color[index].color);
            d3.selectAll(`.line-detail${index}`).attr("visibility", "visible");
          }
        });

      let circle_details;

      if (chartSet.isDisplay) {
        circle_details = legend_container
          .append("circle")
          .attr("class", `box-legend${i}`)
          .attr("r", "5")
          .style("cursor", "pointer")
          .attr("index", i)
          .attr("isClick", "true")
          .attr("fill", category_color[i].color)
          .attr("stroke", category_color[i].color)
          .on("click", function (e) {
            const index = parseInt(d3.select(this).attr("index"));
            if (d3.select(this).attr("isClick") === "true") {
              d3.select(this).attr("isClick", "false").attr("fill", "#ffffff");
              d3.selectAll(`.box-detail${index}`).attr("visibility", "hidden");
            } else {
              d3.select(this)
                .attr("isClick", "true")
                .attr("fill", category_color[index].color);
              d3.selectAll(`.box-detail${index}`).attr("visibility", "visible");
            }
          });
      }

      let text_details = legend_container
        .append("text")
        .text(chartData[i].line)
        .attr("class", "legend-text-details")
        .attr("text-anchor", "start")
        .attr("fill", legendSet.legend_text_color)
        .attr("font-family", legendSet.legend_text_font)
        .attr("font-size", legendSet.legend_text_size);

      if (groupDetail.group == 1) {
        rect_details
          .attr("x", () => {
            return 0;
          })
          .attr("y", () => {
            return 15 * i + 2;
          });

        if (chartSet.isDisplay) {
          circle_details
            .attr("cx", () => {
              return 35;
            })
            .attr("cy", () => {
              return 15 * i + 5;
            });
        }

        text_details
          .attr("x", () => {
            return chartSet.isDisplay ? 45 : 30;
          })
          .attr("y", () => {
            return 15 * i + 5 + 3;
          });
      } else {
        groupDetail.arr.forEach((item, index) => {
          if (index == 0) {
            if (i <= item.all - 1) {
              rect_details
                .attr("x", () => {
                  return 0;
                })
                .attr("y", () => {
                  return 15 * i + 2;
                });

              if (chartSet.isDisplay) {
                circle_details
                  .attr("cx", () => {
                    return 35;
                  })
                  .attr("cy", () => {
                    return 15 * i + 5;
                  });
              }

              text_details
                .attr("x", () => {
                  return chartSet.isDisplay ? 45 : 30;
                })
                .attr("y", () => {
                  return 15 * i + 5 + 3;
                });
            }
          } else {
            if (i <= item.all - 1 && i > groupDetail.arr[index - 1].all - 1) {
              rect_details
                .attr("x", () => {
                  return index * legend_max_length;
                })
                .attr("y", () => {
                  return 15 * (i - groupDetail.arr[index - 1].all) + 2;
                });

              if (chartSet.isDisplay) {
                circle_details
                  .attr("cx", () => {
                    return index * legend_max_length + 35;
                  })
                  .attr("cy", () => {
                    return 15 * (i - groupDetail.arr[index - 1].all) + 5;
                  });
              }

              text_details
                .attr("x", () => {
                  return chartSet.isDisplay
                    ? index * legend_max_length + 45
                    : index * legend_max_length + 30;
                })
                .attr("y", () => {
                  return 15 * (i - groupDetail.arr[index - 1].all) + 5 + 3;
                });
            }
          }
        });
      }
    }
  };

  drawBoxMethods = (box_container_detail, item, index, color) => {
    const { linesWidth, rectWidth, chartSet, margin } = this.state;
    const lineArr = [];

    //计算其余各点的坐标点
    //line1 最上方的直线
    lineArr[0] = {
      drop1: {
        x: item.x - linesWidth,
        y: item.y1
      },
      drop2: {
        x: item.x + linesWidth,
        y: item.y1
      }
    };

    //line2 最下方的直线
    lineArr[1] = {
      drop1: {
        x: item.x - linesWidth,
        y: item.y5
      },
      drop2: {
        x: item.x + linesWidth,
        y: item.y5
      }
    };

    //line3 上方的竖线
    lineArr[2] = {
      drop1: {
        x: item.x,
        y: item.y1
      },
      drop2: {
        x: item.x,
        y: item.y2
      }
    };

    //line4 下方的竖线
    lineArr[3] = {
      drop1: {
        x: item.x,
        y: item.y4
      },
      drop2: {
        x: item.x,
        y: item.y5
      }
    };

    //line5中间的横线
    lineArr[4] = {
      drop1: {
        x: item.x - rectWidth,
        y: item.y3
      },
      drop2: {
        x: item.x + rectWidth,
        y: item.y3
      }
    };

    //path
    const pathDrop = {
      drop1: {
        x: item.x + rectWidth,
        y: item.y2
      },
      drop2: {
        x: item.x - rectWidth,
        y: item.y2
      },
      drop3: {
        x: item.x - rectWidth,
        y: item.y4
      },
      drop4: {
        x: item.x + rectWidth,
        y: item.y4
      },
      drop5: {
        x: item.x + rectWidth,
        y: item.y2
      }
    };

    box_container_detail
      .append("path")
      .attr(
        "d",
        `M${pathDrop.drop1.x},${margin.top}L${pathDrop.drop2.x},${margin.top}L${
          pathDrop.drop3.x
        },${margin.top}L${pathDrop.drop4.x},${margin.top}L${pathDrop.drop5.x},${
          margin.top
        }L${pathDrop.drop1.x},${margin.top}${this.getPathMethodsOrigin(
          lineArr
        )}`
      )
      // .on("mouseover", function (e) {
      //   // console.log(this);
      // })
      .transition()
      .duration(1500)
      .attr(
        "d",
        `M${pathDrop.drop1.x},${pathDrop.drop1.y}L${pathDrop.drop2.x},${
          pathDrop.drop2.y
        }L${pathDrop.drop3.x},${pathDrop.drop3.y}L${pathDrop.drop4.x},${
          pathDrop.drop4.y
        }L${pathDrop.drop5.x},${pathDrop.drop5.y}L${pathDrop.drop1.x},${
          pathDrop.drop1.y
        }${this.getPathMethods(lineArr)}`
      )
      .attr("stroke", color[index].color)
      .attr("stroke-width", chartSet.bar_width)
      .attr("fill", "#ffffff")
      .style("cursor", "pointer");
  };

  //返回字符串路径
  getPathMethods = lineArr => {
    let pathStr = "";
    lineArr.map(item => {
      pathStr += `M${item.drop1.x},${item.drop1.y}L${item.drop2.x},${item.drop2.y}`;
    });
    return pathStr;
  };

  getPathMethodsOrigin = lineArr => {
    let margin = this.state.margin;
    let pathStr = "";
    lineArr.map(item => {
      pathStr += `M${item.drop1.x},${margin.top}L${item.drop2.x},${margin.top}`;
    });
    return pathStr;
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.rarefactionPubSub);
  }

  submitClick = () => {
    let smap = [];
    let { index, type, treat, resultArr } = this.state;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      index: index,
      type: type,
      treat: treat,
      arr: resultArr
    };
    arr = arr.filter(item => item.status === true);
    arr.forEach(item => {
      item.list.forEach(val => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (!smap.length) {
      message.warn("对应分组不能为空！");
      return;
    }
    this.setState({
      updateing: true
    });
    handleFetchPostJson("imdiv/rarefaction/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      type: type,
      index: index
    }).then(res => {
      if (res && res.data.code === 2000) {
        PubSub.publish("delRecordAnalysis", {
          analysisType: "diversity"
        });
        let index = store
          .getState()
          .paramData.param_record.findIndex(
            (item, i) => item.record === res.data.rnumber
          );
        if (
          res.data.is_async ||
          (res.data.is_async !== false && index === -1)
        ) {
          message.success(
            <span
              style={{
                display: "inline-block",
                textAlign: "left",
                verticalAlign: "top"
              }}
            >
              分析任务已提交，请稍后选择刷新！ <br />
              <span style={{ marginLeft: -25 }}>
                记录号为：{res.data.rnumber}
              </span>
            </span>
          );
        } else {
          message.success(`分析成功，记录号为：${res.data.rnumber}`);
          this.setState({
            recordValue: res.data.rnumber
            // updateing: false
          });
          this.sequence({
            project_id: this.state.project_id,
            record: res.data.rnumber
          });
        }
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.error(res.data.message);
      }
      this.setState({
        updateing: false
      });
    });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/rare_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        if (res.data.table.messages) {
          message.warning(res.data.table.messages);
          this.state.message_tip = true;
        } else {
          this.state.message_tip = false;
          const chartData = res.data.table;
          const margin = this.state.margin;
          const depthArr = [],
            valueArr = [];
          chartData.forEach(item => {
            item["lineValue"] = [];
            item["boxValue"] = [];
            item.matrix.forEach(data => {
              const obj = {},
                box_obj = {};
              obj["x"] = data[0];
              obj["y"] = data[3];
              box_obj["x"] = data[0];
              box_obj["y1"] = data[5];
              box_obj["y2"] = data[4];
              box_obj["y3"] = data[3];
              box_obj["y4"] = data[2];
              box_obj["y5"] = data[1];

              item["lineValue"].push(obj);
              item["boxValue"].push(box_obj);
              depthArr.push(data[0]);
              data.forEach((d, index) => {
                if (index !== 0) {
                  valueArr.push(d);
                }
              });
            });
          });

          const x_max_value = d3.max(depthArr, d => {
            return d;
          });
          const y_max_value = d3.max(valueArr, d => {
            return d;
          });
          const y_min_value = d3.min(valueArr, d => {
            return d;
          });

          const legend_max_length =
            d3.max(chartData, d => {
              return d.line.length;
            }) *
              8 +
            45;
          const groupDetail = getGroupMethod(
            chartData.length,
            20, //每组个数
            legend_max_length, //marginRight 向右移动的margin.right
            legend_max_length //addRight 每组加上一个right
          );
          const columnLength = chartData.length;
          groupDetail.arr.forEach((item, index) => {
            if (index == 0) {
              if (columnLength <= item.all) {
                margin["right"] = item.marginRight + 15;
              } else {
                margin["right"] = item.marginRight + 15;
              }
            } else {
              if (
                columnLength > groupDetail.arr[index - 1].all &&
                columnLength <= item.all
              ) {
                margin["right"] = item.marginRight + 15;
              }
            }
          });

          let renameArr = [];
          chartData.forEach(item => {
            renameArr.push(item.line);
          });

          this.setState(
            {
              x_max_value: x_max_value,
              y_max_value: y_max_value,
              y_min_value: y_min_value,
              chartData: chartData,
              groupDetail: groupDetail,
              legend_max_length: legend_max_length,
              renameArr: renameArr
            },
            () => {
              this.resizeChange("color_name");
            }
          );
        }
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        this.state.message_tip = true;
        message.error(res.data.message);
      }
    });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    let obj = params.type
      ? {}
      : {
          type: "group",
          index: "Chao1"
        };
    this.setState({
      ...obj,
      ...other,
      resultArr: arr
    });
  };

  // 分析记录
  recordSelect = value => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
      this.setState({
        record: value
      });
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    if (type == "table") {
      handleFetchPostJson("/imdiv/rare_table/", {
        project_id: this.state.project_id
      }).then(res => {
        if (res.data.code === 2000) {
          window.location.href = res.data.return_url;
        }
      });
    } else {
      const svg = document.querySelector("#sparse-curve");
      if (svg == null) {
        message.info("绘图失败，暂不支持下载！");
        return;
      }
      const xml = new XMLSerializer().serializeToString(svg);
      handleFetchPostJson("transformer/svg", {
        source: xml,
        prefix: "稀疏曲线",
        type: type,
        size: [this.state.width + this.state.margin.right, this.state.height]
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
    }
  };

  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  storageButton = () => {
    const { project_id, recordValue, width, height, margin } = this.state;
    const svg = document.querySelector("#sparse-curve");
    if (svg == null) {
      message.info("存入报告失败");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    const params = {
      project_info: {
        project_id: project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: {
        source: xml,
        prefix: "稀疏曲线",
        size: [width + margin.right, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  // 删除分组
  delGroupFn = value => {
    let params = {
      project_id: this.state.project_id
    };
    this.setState({
      delGroup: value
    });
    this.sequence(params);
  };

  modalContent = () => {
    this.setState({
      modalVisible: true
    });
  };

  handleCancel = category_color => {
    this.setState({
      modalVisible: false,
      category_color: category_color
    });
  };

  handleOk = category_color => {
    this.setState(
      {
        modalVisible: false,
        category_color: category_color
      },
      () => {
        this.resizeChange();
      }
    );
  };

  formValueChange = (value, name) => {
    this.selectChartChange(value, "chartSet", name);
  };

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      index,
      type,
      newPlan,
      recordValue,
      renameVisible,
      renameArr,
      updateing,
      delGroup,
      modalVisible,
      category_color,
      colorCycle,
      colorOrigin
    } = this.state;
    return (
      <div className="analysis-container">
        <ColorMpdalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartSet.color_name,
            formValueChange: this.formValueChange,
            colorCycle: colorCycle,
            colorOrigin: colorOrigin,
            reset: this.state.resetColor
          }}
        />
        <HeaderComponent firstTitle="Alpha多样性分析" secondTitle="稀疏曲线" />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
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
                <div style={{ marginBottom: "15px" }}>
                  <AnalysisRecordComponent
                    {...{
                      delGroup,
                      refresh: true,
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      renameVisible,
                      showHideRename: this.showRename,
                      renameArr,
                      rename: true,
                      qzv: false,
                      analysisType: "diversity"
                    }}
                  />
                </div>
                <div className="project-overview-other chart-container">
                  <div className="charts"></div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={this.state.isFold}
              foldCallBack={this.foldCallBack}
            />
            <Tabs
              activeKey={this.state.activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={sparseCurve_data} />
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
                        project_id: this.state.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet,
                        delGroupFn: this.delGroupFn,
                        analysisType: "diversity"
                      }}
                    />
                    <SelectAnalysisComponent
                      value={index}
                      selectOptionsArr={indexOptionArr}
                      labelName="指数类型"
                      selectChange={value => this.selectChange("index", value)}
                      isValue={true}
                    />
                    <RadioAnalysisComponent
                      labelName="绘图方式"
                      radioValue={type}
                      radioList={[
                        { value: "group", name: "按分组" },
                        {
                          value: "sample",
                          name: "按样本"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "type")}
                      isValue={true}
                    />
                  </div>
                </div>
                <div className="button-container">
                  {updateing ? (
                    <div className="form-content-button">
                      <Icon type="loading" /> 运行中
                    </div>
                  ) : (
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
                  )}
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview chart-adjustment-conatiner">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                    onChange={this.collapseChange}
                  >
                    <Panel
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <div className="modal-content-new-container">
                            <SelectIconColumnComponent
                              value={chartSet.color_name}
                              isValue={true}
                              labelName="图表颜色"
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "color_name"
                                )
                              }
                            />
                            <IconFontSymbol
                              icon={"icon-add_group"}
                              iconClass="icon-new-svg"
                              onClick={this.modalContent}
                            />
                          </div>
                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加边框"
                            checked={chartSet.add_border}
                            checkboxChartChange={this.checkboxChartChange}
                          />
                          <SelectComponent
                            labelName="线条宽度"
                            selectOptionsArr={[
                              "0.4",
                              "0.8",
                              "1.2",
                              "1.6",
                              "2.0",
                              "2.4"
                            ]}
                            value={chartSet.bar_width}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "bar_width"
                              )
                            }
                          />
                          <RadioComponent
                            radioArr={[
                              { value: true, name: "是" },
                              { value: false, name: "否" }
                            ]}
                            value={chartSet.isDisplay}
                            labelName="显示箱线图"
                            radioChartChange={value => {
                              this.radioChartChange(value, "isDisplay");
                            }}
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
                          rotateValue={xAxisSet.x_text_rotate}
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
                          rotateValue={yAxisSet.y_text_rotate}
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

                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={legendSet.legend_title_color}
                          color_button={"color-button-legend-title"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "legendSet",
                              "legend_title"
                            )
                          }
                          fontsizeValue={legendSet.legend_title_size}
                          fontValue={legendSet.legend_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "title"
                            );
                          }}
                        />
                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={legendSet.legend_text_color}
                          color_button={"color-button-legend-text"}
                          type="tag"
                          rotateValue={legendSet.legend_text_rotate}
                          fontsizeValue={legendSet.legend_text_size}
                          fontValue={legendSet.legend_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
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
export default SparseCurve;
