import React, { Component } from "react";
import { Tabs, Icon, Collapse, Checkbox, message } from "antd";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { common_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import {
  removeColPickMethod,
  dataJsonMethod,
  stripscript,
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization
} from "../../../utils/tableMethods";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  InputAnalysisComponent,
  ColpickComponent,
  RadioAnalysisComponent,
  SelectAnalysisComponent,
  IconFoldComponent,
  SelectComponent,
  valueArr
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import $ from "jquery";
Exporting(Highcharts);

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

const long_chapter = "5_diffExp/5.5_trend";
const chapter = "trend";

class Trend extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeKey: "1",
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      chartSet: {
        add_grid: true,
        number: false,
        line_width: 2.0,
        line_color: "#1759e8",
        lineShape: "Solid"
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
        x_text_color: "#000000",
        x_text_rotate: "0"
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

      width: 0,
      height: 0,
      isFold: false,

      updateing: false,
      recordValue: "origin",
      newPlan: true,
      renameVisible: false,
      renameArr: [],
      treat: "",
      resultArr: [],
      refresh: false,

      subcluster: "9",
      data_processing: "F",
      scale: "row",
      clustering_method: "complete",
      clustering_method_option: ["complete", "average", "single"],
      clustering_distance: "euclidean",
      clustering_distance_option: ["euclidean", "manhattan"],

      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false
    };
  }

  componentDidMount() {
    this.resizeChange();
  }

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

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
    this.resizeChange();
  };

  drawTrend = () => {
    const { chartSet, themeSet, xAxisSet, yAxisSet } = this.state;
    this.diffStatsCharts = Highcharts.chart("highcharts-trend", {
      chart: {
        type: "line"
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
        categories: [
          "Col_0AB_1",
          "Col_0AB_2",
          "Col_0AB_3",
          "Col_0Mock_1",
          "Col_0Mock_2",
          "Col_0Mock_3",
          "wrky33AB_1",
          "wrky33AB_2",
          "wrky33AB_3",
          "wrky33Mock_1",
          "wrky33Mock_2",
          "wrky33Mock_3"
        ],
        title: {
          text: xAxisSet.x_title,
          style: {
            color: xAxisSet.x_title_color,
            fontSize: xAxisSet.x_title_size,
            fontFamily: xAxisSet.x_title_font
          }
        },
        labels: {
          rotation: Number(xAxisSet.x_text_rotate),
          style: {
            color: xAxisSet.x_text_color,
            fontSize: xAxisSet.x_text_size,
            fontFamily: xAxisSet.x_text_font
          }
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: chartSet.add_grid ? 1 : 0
      },
      yAxis: {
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
        gridLineWidth: chartSet.add_grid ? 1 : 0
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
          lineWidth: chartSet.line_width
        }
      },
      legend: {
        enabled: false
      },
      series: [
        {
          name: "clust1",
          data: [
            -0.5647842390092067,
            -0.9415309012059658,
            -0.7656711466017336,
            0.8389681239269722,
            0.7467178772334412,
            0.757210938345504,
            -0.516522587839458,
            -0.692343234765336,
            -0.628314178802859,
            0.7051969653401727,
            0.5250893537101535,
            0.5359830296683007
          ]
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

  selectChartChange = (value, obj_name, name) => {
    this.state[obj_name][name] = value;
    if (obj_name == "chartSet") {
      this.diffStatsCharts.update({
        colors: valueArr[value]
      });
      if (name == "line_width" || name == "lineShape") {
        this.resizeChange();
      }
    }
    if (obj_name == "xAxisSet") {
      this.diffStatsCharts.update({
        xAxis: {
          labels: {
            rotation: Number(value)
          }
        }
      });
    }
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else {
      yAxisSet[name] = value;
    }
    this.diffStatsCharts.update({
      title: {
        text: themeSet.main_title
      },
      xAxis: {
        title: {
          text: xAxisSet.x_title
        }
      },
      yAxis: {
        title: {
          text: yAxisSet.y_title
        }
      }
    });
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
      } else {
        if (type === "font") {
          themeSet["subtitle_font"] = value;
        } else {
          themeSet["subtitle_size"] = value;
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
    } else {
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

    this.diffStatsCharts.update({
      title: {
        style: {
          fontSize: themeSet.main_title_size,
          fontFamily: themeSet.main_title_font
        }
      },
      xAxis: {
        title: {
          style: {
            fontSize: xAxisSet.x_title_size,
            fontFamily: xAxisSet.x_title_font
          }
        },
        labels: {
          style: {
            fontSize: xAxisSet.x_text_size,
            fontFamily: xAxisSet.x_text_font
          }
        }
      },
      yAxis: {
        title: {
          style: {
            fontSize: yAxisSet.y_title_size,
            fontFamily: yAxisSet.y_text_font
          }
        },
        labels: {
          style: {
            fontSize: yAxisSet.y_text_size,
            fontFamily: yAxisSet.y_text_font
          }
        }
      }
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { chartSet, themeSet, xAxisSet, yAxisSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
        } else if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else {
          yAxisSet[name] = `#${hex}`;
        }

        this.diffStatsCharts.update({
          colors: [chartSet.line_color],
          title: {
            style: {
              color: themeSet.main_title_color
            }
          },
          xAxis: {
            title: {
              style: {
                color: xAxisSet.x_title_color
              }
            },
            labels: {
              style: {
                color: xAxisSet.x_text_color
              }
            }
          },
          yAxis: {
            title: {
              style: {
                color: yAxisSet.y_title_color
              }
            },
            labels: {
              style: {
                color: yAxisSet.y_text_color
              }
            }
          }
        });

        this.setState({
          cahrtSet: chartSet,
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
      prefix: "趋势分析",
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

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };
  radioChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };
  inputAnalysisChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    let obj = params.cor_method
      ? {}
      : {
          // cor_method: "pearson",
          // cluster_method: "complete",
          // cluster_distance: "euclidean",
          // scale: "none"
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
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  submitClick = () => {};

  sequence = params => {};

  render() {
    const {
      width,
      height,
      subcluster,
      data_processing,
      clustering_method,
      clustering_method_option,
      clustering_distance,
      clustering_distance_option,
      scale,

      newPlan,
      recordValue,
      renameVisible,
      renameArr,
      refresh,
      updateing,

      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,

      plainOptions,
      dataSource,
      columns,
      loading
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达量分析"
          secondTitle="趋势分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content-trend">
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
                      renameVisible,
                      renameArr,
                      rename: false,
                      qzv: false,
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
                  <div
                    className="charts"
                    id="highcharts-trend"
                    style={{ width: width, height: height }}
                  ></div>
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
                    title="趋势分析统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="趋势分析统计表"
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
                  <CollapseComponent collapseData={common_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        app_type: "trans",
                        newPlan: newPlan,
                        chapter: chapter,
                        createPlan: this.createPlan,
                        long_chapter: long_chapter,
                        project_id: this.state.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet
                      }}
                    />
                    <InputAnalysisComponent
                      inputValue={subcluster}
                      inputAnalysisChange={value =>
                        this.inputAnalysisChange(value, "subcluster")
                      }
                      labelName="subcluster数"
                      placeholder="2~20之间的整数"
                    />
                    <RadioAnalysisComponent
                      labelName="数据处理"
                      radioValue={data_processing}
                      radioList={[
                        { value: "F", name: "无" },
                        {
                          value: "T",
                          name: "按组求均值"
                        }
                      ]}
                      radioChange={value =>
                        this.radioChange(value, "data_processing")
                      }
                      isValue={true}
                    />
                    <SelectAnalysisComponent
                      value={clustering_method}
                      selectOptionsArr={clustering_method_option}
                      labelName="聚类算法"
                      selectChange={value =>
                        this.selectChange("clustering_method", value)
                      }
                      isValue={true}
                    />
                    <SelectAnalysisComponent
                      value={clustering_distance}
                      selectOptionsArr={clustering_distance_option}
                      labelName="距离算法"
                      selectChange={value =>
                        this.selectChange("clustering_distance", value)
                      }
                      isValue={true}
                    />
                    <RadioAnalysisComponent
                      labelName="标准化"
                      radioValue={scale}
                      radioList={[
                        { value: "none", name: "none" },
                        {
                          value: "log10",
                          name: "log10"
                        },
                        {
                          value: "row",
                          name: "row"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "scale")}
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
                          <ColpickComponent
                            bg_color={chartSet.line_color}
                            color_button={"color-button-chartSet"}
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

                          <SelectComponent
                            labelName="线条宽度"
                            selectOptionsArr={[0.4, 0.8, 1.2, 1.6, 2.0, 2.4]}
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
export default Trend;
