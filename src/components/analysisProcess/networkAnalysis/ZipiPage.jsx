import React, { Component } from "react";
import * as d3 from "d3";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  SelectIconColumnComponent,
  valueArr,
  CheckboxComponent,
  SelectAnalysisComponent,
  InputAddonAnalysisComponent
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { zipiPage_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import { removeColPickMethod, stripscript } from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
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
        text: true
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

      width: 0,
      height: 0,
      margin: {
        top: 100,
        right: 180,
        bottom: 100,
        left: 100
      },
      yScale_max: 0,
      xScale_max: 0,
      yScale_min: 0,
      max_size: 0,
      max_r: 5,
      line: [0.6, 2.5],
      words: ["Module hubs", "Networks hubs", "Peripherals", "Connectors"],
      chartData: [
        {
          group: "Bacteroidetes",
          zi_value: 2,
          pi_value: 0.1,
          size: 1000
        },
        {
          group: "Proteobacteria",
          zi_value: 1,
          pi_value: 0.15,
          size: 1008
        },
        {
          group: "Firmicutes",
          zi_value: 3,
          pi_value: 0.25,
          size: 1010
        },
        {
          group: "Verrucomicrobia",
          zi_value: 1.5,
          pi_value: 0.28,
          size: 1018
        },
        {
          group: "Actinobacteria",
          zi_value: 1.25,
          pi_value: 0.3,
          size: 1038
        },
        {
          group: "Acidobacteria",
          zi_value: 1.02,
          pi_value: 0.35,
          size: 1138
        },
        {
          group: "Cyanobacteria",
          zi_value: 1.19,
          pi_value: 0.4,
          size: 1138
        },
        {
          group: "Verrucomicrobia",
          zi_value: -1.2,
          pi_value: 0.45,
          size: 1008
        },
        {
          group: "Actinobacteria",
          zi_value: -1.25,
          pi_value: 0.58,
          size: 1098
        },
        {
          group: "Acidobacteria",
          zi_value: -1.02,
          pi_value: 0.6,
          size: 1008
        },
        {
          group: "Cyanobacteria",
          zi_value: -1.19,
          pi_value: 0.7,
          size: 1138
        },

        {
          group: "Bacteroidetes",
          zi_value: -2.3,
          pi_value: 0.39,
          size: 1010
        },
        {
          group: "Proteobacteria",
          zi_value: -1,
          pi_value: 0.25,
          size: 1108
        },
        {
          group: "Firmicutes",
          zi_value: -1,
          pi_value: 0.25,
          size: 1010
        },
        {
          group: "Verrucomicrobia",
          zi_value: -1.5,
          pi_value: 0.68,
          size: 1018
        },
        {
          group: "Actinobacteria",
          zi_value: -1.25,
          pi_value: 0.32,
          size: 1028
        },
        {
          group: "Acidobacteria",
          zi_value: -1.02,
          pi_value: 0.65,
          size: 1138
        },
        {
          group: "Cyanobacteria",
          zi_value: -1.19,
          pi_value: 0.4,
          size: 1108
        },
        {
          group: "Verrucomicrobia",
          zi_value: -0.2,
          pi_value: 0.55,
          size: 1018
        },
        {
          group: "Actinobacteria",
          zi_value: -1.05,
          pi_value: 0.58,
          size: 1008
        },
        {
          group: "Acidobacteria",
          zi_value: -1.12,
          pi_value: 0.65,
          size: 1018
        },
        {
          group: "Cyanobacteria",
          zi_value: -2.19,
          pi_value: 0.47,
          size: 1038
        },
        {
          group: "Cyanobacteria",
          zi_value: 1.19,
          pi_value: 0.1,
          size: 1108
        },
        {
          group: "Verrucomicrobia",
          zi_value: -2,
          pi_value: 0.1,
          size: 1018
        },
        {
          group: "Actinobacteria",
          zi_value: 3.05,
          pi_value: 0.1,
          size: 1008
        },
        {
          group: "Acidobacteria",
          zi_value: -1.12,
          pi_value: 0.1,
          size: 1018
        },
        {
          group: "Cyanobacteria",
          zi_value: 0.19,
          pi_value: 0.1,
          size: 1038
        }
      ],

      recordArr: [],
      activeKey: "1",
      newPlan: true,
      recordValue: "origin"
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    const { chartData } = this.state;
    const groupArr = [],
      xScaleArr = [],
      yScaleArr = [],
      sizeArr = [];
    chartData.forEach(item => {
      groupArr.push(item.group);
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
        max_size: max_size
      },
      () => {
        this.resizeChange();
      }
    );
  }

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth * 0.9,
            height: clientHeight
          },
          () => {
            this.zipiPage();
          }
        );
      }
    }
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
    this.zipiPage();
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
      words
    } = this.state;
    d3.selectAll(".charts")
      .select("svg")
      .remove();
    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "createNetwork")
      .attr("width", width)
      .attr("height", height);

    const xScale = d3
      .scaleLinear()
      .range([margin.left, width - margin.right])
      .domain([0, xScale_max + 0.1]);

    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([yScale_min - 1, yScale_max + 1]);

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
      .attr("fill", themeSet.main_title_color)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font);

    svg
      .append("g")
      .attr("class", "yAxis-title-container")
      .attr(
        "transform",
        `translate(${margin.left / 2},${(height - margin.top) / 2 +
          margin.bottom / 2}) rotate(-90)`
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
        return `circle-details-${stripscript(d.group)}`;
      })
      .attr("cx", d => {
        return xScale(d.pi_value);
      })
      .attr("cy", d => {
        return yScale(d.zi_value);
      })
      .attr("r", d => {
        return (d.size * max_r) / max_size;
      })
      .attr("fill", d => {
        return valueArr[chartSet.color_name][groupArr.indexOf(d.group)];
      })
      .attr("cursor", "pointer")
      .on("mouseover", function(e) {
        d3.select(".tips-content1")
          .style("display", "block")
          .style("left", xScale(e.pi_value) + 15 + "px")
          .style("top", yScale(e.zi_value) - 40 + "px");
        d3.select(".data-tips1").text(e.pi_value);
        d3.select(".value-tips1").text(e.zi_value);
        d3.select(".group-tips1").text(e.group);
      })
      .on("mouseout", function() {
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
      .selectAll(".legend-circle-detail")
      .data(groupArr)
      .enter()
      .append("circle")
      .attr("cx", 50)
      .attr("cy", (d, i) => {
        return 40 + 20 * i;
      })
      .attr("r", "6")
      .attr("fill", (d, i) => {
        return valueArr[chartSet.color_name][i];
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
      .attr("x", 65)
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
        d3.select(".circle-container")
          .selectAll("circle")
          .attr("opacity", "1");
      })
      .attr("text-anchor", "start")
      .attr("fill", "#000000")
      .attr("cursor", "pointer");
  };

  submitClick = () => {
    return false;

    if (this.state.base_record === "origin") {
      message.warning("请选择分析记录号");
      return false;
    }
    handleFetchPostJson("imdiv/path_stats/", {
      project_id: this.state.project_id,
      chapter: "path_stats",
      method: this.state.method,
      base_record: this.state.base_record
    }).then(res => {
      if (res && res.data.code === 2000) {
        message.success("运行成功！");
        this.setState({
          recordValue: res.data.rnumber
        });
        this.sequence({
          project_id: this.state.project_id,
          record: res.data.rnumber
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/path_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({}, () => {
          this.setState({
            reSet: false
          });
          this.resizeChange();
        });
      } else {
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
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "metabolicPathway",
      type: type,
      size: [this.state.width, this.state.height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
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
      recordValue
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="关联网络分析"
          secondTitle="优势物种子网络展示"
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
                      rename: false,
                      qzv: false
                    }}
                  />
                </div>
                <div
                  className="project-overview chart-container"
                  style={{
                    height: "500px",
                    overflow: "auto",
                    marginTop: "10px"
                  }}
                >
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
                        <span>group</span>
                        <span className="group-tips1"></span>
                      </div>
                    </div>
                  </div>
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
                <div className="project-overview left-process-overview"></div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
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
                      labelName="网络数据"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                      isdropdownMatchSelectWidth={true}
                    />

                    <SelectAnalysisComponent
                      value={""}
                      selectOptionsArr={[]}
                      labelName="分类单元"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                    />

                    <InputAddonAnalysisComponent
                      inputValue={""}
                      inputAnalysisChange={value => {
                        // this.inputAnalysisChange("otu_freq", value);
                      }}
                      labelName=""
                      placeholder="1~10范围内的整数"
                    />
                  </div>
                </div>
                <div className="button-container">
                  <div
                    className="form-content-button"
                    onClick={this.submitClick}
                  >
                    运行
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
                            checkboxName="添加虚线"
                            checked={chartSet.dashed}
                            checkboxChartChange={value =>
                              this.checkboxChartChange("dashed", value)
                            }
                          />

                          <CheckboxComponent
                            labelName=""
                            checkboxName="添加文字"
                            checked={chartSet.text}
                            checkboxChartChange={value =>
                              this.checkboxChartChange("text", value)
                            }
                            disabled={!chartSet.dashed}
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
