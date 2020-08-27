import React, { Component } from "react";
import { Tabs, Icon, Collapse, Checkbox, message } from "antd";
import Highcharts from "highcharts";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  IconFoldComponent,
  ColpickComponent
} from "../../common/analysisCommon/FormComponent";
import { removeColPickMethod } from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import { readDistribution_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponentNot from "../../common/AnalysisRecordComponentNot";
import store from "../../../redux/config/Store";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import $ from "jquery";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const long_chapter = "3_mapQC/3.3_readDistribution";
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
    icon: "icon-g_histogram",
    iconActive: "icon-histogram",
    name: "垂直柱状图"
  },
  {
    icon: "icon-g_cluster",
    iconActive: "icon-cluster",
    name: "水平柱状图"
  }
];

class ReadDistribution extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      activeKey: "1",
      selected: [true, false],
      selectedValue: ["v", "h"],
      chartSet: {
        color_name: "first_color",
        type: "v",
        add_grid: true,
        number: true,
        percent: true,
        line_color: "#1759e8"
      },
      themeSet: {
        main_title: "Read Distribution",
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
        x_text_rotate: "90",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "Tag_counts",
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
      chart_type: true,
      recordValue: "origin",
      updateing: false,
      selectArr: [],
      selectValue: "",
      plot_data: []
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.getPlotData();
  }

  getPlotData = () => {
    handleFetchPostJson("trans/read_distri/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        const plot_data = res.data.res.plot_data;
        if (plot_data) {
          let series = [],
            series_other = {};
          let value = Object.keys(plot_data)[0];
          let key_arr = Object.keys(plot_data[value]);
          key_arr.forEach(item => {
            let arr = [];
            arr[0] = item;
            arr[1] = plot_data[value][item]["num"];
            series.push(arr);
            series_other[item] = plot_data[value][item]["percent"];
          });
          this.setState(
            {
              series: series,
              series_other: series_other,
              selectArr: Object.keys(plot_data),
              selectValue: value,
              plot_data: plot_data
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

  groupSelectMethod = value => {
    const plot_data = this.state.plot_data;
    let series = [],
      series_other = {};
    let key_arr = Object.keys(plot_data[value]);
    key_arr.forEach(item => {
      let arr = [];
      arr[0] = item;
      arr[1] = plot_data[value][item]["num"];
      series.push(arr);
      series_other[item] = plot_data[value][item]["percent"];
    });
    this.setState(
      {
        selectValue: value,
        series: series,
        series_other: series_other
      },
      () => {
        this.drawDiffStats();
      }
    );
  };

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content-stats");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth * 0.95,
            height: clientHeight * 0.78
          },
          () => {
            this.drawDiffStats();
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

  drawDiffStats = () => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      series,
      series_other
    } = this.state;
    this.diffStatsCharts = Highcharts.chart("highcharts-diffStats", {
      chart: {
        type: "column",
        inverted: chartSet.type === "v" ? false : true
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
        type: "category",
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
        gridLineWidth: chartSet.add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      yAxis: {
        min: 0,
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
        column: {
          dataLabels: {
            enabled: chartSet.number,
            formatter: function () {
              return `<span>
             ${chartSet.number ? this.y : ""}
              <br/>
              ${chartSet.percent ? series_other[this.key] : ""}
              </span>`;
            },
            style: {
              fontWeight: 0,
              fontSize: "12px",
              color: "#000000"
            }
          },
          pointPadding: 0
        }
      },
      legend: {
        enabled: false
      },
      series: [{ name: "value", data: series }]
    });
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
      prefix: "比对区域分布统计",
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

  selectChartChange = (value, obj_name, name) => {
    this.state[obj_name][name] = value;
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

  onChangeCheck = (value, name) => {
    let { chartSet, series_other } = this.state;
    chartSet[name] = value;
    this.setState({
      chartSet: chartSet
    });
    if (name == "number") {
      this.diffStatsCharts.update({
        plotOptions: {
          column: {
            dataLabels: {
              formatter: function () {
                return `<span>
               ${chartSet.number ? this.y : ""}
                <br/>
                ${chartSet.percent ? series_other[this.key] : ""}
                </span>`;
              }
            }
          }
        }
      });
    } else if (name === "percent") {
      this.diffStatsCharts.update({
        plotOptions: {
          column: {
            dataLabels: {
              formatter: function () {
                return `<span>
             ${chartSet.number ? this.y : ""}
              <br/>
              ${chartSet.percent ? series_other[this.key] : ""}
              </span>`;
              }
            }
          }
        }
      });
    } else {
      this.diffStatsCharts.update({
        yAxis: {
          gridLineWidth: value ? 1 : 0
        },
        xAxis: {
          gridLineWidth: value ? 1 : 0
        }
      });
    }
  };

  selectClick = index => {
    let { selected, selectedValue, chartSet, xAxisSet } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    chartSet["type"] = selectedValue[selected.indexOf(true)];
    xAxisSet["x_text_rotate"] = index === 1 ? "0" : "90";

    this.setState(
      {
        selected,
        chartSet,
        xAxisSet,
        chart_type: index === 0 || index === 1 ? true : false
      },
      () => {
        this.drawDiffStats();
      }
    );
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
    this.setState({
      themeSet: themeSet,
      yAxisSet: yAxisSet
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
    const { themeSet, xAxisSet, yAxisSet, chartSet } = this.state;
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
          chartSet[name] = `#${hex}`;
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
          chartSet: chartSet,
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
        // record_id: "origin",
        record_id: this.state.selectValue,
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: {
        source: xml,
        prefix: "readDistribution",
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      width,
      height,
      selected,
      selectValue,
      selectArr
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="比对结果质控"
          secondTitle="比对区域分布统计"
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content-stats">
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
                </div>
                <div style={{ marginBottom: "15px" }}></div>
                <div className="project-overview-other chart-container">
                  <div
                    className="charts"
                    id="highcharts-diffStats"
                    style={{ width: width, height: height }}
                  ></div>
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
                  <CollapseComponent collapseData={readDistribution_data} />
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
                            color_button={"color-button-chartSet"}
                            label_name="图表颜色"
                          />

                          <div
                            className="form-details"
                            style={{ paddingTop: 10, paddingBottom: 10 }}
                          >
                            <span
                              className="form-label"
                              style={{ position: "relative", top: -5 }}
                            >
                              图表类型
                            </span>
                            <div className="form-element">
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
                                    "add_grid"
                                  )
                                }
                                checked={chartSet.add_grid}
                              >
                                添加网格线
                              </Checkbox>
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(e.target.checked, "number")
                                }
                                checked={chartSet.number}
                              >
                                显示数值
                              </Checkbox>
                            </div>

                            <div className="form-details">
                              <span className="form-label"></span>
                              <div className="form-element">
                                <Checkbox
                                  onChange={e =>
                                    this.onChangeCheck(
                                      e.target.checked,
                                      "percent"
                                    )
                                  }
                                  checked={chartSet.percent}
                                >
                                  显示百分比
                                </Checkbox>
                              </div>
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
export default ReadDistribution;
