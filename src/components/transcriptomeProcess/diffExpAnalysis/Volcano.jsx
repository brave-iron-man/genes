import React, { Component } from "react";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import {
  Tabs,
  Icon,
  Collapse,
  Dropdown,
  Menu,
  Select,
  message,
  Spin
} from "antd";
import { history } from "./../../../App";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { volcano_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import {
  CheckboxComponent,
  SelectComponent,
  SelectAnalysisComponent,
  InputAnalysisComponent,
  ColpickComponent,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import {
  removeColPickMethod,
  stripscript,
  renderOptionMethod
} from "../../../utils/tableMethods";
import { handleFetchPostJson } from "../../../request/request";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import store from "../../../redux/config/Store";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import $ from "jquery";

const long_chapter = "5_diffExp/5.3_volcano";
const chapter = "volcano";

const { TabPane } = Tabs;
const { Panel } = Collapse;

const chartList = [
  {
    value: "first-image",
    name: "火山图"
  },
  {
    value: "second-image",
    name: "MA图"
  }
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
  }
];

class Volcano extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      selectValue: "first-image",
      activeKey: "1",
      chartColor: [],
      isFold: false,
      chartSet: {
        color_name: "first_color",
        add_border: true,
        circle_size: "2.0",
        down_color: "#0000FF",
        nodiff_color: "#c0c0c0",
        up_color: "#FF0000"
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
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },
      chartData: [],
      A_max: 0,
      A_min: 0,
      Y_max: 0,
      Y_min: 0,
      X_max: 0,
      X_min: 0,
      regulationArr: [],
      hline: 0,
      vline: 0,
      width: 0,
      height: 0,
      margin: {
        top: 40,
        right: 150,
        bottom: 50,
        left: 80
      },
      record_list: [],
      recordArr: [],
      base_record: "",
      FC: "",
      sigLevel: "",
      sigMethod: "",
      recordValue: "origin",
      newPlan: true,
      treat: "",
      resultArr: [],
      refresh: true,
      compare_group: "",
      compare_group_arr: [],
      updateing: false,
      isSpin: false
    };
  }

  componentDidMount() {
    let { state } = this.props.location;
    this.getDetailList();
    if (state && state.state !== "failed") {
      this.getCompareDetail({ record: state.record || state.name });
      this.setState({
        activeKey: "2",
        recordValue: state.record || state.name
      });
      history.push(location.pathname);
    } else {
      this.getCompareDetail({ record: null });
    }
    this.volcanoPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      let requestParams = {};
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
      } else if (data.operateType === "taskRoute") {
        requestParams =
          data.state === "successful"
            ? {
                record: data.name
              }
            : { record: null };
        recordParams = data.state === "successful" ? data.name : "origin";
      }
      history.push(location.pathname);
      this.setState(preState => ({
        recordValue: recordParams,
        activeKey:
          data.operateType === "taskRoute" && data.state === "successful"
            ? "2"
            : preState.activeKey
      }));
      this.getDetailList();
      this.getCompareDetail({ ...requestParams });
    });
  }

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content-volcano");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth * 0.9,
            height: clientHeight * 0.75
          },
          () => {
            if (!this.state.Spin) {
              this.createVolcanoChart();
            }
          }
        );
      }
    }
  };

  getDetailList = () => {
    handleFetchPostJson("trans/stats_rlist/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        let recordArr = [];
        res.data.record_list &&
          res.data.record_list.forEach(item => {
            recordArr.push(item.record);
          });

        this.setState(
          {
            recordArr: recordArr,
            base_record: recordArr[0],
            record_list: res.data.record_list,
            FC: res.data.record_list[0] ? res.data.record_list[0].FC : "",
            sigLevel: res.data.record_list[0]
              ? res.data.record_list[0].sigLevel
              : "",
            sigMethod: res.data.record_list[0]
              ? res.data.record_list[0].sigMethod
              : ""
          },
          () => {
            const { yAxisSet, selectValue, sigMethod, xAxisSet } = this.state;
            if (selectValue == "first-image") {
              if (sigMethod == "pvalue") {
                yAxisSet["y_title"] = "-log10(pvalue)";
              } else {
                yAxisSet["y_title"] = "-log10(padjust)";
              }
              xAxisSet["x_title"] = "log2(FoldChange)";
            } else {
              yAxisSet["y_title"] = "M";
              xAxisSet["x_title"] = "A";
            }
            this.setState({
              yAxisSet: yAxisSet,
              xAxisSet: xAxisSet
            });
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  getCompareDetail = params => {
    params["project_id"] = this.state.project_id;
    params["long_chapter"] = long_chapter;
    handleFetchPostJson("trans/volcano_rlist/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({
          compare_group_arr: res.data.vs_list,
          compare_group: res.data.vs_list[0] ? res.data.vs_list[0] : ""
        });
        this.sequence({
          project_id: this.state.project_id,
          record: params.record,
          compare_group: res.data.vs_list[0]
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  selectChange = (name, value) => {
    let {
      record_list,
      FC,
      sigLevel,
      sigMethod,
      yAxisSet,
      xAxisSet,
      selectValue
    } = this.state;
    record_list.forEach(item => {
      if (value === item.record) {
        FC = item.FC;
        sigLevel = item.sigLevel;
        sigMethod = item.sigMethod;
      }
    });
    if (selectValue == "first-image") {
      if (sigMethod == "pvalue") {
        yAxisSet["y_title"] = "-log10(pvalue)";
      } else {
        yAxisSet["y_title"] = "-log10(padjust)";
      }
      xAxisSet["x_title"] = "log2(FoldChange)";
    } else {
      yAxisSet["y_title"] = "M";
      xAxisSet["x_title"] = "A";
    }

    this.setState({
      FC: FC,
      sigLevel: sigLevel,
      sigMethod: sigMethod,
      [name]: value,
      yAxisSet: yAxisSet,
      xAxisSet: xAxisSet
    });
  };

  chartTypeChange = (e, value) => {
    const { selectValue, xAxisSet, yAxisSet, sigMethod } = this.state;
    if (value == "first-image") {
      if (sigMethod == "pvalue") {
        yAxisSet["y_title"] = "-log10(pvalue)";
      } else {
        yAxisSet["y_title"] = "-log10(padjust)";
      }
      xAxisSet["x_title"] = "log2(FoldChange)";
    } else {
      yAxisSet["y_title"] = "M";
      xAxisSet["x_title"] = "A";
    }
    this.setState(
      {
        selectValue: value,
        xAxisSet: xAxisSet,
        yAxisSet: yAxisSet
      },
      () => {
        this.resizeChange();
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
        this.createVolcanoChart();
      }
    );
  };

  selectChartChange = (value, name) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    if (name == "circle_size") {
      d3.select(".circle-container")
        .selectAll("circle")
        .attr("r", value);
    } else {
      this.createVolcanoChart();
    }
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
      xAxisSet: xAxisSet,
      yAxisSet: yAxisSet,
      themeSet: themeSet
    });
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
          d3.selectAll(".legend-text").attr("font-family", value);
        } else {
          legendSet["legend_text_size"] = value;
          d3.selectAll(".legend-text").attr("font-size", value);
        }
      }
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const {
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      chartSet,
      chartColor,
      regulationArr
    } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
          let item =
            name === "down_color"
              ? "Down"
              : name === "up_color"
              ? "Up"
              : "Nodiff";
          chartColor[regulationArr.indexOf(item)] = `#${hex}`;
        } else if (obj_name === "themeSet") {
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
            d3.selectAll(".legend-text").attr("fill", `#${hex}`);
          }
        }
        this.setState(
          {
            chartSet: chartSet,
            themeSet: themeSet,
            xAxisSet: xAxisSet,
            yAxisSet: yAxisSet,
            legendSet: legendSet,
            chartColor: chartColor
          },
          () => {
            if (obj_name === "chartSet") {
              this.resizeChange();
            }
          }
        );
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
        // this.bindColpickMethods(
        //   "#color-button-legend-title",
        //   "legendSet",
        //   "legend_title_color"
        // );
        this.bindColpickMethods(
          "#color-button-legend-text",
          "legendSet",
          "legend_text_color"
        );
      });
    }

    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet",
          "chartSet",
          "down_color"
        );
        this.bindColpickMethods(
          "#color-button-chartSet2",
          "chartSet",
          "nodiff_color"
        );
        this.bindColpickMethods(
          "#color-button-chartSet3",
          "chartSet",
          "up_color"
        );
      });
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.volcanoPubSub);
  }

  createVolcanoChart = () => {
    const {
      A_max,
      A_min,
      Y_max,
      Y_min,
      X_max,
      X_min,
      chartData,
      width,
      height,
      margin,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      regulationArr,
      selectValue,
      vline,
      hline,
      chartColor
    } = this.state;

    let svg, offsetX;
    if (selectValue == "first-image") {
      d3.selectAll(".charts")
        .select("svg")
        .remove();
      svg = d3
        .select(".charts")
        .append("svg")
        .attr("id", "volcano-chart-first")
        .attr("width", width)
        .attr("height", height);
      offsetX =
        $("#volcano-chart-first").offset().left - $(".charts").offset().left;
    } else {
      d3.selectAll(".charts")
        .select("svg")
        .remove();
      svg = d3
        .select(".charts")
        .append("svg")
        .attr("id", "volcano-chart-second")
        .attr("width", width)
        .attr("height", height);
      offsetX =
        $("#volcano-chart-second").offset().left - $(".charts").offset().left;
    }
    let xScale = d3.scaleLinear().range([margin.left, width - margin.right]),
      yScale = d3.scaleLinear().range([height - margin.bottom, margin.top]);

    if (selectValue == "first-image") {
      xScale.domain([
        X_min > 0 ? X_min - X_min * 0.1 : X_min + X_min * 0.1,
        X_max + X_max * 0.1
      ]);
      yScale.domain([
        Y_min == 0
          ? -Y_max * 0.03
          : Y_min < 0
          ? Y_min + Y_min * 0.1
          : Y_min - Y_min * 0.1,
        Y_max + Y_max * 0.1
      ]);
    } else {
      xScale.domain([A_min > 0 ? 0 : A_min + A_min * 0.2, A_max + A_max * 0.1]);
      yScale.domain([
        X_min == 0
          ? -X_max * 0.03
          : X_min < 0
          ? X_min + X_min * 0.1
          : X_min - X_min * 0.1,
        X_max + X_max * 0.1
      ]);
    }

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(
        chartSet.add_border ? -(height - margin.top - margin.bottom) : 0
      );
    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(
        chartSet.add_border ? -(width - margin.left - margin.right) : 0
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
        `translate(${(width - margin.left - margin.right) / 2 +
          margin.left},${margin.top / 2})`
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
        `translate(${(width - margin.right) / 2 + margin.left / 2},${height -
          margin.bottom / 2 +
          20})`
      )
      .append("text")
      .text(xAxisSet.x_title)
      .attr("class", "xAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", xAxisSet.x_title_color)
      .attr("font-size", xAxisSet.x_title_size)
      .attr("font-family", xAxisSet.x_title_font);

    svg
      .append("g")
      .attr("class", "yAxis-title-container")
      .attr(
        "transform",
        `translate(${margin.left / 2},${(height - margin.top - margin.bottom) /
          2 +
          margin.top}) rotate(-90)`
      )
      .append("text")
      .text(yAxisSet.y_title)
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", yAxisSet.y_title_color)
      .attr("font-size", yAxisSet.y_title_size)
      .attr("font-family", yAxisSet.y_title_font);

    if (selectValue == "first-image") {
      const lineArr = [
        {
          x1: margin.left,
          y1: yScale(hline),
          x2: width - margin.right,
          y2: yScale(hline)
        },
        {
          x1: xScale(vline),
          y1: height - margin.bottom,
          x2: xScale(vline),
          y2: margin.top
        },
        {
          x1: xScale(-vline),
          y1: height - margin.bottom,
          x2: xScale(-vline),
          y2: margin.top
        }
      ];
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
        .attr("stroke-width", "1");
    }

    svg
      .append("g")
      .attr("class", "circle-container")
      .selectAll(".circle-details")
      .data(chartData)
      .enter()
      .append("circle")
      .attr("class", d => {
        return `circle-details-${stripscript(d.Regu)}`;
      })
      .attr("cx", d => {
        if (selectValue == "first-image") {
          return xScale(d.X);
        } else {
          return xScale(d.A);
        }
      })
      .attr("cy", d => {
        if (selectValue == "first-image") {
          return yScale(d.Y);
        } else {
          return yScale(d.X);
        }
      })
      .attr("r", chartSet.circle_size)
      .attr("fill", d => {
        return chartColor[regulationArr.indexOf(d.Regu)];
      })
      .attr("cursor", "pointer")
      .on("mouseover", function(e) {
        d3.select(".tips-content1")
          .style("display", "block")
          .style(
            "left",
            xScale(selectValue == "first-image" ? e.X : e.A) +
              15 +
              offsetX +
              "px"
          )
          .style(
            "top",
            yScale(selectValue == "first-image" ? e.Y : e.X) - 40 + "px"
          );
        d3.select(".data-tips1").text(selectValue == "first-image" ? e.X : e.A);
        d3.select(".value-tips1").text(
          selectValue == "first-image" ? e.Y : e.X
        );
        d3.select(".group-tips1").text(e.name);
      })
      .on("mouseout", function() {
        d3.select(".tips-content1").style("display", "none");
      });

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr("transform", `translate(${width - margin.right}, ${margin.top})`);

    // legend_container
    // .append("g")
    // .attr("class", "legend-title-container")
    // .append("text")
    // .text(this.state.level)
    // .attr("x", 20)
    // .attr("y", 20)
    // .attr("text-anchor", "start")
    // .attr("fill", "#000000");

    legend_container
      .append("g")
      .selectAll(".legend-circle-detail")
      .data(regulationArr)
      .enter()
      .append("circle")
      .attr("cx", 20)
      .attr("cy", (d, i) => {
        return 40 + 20 * i;
      })
      .attr("r", "3")
      .attr("fill", (d, i) => {
        return chartColor[i];
      });

    legend_container
      .append("g")
      .selectAll(".legend-text")
      .data(regulationArr)
      .enter()
      .append("text")
      .attr("class", "legend-text")
      .text(d => {
        return d;
      })
      .attr("x", 30)
      .attr("y", (d, i) => {
        return 40 + 20 * i + 4;
      })
      .on("mouseover", e => {
        regulationArr.forEach(item => {
          if (e === item) {
            d3.selectAll(`.circle-details-${stripscript(e)}`).attr(
              "opacity",
              "1"
            );
          } else {
            d3.selectAll(`.circle-details-${stripscript(item)}`).attr(
              "opacity",
              "0"
            );
          }
        });
      })
      .on("mouseout", e => {
        d3.select(".circle-container")
          .selectAll("circle")
          .attr("opacity", "1");
      })
      .attr("text-anchor", "start")
      .attr("cursor", "pointer")
      .attr("fill", legendSet.legend_text_color)
      .attr("font-size", legendSet.legend_text_size)
      .attr("font-family", legendSet.legend_text_font);
  };

  exportFile = type => {
    const svg = document.querySelector(
      this.state.selectValue == "first-image"
        ? "#volcano-chart-first"
        : "#volcano-chart-second"
    );
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: this.state.selectValue == "first-image" ? "火山图" : "MA图",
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
      .catch(() => {
        message.error("下载失败！");
      });
  };

  recordSelect = (value, type) => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    if (type) {
      PubSub.publish("intelligentRecord", {
        type: "intelligentRecordDel",
        record: this.state.recordValue
      });
    }
    this.setState(
      {
        activeKey: "2",
        recordValue: value
      },
      () => {
        this.getCompareDetail({ record: value === "origin" ? null : value });
      }
    );
  };

  compareChange = value => {
    this.setState(
      {
        compare_group: value
      },
      () => {
        this.sequence({
          project_id: this.state.project_id,
          record:
            this.state.recordValue === "origin" ? null : this.state.recordValue,
          compare_group: value
        });
      }
    );
  };

  submitClick = () => {
    const { FC, sigMethod, sigLevel, base_record, project_id } = this.state;
    this.setState({
      updateing: true
    });
    handleFetchPostJson("trans/volcano/", {
      project_id: project_id,
      FC: FC,
      sigMethod: sigMethod,
      sigLevel: sigLevel,
      base_record: base_record === "origin" ? null : base_record
    }).then(res => {
      if (res && res.data.code === 2000) {
        PubSub.publish("delRecordAnalysis", {
          analysisType: "transcriptome"
        });
        this.setState({
          updateing: false
        });
        if (res.data.is_async) {
          message.success(
            `分析任务已提交,请稍后选择刷新,记录号为：${res.data.rnumber}`
          );
        } else {
          this.setState({ refresh: false, recordValue: res.data.rnumber });
          message.success(`分析成功，记录号为：${res.data.rnumber}`);
          this.getCompareDetail({
            record: res.data.rnumber
          });
        }
      } else {
        this.setState({
          updateing: false
        });
        message.error(res.data.message);
      }
    });
  };

  sequence = params => {
    this.setState({
      isSpin: true
    });
    handleFetchPostJson("trans/volcano_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        const resource = res.data;
        const dataSource = resource.res.plot_data;
        let chartSet = this.state.chartSet;
        let chartData = [],
          regulationArr = [];
        for (let key in dataSource) {
          let obj = {};
          obj["name"] = key;
          obj["A"] = dataSource[key]["A"];
          obj["X"] = dataSource[key]["x"];
          obj["Y"] = dataSource[key]["y"];
          obj["Regu"] = dataSource[key]["Regu"];
          regulationArr.push(dataSource[key]["Regu"]);
          chartData.push(obj);
        }
        const A_max = d3.max(chartData, d => {
            return d.A;
          }),
          A_min = d3.min(chartData, d => {
            return d.A;
          }),
          X_max = d3.max(chartData, d => {
            return d.X;
          }),
          X_min = d3.min(chartData, d => {
            return d.X;
          }),
          Y_max = d3.max(chartData, d => {
            return d.Y;
          }),
          Y_min = d3.min(chartData, d => {
            return d.Y;
          });
        let arr = [...new Set(regulationArr)];
        let chartColor = [];
        arr.forEach((item, index) => {
          chartColor[index] =
            item === "Down"
              ? chartSet.down_color
              : item === "Up"
              ? chartSet.up_color
              : chartSet.nodiff_color;
        });

        this.setState(
          {
            FC: resource.FC,
            base_record:
              resource.base_record === null ? "origin" : resource.base_record,
            sigLevel: resource.sigLevel,
            sigMethod: resource.sigMethod,
            chartData: chartData,
            A_max: A_max,
            A_min: A_min,
            Y_max: Y_max,
            Y_min: Y_min,
            X_max: X_max,
            X_min: X_min,
            regulationArr: [...new Set(regulationArr)],
            vline: resource.res.vline,
            hline: resource.res.hline,
            isSpin: false,
            chartColor: chartColor
          },
          () => {
            this.resizeChange();
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  storageButton = () => {
    const { recordValue, project_id, width, height } = this.state;
    const svg = document.querySelector(
      this.state.selectValue == "first-image"
        ? "#volcano-chart-first"
        : "#volcano-chart-second"
    );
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
      analysis_type: "trans",
      args_info: {
        source: xml,
        prefix:
          (this.state.selectValue == "first-image" ? "火山图" : "MA图") +
          "_" +
          this.state.compare_group,
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
    this.resizeChange();
  };

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      recordArr,
      base_record,
      FC,
      sigLevel,
      sigMethod,
      updateing,
      newPlan,
      recordValue,
      refresh,
      isSpin
    } = this.state;
    const menuChart = (
      <Menu>
        {!!chartList.length &&
          chartList.map(item => (
            <Menu.Item key={item.value}>
              <div
                style={{
                  textAlign: "center",
                  color:
                    this.state.selectValue === item.value
                      ? "#1d6af2"
                      : "inherit"
                }}
                onClick={e => {
                  this.chartTypeChange(e, item.value);
                }}
              >
                {item.name}
              </div>
            </Menu.Item>
          ))}
      </Menu>
    );

    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达差异分析"
          secondTitle="火山图"
        />
        <div className="analysis-process-content">
          <div
            className="left-process-content"
            id="left-process-content-volcano"
          >
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    火山图
                  </span>
                }
                key="firstTab"
              >
                <div style={{ position: "relative", marginBottom: 20 }}>
                  <AnalysisRecordComponent
                    {...{
                      refresh: refresh,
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
                      reload: () => {
                        this.getCompareDetail(
                          {
                            record:
                              recordValue === "origin" ? null : recordValue
                          },
                          "reload"
                        );
                      }
                    }}
                  />
                  <Dropdown
                    trigger={["click"]}
                    overlay={menuChart}
                    placement="bottomCenter"
                    getPopupContainer={() => {
                      return document.getElementById("asvOtu-chart");
                    }}
                  >
                    <div
                      id="asvOtu-chart"
                      style={{
                        position: "absolute",
                        top: 0,
                        right: refresh ? 106 : 43,
                        borderRadius: 2,
                        background: "rgb(240, 240, 240)",
                        display: "flex",
                        alignItems: "center",
                        height: 32,
                        width: 100,
                        justifyContent: "center",
                        cursor: "pointer"
                      }}
                    >
                      <IconFont
                        icon="icon-image"
                        style={{ marginRight: "5px" }}
                      />
                      <span>
                        {this.state.selectValue === "first-image"
                          ? "火山图"
                          : "MA图"}
                      </span>
                      <Icon
                        type="down"
                        style={{ marginBottom: -3, fontSize: 12 }}
                      />
                    </div>
                  </Dropdown>

                  <div className="compare-select">
                    <span>比较方案：</span>
                    <Select
                      style={{ width: "150px" }}
                      value={this.state.compare_group}
                      onChange={this.compareChange}
                      dropdownMatchSelectWidth={false}
                    >
                      {renderOptionMethod(this.state.compare_group_arr)}
                    </Select>
                  </div>
                </div>
                <div className="project-overview-other chart-container">
                  {isSpin ? (
                    <div
                      className="charts"
                      style={{ paddingTop: "25%" }}
                      key="chart1"
                    >
                      <Spin size="large" tip="loading" />
                    </div>
                  ) : (
                    <div className="charts" key="chart2">
                      <div className="tips-content1">
                        <div>
                          <span>X: </span>
                          <span className="data-tips1"></span>
                        </div>
                        <div>
                          <span>Y: </span>
                          <span className="value-tips1"></span>
                        </div>
                        <div>
                          <span>name: </span>
                          <span className="group-tips1"></span>
                        </div>
                      </div>
                    </div>
                  )}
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
                  <CollapseComponent
                    collapseData={volcano_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={base_record}
                      selectOptionsArr={recordArr}
                      labelName="差异结果"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                      isSplitParams={true}
                      isdropdownMatchSelectWidth={true}
                    />

                    <SelectAnalysisComponent
                      value={sigMethod}
                      labelName="显著性检验"
                      selectOptionsArr={[]}
                      isDisabled={true}
                    />

                    <InputAnalysisComponent
                      inputValue={sigLevel}
                      labelName="显著性水平"
                      isDisabled={true}
                    />

                    <InputAnalysisComponent
                      inputValue={FC}
                      labelName="差异倍数"
                      isDisabled={true}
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
                          <ColpickComponent
                            bg_color={chartSet.down_color}
                            color_button={"color-button-chartSet"}
                            label_name="Down"
                          />

                          <ColpickComponent
                            bg_color={chartSet.nodiff_color}
                            color_button={"color-button-chartSet2"}
                            label_name="Nodiff"
                          />

                          <ColpickComponent
                            bg_color={chartSet.up_color}
                            color_button={"color-button-chartSet3"}
                            label_name="Up"
                          />

                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加边框"
                            checked={chartSet.add_border}
                            checkboxChartChange={this.checkboxChartChange}
                          />

                          <SelectComponent
                            labelName="点大小"
                            selectOptionsArr={[
                              "0.4",
                              "0.8",
                              "1.2",
                              "1.6",
                              "2.0",
                              "2.4",
                              "2.8",
                              "3.2"
                            ]}
                            value={chartSet.circle_size}
                            selectChartChange={value =>
                              this.selectChartChange(value, "circle_size")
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
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        {/* <TitleModalComponent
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
                        /> */}

                        <TitleModalComponent
                          modalTitle="标签样式"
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
export default Volcano;
