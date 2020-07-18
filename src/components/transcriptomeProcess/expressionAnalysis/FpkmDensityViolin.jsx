import React, { Component } from "react";
import { Tabs, Icon, Collapse, Checkbox } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { removeColPickMethod } from "../../../utils/tableMethods";
import {
  SelectIconColumnComponent,
  IconFoldComponent,
  valueArr
} from "../../common/analysisCommon/FormComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import { common_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import { handleFetchPostJson } from "../../../request/request";
import $ from "jquery";
import dataSource from "./FpkmDensityViolinData";
import "../../../utils/d3.v3.min.js";
import "../../../style/distrochart";
import { makeDistroChart } from "../../../utils/distrochart.js";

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

class FpkmDensityViolin extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeKey: "1",
      isFold: false,
      chartSet: {
        color_name: "first_color",
        add_grid: false,
        frame: true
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
      chartData: []
    };
    this.chart1;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.resizeChange();
  }

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.state.width = clientWidth * 0.95;
        this.state.height = clientHeight * 0.65;
        this.createfpkmDensityViolinChart();
      }
    }
  };

  createfpkmDensityViolinChart = () => {
    dataSource.forEach(function (d) {
      d.value = +d.value;
    });

    d3.select(".inner-wrapper").remove();
    this.chart1 = makeDistroChart({
      data: dataSource,
      xName: "date",
      yName: "value",
      axisLabels: { xAxis: null, yAxis: "Values" },
      selector: "#chart-distro1",
      chartSize: { height: this.state.height, width: this.state.width },
      constrainExtremes: true
    });
    this.chart1.renderBoxPlot();
    this.chart1.renderDataPlots();
    this.chart1.renderNotchBoxes({ showNotchBox: false });
    this.chart1.renderViolinPlot({ showViolinPlot: false });
  };

  boxPlot = () => {
    this.chart1.violinPlots.hide();
    this.chart1.boxPlots.show({ reset: true });
    this.chart1.notchBoxes.hide();
    this.chart1.dataPlots.change({ showPlot: false, showBeanLines: false });
  };
  notchedBoxPlot = () => {
    this.chart1.violinPlots.hide();
    this.chart1.notchBoxes.show({ reset: true });
    this.chart1.boxPlots.show({
      reset: true,
      showBox: false,
      showOutliers: true,
      boxWidth: 20,
      scatterOutliers: true
    });
    this.chart1.dataPlots.change({ showPlot: false, showBeanLines: false });
  };
  violinPlotUnbound = () => {
    this.chart1.violinPlots.show({ reset: true, clamp: 0 });
    this.chart1.boxPlots.show({
      reset: true,
      showWhiskers: false,
      showOutliers: false,
      boxWidth: 10,
      lineWidth: 15,
      colors: ["#555"]
    });
    this.chart1.notchBoxes.hide();
    this.chart1.dataPlots.change({ showPlot: false, showBeanLines: false });
  };
  violinPlotClamptoData = () => {
    this.chart1.violinPlots.show({ reset: true, clamp: 1 });
    this.chart1.boxPlots.show({
      reset: true,
      showWhiskers: false,
      showOutliers: false,
      boxWidth: 10,
      lineWidth: 15,
      colors: ["#555"]
    });
    this.chart1.notchBoxes.hide();
    this.chart1.dataPlots.change({ showPlot: false, showBeanLines: false });
  };
  beanPlot = () => {
    this.chart1.violinPlots.show({
      reset: true,
      width: 75,
      clamp: 0,
      resolution: 30,
      bandwidth: 50
    });
    this.chart1.dataPlots.show({
      showBeanLines: true,
      beanWidth: 15,
      showPlot: false,
      colors: ["#555"]
    });
    this.chart1.boxPlots.hide();
    this.chart1.notchBoxes.hide();
  };
  beeswarmPlot = () => {
    this.chart1.violinPlots.hide();
    this.chart1.dataPlots.show({
      showPlot: true,
      plotType: "beeswarm",
      showBeanLines: false,
      colors: null
    });
    this.chart1.notchBoxes.hide();
    this.chart1.boxPlots.hide();
  };
  scatterPlot = () => {
    this.chart1.violinPlots.hide();
    this.chart1.dataPlots.show({
      showPlot: true,
      plotType: 40,
      showBeanLines: false,
      colors: null
    });
    this.chart1.notchBoxes.hide();
    this.chart1.boxPlots.hide();
  };
  trendLines = () => {
    if (this.chart1.dataPlots.options.showLines) {
      this.chart1.dataPlots.change({ showLines: false });
    } else {
      this.chart1.dataPlots.change({
        showLines: ["median", "quartile1", "quartile3"]
      });
    }
  };

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
    this.resizeChange();
  };

  selectChartChange = (value, obj_name, name) => {
    this.state[obj_name][name] = value;
    if (obj_name == "chartSet") {
    }
  };

  onChangeCheck = (value, name) => {
    let { chartSet } = this.state;
    chartSet[name] = value;
    this.setState({
      chartSet: chartSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else if (obj_name === "yAxisSet") {
      yAxisSet[name] = value;
    } else {
      legendSet[name] = value;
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
      if (style === "title") {
        if (type === "font") {
          themeSet["main_title_font"] = value;
        } else {
          themeSet["main_title_size"] = value;
          main_title_text.attr("font-size", value);
        }
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
        } else {
          xAxisSet["x_title_size"] = value;
        }
      } else {
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
        } else {
          xAxisSet["x_text_size"] = value;
        }
      }
    } else if (obj_name === "yAxisSet") {
      if (style === "title") {
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
        } else {
          yAxisSet["y_title_size"] = value;
        }
      } else {
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
        } else {
          yAxisSet["y_text_size"] = value;
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet["legend_title_font"] = value;
        } else {
          legendSet["legend_title_size"] = value;
        }
      } else {
        if (type === "font") {
          legendSet["legend_text_font"] = value;
        } else {
          legendSet["legend_text_size"] = value;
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
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else if (obj_name === "yAxisSet") {
          yAxisSet[name] = `#${hex}`;
        } else {
          legendSet[name] = `#${hex}`;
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
    const svg = document.querySelector(".chart-area");
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "小提琴图",
      type: type,
      size: [this.state.width + 50, this.state.height + 50]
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
    const { chartSet, themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达量分析"
          secondTitle="FPKM密度小提琴图"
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
                    小提琴图
                  </span>
                }
                key="firstTab"
              >
                <div style={{ marginBottom: "15px" }}>
                  <AnalysisRecordComponent
                    {...{
                      // long_chapter: long_chapter,
                      // chapter: chapter,
                      // newPlan: newPlan,
                      // recordValue: recordValue,
                      // project_id: this.state.project_id,
                      // recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr
                      // renameVisible,
                      // renameArr,
                      // rename: false,
                      // qzv: false
                    }}
                  />
                </div>
                {/* <div className="project-overview-other chart-container"> */}
                <div className="chart-wrapper" id="chart-distro1"></div>

                <div className="chart-options">
                  <p>Show:</p>
                  <button onClick={this.boxPlot}>Box Plot</button>
                  <button onClick={this.notchedBoxPlot}>
                    Notched Box Plot
                  </button>
                  <button onClick={this.violinPlotUnbound}>
                    Violin Plot Unbound
                  </button>
                  <button onClick={this.violinPlotClamptoData}>
                    Violin Plot Clamp to Data
                  </button>
                  <button onClick={this.beanPlot}>Bean Plot</button>
                  <button onClick={this.beeswarmPlot}>Beeswarm Plot</button>
                  <button onClick={this.scatterPlot}>Scatter Plot</button>
                  <button onClick={this.trendLines}>Trend Lines</button>
                </div>
                {/* </div> */}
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
                              {/* <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(e.target.checked, "frame")
                                }
                                checked={chartSet.frame}
                              >
                                显示边框
                              </Checkbox> */}
                            </div>
                          </div>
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
export default FpkmDensityViolin;
