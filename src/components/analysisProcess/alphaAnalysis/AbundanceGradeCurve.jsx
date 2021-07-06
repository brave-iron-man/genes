import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import { history } from "../../../App";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import ColorMpdalComponent from "../../common/plotCommon/ColorModalComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  RadioAnalysisComponent,
  RadioComponent,
  SelectIconColumnComponent,
  CheckboxComponent,
  SelectComponent,
  coloArr,
  valueArr,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import {
  removeColPickMethod,
  getGroupMethod,
  stripscript
} from "../../../utils/tableMethods";
import store from "../../../redux/config/Store";
import { abundanceGradeCurve_data } from "../../../utils/collapseData";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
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
        top: 40,
        right: 80,
        bottom: 80,
        left: 120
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
      renameArr: [],
      renameVisible: false,
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      downloadOptions: [],
      columns_backend: [],
      originalData: [],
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
    this.rankAbundPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
    const { chartSet, category_color, colorGroupArr, samplesArr } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          let dataArr =
            chartSet.display_method == "group" ? colorGroupArr : samplesArr;

          const legend_max_length =
            d3.max(samplesArr, d => {
              return d.length;
            }) *
              8 +
            45;
          const groupDetail = getGroupMethod(
            dataArr,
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

          dataArr.forEach((item, index) => {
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
              this.createLineCurve();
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
    } else {
      this.createLineCurve();
    }
    this.setState({
      chartSet: chartSet
    });
  };

  radioChartChange = value => {
    const { chartSet, margin, colorGroupArr, samplesArr } = this.state;
    chartSet["display_method"] = value;

    let groupDetail, columnLength, legend_max_length;
    if (value === "group") {
      columnLength = colorGroupArr.length;
      legend_max_length =
        d3.max(colorGroupArr, d => {
          return d.length;
        }) *
          10 +
        30;
      groupDetail = getGroupMethod(
        colorGroupArr.length,
        20,
        legend_max_length,
        legend_max_length
      );
    } else {
      legend_max_length =
        d3.max(samplesArr, d => {
          return d.length;
        }) *
          10 +
        30;
      columnLength = samplesArr.length;
      groupDetail = getGroupMethod(
        samplesArr.length,
        20,
        legend_max_length,
        legend_max_length
      );
    }
    groupDetail.arr.forEach((item, index) => {
      if (index == 0) {
        if (columnLength <= item.all) {
          margin["right"] = item.marginRight + 25;
        }
      } else {
        if (
          columnLength > groupDetail.arr[index - 1].all &&
          columnLength <= item.all
        ) {
          margin["right"] = item.marginRight + 25;
        }
      }
    });

    this.setState(
      {
        chartSet: chartSet,
        margin: margin,
        groupDetail: groupDetail,
        legend_max_length: legend_max_length
      },
      () => {
        this.resizeChange("color_name");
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
    PubSub.unsubscribe(this.rankAbundPubSub);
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
      grid_color,
      groupDetail,
      legend_max_length,
      category_color
    } = this.state;

    // let color = valueArr[chartSet.color_name];
    // let backup_color = [...valueArr[chartSet.color_name]];
    // groupDetail.arr.forEach((item, index) => {
    //   if (index >= 2) {
    //     color = color.concat(backup_color);
    //   }
    // });

    d3.selectAll(".charts").select("svg").remove();

    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "svg")
      .attr("width", width + margin.right)
      .attr("height", height);

    const xScale = d3
      .scaleLinear()
      .range([margin.left, width])
      .domain([-x_max_value / 30, x_max_value]);
    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([-y_max_value / 20, y_max_value]);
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
      .tickSize(chartSet.add_grid ? -(width - margin.left) : 5)
      .tickSizeOuter(!chartSet.add_grid ? 0 : -(width - margin.left));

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
        g.selectAll(".tick").selectAll("line").attr("stroke", grid_color);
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
            chartSet.display_method === "group"
              ? stripscript(item.group)
              : stripscript(item.name)
          }`
        )
        .append("path")
        .attr("d", lineGenOrigin(item.spot))
        .transition()
        .duration(1000)
        .attr("d", lineGen(item.spot))
        .attr("stroke", () => {
          return category_color[
            chartSet.display_method === "group"
              ? colorGroupArr.indexOf(item.group)
              : index
          ].color;
          // color[
          //   chartSet.display_method === "group"
          //     ? colorGroupArr.indexOf(item.group)
          //     : index
          // ];
        })
        .attr("stroke-width", chartSet.bar_width)
        .attr("fill", "none")
        .style("cursor", "pointer");
    });

    let legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr("transform", `translate(${width + 20},${margin.top})`);

    let chartArr =
      chartSet.display_method === "group" ? colorGroupArr : samplesArr;

    for (let i = 0; i < chartArr.length; i++) {
      let line_details = legend_container
        .append("line")
        .attr("stroke", category_color[i].color) //color[i])
        .attr("stroke-width", "2px");

      let text_details = legend_container
        .append("text")
        .text(chartArr[i])
        .style("cursor", "pointer")
        .attr("text-anchor", "start")
        .attr("fill", "#000000")
        .attr("font-family", "Arial")
        .attr("font-size", "13px")
        .on("mouseover", function () {
          const newArr = [];
          if (chartSet.display_method === "group") {
            colorGroupArr.forEach(item => {
              if (stripscript(item) !== stripscript(d3.select(this).text())) {
                newArr.push(item);
              }
            });
          } else {
            samplesArr.forEach(item => {
              if (stripscript(item) !== stripscript(d3.select(this).text())) {
                newArr.push(item);
              }
            });
          }

          d3.selectAll(
            `.line-detail-${stripscript(d3.select(this).text())}`
          ).attr("opacity", 1);
          newArr.forEach(item => {
            d3.selectAll(`.line-detail-${stripscript(item)}`).attr(
              "opacity",
              0.1
            );
          });
        })
        .on("mouseout", function () {
          if (chartSet.display_method === "group") {
            colorGroupArr.forEach(item => {
              d3.selectAll(`.line-detail-${stripscript(item)}`).attr(
                "opacity",
                1
              );
            });
          } else {
            samplesArr.forEach(item => {
              d3.selectAll(`.line-detail-${stripscript(item)}`).attr(
                "opacity",
                1
              );
            });
          }
        });

      if (groupDetail.group == 1) {
        line_details
          .attr("x1", () => {
            return 0;
          })
          .attr("y1", () => {
            return i * 18 + 2;
          })
          .attr("x2", () => {
            return 20;
          })
          .attr("y2", () => {
            return i * 18 + 2;
          });

        text_details
          .attr("x", () => {
            return 25;
          })
          .attr("y", () => {
            return 18 * i + 6;
          });
      } else {
        groupDetail.arr.forEach((item, index) => {
          if (index == 0) {
            if (i <= item.all - 1) {
              line_details
                .attr("x1", () => {
                  return 0;
                })
                .attr("y1", () => {
                  return i * 18 + 2;
                })
                .attr("x2", () => {
                  return 20;
                })
                .attr("y2", () => {
                  return i * 18 + 2;
                });

              text_details
                .attr("x", () => {
                  return 25;
                })
                .attr("y", () => {
                  return 18 * i + 6;
                });
            }
          } else {
            if (i <= item.all - 1 && i > groupDetail.arr[index - 1].all - 1) {
              line_details
                .attr("x1", () => {
                  return index * legend_max_length;
                })
                .attr("y1", () => {
                  return (i - groupDetail.arr[index - 1].all) * 18 + 2;
                })
                .attr("x2", () => {
                  return 20 + index * legend_max_length;
                })
                .attr("y2", () => {
                  return (i - groupDetail.arr[index - 1].all) * 18 + 2;
                });

              text_details
                .attr("x", () => {
                  return index * legend_max_length + 25;
                })
                .attr("y", () => {
                  return 18 * (i - groupDetail.arr[index - 1].all) + 6;
                });
            }
          }
        });
      }
    }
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

  sequence = params => {
    handleFetchPostJson("imdiv/rank_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        if (res.data.table.messages) {
          message.warning(res.data.table.messages);
          this.state.message_tip = true;
        } else {
          this.state.message_tip = false;
          const chartData = res.data.table.plot_data,
            newChartData = [],
            groupArr = [],
            samplesArr = [];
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
          let groupDetail, columnLength, legend_max_length;

          if (chartSet.display_method === "group") {
            columnLength = colorGroupArr.length;
            legend_max_length =
              d3.max(colorGroupArr, d => {
                return d.length;
              }) *
                10 +
              30;
            groupDetail = getGroupMethod(
              colorGroupArr.length,
              20,
              legend_max_length,
              legend_max_length
            );
          } else {
            legend_max_length =
              d3.max(samplesArr, d => {
                return d.length;
              }) *
                10 +
              30;
            columnLength = samplesArr.length;
            groupDetail = getGroupMethod(
              samplesArr.length,
              20,
              legend_max_length,
              legend_max_length
            );
          }
          groupDetail.arr.forEach((item, index) => {
            if (index == 0) {
              if (columnLength <= item.all) {
                margin["right"] = item.marginRight + 25;
              }
            } else {
              if (
                columnLength > groupDetail.arr[index - 1].all &&
                columnLength <= item.all
              ) {
                margin["right"] = item.marginRight + 25;
              }
            }
          });

          this.setState(
            {
              x_max_value: x_max_value,
              y_max_value: y_max_value,
              colorGroupArr: colorGroupArr,
              samplesArr: samplesArr,
              chartData: chartData,
              groupDetail: groupDetail,
              legend_max_length: legend_max_length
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

  exportFile = type => {
    const svg = document.querySelector("#svg");
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "丰度等级曲线",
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
  };

  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  storageButton = () => {
    const { project_id, recordValue, width, height, margin } = this.state;
    const svg = document.querySelector("#svg");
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
        prefix: "丰度等级曲线",
        size: [width + margin.right, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  delGroupFn = value => {
    let params = {
      project_id: this.state.project_id
    };
    this.setState(
      {
        delGroup: value
      },
      () => {
        this.state.scale = "log2";
        this.sequence(params);
      }
    );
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
      scale,
      group,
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
        <HeaderComponent
          firstTitle="Alpha多样性分析"
          secondTitle="丰度等级曲线"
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
                        saveAnalysisSet: this.saveAnalysisSet,
                        delGroupFn: this.delGroupFn,
                        analysisType: "diversity"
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
