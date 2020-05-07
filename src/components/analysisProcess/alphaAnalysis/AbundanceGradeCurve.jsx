import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import * as d3 from "d3";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  RadioAnalysisComponent,
  RadioComponent,
  SelectIconColumnComponent,
  CheckboxComponent,
  SelectComponent,
  valueArr,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import store from "../../../redux/config/Store";
import { abundanceGradeCurve_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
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
const long_chapter = "3_alpha_div/3.4_rank_abund";
const chapter = "rank_abund";

class AbundanceGradeCurve extends Component {
  constructor(props) {
    super(props);
    this.state = {
      chartSet: {
        color_name: "first_color",
        add_grid: false,
        bar_width: "0.8",
        display_method: "group"
      },
      themeSet: {
        main_title: "Rank Abundance Curve",
        main_title_font: "Arial",
        main_title_size: "13",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "OTU Rank",
        x_title_font: "Arial",
        x_title_size: "13",
        x_text_size: "13",
        x_text_font: "Arial",
        x_text_rotate: "0",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "OTU Abundance",
        y_title_font: "Arial",
        y_title_size: "13",
        y_text_size: "13",
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      grid_color: "#000000",
      width: 0,
      height: 0,
      margin: {
        top: 80,
        right: 200,
        bottom: 80,
        left: 80
      },
      colorGroupArr: [],
      samplesArr: [],
      chartData: [],
      scale: "log2",
      group: false,
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      treat: "",
      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      resultArr: [],
      record: "",
      //reSet: false,
      renameArr: [],
      renameVisible: false,
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      downloadOptions: [],
      columns_backend: [],
      originalData: [],
      //loading: false,
      updateing: false,
      isFold: false
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.sequence({
      project_id: this.state.project_id
    });
  }

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let minHeight = this.state.minHeight;
        this.setState(
          {
            width: clientWidth * 0.9,
            height: minHeight ? minHeight - 25 : clientHeight - 135,
            minHeight: minHeight ? minHeight : clientHeight - 110
          },
          () => {
            this.createLineCurve();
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
        this.resizeChange();
      }
    );
  };

  // searchChangeDebounce = debounce(value => {
  //   this.searchChange(value);
  // });

  // searchChange = value => {
  //   const arr = [];
  //   searchMethod(this.state.originalData, this.state.columns, value, arr);
  //   this.setState({
  //     searchValue: value,
  //     dataSource: arr
  //   });
  // };

  // checkBoxChange = value => {
  //   const new_columns = [];
  //   const columns_backend = this.state.columns_backend;
  //   checkBoxChangeMethod(value, columns_backend, new_columns);
  //   this.setState(
  //     {
  //       columns: new_columns
  //     },
  //     () => {
  //       this.searchChange(this.state.searchValue);
  //     }
  //   );
  // };

  radioChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    this.createLineCurve();
  };

  radioChartChange = value => {
    const { chartSet, margin, colorGroupArr, samplesArr } = this.state;
    chartSet["display_method"] = value;
    if (value === "group") {
      if (colorGroupArr.length <= 20) {
        margin["right"] = 80;
      } else if (colorGroupArr.length > 20 && colorGroupArr.length <= 40) {
        margin["right"] = 140;
      } else if (colorGroupArr.length > 40) {
        margin["right"] = 200;
      }
    } else {
      if (samplesArr.length <= 20) {
        margin["right"] = 80;
      } else if (samplesArr.length > 20 && samplesArr.length <= 40) {
        margin["right"] = 140;
      } else if (samplesArr.length > 40) {
        margin["right"] = 200;
      }
    }
    this.setState(
      {
        chartSet: chartSet,
        margin: margin
      },
      () => {
        this.createLineCurve();
      }
    );
  };

  checkboxChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["add_grid"] = value;
    this.setState(
      {
        chartSet: chartSet,
        grid_color: value ? "#e6e6e6" : "#000000"
      },
      () => {
        this.createLineCurve();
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
      d3.select(".yAxis-title-text").text(
        value +
          (this.state.scale == "none"
            ? ""
            : this.state.scale == "percent"
            ? "(%)"
            : `(${this.state.scale})`)
      );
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
  }

  createLineCurve = () => {
    const {
      width,
      height,
      margin,
      x_max_value,
      y_max_value,
      chartData,
      colorGroupArr,
      samplesArr,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      grid_color
    } = this.state;

    d3.selectAll(".charts").select("svg").remove();

    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "svg")
      .attr("width", width)
      .attr("height", height);

    const xScale = d3
      .scaleLinear()
      .range([margin.left, width - margin.right])
      .domain([-20, x_max_value]);
    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([-0.1, y_max_value]);
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickPadding(6)
      .tickSize(chartSet.add_grid ? -(height - margin.top - margin.bottom) : 5)
      .tickSizeOuter(
        !chartSet.add_grid ? 0 : -(height - margin.top - margin.bottom)
      );
    const yAxis = d3
      .axisLeft(yScale)
      .ticks(3)
      .tickPadding(6)
      .tickSize(chartSet.add_grid ? -(width - margin.left - margin.right) : 5)
      .tickSizeOuter(
        !chartSet.add_grid ? 0 : -(width - margin.left - margin.right)
      );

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
        g.selectAll(".tick").selectAll("line").attr("stroke", grid_color);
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
        g.selectAll(".tick")
          .filter(function (d, i) {
            return i !== 0;
          })
          .selectAll("line")
          .attr("stroke", grid_color);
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
      .text(() => {
        return (
          yAxisSet.y_title +
          (this.state.scale == "none"
            ? ""
            : this.state.scale == "percent"
            ? "(%)"
            : `(${this.state.scale})`)
        );
      })
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeSet.main_title_color)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font);

    let lineGenOrigin = d3
      .line()
      .x(function (d) {
        return xScale(0);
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

    let line_container = svg.append("g").attr("class", "line-container");

    chartData.forEach((item, index) => {
      line_container
        .append("g")
        .attr(
          "class",
          `line-detail-${
            chartSet.display_method === "group" ? item.group : item.name
          }`
        )
        .append("path")
        .attr("d", lineGenOrigin(item.spot))
        .transition()
        .duration(1000)
        .attr("d", lineGen(item.spot))
        .attr("stroke", () => {
          return valueArr[chartSet.color_name][
            chartSet.display_method === "group"
              ? colorGroupArr.indexOf(item.group)
              : index
          ];
        })
        .attr("stroke-width", chartSet.bar_width)
        .attr("fill", "none")
        .style("cursor", "pointer");
    });

    let legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${width - margin.right + 20},${margin.top})`
      );

    legend_container
      .selectAll(".legend-line")
      .data(chartSet.display_method === "group" ? colorGroupArr : samplesArr)
      .enter()
      .append("line")
      .attr("x1", (d, i) => {
        if (i <= 19) {
          return 0;
        } else if (i > 19 && i <= 39) {
          return 60;
        } else {
          return 120;
        }
      })
      .attr("y1", (d, i) => {
        if (i <= 19) {
          return i * 18 + 2;
        } else if (i > 19 && i <= 39) {
          return (i - 20) * 18 + 2;
        } else {
          return (i - 40) * 18 + 2;
        }
      })
      .attr("x2", (d, i) => {
        if (i <= 19) {
          return 20;
        } else if (i > 19 && i <= 39) {
          return 80;
        } else {
          return 140;
        }
      })
      .attr("y2", (d, i) => {
        if (i <= 19) {
          return i * 18 + 2;
        } else if (i > 19 && i <= 39) {
          return (i - 20) * 18 + 2;
        } else {
          return (i - 40) * 18 + 2;
        }
      })
      .attr("stroke", (d, i) => {
        return valueArr[chartSet.color_name][i];
      })
      .attr("stroke-width", "2px");

    legend_container
      .selectAll(".legend-text")
      .data(chartSet.display_method === "group" ? colorGroupArr : samplesArr)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("x", (d, i) => {
        if (i <= 19) {
          return 30;
        } else if (i > 19 && i <= 39) {
          return 90;
        } else {
          return 150;
        }
      })
      .attr("y", (d, i) => {
        if (i <= 19) {
          return i * 18 + 6;
        } else if (i > 19 && i <= 39) {
          return (i - 20) * 18 + 6;
        } else {
          return (i - 40) * 18 + 6;
        }
      })
      .style("cursor", "pointer")
      .attr("text-anchor", "start")
      .attr("fill", "#000000")
      .attr("font-family", "Arial")
      .attr("font-size", "13px")
      .on("mouseover", function (e) {
        const newArr = [];
        if (chartSet.display_method === "group") {
          colorGroupArr.forEach(item => {
            if (item !== e) {
              newArr.push(item);
            }
          });
        } else {
          samplesArr.forEach(item => {
            if (item !== e) {
              newArr.push(item);
            }
          });
        }

        d3.selectAll(`.line-detail-${e}`).attr("opacity", 1);
        newArr.forEach(item => {
          d3.selectAll(`.line-detail-${item}`).attr("opacity", 0.1);
        });
      })
      .on("mouseout", function () {
        if (chartSet.display_method === "group") {
          colorGroupArr.forEach(item => {
            d3.selectAll(`.line-detail-${item}`).attr("opacity", 1);
          });
        } else {
          samplesArr.forEach(item => {
            d3.selectAll(`.line-detail-${item}`).attr("opacity", 1);
          });
        }
      });
  };

  submitClick = () => {
    let smap = [];
    let { group, scale, treat, resultArr } = this.state;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      group: group,
      scale: scale,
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
    handleFetchPostJson("imdiv/rank_abund/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      scale: scale,
      group: group
    }).then(res => {
      if (res && res.data.code === 2000) {
        message.success(`分析成功，记录号为：${res.data.rnumber}`);
        this.setState({
          recordValue: res.data.rnumber,
          updateing: false
        });
        this.sequence({
          project_id: this.state.project_id,
          record: res.data.rnumber
        });
      } else {
        this.setState({
          updateing: false
        });
        message.error(res.data.message);
      }
    });
  };

  // 获取绘图数据
  sequence = params => {
    // this.setState({
    //   loading: true
    // });
    handleFetchPostJson("imdiv/rank_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        const chartData = res.data.table.plot_data,
          newChartData = [],
          groupArr = [],
          samplesArr = [];
        // originalResponse = dataReorganization([...res.data.xls.show_data]);
        chartData.forEach(item => {
          item["spot"] = [];
          groupArr.push(item.group);
          samplesArr.push(item.name);
          item.data.forEach((data, index) => {
            const obj = {};
            obj["x"] = index;
            obj["y"] = data;
            item["spot"].push(obj);
            newChartData.push(data);
          });
        });
        const colorGroupArr = [...new Set(groupArr)],
          y_max_value = d3.max(newChartData, d => {
            return d;
          }),
          x_max_value = res.data.table.max_sample;

        const { chartSet, margin } = this.state;
        if (chartSet.display_method === "group") {
          if (colorGroupArr.length <= 20) {
            margin["right"] = 80;
          } else if (colorGroupArr.length > 20 && colorGroupArr.length <= 40) {
            margin["right"] = 140;
          } else if (colorGroupArr.length > 40) {
            margin["right"] = 200;
          }
        } else {
          if (samplesArr.length <= 20) {
            margin["right"] = 80;
          } else if (samplesArr.length > 20 && samplesArr.length <= 40) {
            margin["right"] = 140;
          } else if (samplesArr.length > 40) {
            margin["right"] = 200;
          }
        }

        this.setState(
          {
            x_max_value: x_max_value,
            y_max_value: y_max_value,
            colorGroupArr: colorGroupArr,
            samplesArr: samplesArr,
            // loading: false,
            // reSet: true,
            chartData: chartData
            // columns: originalResponse.columns,
            // originalData: originalResponse.data,
            // columns_backend: originalResponse.columns,
            // plainOptions: originalResponse.plainOptions,
            // dataSource: originalResponse.data,
            // downloadOptions: [
            //   {
            //     down_format: "xls",
            //     down_url: res.data.xls.down_url
            //   }
            // ]
          },
          () => {
            // this.setState({
            //   reSet: false
            // });
            this.resizeChange();
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    let obj = params.scale
      ? {}
      : {
          scale: "log2",
          group: false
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
    this.setState(
      {
        activeKey: "2",
        recordValue: value
      },
      () => {
        if (value === "origin") {
          this.state.scale = "log2";
        }
        this.sequence(params);
      }
    );
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const svg = document.querySelector("#svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "丰度等级曲线",
      type: type,
      size: [this.state.width, this.state.height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };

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
      scale,
      group,
      newPlan,
      recordValue,
      renameVisible,
      renameArr,
      // dataSource,
      // columns,
      // loading,
      // plainOptions,
      updateing
      // downloadOptions
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Alpha多样性分析"
          secondTitle="丰度等级曲线"
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content">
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
                      qzv: false
                    }}
                  />
                </div>
                <div
                  className="project-overview-other chart-container"
                  style={{
                    minHeight: this.state.minHeight,
                    overflow: "auto",
                    marginTop: "10px"
                  }}
                >
                  <div className="charts">
                    <div className="bar-container"></div>
                  </div>
                </div>
              </TabPane>
              {/* <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="iicon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="丰度等级统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    downloadOptions={downloadOptions}
                    fileName="丰度等级统计表"
                    isQuestion={true}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                  <div className="no-table">
                    <img src={require("../../../image/no_data.png")} />
                    <div className="bottom-text">暂无表格数据</div>
                  </div>
                </div>
              </TabPane> */}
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
                  <CollapseComponent collapseData={abundanceGradeCurve_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2" forceRender={true}>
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
                        saveAnalysisSet: this.saveAnalysisSet
                      }}
                    />
                    <RadioAnalysisComponent
                      labelName="数值处理"
                      radioValue={scale}
                      radioList={[
                        { value: "none", name: "无" },
                        {
                          value: "log10",
                          name: "log10"
                        },
                        {
                          value: "log2",
                          name: "log2"
                        },
                        {
                          value: "percent",
                          name: "percent"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "scale")}
                      isValue={true}
                      isOtherStyle={true}
                    />
                    <RadioAnalysisComponent
                      labelName="数据处理"
                      radioValue={group}
                      radioList={[
                        { value: false, name: "无" },
                        {
                          value: true,
                          name: "组内样本求均值"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "group")}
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
                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加网格线"
                            checked={chartSet.add_grid}
                            checkboxChartChange={this.checkboxChartChange}
                          />
                          <SelectComponent
                            labelName="线条宽度"
                            selectOptionsArr={[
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
                              { value: "group", name: "按组" },
                              { value: "samples", name: "按样本" }
                            ]}
                            value={chartSet.display_method}
                            labelName="显示方式"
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
export default AbundanceGradeCurve;
