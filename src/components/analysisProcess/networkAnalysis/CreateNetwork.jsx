import React, { Component } from "react";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  ColpickComponent,
  InputAddonAnalysisComponent,
  RadioAnalysisComponent,
  IconFoldComponent,
  RadioComponent
} from "../../common/analysisCommon/FormComponent";
import { removeColPickMethod } from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import store from "../../../redux/config/Store";
import { createNetwork_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import $ from "jquery";
import { history } from "../../../App";

const { TabPane } = Tabs;
const { Panel } = Collapse;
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
  }
];
const colorArr = ["#3B4992", "#EE0000", "#008B45"];
const long_chapter = "6_network/6.1_construction";
const chapter = "construction";

class CreateNetwork extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      chartSet: {
        line_color: "#000000",
        legend_pos: "outside"
      },
      themeSet: {
        main_title: "Chi-Square vs. Threshold",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "Threshold",
        x_title_font: "Arial",
        x_title_size: "12",
        x_text_size: "12",
        x_text_font: "Arial",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "Chi-Square",
        y_title_font: "Arial",
        y_title_size: "12",
        y_text_size: "12",
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      width: 0,
      height: 0,
      margin: {
        top: 40,
        right: 140,
        bottom: 50,
        left: 80
      },
      yScale_max: 0,
      xScale_max: 0,
      xScale_min: 0,
      lineArr: [],
      chartData: [],
      otu_size: 10,
      otu_freq: "",
      auto_r: true,
      pos_r: 0.6,
      neg_r: 0.6,
      threshold: 0.6,
      treat: "",
      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      resultArr: [],
      renameArr: [],
      renameVisible: false,
      isFold: false,
      delGroup: "",
      runBool: false
    };
  }

  componentDidMount() {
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
    this.constructionPubSub = PubSub.subscribe(
      "delRecordTask",
      (type, data) => {
        requestParams = {};
        let recordParams = "origin";
        let { state } = this.props.location;
        if (data.route !== location.pathname) return;
        // if (data.analysisType === "diversity") {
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
        // }
      }
    );
    window.addEventListener("resize", this.resizeChange);
  }

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth * 0.95,
            height: clientHeight * 0.78
          },
          () => {
            if (!this.state.message_tip) {
              this.createNetwork();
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

  inputAnalysisChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  radioChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  radioChartChange = value => {
    const { chartSet, margin } = this.state;
    chartSet["legend_pos"] = value;
    margin["right"] = value == "outside" ? 140 : 10;
    this.setState(
      {
        chartSet: chartSet
      },
      () => {
        this.createNetwork();
      }
    );
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      d3.select(".main-title-text").text(value);
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      d3.select(".xAxis-title-text").text(value);
    } else {
      yAxisSet[name] = value;
      d3.select(".yAxis-title-text").text(value);
    }
    this.setState({
      themeSet: themeSet,
      xAxisSet: xAxisSet,
      yAxisSet: yAxisSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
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
    } else {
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
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet, chartSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          d3.select(".main-title-text").attr("fill", `#${hex}`);
        } else if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
          this.createNetwork();
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
          if (name === "x_title_color") {
            d3.select(".xAxis-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".xAxis-text").attr("fill", `#${hex}`);
          }
        } else {
          yAxisSet[name] = `#${hex}`;
          if (name === "y_title_color") {
            d3.select(".yAxis-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".yAxis-text").attr("fill", `#${hex}`);
          }
        }
        this.setState({
          chartSet: chartSet,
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
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet",
          "chartSet",
          "line_color"
        );
      });
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.constructionPubSub);
  }

  createNetwork = () => {
    const {
      chartData,
      width,
      height,
      xScale_max,
      xScale_min,
      yScale_max,
      margin,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      threshold
    } = this.state;

    d3.selectAll(".charts").select("svg").remove();
    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "createNetwork")
      .attr("width", width)
      .attr("height", height);

    const offsetX =
      $("#createNetwork").offset().left - $(".charts").offset().left;

    const xScale = d3
      .scaleLinear()
      .range([margin.left, width - margin.right])
      .domain([xScale_min * 0.95, xScale_max * 1.02]);

    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([0, yScale_max * 1.05]);

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(-(height - margin.top - margin.bottom));
    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(-(width - margin.left - margin.right));

    const thresholdX = xScale(threshold);
    const thresholdMaxY = yScale(0);
    const thresholdMinY = yScale(yScale_max * 1.05);
    svg
      .append("g")
      .attr("class", "threshold")
      .append("line")
      .attr("class", "threshold-line")
      .attr("x1", thresholdX + 0.5)
      .attr("y1", thresholdMinY)
      .attr("x2", thresholdX + 0.5)
      .attr("y2", thresholdMaxY)
      .attr("stroke-width", 2)
      .attr("stroke", "rgba(0, 0, 0, 0.5)")
      .attr("threshold", threshold)
      .on("mouseover", function () {
        d3.select(".tips-threshold")
          .style("display", "block")
          .style("left", d3.event.x + 10 + "px")
          .style("top", d3.event.y + "px")
          .text(`阈值：${threshold}`);
      })
      .on("mouseout", function () {
        d3.select(".tips-threshold").style("display", "none");
      });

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
        `translate(${(width - margin.left - margin.right) / 2 + margin.left},${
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
        `translate(${(width - margin.right) / 2 + margin.left / 2},${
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
          (height - margin.top) / 2 + margin.bottom / 2
        }) rotate(-90)`
      )
      .append("text")
      .text(yAxisSet.y_title)
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeSet.main_title_color)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font);

    let lineGen = d3
      .line()
      .x(function (d) {
        return xScale(d.x);
      })
      .y(function (d) {
        return yScale(d.y);
      });

    const newChartData = [];
    chartData.forEach(item => {
      let obj = {};
      obj["x"] = item[0];
      obj["y"] = item[1];
      newChartData.push(obj);
    });

    svg
      .append("g")
      .attr("class", "line-container")
      .append("path")
      .attr("d", lineGen(newChartData))
      .attr("stroke", chartSet.line_color)
      .attr("stroke-width", "1")
      // .style("stroke-dasharray", "1000,1000")
      .attr("fill", "none");
    // .transition()
    // .duration(4000)
    // .styleTween("stroke-dashoffset", function() {
    //   return d3.interpolateNumber(2000, 0);
    // });

    // svg
    //   .append("g")
    //   .attr("class", "spot-rect-container")
    //   .selectAll("rect-detail")
    //   .data(newChartData)
    //   .enter()
    //   .append("rect")
    //   .attr("x", d => {
    //     return xScale(d.x) - 3;
    //   })
    //   .attr("y", d => {
    //     return yScale(d.y) - 3;
    //   })
    //   .attr("width", 6)
    //   .attr("height", 6)
    //   .attr("fill", chartSet.line_color);

    svg
      .append("g")
      .attr("class", "spot-circle-container")
      .selectAll("circle-detail")
      .data(newChartData)
      .enter()
      .append("circle")
      .attr("cx", d => {
        return xScale(d.x);
      })
      .attr("cy", d => {
        return yScale(d.y);
      })
      .attr("r", 3)
      .attr("fill", chartSet.line_color)
      .style("cursor", "pointer")
      .on("mouseover", e => {
        d3.select(".tips-content1")
          .style("display", "block")
          .style("left", xScale(e.x) + 15 + offsetX + "px")
          .style("top", yScale(e.y) - 15 + "px");
        d3.select(".data-tips1").text(e.x);
        d3.select(".value-tips1").text(e.y);
      })
      .on("mouseout", () => {
        d3.select(".tips-content1").style("display", "none");
      });
    svg
      .append("g")
      .attr("class", "dash-container")
      .selectAll(".dash-detail")
      .data(this.state.lineArr)
      .enter()
      .append("line")
      .attr("x1", margin.left)
      .attr("y1", d => {
        return yScale(d.value);
      })
      .attr("x2", width - margin.right)
      .attr("y2", d => {
        return yScale(d.value);
      })
      .style("stroke-dasharray", "5,1")
      .attr("stroke", (d, i) => {
        return colorArr[i];
      })
      .attr("stroke-width", "1.5");

    this.legendContainer(svg, chartSet.legend_pos);
  };

  legendContainer = (svg, legend_pos) => {
    const { width, margin } = this.state;
    const legend_container = svg.append("g").attr("class", "legend-container");
    if (legend_pos != "outside") {
      legend_container
        .append("path")
        .attr(
          "d",
          `M${width - margin.right - 150} ${margin.top}L${
            width - margin.right - 150
          } ${margin.top + 80}L${width - margin.right} ${margin.top + 80}`
        )
        .attr("stroke", "#000000")
        .attr("fill", "none");
    }

    legend_container
      .selectAll(".legend-detail-line")
      .data(this.state.lineArr)
      .enter()
      .append("line")
      .attr("class", "line-details")
      .attr(
        "x1",
        legend_pos == "outside"
          ? width - margin.right + 10
          : width - margin.right - 130
      )
      .attr("y1", (d, i) => {
        return legend_pos == "outside"
          ? margin.top + 20 * i + 100
          : margin.top + 20 * i + 20;
      })
      .attr(
        "x2",
        legend_pos == "outside"
          ? width - margin.right + 50
          : width - margin.right - 80
      )
      .attr("y2", (d, i) => {
        return legend_pos == "outside"
          ? margin.top + 20 * i + 100
          : margin.top + 20 * i + 20;
      })
      .attr("stroke", (d, i) => {
        return colorArr[i];
      })
      .style("stroke-dasharray", "5,5")
      .attr("stroke-width", "2");
    legend_container
      .selectAll(".legend-detail-text")
      .data(this.state.lineArr)
      .enter()
      .append("text")
      .attr("class", "line-details-text")
      .text(d => {
        return d.name.split("=")[0].toUpperCase();
      })
      .attr("x", (d, i) => {
        return legend_pos == "outside"
          ? width - margin.right + 55
          : width - margin.right - 80;
      })
      .attr("y", (d, i) => {
        return legend_pos == "outside"
          ? margin.top + 20 * i + 100 + 5
          : margin.top + 20 * i + 20 + 5;
      })
      .attr("font-size", "13px")
      .attr("text-anchor", "start")
      .attr("font-style", "italic");

    legend_container
      .selectAll(".legend-detail-text1")
      .data(this.state.lineArr)
      .enter()
      .append("text")
      .attr("class", "line-details-text1")
      .text(d => {
        return "=" + d.name.split("=")[1];
      })
      .attr("x", (d, i) => {
        return legend_pos == "outside"
          ? width - margin.right + 55 + 10
          : width - margin.right - 80 + 10;
      })
      .attr("y", (d, i) => {
        return legend_pos == "outside"
          ? margin.top + 20 * i + 100 + 5
          : margin.top + 20 * i + 20 + 5;
      })
      .attr("font-size", "13px")
      .attr("text-anchor", "start");
    // .attr("font-style", "italic");
  };

  submitClick = () => {
    // message.warning("示例数据暂不支持分析！");
    // return false;
    let smap = [];
    let {
      otu_size,
      otu_freq,
      auto_r,
      pos_r,
      neg_r,
      treat,
      resultArr,
      runBool
    } = this.state;
    if (runBool) return;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      treat: treat,
      arr: resultArr,
      otu_size: otu_size,
      otu_freq: otu_freq,
      auto_r: auto_r,
      pos_r: pos_r,
      neg_r: neg_r
    };
    arr = arr.filter(item => item.status === true);
    arr.forEach(item => {
      item.list.forEach(val => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });

    let allSample = [];
    resultArr.forEach(item => {
      if (item.status) {
        item.list.forEach(data => {
          if (data.status) {
            allSample.push(data.value);
          }
        });
      }
    });

    if (allSample.length < 10) {
      message.warn("样本数必须≥10");
      return false;
    }

    this.setState({
      runBool: true
    });
    handleFetchPostJson("imdiv/construction/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      otu_size: otu_size,
      otu_freq: otu_freq,
      auto_r: auto_r,
      pos_r: pos_r,
      neg_r: neg_r
    })
      .then(res => {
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
              `分析任务已提交,请稍后选择刷新,记录号为：${res.data.rnumber}`
            );
          } else {
            this.setState({
              recordValue: res.data.rnumber
            });
            message.success(`分析成功！记录号为：${res.data.rnumber}`);
            this.sequence(
              {
                project_id: this.state.project_id,
                record: res.data.rnumber
              },
              "run"
            );
          }
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
        this.setState({
          runBool: false
        });
      })
      .catch(err => {
        this.setState({
          runBool: false
        });
      });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/construction_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        if (res.data.table.messages || res.data.table.message) {
          message.warning(res.data.table.messages || res.data.table.message);
          this.state.message_tip = true;
        } else {
          this.state.message_tip = false;
          const chartData = [...res.data.table.chartData];
          const xScale_max = d3.max(chartData, d => {
            return d[0];
          });
          const xScale_min = d3.min(chartData, d => {
            return d[0];
          });
          const yScale_max = d3.max(chartData, d => {
            return d[1];
          });
          this.setState(
            {
              xScale_max: xScale_max,
              xScale_min: xScale_min,
              yScale_max: yScale_max,
              chartData: chartData,
              threshold: res.data.table.threshold,
              otu_freq: res.data.otu_freq !== null ? res.data.otu_freq : "",
              neg_r: res.data.neg_r,
              otu_size: res.data.otu_size,
              pos_r: res.data.pos_r,
              auto_r:
                res.data.auto_r === "True" || res.data.auto_r === true
                  ? true
                  : false,
              lineArr: [...res.data.table.lineValue]
            },
            () => {
              this.resizeChange();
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
    let obj = params.otu_size
      ? {}
      : {
          otu_size: 10,
          otu_freq: "",
          auto_r: true,
          pos_r: 0.6,
          neg_r: 0.6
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
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const svg = document.querySelector("#createNetwork");
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "关联网格",
      type: type,
      size: [this.state.width, this.state.height]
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

  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  storageButton = () => {
    const { project_id, recordValue, width, height } = this.state;
    const svg = document.querySelector("#createNetwork");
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
        prefix: "关联网格",
        size: [width, height]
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

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      newPlan,
      recordValue,
      renameVisible,
      renameArr,
      otu_size,
      otu_freq,
      auto_r,
      pos_r,
      neg_r,
      delGroup,
      runBool
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="关联网络分析"
          secondTitle="关联网络的构建"
          // detail={{ ...this.props.param_data.callbackParams }}
        />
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
                      spinTime: 1000,
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      renameVisible,
                      renameArr,
                      rename: false,
                      qzv: false,
                      // isDelete: true,
                      analysisType: "diversity",
                      reload: () => {
                        this.sequence(
                          {
                            project_id: this.state.project_id,
                            record:
                              recordValue === "origin" ? null : recordValue
                          },
                          "reload"
                        );
                      }
                    }}
                  />
                </div>
                <div className="project-overview-other chart-container">
                  <div className="charts">
                    <div className="tips-content1">
                      <div>
                        <span>X轴</span>
                        <span className="data-tips1"></span>
                      </div>
                      <div>
                        <span>Y轴</span>
                        <span className="value-tips1"></span>
                      </div>
                    </div>
                    <div className="tips-threshold"></div>
                  </div>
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
                  <CollapseComponent collapseData={createNetwork_data} />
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
                    <span
                      className="form-content-label input-label"
                      style={{ marginBottom: "10px" }}
                    >
                      数据过滤
                    </span>
                    <InputAddonAnalysisComponent
                      inputValue={otu_size}
                      inputAnalysisChange={value => {
                        this.inputAnalysisChange("otu_size", value);
                      }}
                      labelName="物种"
                      leftTip="丰度低于"
                      placeholder="[3,30]"
                      tipContents="去除丰度低于设定值的ASV/OTU。"
                    />
                    <InputAddonAnalysisComponent
                      inputValue={otu_freq}
                      inputAnalysisChange={value => {
                        this.inputAnalysisChange("otu_freq", value);
                      }}
                      labelName=""
                      leftTip="频数低于"
                      placeholder="[5,20]"
                      tipContents="去除样品中出现次数低于设定值的ASV/OTU。"
                    />

                    <span
                      className="form-content-label input-label"
                      style={{ marginBottom: "10px" }}
                    >
                      相似度阈值
                    </span>

                    <RadioAnalysisComponent
                      labelName=""
                      radioValue={auto_r}
                      radioList={[
                        { value: true, name: "自动取值" },
                        {
                          value: false,
                          name: "手动输入"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "auto_r")}
                      isValue={true}
                      tipContents="自动取值：根据RMT确定相似度阈值。如果RMT未能确定，使用0.6作为正/负相关 的相似度阈值。
                      手动输入：自定义相似度阈值。 "
                    />
                    {!auto_r && (
                      <InputAddonAnalysisComponent
                        inputValue={pos_r}
                        inputAnalysisChange={value => {
                          this.inputAnalysisChange("pos_r", value);
                        }}
                        labelName=""
                        leftTip="正向关"
                        placeholder="[0.6,1]"
                      />
                    )}
                    {!auto_r && (
                      <InputAddonAnalysisComponent
                        inputValue={neg_r}
                        inputAnalysisChange={value => {
                          this.inputAnalysisChange("neg_r", value);
                        }}
                        labelName=""
                        leftTip="负相关"
                        placeholder="[0.6,1]"
                      />
                    )}
                  </div>
                </div>
                <div className="button-container">
                  <div
                    className="form-content-button"
                    onClick={this.submitClick}
                  >
                    {runBool ? (
                      <span>
                        <Icon type="loading" style={{ marginRight: 5 }} />
                        运行中
                      </span>
                    ) : (
                      "运行"
                    )}
                  </div>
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
                      header="图表设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            bg_color={chartSet.line_color}
                            color_button={"color-button-chartSet"}
                            label_name="图表颜色"
                          />
                          <RadioComponent
                            radioArr={[
                              { value: "outside", name: "外部" },
                              { value: "inside", name: "内部" }
                            ]}
                            value={chartSet.legend_pos}
                            labelName="图例位置"
                            radioChartChange={this.radioChartChange}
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
                          isValue={true}
                          inputValue={themeSet.main_title}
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
                          isValue={true}
                          inputValue={xAxisSet.x_title}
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
                          isValue={true}
                          inputValue={yAxisSet.y_title}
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

export default CreateNetwork;
