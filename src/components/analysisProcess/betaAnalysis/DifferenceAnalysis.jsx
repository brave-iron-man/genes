import React, { Component } from "react";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import { history } from "../../../App";
import { Tabs, Icon, Collapse, message, Select } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  removeColPickMethod,
  renderOptionMethod,
  getOldMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  SelectAnalysisComponent,
  ColpickComponent,
  IconFoldComponent,
  CheckboxComponent,
  SelectIconColumnComponent,
  valueArr,
  coloArr,
  Transparency
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { differenceAnalysis_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import $ from "jquery";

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
const long_chapter = "4_beta_div/4.4_group_diff";
const chapter = "group_diff";

class DifferenceAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isinputValue: false,
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      chartSet: {
        line_color: "#000000",
        add_border: true,
        fill_color: "first_color",
        opacity: 1
      },
      themeSet: {
        main_title: "Distances to ",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_text_size: "12",
        x_text_font: "Arial",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "Distance",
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
        right: 50,
        bottom: 80,
        left: 100
      },
      linesWidth: 20, //箱线图的上边线与下边线定义的宽度值
      rectWidth: 20, //中间矩形的宽度值
      yScale_max: 0,
      yScale_min: 0,
      allGroup: [],
      chartData: [],
      method: "bray_curtis",
      test: "permanova",
      treat: "",
      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      resultArr: [],
      renameArr: [],
      renameVisible: false,
      groupSelect: [],
      selectValue: "",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false,
      updateing: false,
      isFold: false,
      isTree: true,
      delGroup: "",

      category_color: [],
      modalVisible: false,
      old_obj: {}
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

    handleFetchPostJson(processApi.tree, {
      project_id: this.state.project_id
    }).then(res => {
      if (res && res.data.code === 2000) {
        let isTreeArr = [];
        res.data.table.forEach(item => {
          if (item.name === "unrooted_tree.tre" && item.url !== null) {
            isTreeArr.push(item.name);
          }
          if (item.name === "rooted_tree.tre" && item.url !== null) {
            isTreeArr.push(item.name);
          }
        });

        if (
          isTreeArr.indexOf("unrooted_tree.tre") !== -1 &&
          isTreeArr.indexOf("rooted_tree.tre") !== -1
        ) {
          this.setState({
            isTree: true
          });
        } else {
          this.setState({
            isTree: false
          });
        }
      } else {
        message.error(res.data.message);
      }
    });
    this.groupDiffPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
    const { chartData, category_color, chartSet, old_obj } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "fill_color") {
          if (chartData.length > 50) {
            let numbers = Math.ceil(chartData.length / 50);
            for (let key in valueArr) {
              let newArr = [];
              for (let i = 0; i < numbers; i++) {
                valueArr[key].forEach(item => {
                  newArr.push(item);
                });
              }
              valueArr[key] = newArr;
            }
          }
          chartData.forEach((item, index) => {
            let obj = {};
            obj["color"] = valueArr[chartSet.fill_color][index];
            obj["name"] = item.group;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
          });

          let color_arr = valueArr[chartSet.fill_color];
          const old_data = getOldMethod(
            category_color1,
            old_obj,
            color_arr,
            chartSet.fill_color
          );

          this.setState(
            {
              category_color: category_color1,
              resetColor: true,
              old_obj: old_data
            },
            () => {
              this.setState({ resetColor: false });
            }
          );
        }

        this.setState(
          {
            width: clientWidth * 0.95,
            height: clientHeight * 0.78
          },
          () => {
            if (!this.state.message_tip) {
              this.differenceAnalysis();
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

  checkboxChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["add_border"] = value;
    this.setState(
      {
        chartSet: chartSet
      },
      () => {
        this.differenceAnalysis();
      }
    );
  };

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  selectChartChange = (value, name) => {
    const { chartSet } = this.state;
    chartSet[name] = value;
    this.resizeChange("fill_color");
    this.setState({
      chartSet: chartSet
    });
  };

  transparencyChange = value => {
    this.state.chartSet.opacity = value;
    d3.selectAll(".path-line-detail").attr("fill-opacity", value);
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      d3.select(".main-title-text").text(value);
      this.state.isinputValue = true;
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
          d3.select(".circle-detail-color").attr("fill", `#${hex}`);
          d3.selectAll(".path-line-detail").attr("stroke", `#${hex}`);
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
    PubSub.unsubscribe(this.groupDiffPubSub);
  }

  differenceAnalysis = () => {
    const {
      chartData,
      width,
      height,
      yScale_max,
      yScale_min,
      allGroup,
      margin,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      category_color
    } = this.state;
    d3.selectAll(".charts").select("svg").remove();
    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "createNetwork")
      .attr("width", width)
      .attr("height", height);

    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([
        yScale_min - (yScale_max - yScale_min) * 0.1 - 0.1 < 0
          ? 0
          : yScale_min - (yScale_max - yScale_min) * 0.1 - 0.1,
        yScale_max + (yScale_max - yScale_min) * 0.09 + 0.01
      ]);

    const xScale = d3
      .scaleBand()
      .domain(allGroup)
      .rangeRound([margin.left, width - margin.right])
      .padding(0);

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickPadding(6)
      .tickSizeOuter(
        chartSet.add_border ? margin.left + margin.right - width : 0
      );

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickPadding(6)
      .tickSizeOuter(
        chartSet.add_border ? margin.top + margin.bottom - height : 0
      );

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
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .attr("class", "xAxis-container")
      .call(xAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "xAxis-text")
          .attr("fill", xAxisSet.x_text_color)
          .attr("font-size", xAxisSet.x_text_size)
          .attr("font-family", xAxisSet.x_title_font)
          .attr("opacity", "0");
        const tick_arr = g.selectAll(".tick");
        allGroup.forEach((item, index) => {
          const g_container = tick_arr.filter((d, i) => {
            return i == index;
          });
          g_container
            .append("text")
            .attr("transform", "translate(0,20)")
            .text(item.split(" ")[0])
            .attr("class", "xAxis-text")
            .attr("fill", xAxisSet.x_text_color)
            .attr("font-size", xAxisSet.x_text_size)
            .attr("font-family", xAxisSet.x_title_font);

          g_container
            .append("text")
            .attr("transform", "translate(0,38)")
            .text(item.split(" ")[1])
            .attr("class", "xAxis-text")
            .attr("fill", xAxisSet.x_text_color)
            .attr("font-size", xAxisSet.x_text_size)
            .attr("font-family", xAxisSet.x_title_font);
        });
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

    const circleSpotArr = [];
    chartData.forEach(item => {
      let obj = {};
      obj["x"] = xScale(item.boxValue["x"]) + xScale.bandwidth() / 2;
      obj["y1"] = yScale(item.boxValue["y1"]);
      obj["y2"] = yScale(item.boxValue["y2"]);
      obj["y3"] = yScale(item.boxValue["y3"]);
      obj["y4"] = yScale(item.boxValue["y4"]);
      obj["y5"] = yScale(item.boxValue["y5"]);
      item["boxSpot"] = obj;
      item.otherSpot.forEach(data => {
        let circle_obj = {};
        circle_obj["x"] = xScale(item.boxValue["x"]) + xScale.bandwidth() / 2;
        circle_obj["y"] = yScale(data);
        circleSpotArr.push(circle_obj);
      });
    });

    svg
      .append("g")
      .attr("class", "circle-container")
      .selectAll("circle-detail")
      .data(circleSpotArr)
      .enter()
      .append("circle")
      .attr("class", "circle-detail-color")
      .attr("fill", chartSet.line_color)
      .attr("cx", d => {
        return d.x;
      })
      .attr("r", "2")
      .attr("cy", margin.top)
      .transition()
      .duration(1000)
      .attr("cy", d => {
        return d.y;
      });

    let box_container = svg.append("g").attr("class", "box-container");

    chartData.forEach((item, index) => {
      this.drawBoxMethods(box_container, item.boxSpot, index, xScale);
    });
  };

  drawBoxMethods = (box_container, item, index, xScale) => {
    let { linesWidth, rectWidth, margin, category_color } = this.state;
    const lineArr = [];
    linesWidth = xScale.bandwidth() / 2 - 4;
    rectWidth = xScale.bandwidth() / 2 - 4;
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

    box_container
      .append("path")
      .attr("class", "path-line-detail")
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
      .attr("stroke", this.state.chartSet.line_color)
      .attr("stroke-width", 1)
      .attr("fill", () => {
        return category_color[index].color; //valueArr[this.state.chartSet.fill_color][index];
      })
      .attr("fill-opacity", this.state.chartSet.opacity)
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
    let pathStr = "";
    let margin = this.state.margin;
    lineArr.map(item => {
      pathStr += `M${item.drop1.x},${margin.top}L${item.drop2.x},${margin.top}`;
    });
    return pathStr;
  };

  submitClick = () => {
    let smap = [];
    let { method, test, treat, resultArr } = this.state;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      treat: treat,
      arr: resultArr,
      method: method,
      test: test
    };
    arr = arr.filter(item => item.status === true);
    arr.forEach(item => {
      item.list.forEach(val => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });

    let group = [];
    let newLength = [];
    resultArr.forEach(item => {
      if (item.status) {
        group.push(item.group);
        let length = [];
        item.list.forEach(data => {
          if (data.status) {
            length.push(data.value);
          }
        });
        newLength.push(length.length);
      }
    });

    const isSamples = newLength.every(item => {
      return item >= 3;
    });

    if (group.length < 2) {
      message.warn("分组数必须≥2");
      return false;
    }

    if (!isSamples) {
      message.warn("每组的样品数目都要≥3");
      return false;
    }

    this.setState({
      updateing: true
    });
    handleFetchPostJson("imdiv/group_diff/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      method: method,
      test: test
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
        message.warning(res.data.message);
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
    handleFetchPostJson("imdiv/diff_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        if (res.data.table.messages) {
          message.warning(res.data.table.messages);
          this.state.message_tip = true;
        } else {
          this.state.message_tip = false;
          const plot_data = [...res.data.table.plot_data];
          const groupSelect = [];

          plot_data.forEach(item => {
            groupSelect.push(Object.keys(item).toString());
          });
          const chartData = [...plot_data[0][groupSelect[0]]];
          const allValue = [],
            allGroup = [],
            allOtherSpot = [];
          chartData.forEach(item => {
            let obj = {};
            obj["x"] = item.group;
            obj["y1"] = item.matrix[0];
            obj["y2"] = item.matrix[1];
            obj["y3"] = item.matrix[2];
            obj["y4"] = item.matrix[3];
            obj["y5"] = item.matrix[4];
            item["boxValue"] = obj;
            allGroup.push(item.group);
            item.matrix.forEach(data => {
              allValue.push(data);
            });
            item.otherSpot.forEach(item => {
              allOtherSpot.push(item);
            });
          });

          const yScale_max_spot = d3.max(allOtherSpot, d => {
            return d;
          });
          const yScale_min_spot = d3.min(allOtherSpot, d => {
            return d;
          });

          const yScale_max = d3.max(allValue, d => {
            return d;
          });
          const yScale_min = d3.min(allValue, d => {
            return d;
          });

          let yScale_max_last =
              yScale_max_spot <= yScale_max || allOtherSpot.length == 0
                ? yScale_max
                : yScale_max_spot,
            yScale_min_last =
              yScale_min_spot >= yScale_min || allOtherSpot.length == 0
                ? yScale_min
                : yScale_min_spot;

          const themeSet = this.state.themeSet;
          if (this.state.isinputValue) {
          } else {
            themeSet["main_title"] = "Distances to " + groupSelect[0];
          }
          this.setState(
            {
              yScale_max: yScale_max_last,
              yScale_min: yScale_min_last,
              allGroup: allGroup,
              groupSelect: groupSelect,
              selectValue: groupSelect[0],
              themeSet: themeSet,
              plot_data: plot_data,
              chartData: chartData,

              method: res.data.method,
              test: res.data.test
            },
            () => {
              this.resizeChange("fill_color");
            }
          );
        }
        const table_data = res.data.table.table_data || [];
        const originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            loading: false,
            reSet: true
          },
          () => {
            this.setState({
              reSet: false
            });
          }
        );
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        this.state.message_tip = true;
        message.warning(res.data.message);
      }
    });
  };

  groupSelectMethod = value => {
    if (!this.state.message_tip) {
      const plot_data = this.state.plot_data,
        groupSelect = this.state.groupSelect;
      const chartData = [...plot_data[groupSelect.indexOf(value)][value]];
      const allValue = [],
        allGroup = [],
        allOtherSpot = [];
      chartData.forEach(item => {
        let obj = {};
        obj["x"] = item.group;
        obj["y1"] = item.matrix[0];
        obj["y2"] = item.matrix[1];
        obj["y3"] = item.matrix[2];
        obj["y4"] = item.matrix[3];
        obj["y5"] = item.matrix[4];
        item["boxValue"] = obj;
        allGroup.push(item.group);
        item.matrix.forEach(data => {
          allValue.push(data);
        });
        item.otherSpot.forEach(item => {
          allOtherSpot.push(item);
        });
      });
      const yScale_max_spot = d3.max(allOtherSpot, d => {
        return d;
      });
      const yScale_min_spot = d3.min(allOtherSpot, d => {
        return d;
      });

      const yScale_max = d3.max(allValue, d => {
        return d;
      });
      const yScale_min = d3.min(allValue, d => {
        return d;
      });

      let yScale_max_last =
          yScale_max_spot <= yScale_max || allOtherSpot.length == 0
            ? yScale_max
            : yScale_max_spot,
        yScale_min_last =
          yScale_min_spot >= yScale_min || allOtherSpot.length == 0
            ? yScale_min
            : yScale_min_spot;

      if (this.state.isinputValue) {
        this.setState(
          {
            yScale_max: yScale_max_last,
            yScale_min: yScale_min_last,
            allGroup: allGroup,
            chartData: chartData,
            selectValue: value
          },
          () => {
            this.resizeChange("fill_color");
          }
        );
      } else {
        let themeSet = this.state.themeSet;
        themeSet["main_title"] = "Distances to " + value;
        this.setState(
          {
            yScale_max: yScale_max_last,
            yScale_min: yScale_min_last,
            allGroup: allGroup,
            chartData: chartData,
            selectValue: value,
            themeSet: themeSet
          },
          () => {
            this.resizeChange("fill_color");
          }
        );
      }
    }
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    this.setState({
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
      prefix: "组间差异分析",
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
    const { project_id, recordValue } = this.state;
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
        prefix: "组间差异分析",
        size: [this.state.width, this.state.height]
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

  handleCancel = () => {
    this.setState({
      modalVisible: false
    });
  };

  handleOk = old_obj => {
    const chartSet = this.state.chartSet;
    chartSet.fill_color = old_obj.color_name;
    this.setState(
      {
        chartSet: chartSet,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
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
      method,
      test,
      groupSelect,
      selectValue,
      dataSource,
      columns,
      loading,
      plainOptions,
      updateing,
      delGroup,
      modalVisible,
      category_color,
      old_obj,
      resetColor
    } = this.state;

    return (
      <div className="analysis-container">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartSet.fill_color,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <HeaderComponent
          firstTitle="Beta多样性分析"
          secondTitle="组间差异分析"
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
                      analysisType: "diversity"
                    }}
                  />
                </div>
                <div
                  style={{ position: "absolute", top: "63px", left: "280px" }}
                >
                  <span style={{ marginRight: "10px", fontSize: "15px" }}>
                    选择组别：
                  </span>
                  <Select
                    style={{ width: "100px" }}
                    value={selectValue}
                    onChange={this.groupSelectMethod}
                  >
                    {renderOptionMethod(groupSelect)}
                  </Select>
                </div>
                <div className="project-overview-other chart-container">
                  <div className="charts"></div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="组间差异分析统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="组间差异分析统计表"
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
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
                  <CollapseComponent collapseData={differenceAnalysis_data} />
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
                      value={method}
                      selectOptionsArr={
                        this.state.isTree
                          ? [
                              "jaccard",
                              "bray_curtis",
                              "unweighted_unifrac",
                              "weighted_unifrac"
                            ]
                          : ["jaccard", "bray_curtis"]
                      }
                      labelName="距离算法"
                      selectChange={value => this.selectChange("method", value)}
                      isValue={true}
                    />

                    <SelectAnalysisComponent
                      value={test}
                      selectOptionsArr={[
                        "permanova",
                        "anosim",
                        "permdisp",
                        "adonis"
                      ]}
                      labelName="检验方法"
                      selectChange={value => this.selectChange("test", value)}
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
                          <div style={{ marginTop: -6 }}>
                            <div className="modal-content-new-container">
                              <SelectIconColumnComponent
                                value={chartSet.fill_color}
                                labelName="填充颜色"
                                selectChartChange={value =>
                                  this.selectChartChange(value, "fill_color")
                                }
                              />
                              <IconFontSymbol
                                icon={"icon-add_group"}
                                iconClass="icon-new-svg"
                                onClick={this.modalContent}
                              />
                            </div>
                          </div>
                          <Transparency
                            {...{
                              min: 0,
                              max: 1,
                              step: 0.01,
                              defaultValue: chartSet.opacity,
                              onChange: this.transparencyChange,
                              iconStyle: {
                                marginLeft: 48
                              },
                              transparencyStyle: {
                                marginTop: 10,
                                marginBottom: 10
                              }
                            }}
                          />
                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加边框"
                            checked={chartSet.add_border}
                            checkboxChartChange={this.checkboxChartChange}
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
export default DifferenceAnalysis;
