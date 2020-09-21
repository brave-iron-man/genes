import React, { Component } from "react";
import { Tabs, Icon, Collapse, Checkbox, message, Spin, Select } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  SelectIconColumnComponent,
  IconFoldComponent,
  valueArr
} from "../../common/analysisCommon/FormComponent";
import {
  removeColPickMethod,
  renderOptionMethod,
  deepcopy
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import { fpkmDensityViolin_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import { handleFetchPostJson } from "../../../request/request";
import store from "../../../redux/config/Store";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import $ from "jquery";
import "../../../utils/d3.v3.min.js";
import "../../../style/distrochart";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import { makeDistroChart } from "../../../utils/distrochart.js";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const long_chapter = "4_expression/4.4_fpkmDensity";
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

const iconSelectedArr = [
  {
    icon: "icon-g_boxplot",
    iconActive: "icon-boxplot1",
    name: "箱线图"
  },
  {
    icon: "icon-g_notched_boxplot",
    iconActive: "icon-notched_boxplot",
    name: "缺口箱线图"
  },
  {
    icon: "icon-g_violin_plot_unbound",
    iconActive: "icon-violinplot_unbound",
    name: "小提琴图"
  },
  {
    icon: "icon-g_violin_plot_clamp_to_data",
    iconActive: "icon-violin_plot_clamp_to_dat",
    name: "去尾小提琴图"
  },
  {
    icon: "icon-g_bean_plot",
    iconActive: "icon-bean_plot",
    name: "豆形图"
  },
  {
    icon: "icon-g_beeswarm",
    iconActive: "icon-beeswarm",
    name: "蜂巢图"
  },
  {
    icon: "icon-g_scatter_plot1",
    iconActive: "icon-scatter_plot2",
    name: "散点图"
  }
];

class FpkmDensityViolin extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      activeKey: "1",
      isFold: false,
      selected: [true, false, false, false, false, false, false],
      selectedValue: [
        "first",
        "second",
        "third",
        "fourth",
        "fifth",
        "sixth",
        "seventh"
      ],
      chartSet: {
        color_name: "first_color",
        add_trend: false,
        frame: true,
        type: "first"
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "Sample",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_size: "12",
        x_text_font: "Arial",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "log10(fpkm)",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_size: "12",
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      margin: {
        top: 50,
        right: 50,
        bottom: 120,
        left: 80
      },
      width: 0,
      height: 0,
      max_y: 0,
      min_y: 0,
      max_x: 0,
      min_x: 0,
      chartData: [],
      originChartData: [],
      isSpin: false,
      samplesArr: []
    };
    this.chart1;
  }

  componentDidMount() {
    this.getData({ project_id: this.state.project_id });
  }

  componentWillUnmount() {
    removeColPickMethod();
  }

  getData = param => {
    this.setState({
      isSpin: true
    });
    handleFetchPostJson("trans/density/", param).then(res => {
      if (res && res.data.code === 2000) {
        const dataSource = res.data.res.fpkm_density_violin;
        let chartData = [],
          samplesArr = [];
        dataSource.forEach(item => {
          item.y.forEach(items => {
            let obj = {};
            obj["date"] = item.x;
            obj["value"] = items;
            chartData.push(obj);
          });
          samplesArr.push(item.x);
        });
        this.setState(
          {
            samplesArr,
            chartData: chartData,
            originChartData: JSON.parse(JSON.stringify(chartData)),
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
    const resize_node = document.getElementById("left-process-content-violin");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.state.width = clientWidth * 0.9;
        this.state.height = clientHeight * 0.76;
        if (!this.state.Spin) {
          this.createfpkmDensityViolinChart();
        }
      }
    }
  };

  createfpkmDensityViolinChart = () => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      margin,
      chartData
    } = this.state;
    chartData.forEach(function(d) {
      d.value = +d.value;
    });
    d3.select(".inner-wrapper").remove();
    d3.select(".tooltip").remove();
    this.chart1 = makeDistroChart({
      data: chartData,
      xName: "date",
      yName: "value",
      axisLabels: {
        xAxis: xAxisSet.x_title,
        yAxis: yAxisSet.y_title,
        mainTitle: themeSet.main_title
      },
      selector: "#chart-distro1",
      chartSize: { height: this.state.height, width: this.state.width },
      margin: margin,
      constrainExtremes: true,
      colors: valueArr[chartSet.color_name],
      titleStyle: {
        xAxisSet: xAxisSet,
        yAxisSet: yAxisSet,
        themeSet: themeSet
      }
    });
    this.chart1.renderBoxPlot();
    this.chart1.renderDataPlots();
    this.chart1.renderNotchBoxes({ showNotchBox: false });
    this.chart1.renderViolinPlot({ showViolinPlot: false });
    this.typeMethod(chartSet.type);
    if (chartSet.add_trend) {
      this.chart1.dataPlots.change({
        showLines: ["median", "quartile1", "quartile3"]
      });
    } else {
      this.chart1.dataPlots.change({ showLines: false });
    }
  };

  selectClick = index => {
    let { selected, selectedValue, chartSet } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    chartSet["type"] = selectedValue[selected.indexOf(true)];
    this.setState(
      {
        selected,
        chartSet,
        chart_type: index === 0 || index === 1 ? true : false
      },
      () => {
        this.typeMethod(chartSet.type);
      }
    );
  };

  typeMethod = type => {
    if (type == "first") {
      this.chart1.violinPlots.hide();
      this.chart1.boxPlots.show({ reset: true });
      this.chart1.notchBoxes.hide();
      this.chart1.dataPlots.change({
        showPlot: false,
        showBeanLines: false
      });
    } else if (type == "second") {
      this.chart1.violinPlots.hide();
      this.chart1.notchBoxes.show({ reset: true });
      this.chart1.boxPlots.show({
        reset: true,
        showBox: false,
        showOutliers: true,
        boxWidth: 20,
        scatterOutliers: true
      });
      this.chart1.dataPlots.change({
        showPlot: false,
        showBeanLines: false
      });
    } else if (type == "third") {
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
      this.chart1.dataPlots.change({
        showPlot: false,
        showBeanLines: false
      });
    } else if (type == "fourth") {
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
      this.chart1.dataPlots.change({
        showPlot: false,
        showBeanLines: false
      });
    } else if (type == "fifth") {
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
    } else if (type == "sixth") {
      this.chart1.violinPlots.hide();
      this.chart1.dataPlots.show({
        showPlot: true,
        plotType: "beeswarm",
        showBeanLines: false,
        colors: null
      });
      this.chart1.notchBoxes.hide();
      this.chart1.boxPlots.hide();
    } else {
      this.chart1.violinPlots.hide();
      this.chart1.dataPlots.show({
        showPlot: true,
        plotType: 40,
        showBeanLines: false,
        colors: null
      });
      this.chart1.notchBoxes.hide();
      this.chart1.boxPlots.hide();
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
      this.createfpkmDensityViolinChart();
    }
  };

  onChangeCheck = (value, name) => {
    let { chartSet } = this.state;
    chartSet[name] = value;
    this.setState({
      chartSet: chartSet
    });
    this.createfpkmDensityViolinChart();
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else if (obj_name === "yAxisSet") {
      yAxisSet[name] = value;
    }
    this.setState(
      {
        themeSet: themeSet,
        xAxisSet: xAxisSet,
        yAxisSet: yAxisSet
      },
      () => {
        this.createfpkmDensityViolinChart();
      }
    );
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      if (style === "title") {
        if (type === "font") {
          themeSet["main_title_font"] = value;
        } else {
          themeSet["main_title_size"] = value;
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
    }

    this.setState(
      {
        xAxisSet: xAxisSet,
        yAxisSet: yAxisSet
      },
      () => {
        this.createfpkmDensityViolinChart();
      }
    );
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
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else if (obj_name === "yAxisSet") {
          yAxisSet[name] = `#${hex}`;
        }
        this.setState(
          {
            themeSet: themeSet,
            xAxisSet: xAxisSet,
            yAxisSet: yAxisSet
          },
          () => {
            this.resizeChange();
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

  storageButton = () => {
    const svg = document.querySelector(".chart-area");
    if (svg == null) {
      message.info("存入报告失败");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    const params = {
      project_info: {
        project_id: this.state.project_id,
        record_id: "origin",
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: {
        source: xml,
        prefix: "fpkmDensityViolin",
        size: [this.state.width + 50, this.state.height + 50]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  handleMultipleChange = value => {
    const { originChartData } = this.state;
    let newChart = [];
    originChartData.forEach(item => [
      value.forEach(data => {
        if (item.date === data) {
          newChart.push(item);
        }
      })
    ]);
    this.setState(
      {
        chartData: newChart
      },
      () => {
        this.createfpkmDensityViolinChart();
      }
    );
  };

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      selected,
      isSpin,
      samplesArr
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达量分析"
          secondTitle="FPKM密度小提琴图"
        />
        <div className="analysis-process-content">
          <div
            className="left-process-content"
            id="left-process-content-violin"
          >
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
                    小提琴图
                  </span>
                }
                key="firstTab"
              >
                <div style={{ marginBottom: "15px" }} className="fpkm-other">
                  <AnalysisRecordComponent
                    {...{
                      recordBool: true,
                      exportFile: this.exportFile,
                      exportArr: exportArr
                    }}
                  />
                </div>
                {isSpin ? (
                  <div
                    className="project-overview-other chart-container"
                    key="chart1"
                  >
                    <div className="charts" style={{ paddingTop: "25%" }}>
                      <Spin size="large" tip="loading" />
                    </div>
                  </div>
                ) : (
                  <div
                    className="project-overview-other chart-container"
                    key="chart2"
                  >
                    <div className="chart-wrapper" id="chart-distro1"></div>
                  </div>
                )}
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
                  <CollapseComponent collapseData={fpkmDensityViolin_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div style={{ color: "#ccc", textAlign: "center" }}>
                    暂无设置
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

                          <div
                            className="form-details"
                            style={{ paddingTop: 20, paddingBottom: 10 }}
                          >
                            <span
                              className="form-label"
                              style={{ position: "relative", top: -5 }}
                            >
                              图表类型
                            </span>
                            <div className="form-element form-element-fpkm">
                              <SelectedIcon
                                selectClick={this.selectClick}
                                selected={selected}
                                iconSelectedArr={iconSelectedArr}
                              />
                            </div>
                          </div>

                          <div className="form-details">
                            <span className="form-label">图表样式</span>
                            <div className="form-element">
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "add_trend"
                                  )
                                }
                                checked={chartSet.add_trend}
                              >
                                添加趋势线
                              </Checkbox>
                            </div>
                          </div>

                          <div className="form-details">
                            <span className="form-label">样本选择</span>
                            <div className="form-element">
                              <Select
                                mode="multiple"
                                style={{ width: "220px" }}
                                placeholder=""
                                defaultValue={samplesArr}
                                onChange={this.handleMultipleChange}
                              >
                                {renderOptionMethod(samplesArr)}
                              </Select>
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
