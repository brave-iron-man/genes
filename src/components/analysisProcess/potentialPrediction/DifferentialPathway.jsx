import React, { Component } from "react";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message, Select } from "antd";
import "../../../style/InteStripBarplot";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import {
  removeColPickMethod,
  renderOptionMethod,
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  getGroupMethod,
  getOldMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  SelectIconColumnComponent,
  InputAddonAnalysisComponent,
  SelectAnalysisComponent,
  valueArr,
  coloArr,
  IconFoldComponent,
  RadioComponent
} from "../../common/analysisCommon/FormComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { differentialPathway_data } from "../../../utils/collapseData";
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
const long_chapter = "7_function/7.5_path2taxa";
const chapter = "path2taxa";

class DifferentialPathway extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      chartSet: {
        color_name: "first_color",
        group_color_name: "seventh_color",
        latin_italics: true
      },
      themeSet: {
        main_title: "",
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
        x_text_rotate: "60",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_text_size: "12",
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      legendSet: {
        legend_title: "Stratifications",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000",
        legend_title2: "Group",
        legend_title_font2: "Arial",
        legend_title_size2: "12",
        legend_title_color2: "#000000",
        legend_text_font2: "Arial",
        legend_text_size2: "12",
        legend_text_color2: "#000000"
      },
      path_list: [],
      treat: "",
      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      resultArr: [],
      topn: 20,
      level: "genus",
      pathway: "",
      renameArr: [],
      renameVisible: false,
      width: 0,
      height: 0,
      margin: {
        top: 40,
        right: 200,
        bottom: 100,
        left: 120
      },
      chartData: [],
      reSet: false,
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      updateing: false,
      isFold: false,
      submitDisable: false,
      legend_max_length1: 0,
      legend_max_length2: 0,
      delGroup: "",

      category_color: [],
      category_color_group: [],
      modalVisible: false,
      modalVisible_group: false,
      colorCycle: false,
      colorCycle_group: false,
      colorOrigin: [],
      colorOrigin_group: [],
      old_obj1: {},
      old_obj2: {}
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
    this.getPathwayList();
    this.path2taxaPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      const {
        chart_columns,
        margin,
        groupArr,
        chartSet,
        category_color,
        category_color_group,
        old_obj1,
        old_obj2
      } = this.state;
      let legend_max_length1, legend_max_length2;
      if (!this.state.message_tip) {
        legend_max_length1 =
          d3.max(chart_columns, d => {
            return d.length;
          }) *
            8 +
          20;

        legend_max_length2 =
          d3.max(groupArr, d => {
            return d.group.length;
          }) *
            8 +
          20;

        const groupDetail1 = getGroupMethod(
          chart_columns.length,
          20,
          legend_max_length1,
          legend_max_length1
        );

        const groupDetail2 = getGroupMethod(
          groupArr.length,
          20,
          legend_max_length2,
          legend_max_length2
        );

        if (
          category_color.length == 0 ||
          name == "color_name" ||
          this.state.uploadRender == "re"
        ) {
          let color = valueArr[chartSet.color_name];
          let backup_color = [...valueArr[chartSet.color_name]];
          groupDetail1.arr.forEach((item, index) => {
            if (index >= 2) {
              color = color.concat(backup_color);
            }
          });

          let category_color1 = [];
          chart_columns.forEach((item, index) => {
            let obj = {};
            obj.name = item;
            obj.color = color[index];
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
          });

          let color_arr = valueArr[chartSet.color_name];
          const old_data1 = getOldMethod(
            category_color1,
            old_obj1,
            color_arr,
            chartSet.color_name
          );

          this.setState(
            {
              category_color: category_color1,
              resetColor: true,
              old_obj1: old_data1
            },
            () => {
              this.setState({
                resetColor: false
              });
            }
          );
        }

        if (
          category_color_group.length == 0 ||
          name == "group_color_name" ||
          this.state.uploadRender == "re"
        ) {
          let color_group = valueArr[chartSet.group_color_name];
          let backup_color_group = [...valueArr[chartSet.group_color_name]];
          groupDetail2.arr.forEach((item, index) => {
            if (index >= 2) {
              color_group = color_group.concat(backup_color_group);
            }
          });

          let category_color_group1 = [];
          groupArr.forEach((item, index) => {
            let obj = {};
            obj.name = item.group;
            obj.color = color_group[index];
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color_group1.push(obj);
          });

          let color_arr = valueArr[chartSet.group_color_name];
          const old_data2 = getOldMethod(
            category_color_group1,
            old_obj2,
            color_arr,
            chartSet.group_color_name
          );

          this.setState(
            {
              category_color_group: category_color_group1,
              resetColor_group: true,
              old_obj2: old_data2
            },
            () => {
              this.setState({
                resetColor_group: false
              });
            }
          );
        }

        const columnLength = chart_columns.length;
        groupDetail1.arr.forEach((item, index) => {
          if (index == 0) {
            if (columnLength <= item.all) {
              margin["right"] = item.marginRight + 20;
            }
          } else {
            if (
              columnLength > groupDetail1.arr[index - 1].all &&
              columnLength <= item.all
            ) {
              margin["right"] = item.marginRight + 20;
            }
          }
        });
        if (clientWidth != null && clientHeight != null) {
          this.setState(
            {
              width: clientWidth * 0.9 + margin.right,
              height:
                margin.top +
                margin.bottom +
                (chart_columns.length <= 20
                  ? chart_columns.length * 15
                  : 20 * 15) +
                30 +
                (groupArr.length <= 20 ? groupArr.length * 15 : 20 * 15) +
                10,
              groupDetail1: groupDetail1,
              groupDetail2: groupDetail2,
              legend_max_length1: legend_max_length1,
              legend_max_length2: legend_max_length2
            },
            () => {
              this.createDifferentialPathway();
            }
          );
        }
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

  getPathwayList = () => {
    handleFetchPostJson("imdiv/path_list/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({
          path_list: res.data.path_list,
          pathway: res.data.path_list[0]
        });
        if (res.data.path_list.length == 0) {
          this.setState({
            submitDisable: true
          });
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  inputAnalysisChange = value => {
    this.setState({
      topn: value
    });
  };

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  onChange = value => {
    this.setState({
      pathway: value
    });
  };

  onSearch = value => {
    this.setState({
      pathway: value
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

  radioChartChange = (value, name) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    this.setState({
      chartSet: chartSet
    });
    d3.selectAll(".legend-text-detail").attr(
      "font-style",
      value ? "italic" : "normal"
    );
  };

  selectChartChange = (value, obj_name, name) => {
    const { chartSet, xAxisSet } = this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else {
        this.resizeChange("group_color_name");
      }
      this.setState({ chartSet: chartSet });
    } else {
      xAxisSet[name] = value;
      if (value === "45") {
        d3.select(".xAxis-container")
          .selectAll("text")
          .attr("text-anchor", "start")
          .attr("transform", `rotate(${value} ${0} ${0})`);
      } else if (value === "0") {
        d3.select(".xAxis-container")
          .selectAll("text")
          .attr("text-anchor", "middle")
          .attr("transform", `rotate(${value} ${0} ${0})`);
      } else if (value === "90") {
        d3.select(".xAxis-container")
          .selectAll("text")
          .attr("text-anchor", "start")
          .attr("transform", `rotate(${value} 2 32)`);
      } else if (value === "30") {
        d3.select(".xAxis-container")
          .selectAll("text")
          .attr("text-anchor", "start")
          .attr("transform", `rotate(${value} 0 26)`);
      } else {
        d3.select(".xAxis-container")
          .selectAll("text")
          .attr("text-anchor", "start")
          .attr("transform", `rotate(${value} 0 30)`);
      }
    }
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
    } else if (obj_name === "legendSet") {
      legendSet[name] = value;
      d3.select(".legend-title-text").text(value);
      this.setState({
        legendSet: legendSet
      });
    } else {
      legendSet[name] = value;
      d3.select(".legend-group-title").selectAll("text").text(value);
      this.setState({
        legendSet: legendSet
      });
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
    } else if (obj_name === "legendSet") {
      if (style === "title") {
        let legend_title_text = d3.select(".legend-title-text");
        if (type === "font") {
          legendSet["legend_title_font"] = value;
          legend_title_text.attr("font-family", value);
        } else {
          legendSet["legend_title_size"] = value;
          legend_title_text.attr("font-size", value);
        }
      } else {
        let legend_text = d3.selectAll(".legend-text-detail");
        if (type === "font") {
          legendSet["legend_text_font"] = value;
          legend_text.attr("font-family", value);
        } else {
          legendSet["legend_text_size"] = value;
          legend_text.attr("font-size", value);
        }
      }
    } else {
      if (style === "title") {
        let legend_title_text = d3
          .select(".legend-group-title")
          .selectAll("text");
        if (type === "font") {
          legendSet["legend_title_font2"] = value;
          legend_title_text.attr("font-family", value);
        } else {
          legendSet["legend_title_size2"] = value;
          legend_title_text.attr("font-size", value);
        }
      } else {
        let legend_text = d3.selectAll(".legend-group-detail");
        if (type === "font") {
          legendSet["legend_text_font2"] = value;
          legend_text.attr("font-family", value);
        } else {
          legendSet["legend_text_size2"] = value;
          legend_text.attr("font-size", value);
        }
      }
    }
  };

  bindColpickMethods = (type, obj_name, name, tip) => {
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
          if (tip === "F") {
            legendSet[name] = `#${hex}`;
            if (name === "legend_title_color2") {
              d3.select(".legend-group-title")
                .select("text")
                .attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".legend-group-detail").attr("fill", `#${hex}`);
            }
          } else {
            if (name === "legend_title_color") {
              d3.select(".legend-title-text").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".legend-text-detail").attr("fill", `#${hex}`);
            }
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
        this.bindColpickMethods(
          "#color-button-legend-text2",
          "legendSet",
          "legend_text_color2",
          "F"
        );
        this.bindColpickMethods(
          "#color-button-legend-title2",
          "legendSet",
          "legend_title_color2",
          "F"
        );
      });
    }
  };

  createDifferentialPathway = () => {
    const {
      width,
      height,
      margin,
      maxScale,
      newDataArr,
      samples,
      chart_columns,
      groupName,
      groupArr,
      groupAndSamples,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      groupDetail1,
      groupDetail2,
      legend_max_length1,
      legend_max_length2,
      category_color,
      category_color_group
    } = this.state;

    d3.selectAll(".bar-container").select("svg").remove();
    const svg = d3
      .select(".bar-container")
      .append("svg")
      .attr("id", "differentialPathway-plot")
      .attr("width", width)
      .attr("height", height);

    const offsetX =
      $("#differentialPathway-plot").offset().left - $(".charts").offset().left;

    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([0, maxScale * 1.05]);

    const xScale = d3
      .scaleBand()
      .domain(samples)
      .rangeRound([margin.left, width - margin.right]);

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSizeOuter(-(width - margin.left - margin.right));
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickSize(0)
      .tickPadding(30)
      .tickSizeOuter(-(height - margin.top - margin.bottom));

    //计算出目前矩形所处的位置y轴的位置以及高度
    const newDrawDataArr = [];
    newDataArr.forEach((item, index) => {
      newDrawDataArr[index] = [];
      item.forEach((data, i) => {
        let sumArr = item.slice(0, i + 1);
        let sum = sumArr.reduce((prev, cur) => {
          return prev + cur;
        }, 0);
        newDrawDataArr[index].push(sum);
      });
    });

    //计算图中所有矩形的位置的坐标点
    const allSpotArr = [];
    newDrawDataArr.forEach((item, index) => {
      item.forEach((data, i) => {
        let obj = {};
        obj["x"] = xScale(samples[index]);
        obj["width"] = xScale.bandwidth();
        obj["y"] = yScale(data);
        obj["height"] =
          i == 0
            ? yScale(0) - yScale(data)
            : yScale(item[i - 1]) - yScale(data);
        obj["colorIndex"] = i;
        obj["sample"] = samples[index];
        obj["column"] = chart_columns[i];
        obj["value"] = newDataArr[index][i];
        allSpotArr.push(obj);
      });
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

    if (xAxisSet.x_text_rotate === "45") {
      d3.select(".xAxis-container")
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${xAxisSet.x_text_rotate} ${0} ${0})`);
    } else if (xAxisSet.x_text_rotate === "0") {
      d3.select(".xAxis-container")
        .selectAll("text")
        .attr("text-anchor", "middle")
        .attr("transform", `rotate(${xAxisSet.x_text_rotate} ${0} ${0})`);
    } else if (xAxisSet.x_text_rotate === "90") {
      d3.select(".xAxis-container")
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${xAxisSet.x_text_rotate} 2 32)`);
    } else if (xAxisSet.x_text_rotate === "30") {
      d3.select(".xAxis-container")
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${xAxisSet.x_text_rotate} 0 26)`);
    } else {
      d3.select(".xAxis-container")
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${xAxisSet.x_text_rotate} 0 30)`);
    }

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

    svg
      .append("g")
      .attr("class", "bar-container")
      .selectAll(".bar-detail")
      .data(allSpotArr)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", yScale(0))
      .attr("height", 0)
      .attr("width", d => {
        return d.width;
      })
      .attr("cursor", "pointer")
      .on("mouseover", d => {
        d3.select(".tool-tips")
          .style("visibility", "visible")
          .style("border-color", category_color[d.colorIndex].color)
          .select(".tips-title")
          .text(d.sample);
        d3.select(".color-circle").style(
          "background",
          category_color[d.colorIndex].color
        );
        d3.select(".tips-name").text(d.column + ":");
        d3.select(".tips-value").text(d.value);
      })
      .on("mousemove", d => {
        d3.select(".tool-tips")
          .style("top", d.y + "px")
          .style("left", d.x + xScale.bandwidth() + offsetX + "px");
      })
      .on("mouseout", () => {
        d3.select(".tool-tips").style("visibility", "hidden");
      })
      .transition()
      .duration(1000)
      .attr("y", d => {
        return d.y;
      })
      .attr("height", d => {
        return d.height;
      })
      .attr("fill", d => {
        return category_color[d.colorIndex].color;
      });

    //计算分组之间竖线的位置
    const lengthArr = [],
      groupArrBackup = [...groupArr];
    groupArrBackup.forEach(item => {
      lengthArr.push(item.length);
    });
    groupArrBackup.forEach((item, index) => {
      item["lengthSum"] = lengthArr.slice(0, index + 1).reduce((prev, curr) => {
        return prev + curr;
      }, 0);
    });
    const lineSpot = [];
    groupArrBackup.pop();
    groupArrBackup.forEach(item => {
      let obj = {};
      obj["x1"] = xScale(samples[item.lengthSum]);
      obj["y1"] = yScale(0);
      obj["x2"] = xScale(samples[item.lengthSum]);
      obj["y2"] = margin.top;
      lineSpot.push(obj);
    });
    svg
      .append("g")
      .attr("class", "line-conatiner")
      .selectAll("line")
      .data(lineSpot)
      .enter()
      .append("line")
      .attr("x1", d => {
        return d.x1;
      })
      .attr("y1", d => {
        return d.y1;
      })
      .attr("x2", d => {
        return d.x2;
      })
      .attr("y2", d => {
        return d.y2;
      })
      .attr("stroke-width", "2")
      .attr("stroke", "#000000");

    //分组的bar
    const groupSpot = [];
    groupAndSamples.forEach(item => {
      let obj = {};
      obj["x"] = xScale(item.sample);
      obj["y"] = yScale(0) + 5;
      obj["width"] = xScale.bandwidth();
      obj["height"] = 20;
      obj["color"] = category_color_group[groupName.indexOf(item.group)].color;
      groupSpot.push(obj);
    });

    svg
      .append("g")
      .attr("class", "group-container")
      .selectAll("group-detail")
      .data(groupSpot)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", d => {
        return d.y;
      })
      .attr("height", d => {
        return d.height;
      })
      .attr("width", d => {
        return d.width;
      })
      .attr("fill", d => {
        return d.color;
      })
      .attr("stroke", "#ffffff")
      .attr("stroke-width", "0");

    // 以下是图例
    let legend_container = svg
      .append("g")
      .attr(
        "transform",
        `translate(${width - margin.right + 20},${margin.top + 15})`
      )
      .attr("class", "lengend-container");

    for (let i = 0; i < chart_columns.length; i++) {
      let rect_details = legend_container
        .append("rect")
        .attr("height", 8)
        .attr("width", 15)
        .attr("fill", category_color[i].color);

      let text_details = legend_container
        .append("text")
        .attr("class", "legend-text-detail")
        .text(chart_columns[i])
        .attr("text-anchor", "start")
        .attr("fill", legendSet.legend_text_color)
        .attr("font-family", legendSet.legend_text_font)
        .attr("font-size", legendSet.legend_text_size)
        .attr("font-style", chartSet.latin_italics ? "italic" : "normal");

      if (groupDetail1.group == 1) {
        rect_details
          .attr("x", () => {
            return 0;
          })
          .attr("y", () => {
            return 15 * i + 8;
          });
        text_details
          .attr("x", () => {
            return 20;
          })
          .attr("y", () => {
            return 15 * i + 15;
          });
      } else {
        groupDetail1.arr.forEach((item, index) => {
          if (index == 0) {
            if (i <= item.all - 1) {
              rect_details
                .attr("x", () => {
                  return 0;
                })
                .attr("y", () => {
                  return 15 * i + 8;
                });

              text_details
                .attr("x", () => {
                  return 20;
                })
                .attr("y", () => {
                  return 15 * i + 15;
                });
            }
          } else {
            if (i <= item.all - 1 && i > groupDetail1.arr[index - 1].all - 1) {
              rect_details
                .attr("x", () => {
                  return index * legend_max_length1;
                })
                .attr("y", () => {
                  return 15 * (i - groupDetail1.arr[index - 1].all) + 8;
                });
              text_details
                .attr("x", () => {
                  return 20 + index * legend_max_length1;
                })
                .attr("y", () => {
                  return 15 * (i - groupDetail1.arr[index - 1].all) + 15;
                });
            }
          }
        });
      }
    }

    legend_container
      .append("g")
      .attr("class", "legend-title-container")
      .attr("transform", `translate(0,-5)`)
      .append("text")
      .attr("class", "legend-title-text")
      .text(legendSet.legend_title)
      .attr("text-anchor", "start")
      .attr("fill", legendSet.legend_title_color)
      .attr("font-family", legendSet.legend_title_font)
      .attr("font-size", legendSet.legend_title_size);

    let group_legend_container = legend_container
      .append("g")
      .attr(
        "transform",
        `translate(0,${
          (chart_columns.length <= 20 ? chart_columns.length * 15 : 20 * 15) +
          30
        })`
      );

    group_legend_container
      .append("g")
      .attr("class", "legend-group-title")
      .append("text")
      .text(legendSet.legend_title2)
      .attr("fill", legendSet.legend_text_color2)
      .attr("font-family", legendSet.legend_title_font2)
      .attr("font-size", legendSet.legend_title_size2);

    for (let i = 0; i < groupName.length; i++) {
      let rect_details_group = group_legend_container
        .append("rect")
        .attr("height", 8)
        .attr("width", 15)
        .attr("fill", category_color_group[i].color);

      let text_details_group = group_legend_container
        .append("text")
        .attr("class", "legend-group-detail")
        .text(groupName[i])
        .attr("text-anchor", "start")
        .attr("fill", legendSet.legend_text_color2)
        .attr("font-family", legendSet.legend_text_font2)
        .attr("font-size", legendSet.legend_text_size2);

      if (groupDetail2.group == 1) {
        rect_details_group
          .attr("x", () => {
            return 0;
          })
          .attr("y", () => {
            return i * 15 + 10;
          });
        text_details_group
          .attr("x", () => {
            return 20;
          })
          .attr("y", () => {
            return i * 15 + 18;
          });
      } else {
        groupDetail2.arr.forEach((item, index) => {
          if (index == 0) {
            if (i <= item.all - 1) {
              rect_details_group
                .attr("x", () => {
                  return 0;
                })
                .attr("y", () => {
                  return i * 15 + 10;
                });
              text_details_group
                .attr("x", () => {
                  return 20;
                })
                .attr("y", () => {
                  return i * 15 + 18;
                });
            }
          } else {
            if (i <= item.all - 1 && i > groupDetail2.arr[index - 1].all - 1) {
              rect_details_group
                .attr("x", () => {
                  return index * legend_max_length2;
                })
                .attr("y", () => {
                  return 15 * (i - groupDetail2.arr[index - 1].all) + 10;
                });

              text_details_group
                .attr("x", () => {
                  return index * legend_max_length2 + 20;
                })
                .attr("y", () => {
                  return 15 * (i - groupDetail2.arr[index - 1].all) + 18;
                });
            }
          }
        });
      }
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.path2taxaPubSub);
  }

  submitClick = () => {
    let smap = [];
    let { topn, level, pathway, treat, resultArr } = this.state;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      topn: topn,
      level: level,
      pathway: pathway,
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
    if (topn == "") {
      message.warn("物种数目不能为空");
      return;
    }
    this.setState({
      updateing: true
    });

    handleFetchPostJson("imdiv/path2taxa/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      topn: topn.toString(),
      level: level,
      pathway: pathway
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
            `分析任务已提交,请稍后选择刷新,记录号为：${res.data.rnumber}`
          );
        } else {
          message.success(`分析成功，记录号为：${res.data.rnumber}`);
          this.setState({
            recordValue: res.data.rnumber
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
    handleFetchPostJson("imdiv/path2taxa_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        if (res.data.table.messages) {
          message.warning(res.data.table.messages);
          this.state.message_tip = true;
        } else {
          this.state.message_tip = false;
          const chartData = [...res.data.table.plot_data];
          const chart_columns = [...chartData[0].matrix[0]],
            samples = [],
            newDataArr = [],
            groupArr = [],
            groupName = [],
            groupAndSamples = [];
          chart_columns.splice(0, 1);
          chartData.forEach(item => {
            let obj = {};
            obj["group"] = item.group;
            obj["length"] = item.matrix ? item.matrix.length - 1 : 0;
            groupArr.push(obj);
            item.matrix.forEach((data, index) => {
              let object = [];
              if (index !== 0) {
                samples.push(data[0]);
                let dataBackup = [...data];
                dataBackup.splice(0, 1);
                newDataArr.push(dataBackup);
                groupName.push(item.group);
                object["sample"] = data[0];
                object["group"] = item.group;
                groupAndSamples.push(object);
              }
            });
          });

          const sumArr = [];
          newDataArr.forEach(item => {
            let sum = item.reduce(function (prev, cur) {
              return prev + cur;
            }, 0);
            sumArr.push(sum);
          });
          const maxScale = d3.max(sumArr, item => {
            return item;
          });

          this.setState(
            {
              samples: samples,
              chart_columns: chart_columns,
              newDataArr: newDataArr,
              maxScale: maxScale,
              groupArr: groupArr,
              groupName: [...new Set(groupName)],
              groupAndSamples: groupAndSamples,
              chartData: chartData,
              uploadRender: "re"
            },
            () => {
              this.resizeChange();
              this.state.uploadRender = "";
            }
          );
        }

        const table_data = res.data.table.table_data || [];
        const originalResponse = dataReorganization(table_data);
        this.setState(
          {
            loading: false,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data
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
        message.error(res.data.message);
      }
    });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    let obj = params.topn
      ? {}
      : {
          topn: 20,
          level: "genus",
          pathway: this.state.path_list[0]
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
    const svg = document.querySelector("#differentialPathway-plot");
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "代谢通路的物种组成",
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
    const svg = document.querySelector("#differentialPathway-plot");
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
        prefix: "代谢通路的物种组成",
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
    chartSet.color_name = old_obj.color_name;
    this.setState(
      {
        modalVisible: false,
        category_color: old_obj.category_color,
        chartSet: chartSet,
        old_obj1: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
  };

  modalContentGroup = () => {
    this.setState({
      modalVisible_group: true
    });
  };

  handleCancel_group = () => {
    this.setState({
      modalVisible_group: false
    });
  };

  handleOk_group = old_obj => {
    const chartSet = this.state.chartSet;
    chartSet.group_color_name = old_obj.color_name;
    this.setState(
      {
        chartSet: chartSet,
        old_obj2: old_obj,
        modalVisible_group: false,
        category_color_group: old_obj.category_color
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
      legendSet,
      newPlan,
      recordValue,
      renameVisible,
      renameArr,
      topn,
      level,
      path_list,
      pathway,
      dataSource,
      columns,
      loading,
      plainOptions,
      updateing,
      submitDisable,
      delGroup,

      category_color,
      category_color_group,
      modalVisible,
      modalVisible_group,
      old_obj1,
      old_obj2,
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
            color_name: chartSet.color_name,
            reset: resetColor,
            old_obj: old_obj1
          }}
        />

        <ColorModalComponent
          {...{
            modalVisible: modalVisible_group,
            handleCancel: this.handleCancel_group,
            handleOk: this.handleOk_group,
            category_color: category_color_group,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartSet.group_color_name,
            reset: this.state.resetColor_group,
            old_obj: old_obj2
          }}
        />
        <HeaderComponent
          firstTitle="功能潜能预测"
          secondTitle="代谢通路的物种组成"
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
                    <div className="bar-container"></div>
                    <div className="tool-tips">
                      <div>
                        <div className="tips-title"></div>
                        <div className="tips-detail">
                          <span className="color-circle"></span>
                          <span className="tips-name"></span>
                          <span className="tips-value"></span>
                        </div>
                      </div>
                    </div>
                  </div>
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
                    title="差异通路的物种贡献组成统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="差异通路的物种贡献组成统计表"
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
                  <CollapseComponent collapseData={differentialPathway_data} />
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

                    <div className="element-detail">
                      <span className="form-content-label input-label">
                        通路选择
                      </span>
                      <Select
                        showSearch
                        placeholder="请选择通路"
                        optionFilterProp="children"
                        onChange={this.onChange}
                        onSearch={this.onSearch}
                        filterOption={(input, option) =>
                          option.props.children
                            .toLowerCase()
                            .indexOf(input.toLowerCase()) >= 0
                        }
                        value={pathway}
                        dropdownMatchSelectWidth={true}
                      >
                        {renderOptionMethod(path_list)}
                      </Select>
                    </div>

                    <SelectAnalysisComponent
                      value={level}
                      selectOptionsArr={[
                        "phylum",
                        "class",
                        "order",
                        "family",
                        "genus",
                        "species"
                      ]}
                      labelName="分类水平"
                      selectChange={value => this.selectChange("level", value)}
                      isValue={true}
                    />

                    <InputAddonAnalysisComponent
                      inputValue={topn}
                      inputAnalysisChange={this.inputAnalysisChange}
                      labelName="物种数目"
                    />
                  </div>
                </div>
                <div className="button-container">
                  {submitDisable ? (
                    <div className="form-content-button-disabled">运行</div>
                  ) : updateing ? (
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
                          <div className="modal-content-new-container">
                            <SelectIconColumnComponent
                              value={chartSet.group_color_name}
                              isValue={true}
                              labelName="分组颜色"
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "group_color_name"
                                )
                              }
                            />
                            <IconFontSymbol
                              icon={"icon-add_group"}
                              iconClass="icon-new-svg"
                              onClick={this.modalContentGroup}
                            />
                          </div>
                          <RadioComponent
                            radioArr={[
                              { value: true, name: "是" },
                              { value: false, name: "否" }
                            ]}
                            value={chartSet.latin_italics}
                            labelName="物种名斜体"
                            radioChartChange={value => {
                              this.radioChartChange(value, "latin_italics");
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
                          isRotate={true}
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
                          selectChartChange={value =>
                            this.selectChartChange(
                              value,
                              "xAxisSet",
                              "x_text_rotate"
                            )
                          }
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
                          modalTitle="物种图例"
                          bg_color={legendSet.legend_title_color}
                          color_button={"color-button-legend-title"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "legendSet",
                              "legend_title"
                            )
                          }
                          isValue={true}
                          inputValue={legendSet.legend_title}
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
                          modalTitle="物种图例标签"
                          bg_color={legendSet.legend_text_color}
                          color_button={"color-button-legend-text"}
                          type="tag"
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

                        <TitleModalComponent
                          modalTitle="分组图例"
                          bg_color={legendSet.legend_title_color2}
                          color_button={"color-button-legend-title2"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "legendSet2",
                              "legend_title2"
                            )
                          }
                          isValue={true}
                          inputValue={legendSet.legend_title2}
                          fontsizeValue={legendSet.legend_title_size2}
                          fontValue={legendSet.legend_title_font2}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet2",
                              "title"
                            );
                          }}
                        />

                        <TitleModalComponent
                          modalTitle="分组图例标签"
                          bg_color={legendSet.legend_text_color2}
                          color_button={"color-button-legend-text2"}
                          type="tag"
                          fontsizeValue={legendSet.legend_text_size2}
                          fontValue={legendSet.legend_text_font2}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet2",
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
export default DifferentialPathway;
