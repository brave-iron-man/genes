import React, { Component } from "react";
import * as d3 from "d3";
import { Tabs, Icon, Collapse, Checkbox, message, Spin } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { removeColPickMethod } from "../../../utils/tableMethods";
import {
  SelectIconColumnComponent,
  IconFoldComponent,
  valueArr,
  RadioComponent
} from "../../common/analysisCommon/FormComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import { common_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import { handleFetchPostJson } from "../../../request/request";
import store from "../../../redux/config/Store";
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

class FpkmDensity extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      activeKey: "1",
      isFold: false,
      chartSet: {
        color_name: "first_color",
        add_grid: false,
        frame: true,
        is_color: false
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
        x_title_color: "#000000",
        x_text_size: "12",
        x_text_font: "Arial",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_size: "12",
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      legendSet: {
        legend_title: "sample",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },

      margin: {
        top: 40,
        right: 120,
        bottom: 50,
        left: 80
      },
      width: 0,
      height: 0,
      max_y: 0,
      min_y: 0,
      max_x: 0,
      min_x: 0,
      chartData: [],
      isSpin: false
    };
  }

  componentDidMount() {
    this.getData({ project_id: this.state.project_id });
  }

  getData = param => {
    this.setState({
      isSpin: true
    });
    handleFetchPostJson("trans/density/", param).then(res => {
      if (res && res.data.code === 2000) {
        let dataSource = res.data.res.fpkm_density;
        let chartData = [],
          xAxisData = [],
          yAxisData = [];
        for (let key in dataSource) {
          let obj = {};
          obj.name = key;
          obj.x = dataSource[key].x;
          obj.y = dataSource[key].y;
          chartData.push(obj);
          xAxisData.push(...dataSource[key].x);
          yAxisData.push(...dataSource[key].y);
        }
        let max_y = d3.max(yAxisData, item => {
          return item;
        });
        let min_y = d3.min(yAxisData, item => {
          return item;
        });
        let max_x = d3.max(xAxisData, item => {
          return item;
        });
        let min_x = d3.min(xAxisData, item => {
          return item;
        });

        chartData.forEach(item => {
          item.data = [];
          item.x.forEach((items, index) => {
            let obj = {};
            obj.x = items;
            obj.y = item.y[index];
            item.data.push(obj);
          });
        });

        this.setState(
          {
            max_y: max_y,
            min_y: min_y,
            max_x: max_x,
            min_x: min_x,
            chartData: chartData,
            isSpin: false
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

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content-density");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.state.width = clientWidth * 0.95;
        this.state.height = clientHeight * 0.78;
        if (!this.state.Spin) {
          this.createFpkm();
        }
      }
    }
  };

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
    this.resizeChange();
  };

  createFpkm = () => {
    const {
      margin,
      width,
      height,
      max_y,
      min_y,
      max_x,
      min_x,
      chartData,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    } = this.state;

    let colorArr = valueArr[chartSet.color_name];

    d3.selectAll(".charts").select("svg").remove();
    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "fpkm-plot")
      .attr("width", width)
      .attr("height", height);

    const xScale = d3
      .scaleLinear()
      .range([margin.left, width - margin.right])
      .domain([
        (min_x - max_x * 0.1).toFixed(2),
        (max_x + max_x * 0.1).toFixed(2)
      ]);

    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([-(max_y * 0.05), max_y + max_y * 0.1]);

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickSizeInner(7)
      .tickSize(chartSet.add_grid ? -height + margin.top + margin.bottom : 5);

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSize(chartSet.add_grid ? -width + margin.left + margin.right : 5);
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

    let lineGen = d3
      .line()
      .x(function (d) {
        return xScale(d.x);
      })
      .y(function (d) {
        return yScale(d.y);
      })
      .curve(d3.curveMonotoneX);

    let area_generator = d3
      .area()
      .x(function (d) {
        return xScale(d.x);
      })
      .y0(yScale(min_y))
      .y1(function (d) {
        return yScale(d.y);
      })
      .curve(d3.curveMonotoneX);

    let line_container = svg.append("g").attr("class", "line-container");
    let area_container = svg.append("g").attr("class", "area-container");

    chartData.forEach((item, index) => {
      line_container
        .append("g")
        .attr("class", `line-detail${item.name}`)
        .append("path")
        .attr("stroke", () => {
          return colorArr[index];
        })
        .attr("stroke-width", 2)
        .attr("fill", "none")
        .attr("stroke-opacity", 1)
        .attr("d", lineGen(item.data));

      area_container
        .append("g")
        .attr("class", `area-detail${item.name} area-common`)
        .append("path")
        .style("fill", () => {
          return chartSet.is_color ? colorArr[index] : "none"; //colorArr[index];
        })
        .attr("fill-opacity", 0.4)
        .attr("d", area_generator(item.data));
    });

    let legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${width - margin.right + 10},${margin.top + 50})`
      );

    legend_container
      .selectAll(".legend-rect")
      .data(chartData)
      .enter()
      .append("rect")
      .attr("class", (d, i) => {
        return `line-legend${i}`;
      })
      .attr("x", 0)
      .attr("y", (d, i) => {
        return 20 * i;
      })
      .style("cursor", "pointer")
      .attr("width", 20)
      .attr("height", 20)
      .attr("index", (d, i) => {
        return i;
      })
      .attr("fill", (d, i) => {
        return colorArr[i];
      })
      // .attr("opacity", 0.5)
      .attr("stroke", (d, i) => {
        return colorArr[i];
      })
      .on("mouseover", function (e) {
        let target_line = d3.selectAll(`.line-detail${e.name}`),
          target_area = d3.selectAll(`.area-detail${e.name}`);
        chartData.forEach(item => {
          if (item.name === e.name) {
            target_line.selectAll("path").attr("stroke-opacity", 1);
            target_area.selectAll("path").attr("fill-opacity", 0.5);
          } else {
            d3.selectAll(`.line-detail${item.name}`)
              .selectAll("path")
              .attr("stroke-opacity", 0);
            d3.selectAll(`.area-detail${item.name}`)
              .selectAll("path")
              .attr("fill-opacity", 0);
          }
        });
      })
      .on("mouseout", function () {
        chartData.forEach(item => {
          d3.selectAll(`.line-detail${item.name}`)
            .selectAll("path")
            .attr("stroke-opacity", 1);
          d3.selectAll(`.area-detail${item.name}`)
            .selectAll("path")
            .attr("fill-opacity", 0.5);
        });
      });

    legend_container
      .append("text")
      .attr("class", "legend-title")
      .text(legendSet.legend_title)
      .attr("x", 0)
      .attr("y", -10)
      .attr("text-anchor", "start")
      .attr("fill", legendSet.legend_title_color)
      .attr("font-family", legendSet.legend_title_font)
      .attr("font-size", legendSet.legend_title_size);

    legend_container
      .selectAll(".legend-text")
      .data(chartData)
      .enter()
      .append("text")
      .attr("class", "legend-text")
      .text(d => {
        return d.name;
      })
      .attr("x", 25)
      .attr("y", (d, i) => {
        return 20 * i + 15;
      })
      .attr("text-anchor", "start")
      .attr("fill", legendSet.legend_text_color)
      .attr("font-family", legendSet.legend_text_font)
      .attr("font-size", legendSet.legend_text_size);
  };

  selectChartChange = (value, obj_name, name) => {
    this.state[obj_name][name] = value;
    if (obj_name == "chartSet") {
      this.createFpkm();
    }
  };

  radioChartChange = (value, name) => {
    const { chartSet } = this.state;
    chartSet[name] = value;
    this.setState(
      {
        chartSet: chartSet
      },
      () => {
        this.resizeChange();
      }
    );
  };

  onChangeCheck = (value, name) => {
    let { chartSet } = this.state;
    chartSet[name] = value;
    this.setState({
      chartSet: chartSet
    });
    this.createFpkm();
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
    this.setState({
      themeSet: themeSet,
      xAxisSet: xAxisSet,
      yAxisSet: yAxisSet,
      legendSet: legendSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      let main_title_text = d3.select(".main-title-text");
      if (style === "title") {
        if (type === "font") {
          themeSet["main_title_font"] = value;
          main_title_text.attr("font-family", value);
        } else {
          themeSet["main_title_size"] = value;
          main_title_text.attr("font-size", value);
        }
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
            d3.selectAll(".legend-text").attr("fill", `#${hex}`);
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
        this.bindColpickMethods(
          "#color-sub-button",
          "themeSet",
          "subtitle_color"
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

  exportFile = type => {
    const svg = document.querySelector("#fpkm-plot");
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "密度图",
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

  componentWillUnmount() {
    removeColPickMethod();
  }

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      isSpin
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达量分析"
          secondTitle="FPKM密度分布"
        />
        <div className="analysis-process-content">
          <div
            className="left-process-content"
            id="left-process-content-density"
          >
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    密度图
                  </span>
                }
                key="firstTab"
              >
                <div style={{ marginBottom: "15px" }} className="fpkm-other">
                  <AnalysisRecordComponent
                    {...{
                      exportFile: this.exportFile,
                      exportArr: exportArr
                    }}
                  />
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
                    <div className="charts" key="chart2"></div>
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
                  <CollapseComponent collapseData={common_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview"></div>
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

                          <div className="form-details">
                            <span className="form-label">图表样式</span>
                            <div className="form-element">
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "add_grid"
                                  )
                                }
                                checked={chartSet.add_grid}
                              >
                                添加网格线
                              </Checkbox>
                            </div>
                          </div>

                          <RadioComponent
                            radioArr={[
                              { value: true, name: "是" },
                              { value: false, name: "否" }
                            ]}
                            value={chartSet.is_color}
                            labelName="图表区着色"
                            radioChartChange={value => {
                              this.radioChartChange(value, "is_color");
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
                          modalTitle="主标题样式"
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
                            this.selecteOtherChange(
                              value,
                              type,
                              "themeSet",
                              "title"
                            );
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
export default FpkmDensity;
