import React, { Component } from "react";
import { Tabs, Icon, Collapse, Checkbox, message, Spin, Select } from "antd";
import Highcharts from "highcharts";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { perSeqQuality_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import {
  removeColPickMethod,
  deepcopy,
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  ColpickComponent,
  IconFoldComponent,
  SelectComponent
} from "../../common/analysisCommon/FormComponent";
import AnalysisRecordComponentNot from "../../common/AnalysisRecordComponentNot";
import store from "../../../redux/config/Store";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import api from "../../../fetch/bsaAnalysisApi";
import $ from "jquery";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;
const long_chapter = "1_rawDataQC/1.5_perSeqQuality";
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

const lineShapeArr = [
  {
    value: "Solid",
    name: (
      <img
        src={require("../../../image/straigh_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "LongDash",
    name: (
      <img
        src={require("../../../image/short_straight_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "Dot",
    name: (
      <img src={require("../../../image/point.png")} style={{ width: 180 }} />
    )
  },
  {
    value: "ShortDashDot",
    name: (
      <img
        src={require("../../../image/dash_dot.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "LongDashDot",
    name: (
      <img
        src={require("../../../image/long_dash.png")}
        style={{ width: 180 }}
      />
    )
  }
];

class ComparisonDepth extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSpin: false,
      activeKey: "1",
      project_id:
        store.getState().bsaAnalysis.bsaAnalysis_data &&
        store.getState().bsaAnalysis.bsaAnalysis_data.project_id,
      chartSet: {
        add_grid: true,
        line_color: "#1759e8",
        line_width: 2.0,
        lineShape: "Solid"
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 12,
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_size: 12,
        x_text_font: "Arial",
        x_text_color: "#000000",
        x_text_rotate: "90"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_size: 12,
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      width: 0,
      height: 0,
      isFold: false,
      selectValue: "",
      selectArr: [],
      categories: [],
      plot_data: [],
      drawType: "cum", //hist
      originData: {},
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      reSet: false,
      xls_url: ""
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.getPlotData();
  }

  getPlotData = () => {
    handleFetchPostJson(api.map_depth_cov, {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        const table_data = res.data.xls_data.show_data || [];
        const originalResponse = dataReorganization(table_data);
        let plot_data = {};
        res.data[this.state.drawType].forEach(item => {
          Object.assign(plot_data, item);
        });
        let selectArr = [];
        if (plot_data) {
          selectArr = Object.keys(plot_data);
          this.setState(
            {
              plot_data: plot_data,
              categories: plot_data[selectArr[0]].categories,
              selectArr: selectArr,
              selectValue: selectArr[0],
              series: plot_data[selectArr[0]].data,
              originData: deepcopy(res.data),
              xls_url: res.data.xls_data.down_link || "",
              columns: originalResponse.columns,
              originalData: originalResponse.data,
              columns_backend: originalResponse.columns,
              plainOptions: originalResponse.plainOptions,
              dataSource: originalResponse.data
            },
            () => {
              this.resizeChange();
            }
          );
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  onDrawChange = value => {
    const originData = this.state.originData;
    let plot_data = {};
    originData[value].forEach(item => {
      Object.assign(plot_data, item);
    });
    let selectArr = [];
    selectArr = Object.keys(plot_data);
    this.setState(
      {
        plot_data: plot_data,
        categories: plot_data[selectArr[0]].categories,
        selectArr: selectArr,
        selectValue: selectArr[0],
        series: plot_data[selectArr[0]].data,
        drawType: value
      },
      () => {
        this.resizeChange();
      }
    );
  };

  groupSelectMethod = value => {
    const plot_data = this.state.plot_data;
    this.setState(
      {
        categories: plot_data[value].categories,
        selectValue: value,
        series: plot_data[value].data
      },
      () => {
        this.resizeChange();
      }
    );
  };

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content-trend");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth * 0.9,
            height: clientHeight * 0.78
          },
          () => {
            this.drawTrend();
          }
        );
      }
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
      if (name == "line_width" || name == "lineShape") {
        this.resizeChange();
      }
    }
  };

  drawTrend = () => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      series,
      categories,
      drawType
    } = this.state;
    this.diffStatsCharts = Highcharts.chart("highcharts-trend", {
      chart: {
        type: drawType == "cum" ? "column" : "line"
      },
      colors: [chartSet.line_color],
      credits: { enabled: false },
      exporting: {
        enabled: false
      },
      title: {
        text: themeSet.main_title,
        style: {
          color: themeSet.main_title_color,
          fontSize: themeSet.main_title_size,
          fontFamily: themeSet.main_title_font
        }
      },
      xAxis: {
        categories: categories,
        tickInterval: 9,
        title: {
          text: xAxisSet.x_title,
          style: {
            color: xAxisSet.x_title_color,
            fontSize: xAxisSet.x_title_size,
            fontFamily: xAxisSet.x_title_font
          }
        },
        labels: {
          style: {
            color: xAxisSet.x_text_color,
            fontSize: xAxisSet.x_text_size,
            fontFamily: xAxisSet.x_text_font
          }
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: chartSet.add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      yAxis: {
        min: 0,
        max: drawType == "cum" ? null : 1,
        title: {
          text: yAxisSet.y_title,
          style: {
            color: yAxisSet.y_title_color,
            fontSize: yAxisSet.y_title_size,
            fontFamily: yAxisSet.y_text_font
          }
        },
        labels: {
          style: {
            color: yAxisSet.y_text_color,
            fontSize: yAxisSet.y_text_size,
            fontFamily: yAxisSet.y_text_font
          }
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: chartSet.add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      plotOptions: {
        line: {
          dataLabels: {
            enabled: chartSet.number,
            style: {
              fontWeight: 0,
              fontSize: "12px",
              color: "#000000"
            }
          },
          dashStyle: chartSet.lineShape,
          enableMouseTracking: true
        },
        series: {
          lineWidth: chartSet.line_width,
          marker: {
            enabled: false
          }
        }
      },
      legend: {
        enabled: false
      },
      series: [
        {
          name: "value",
          data: series
        }
      ]
    });
  };

  onChangeCheck = (value, name) => {
    let { chartSet } = this.state;
    chartSet[name] = value;
    this.setState({
      chartSet: chartSet
    });
    this.diffStatsCharts.update({
      yAxis: {
        gridLineWidth: value ? 1 : 0
      },
      xAxis: {
        gridLineWidth: value ? 1 : 0
      }
    });
  };

  formValueChange = (value, key, param) => {
    this.state[param][key] = value;
    this.forceUpdate();
    this.updateMethod(param);
  };

  updateMethod = param => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    if (param == "themeSet") {
      this.diffStatsCharts.update({
        title: {
          text: themeSet.main_title,
          style: {
            fontSize: themeSet.main_title_size,
            fontFamily: themeSet.main_title_font,
            color: themeSet.main_title_color
          }
        }
      });
    } else if (param == "xAxisSet") {
      this.diffStatsCharts.update({
        xAxis: {
          title: {
            text: xAxisSet.x_title,
            style: {
              fontSize: xAxisSet.x_title_size,
              fontFamily: xAxisSet.x_title_font,
              color: xAxisSet.x_title_color
            }
          },
          labels: {
            style: {
              fontSize: xAxisSet.x_text_size,
              fontFamily: xAxisSet.x_text_font,
              color: xAxisSet.x_text_color
            }
          }
        }
      });
    } else if (param == "yAxisSet") {
      this.diffStatsCharts.update({
        yAxis: {
          title: {
            text: yAxisSet.y_title,
            style: {
              fontSize: yAxisSet.y_title_size,
              fontFamily: yAxisSet.y_title_font,
              color: yAxisSet.y_title_color
            }
          },
          labels: {
            style: {
              fontSize: yAxisSet.y_text_size,
              fontFamily: yAxisSet.y_text_font,
              color: yAxisSet.y_text_color
            }
          }
        }
      });
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (...args) => {
        obj[obj_name][name] = `#${args[1]}`;
        this.forceUpdate();
        if (obj_name === "chartSet") {
          this.drawTrend();
        } else {
          this.updateMethod(obj_name);
        }
        $(args[3]).colpickHide();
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
  }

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

  exportFile = type => {
    const svg = document.querySelector(".highcharts-root");
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "碱基平均错误率分布",
      type: type,
      size: [width, height]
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
    const { project_id } = this.state;
    const svg = document.querySelector(".highcharts-root");
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (svg == null) {
      message.info("存入报告失败");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    const params = {
      project_info: {
        project_id: project_id,
        record_id: this.state.selectValue,
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: {
        source: xml,
        prefix: "perSeqQuality",
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  render() {
    const {
      width,
      height,
      isSpin,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      selectValue,
      selectArr,
      isFold,
      activeKey,
      drawType,
      plainOptions,
      dataSource,
      columns,
      reSet,
      xls_url
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="比对分析"
          secondTitle="比对深度和覆盖度结果统计"
          isBsaAnalysis={true}
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content-trend">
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
                  <AnalysisRecordComponentNot
                    {...{
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      selectValue: selectValue,
                      groupSelectMethod: this.groupSelectMethod,
                      selectArr: selectArr
                    }}
                  />

                  <Select
                    value={this.state.drawType}
                    onChange={this.onDrawChange}
                    style={{
                      width: "120px",
                      position: "absolute",
                      top: "63px",
                      left: "250px"
                    }}
                  >
                    <Option key="cum" value="cum">
                      直方图
                    </Option>
                    <Option key="hist" value="hist">
                      累积分布图
                    </Option>
                  </Select>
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
                    <div
                      className="charts"
                      id="highcharts-trend"
                      key="chart2"
                      style={{ width: width, height: height }}
                    ></div>
                  )}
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
                    title="差异基因统计"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    reSet={this.state.reSet}
                    dataSource={dataSource}
                    columns={columns}
                    fileName="差异基因统计"
                  />
                  <TableComponent columns={columns} dataSource={dataSource} />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={isFold}
              foldCallBack={this.foldCallBack}
            />
            <Tabs
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent
                    collapseData={perSeqQuality_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div style={{ color: "#ccc", textAlign: "center" }}>
                    暂无设置
                  </div>
                  <div className="form-container"></div>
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
                            bg_color={chartSet.line_color}
                            color_button="color-button-chartSet"
                            label_name="图表颜色"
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
                          {drawType == "hist" && (
                            <div>
                              <SelectComponent
                                labelName="线条宽度"
                                selectOptionsArr={[
                                  0.4, 0.8, 1.2, 1.6, 2.0, 2.4
                                ]}
                                value={chartSet.line_width}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "line_width"
                                  )
                                }
                              />

                              <SelectComponent
                                selectOptionsArr={lineShapeArr}
                                value={chartSet.lineShape}
                                labelName="线条形状"
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "lineShape"
                                  )
                                }
                              />
                            </div>
                          )}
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
                          color_button="color-button"
                          title="main_title"
                          title_font="main_title_font"
                          title_size="main_title_size"
                          inputChartChange={(value, key) => {
                            this.formValueChange(value, key, "themeSet");
                          }}
                          fontsizeValue={themeSet.main_title_size}
                          fontValue={themeSet.main_title_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "themeSet", type);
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
                          color_button="color-button-xAxis-title"
                          title="x_title"
                          title_font="x_title_font"
                          title_size="x_title_size"
                          inputChartChange={(value, key) =>
                            this.formValueChange(value, key, "xAxisSet")
                          }
                          fontsizeValue={xAxisSet.x_title_size}
                          fontValue={xAxisSet.x_title_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "xAxisSet", type);
                          }}
                        />
                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={xAxisSet.x_text_color}
                          color_button="color-button-xAxis-text"
                          text_font="x_text_font"
                          text_size="x_text_size"
                          type="tag"
                          rotateValue={xAxisSet.x_text_rotate}
                          fontsizeValue={xAxisSet.x_text_size}
                          fontValue={xAxisSet.x_text_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "xAxisSet", type);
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
                          color_button="color-button-yAxis-title"
                          title="y_title"
                          title_font="y_title_font"
                          title_size="y_title_size"
                          inputChartChange={(value, key) =>
                            this.formValueChange(value, key, "yAxisSet")
                          }
                          fontsizeValue={yAxisSet.y_title_size}
                          fontValue={yAxisSet.y_title_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "yAxisSet", type);
                          }}
                        />
                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={yAxisSet.y_text_color}
                          color_button="color-button-yAxis-text"
                          text_font="y_text_font"
                          text_size="y_text_size"
                          type="tag"
                          rotateValue={yAxisSet.y_text_rotate}
                          fontsizeValue={yAxisSet.y_text_size}
                          fontValue={yAxisSet.y_text_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "yAxisSet", type);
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
export default ComparisonDepth;
