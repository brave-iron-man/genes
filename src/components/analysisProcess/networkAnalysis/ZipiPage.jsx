import React, { Component } from "react";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message, Checkbox } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  SelectIconColumnComponent,
  valueArr,
  coloArr,
  CheckboxComponent,
  SelectAnalysisComponent,
  InputAddonAnalysisComponent,
  IconFoldComponent,
  Transparency
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { zipiPage_data } from "../../../utils/collapseData";
import { handleFetchPostJson } from "../../../request/request";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  removeColPickMethod,
  stripscript,
  getOldMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisSetComponentNot from "../../common/AnalysisSetComponentNot";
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
const long_chapter = "6_network/6.5_zipi";
const chapter = "zipi";

class ZipiPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      chartSet: {
        color_name: "first_color",
        dashed: true,
        text: true,
        size: 1
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "Among-module connectivity(Pi)",
        x_title_font: "Arial",
        x_title_size: "12",
        x_text_size: "12",
        x_text_font: "Arial",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "Within-module connectivity(Zi)",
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
        right: 230,
        bottom: 50,
        left: 80
      },
      yScale_max: 0,
      xScale_max: 0,
      yScale_min: 0,
      max_size: 0,
      max_r: 5,
      line: [0.6, 2.5],
      words: ["Module hubs", "Networks hubs", "Peripherals", "Connectors"],
      chartData: [],
      recordArr: [],
      base_record: "origin",
      top: "5",
      level: "phylum",
      activeKey: "1",
      newPlan: true,
      recordValue: "origin",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false,
      treat_detail: [],
      isFold: false,
      runBool: false,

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
    handleFetchPostJson("imdiv/con_rlist/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res && res.data.code === 2000) {
        const recordArr = this.state.recordArr;
        const record = [...res.data.record];
        record.forEach(item => {
          recordArr.push(item.record);
        });
        this.setState({
          recordArr: recordArr,
          originRecord: record
        });
      } else {
        message.error(res.data.message);
      }
    });
    this.zipiPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
    const { groupArr, category_color, chartSet, old_obj } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          groupArr.forEach((item, index) => {
            let obj = {};
            obj["color"] = valueArr[chartSet.color_name][index];
            obj["name"] = item;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
          });

          let color_arr = valueArr[chartSet.color_name];
          const old_data = getOldMethod(
            category_color1,
            old_obj,
            color_arr,
            chartSet.color_name
          );

          this.setState(
            {
              category_color: category_color1,
              resetColor: true,
              old_obj: old_data
            },
            () => {
              this.setState({
                resetColor: false
              });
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
              this.zipiPage();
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

  selectChange = (name, value) => {
    if (name === "base_record") {
      this.setState({
        [name]: value,
        treat_detail: this.state.originRecord[
          this.state.recordArr.indexOf(value)
        ].treat_detail
      });
    } else {
      this.setState({
        [name]: value
      });
    }
  };

  inputAnalysisChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  checkboxChartChange = (name, value) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    this.setState(
      {
        chartSet: chartSet
      },
      () => {
        this.zipiPage();
      }
    );
  };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    this.resizeChange("color_name");
    this.setState({
      chartSet: chartSet
    });
  };

  transparencyChange = debounce(value => {
    this.state.chartSet.size = value;
    this.zipiPage();
  });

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
    const { themeSet, xAxisSet, yAxisSet } = this.state;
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
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.zipiPubSub);
  }

  zipiPage = () => {
    const {
      width,
      height,
      margin,
      xScale_max,
      yScale_min,
      yScale_max,
      chartData,
      groupArr,
      max_size,
      max_r,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      line,
      words,
      category_color
    } = this.state;
    d3.selectAll(".charts").select("svg").remove();
    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "metabolicPathway")
      .attr("width", width)
      .attr("height", height);

    const offsetX =
      $("#metabolicPathway").offset().left - $(".charts").offset().left;

    const xScale = d3
      .scaleLinear()
      .range([margin.left, width - margin.right])
      .domain([-0.02, xScale_max * 1.4]);

    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([
        yScale_min - 1,
        line[1] > yScale_max ? line[1] * 1.2 : yScale_max * 1.2
      ]);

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
      .attr("class", "circle-container")
      .selectAll(".circle-details")
      .data(chartData)
      .enter()
      .append("circle")
      .attr("class", d => {
        return `circle-details-${stripscript(d.group ? d.group : "Others")}`;
      })
      .attr("cx", d => {
        return xScale(d.pi_value);
      })
      .attr("cy", d => {
        return yScale(d.zi_value);
      })
      .attr("r", d => {
        return (d.size * max_r * this.state.chartSet.size) / max_size;
      })
      .attr("fill", d => {
        return category_color[groupArr.indexOf(d.group ? d.group : "Others")]
          .color;
      })
      .attr("cursor", "pointer")
      .on("mouseover", function (e) {
        d3.select(".tips-content1")
          .style("display", "block")
          .style("left", xScale(e.pi_value) + 15 + offsetX + "px")
          .style("top", yScale(e.zi_value) - 40 + "px");
        d3.select(".data-tips1").text(e.pi_value);
        d3.select(".value-tips1").text(e.zi_value);
        d3.select(".group-tips1").text(e.group);
      })
      .on("mouseout", function () {
        d3.select(".tips-content1").style("display", "none");
      });

    const lineArr = [];
    lineArr[0] = {};
    lineArr[1] = {};
    lineArr[0]["x1"] = xScale(line[0]);
    lineArr[0]["y1"] = height - margin.bottom;
    lineArr[0]["x2"] = xScale(line[0]);
    lineArr[0]["y2"] = margin.top;
    lineArr[1]["x1"] = margin.left;
    lineArr[1]["y1"] = yScale(line[1]);
    lineArr[1]["x2"] = width - margin.right;
    lineArr[1]["y2"] = yScale(line[1]);

    svg
      .append("g")
      .attr("class", "line-container")
      .selectAll(".line-details")
      .data(lineArr)
      .enter()
      .append("line")
      .attr("class", "line-details")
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
      .attr("stroke", "#000000")
      .style("stroke-dasharray", "5,5")
      .attr("stroke-width", "1")
      .attr("opacity", chartSet.dashed ? "1" : "0");

    const wordsArr = [];
    wordsArr[0] = {};
    wordsArr[1] = {};
    wordsArr[2] = {};
    wordsArr[3] = {};

    wordsArr[0]["x"] = margin.left + 10;
    wordsArr[0]["y"] = margin.top + 20;
    wordsArr[1]["x"] = width - margin.right - 10;
    wordsArr[1]["y"] = margin.top + 20;
    wordsArr[2]["x"] = margin.left + 10;
    wordsArr[2]["y"] = height - margin.bottom - 10;
    wordsArr[3]["x"] = width - margin.right - 10;
    wordsArr[3]["y"] = height - margin.bottom - 10;

    svg
      .append("g")
      .attr("class", "words-container")
      .selectAll(".words-details")
      .data(wordsArr)
      .enter()
      .append("text")
      .attr("class", "words-details")
      .text((d, i) => {
        return words[i];
      })
      .attr("x", d => {
        return d.x;
      })
      .attr("y", d => {
        return d.y;
      })
      .attr("text-anchor", (d, i) => {
        if (i == 0 || i == 2) {
          return "start";
        } else {
          return "end";
        }
      })
      .attr("fill", "#000000")
      .attr("opacity", !chartSet.dashed ? "0" : chartSet.text ? "1" : "0");

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr("transform", `translate(${width - margin.right}, ${margin.top})`);

    legend_container
      .append("g")
      .attr("class", "legend-title-container")
      .append("text")
      .text(this.state.level)
      .attr("x", 20)
      .attr("y", 20)
      .attr("text-anchor", "start")
      .attr("fill", "#000000");

    legend_container
      .append("g")
      .selectAll(".legend-circle-detail")
      .data(groupArr)
      .enter()
      .append("circle")
      .attr("cx", 30)
      .attr("cy", (d, i) => {
        return 40 + 20 * i;
      })
      .attr("r", "6")
      .attr("fill", (d, i) => {
        return category_color[i].color;
      });

    legend_container
      .append("g")
      .selectAll(".legend-text-detail")
      .data(groupArr)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("x", 45)
      .attr("y", (d, i) => {
        return 40 + 20 * i + 4;
      })
      .on("mouseover", e => {
        groupArr.forEach(item => {
          if (e === item) {
            d3.selectAll(`.circle-details-${stripscript(e)}`).attr(
              "opacity",
              "1"
            );
          } else {
            d3.selectAll(`.circle-details-${stripscript(item)}`).attr(
              "opacity",
              "0.2"
            );
          }
        });
      })
      .on("mouseout", e => {
        d3.select(".circle-container").selectAll("circle").attr("opacity", "1");
      })
      .attr("text-anchor", "start")
      .attr("fill", "#000000")
      .attr("cursor", "pointer");
  };

  submitClick = () => {
    let { runBool } = this.state;
    if (runBool) return;
    if (parseFloat(this.state.top) > 10) {
      message.warning("单元数目不能超过10");
      return false;
    }
    this.setState({
      runBool: true
    });
    handleFetchPostJson("imdiv/zipi/", {
      project_id: this.state.project_id,
      chapter: chapter,
      base_record:
        this.state.base_record === "origin" ? null : this.state.base_record,
      top: parseFloat(this.state.top),
      level: this.state.level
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
    handleFetchPostJson("imdiv/zipi_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        if (res.data.table.messages) {
          message.warning(res.data.table.messages);
          this.state.message_tip = true;
        } else {
          this.state.message_tip = false;
          const chartData = [...res.data.table.plot_data],
            line = res.data.table.line || [0.6, 2.5],
            words = res.data.table.words || [
              "Module hubs",
              "Networks hubs",
              "Peripherals",
              "Connectors"
            ];
          const groupArr = [],
            xScaleArr = [],
            yScaleArr = [],
            sizeArr = [];
          chartData.forEach(item => {
            groupArr.push(item.group ? item.group : "Others");
            xScaleArr.push(item.pi_value);
            yScaleArr.push(item.zi_value);
            sizeArr.push(item.size);
          });

          const yScale_max = d3.max(yScaleArr, d => {
            return d;
          });
          const xScale_max = d3.max(xScaleArr, d => {
            return d;
          });
          const yScale_min = d3.min(yScaleArr, d => {
            return d;
          });
          const max_size = d3.max(sizeArr, d => {
            return d;
          });
          this.setState(
            {
              groupArr: [...new Set(groupArr)],
              yScale_max: yScale_max,
              xScale_max: xScale_max,
              yScale_min: yScale_min,
              max_size: max_size,
              chartData: chartData,
              line: line,
              words: words,
              level: res.data.level
            },
            () => {
              this.resizeChange("color_name");
            }
          );
        }

        const table_data = res.data.table.table_data
          ? [...res.data.table.table_data]
          : [];
        const originalResponse = dataReorganization(table_data);
        this.setState(
          {
            top: res.data.top,
            level: res.data.level,
            base_record:
              res.data.base_record == null ? "origin" : res.data.base_record,
            treat_detail: res.data.treat_detail ? res.data.treat_detail : [],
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
        message.error(res.data.message);
      }
    });
  };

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
    const svg = document.querySelector("#metabolicPathway");
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "ZIPI图",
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

  storageButton = () => {
    const { project_id, recordValue, width, height } = this.state;
    const svg = document.querySelector("#metabolicPathway");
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
        prefix: "ZIPI图",
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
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
      recordArr,
      base_record,
      newPlan,
      recordValue,
      level,
      top,
      dataSource,
      columns,
      loading,
      plainOptions,
      runBool,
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
            color_name: chartSet.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <HeaderComponent firstTitle="关联网络分析" secondTitle="ZIPI图" />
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
                    <div className="tips-content1">
                      <div>
                        <span>pi</span>
                        <span className="data-tips1"></span>
                      </div>
                      <div>
                        <span>zi</span>
                        <span className="value-tips1"></span>
                      </div>
                      <div>
                        <span>{this.state.level}</span>
                        <span className="group-tips1"></span>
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
                    title="ZIPI统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="ZIPI统计表"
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
                  <CollapseComponent collapseData={zipiPage_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={base_record}
                      selectOptionsArr={recordArr}
                      labelName="分析数据"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                      isSplitParams={true}
                      isdropdownMatchSelectWidth={true}
                      tipContents='该分析数据来自于"关联网络的构建"章节分析记录，若对应分析记录被删除，本章节将不能进行分析。'
                    />
                    <AnalysisSetComponentNot
                      base_record={base_record}
                      treat_detail={this.state.treat_detail}
                    />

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
                      labelName="分类单元"
                      selectChange={value => this.selectChange("level", value)}
                      isValue={true}
                    />

                    <InputAddonAnalysisComponent
                      inputValue={top}
                      inputAnalysisChange={value => {
                        this.inputAnalysisChange("top", value);
                      }}
                      labelName="单元数目"
                      placeholder="1~10范围内的整数"
                      tipContents="对丰度最高的n个分类单元的节点着色"
                    />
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
                            checkboxName="添加虚线"
                            checked={chartSet.dashed}
                            checkboxChartChange={value =>
                              this.checkboxChartChange("dashed", value)
                            }
                          />

                          <div
                            className="form-details"
                            style={{ paddingTop: "0px" }}
                          >
                            <span className="form-label"></span>
                            <div className="form-element">
                              <Checkbox
                                onChange={e =>
                                  this.checkboxChartChange(
                                    "text",
                                    e.target.checked
                                  )
                                }
                                checked={chartSet.text}
                                disabled={!chartSet.dashed}
                              >
                                添加文字
                              </Checkbox>
                            </div>
                          </div>

                          <Transparency
                            {...{
                              min: 0,
                              max: 1,
                              step: 0.01,
                              defaultValue: chartSet.size,
                              onChange: this.transparencyChange,
                              iconStyle: {
                                marginLeft: 48
                              },
                              labelName: "点大小"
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

export default ZipiPage;
