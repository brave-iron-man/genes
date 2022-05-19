import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Spin } from "antd";
import Highcharts from "highcharts";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { inDelLengthDistribution_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
import {
  removeColPickMethod,
  getCategoryMethod,
  getOldMethod,
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  IconFoldComponent,
  CheckboxComponent,
  coloArr,
  valueArr,
  SelectIconColumnComponent,
  SelectComponent
} from "../../common/analysisCommon/FormComponent";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import BsaRecordComponent from "../../common/bsaComponent/BsaRecordComponent";
import { longChapter } from "../../common/bsaComponent/BsaAnalysisComponent";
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

class InDelLengthDistribution extends Component {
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
        color_name: "first_color",
        bar_padding: 0.1
      },
      themeSet: {
        main_title: "群体 InDel 的长度分布图",
        main_title_font: "SimSun",
        main_title_size: 16,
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
      legendSet: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: 12,
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: 12,
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      isFold: false,
      chart_data: [],
      category_color: [],
      modalVisible: false,
      old_obj: {},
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
    handleFetchPostJson(api.indel_length_distb, {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        let plot_data = res.data.res.plot_res.plot_data;
        const table_data = res.data.res.show_res.show_data || [];
        const originalResponse = dataReorganization(table_data);
        let chart_data = [];
        plot_data.forEach(item => {
          item.arr = [];
          item.categories.forEach(data => {
            item.arr.push(Number(data));
          });
        });

        plot_data.forEach(item => {
          item.arr.sort((a, b) => {
            return a - b;
          });
        });
        plot_data.forEach(item => {
          let obj = {};
          obj.name = item.group;
          obj.data = [];
          item.arr.forEach(data => {
            let detail = [];
            detail[0] = data;
            detail[1] = item.data[item.categories.indexOf(data + "")];
            obj.data.push(detail);
          });
          chart_data.push(obj);
        });
        this.setState(
          {
            chart_data: chart_data,
            xls_url: res.data.res.show_res.down_link || "",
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
      } else {
        message.error(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const resize_node = document.getElementById("left-process-content-trend");
    const { category_color, chartSet, old_obj, chart_data } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let color_arr = valueArr[chartSet.color_name];
          const category_color_Arr = getCategoryMethod(
            chart_data,
            color_arr,
            false,
            "name"
          );
          const old_data = getOldMethod(
            category_color_Arr,
            old_obj,
            color_arr,
            chartSet.color_name
          );
          this.setState(
            {
              category_color: category_color_Arr,
              resetColor: true,
              old_obj: old_data
            },
            () => {
              this.setState({
                resetColor: false
              });
            }
          );
        }
        this.setState(
          {
            width: clientWidth * 0.9,
            height: clientHeight * 0.78
          },
          () => {
            this.drawChart();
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

  drawChart = () => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      chart_data,
      category_color
    } = this.state;
    let colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });

    this.diffStatsCharts = Highcharts.chart("highcharts-chart", {
      chart: {
        type: "column"
      },
      colors: colors,
      credits: { enabled: false },
      exporting: {
        enabled: false
      },
      title: {
        text: themeSet.main_title,
        style: {
          color: themeSet.main_title_color,
          fontSize: themeSet.main_title_size,
          fontFamily: themeSet.main_title_font,
          fontWeight: 600
        }
      },
      xAxis: {
        type: "category",
        tickInterval: 5,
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
      legend: {
        enabled: true,
        layout: "vertical",
        align: "right",
        verticalAlign: "middle",
        itemStyle: {
          color: legendSet.legend_text_color,
          fontSize: legendSet.legend_text_size,
          fontFamily: legendSet.legend_text_font
        },
        title: {
          text: legendSet.legend_title,
          style: {
            color: legendSet.legend_title_color,
            fontSize: legendSet.legend_title_size,
            fontFamily: legendSet.legend_title_font
          }
        }
      },
      plotOptions: {
        column: {
          pointPadding: chartSet.bar_padding,
          groupPadding: 0,
          borderWidth: 0
        }
      },
      series: chart_data
    });
  };

  selectChartChange = (value, obj_name, name) => {
    this.state[obj_name][name] = value;
    if (name === "color_name") {
      this.resizeChange("color_name");
    } else if (name == "bar_padding") {
      this.diffStatsCharts.update({
        plotOptions: {
          column: {
            pointPadding: value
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
    this.forceUpdate();
  };

  formValueChange = (value, key, param) => {
    this.state[param][key] = value;
    this.forceUpdate();
    this.updateMethod(param);
  };

  updateMethod = param => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (param == "themeSet") {
      this.diffStatsCharts.update({
        title: {
          text: themeSet.main_title,
          style: {
            fontSize: themeSet.main_title_size,
            fontFamily: themeSet.main_title_font,
            color: themeSet.main_title_color,
            fontWeight: 600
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
    } else {
      this.diffStatsCharts.update({
        legend: {
          itemStyle: {
            color: legendSet.legend_text_color,
            fontSize: legendSet.legend_text_size,
            fontFamily: legendSet.legend_text_font
          },
          title: {
            text: legendSet.legend_title,
            style: {
              color: legendSet.legend_title_color,
              fontSize: legendSet.legend_title_size,
              fontFamily: legendSet.legend_title_font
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
        this.updateMethod(obj_name);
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

  componentWillUnmount() {
    removeColPickMethod();
  }

  getXml = () => {
    const svg = document.querySelector(".highcharts-root");
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const width = svg.clientWidth,
      height = svg.clientHeight;
    if (svg == null) {
      message.info("失败，图未加载出来");
      return;
    }
    return {
      xml: new XMLSerializer().serializeToString(svg),
      width: width,
      height: height
    };
  };

  exportFile = type => {
    let xml_obj = this.getXml();
    handleFetchPostJson("transformer/svg", {
      source: xml_obj.xml,
      prefix: "InDel长度分布",
      type: type,
      size: [xml_obj.width, xml_obj.height]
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
    let xml_obj = this.getXml();
    const params = {
      project_info: {
        project_id: project_id,
        record_id: "origin",
        chapter: longChapter.inDelLengthDistribution
      },
      analysis_type: "bsa",
      args_info: {
        source: xml_obj.xml,
        prefix: "inDelLengthDistribution",
        size: [xml_obj.width, xml_obj.height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  modalContent = value => {
    this.setState({
      modalVisible: value
    });
  };

  handleOk = old_obj => {
    const chartSet = this.state.chartSet;
    chartSet.color_name = old_obj.color_name;
    this.setState(
      {
        chartSet: chartSet,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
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

  monitoringCallback = () => {};

  render() {
    const {
      width,
      height,
      isSpin,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      isFold,
      activeKey,
      modalVisible,
      category_color,
      old_obj,
      resetColor,
      plainOptions,
      dataSource,
      columns,
      reSet,
      xls_url
    } = this.state;
    return (
      <div className="analysis-container">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.modalContent,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartSet.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <BsaHeaderComponent
          firstTitle="InDel检测"
          secondTitle="InDel长度分布"
          monitoringCallback={this.monitoringCallback}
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
                <BsaRecordComponent
                  {...{
                    recordDisabled: true,
                    isDownload: true,
                    isChart: true,
                    exportFile: this.exportFile
                  }}
                />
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
                      id="highcharts-chart"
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
                    title="群体 InDel 的长度统计结果"
                    isBsa={true}
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    reSet={reSet}
                    dataSource={dataSource}
                    columns={columns}
                    downloadOptions={[
                      {
                        down_format: "xls",
                        down_url: xls_url
                      }
                    ]}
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
                    collapseData={inDelLengthDistribution_data}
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
                              icon="icon-add_group"
                              iconClass="icon-new-svg"
                              onClick={() => this.modalContent(true)}
                            />
                          </div>
                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加网格线"
                            checked={chartSet.add_grid}
                            checkboxChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "add_grid"
                              )
                            }
                          />
                          <SelectComponent
                            labelName="条形间距"
                            selectOptionsArr={[
                              0.01, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8
                            ]}
                            value={chartSet.bar_padding}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "bar_padding"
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
                          isValue={true}
                          inputValue={themeSet.main_title}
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
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={legendSet.legend_title_color}
                          color_button="color-button-legend-title"
                          title="legend_title"
                          title_font="legend_title_font"
                          title_size="legend_title_size"
                          inputChartChange={(value, key) =>
                            this.formValueChange(value, key, "legendSet")
                          }
                          fontsizeValue={legendSet.legend_title_size}
                          fontValue={legendSet.legend_title_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "legendSet", type);
                          }}
                        />
                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={legendSet.legend_text_color}
                          color_button="color-button-legend-text"
                          text_font="legend_text_font"
                          text_size="legend_text_size"
                          type="tag"
                          rotateValue={legendSet.legend_text_rotate}
                          fontsizeValue={legendSet.legend_text_size}
                          fontValue={legendSet.legend_text_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "legendSet", type);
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
export default InDelLengthDistribution;
