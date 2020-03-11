import React, { Component } from "react";
import { Tabs, Icon, Collapse, Button, message, Spin } from "antd";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { IconFont } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { customPanelStyle, plotColor } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod,
  pollMethods
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import {
  SelectComponent,
  CheckboxComponent,
  RadioComponent,
  SelectAnalysisComponent
} from "../../common/analysisCommon/FormComponent";
import { speciesClassification_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import $ from "jquery";
import md5 from "md5";
import { handleFetchPostJson } from "../../../request/request";
Exporting(Highcharts);
const { TabPane } = Tabs;
const { Panel } = Collapse;
const iconSelectedArr = [
  {
    icon: "icon-gary_species_accumulation",
    iconActive: "icon-species_accumulation",
    name: "垂直堆积柱状图"
  },
  {
    icon: "icon-gary_species_accumulation1",
    iconActive: "icon-species_accumulation1",
    name: "水平堆积柱状图"
  }
];

const barWidthArr = ["0.5", "0.8", "1", "1.2"];
const downloadType = {
  png: {
    type: "image/png",
    filename: "column"
  },
  pdf: {
    type: "application/pdf",
    filename: "column"
  },
  svg: {
    type: "image/svg+xml",
    filename: "column"
  }
};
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
  },
  {
    value: "打印图表",
    type: "print"
  }
];
class SpeciesClassification extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      otuData: "",
      downloadOptions: [],
      tableOptions: [],
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      dataSource: [],
      img_data: "",
      png_url: "",
      pdf_url: "",
      reSet: false,
      selected: [true, false],
      selectedValue: ["v", "h"],
      analysisVisible: false,
      groupVisible: false,
      recordArr: ["origin"],
      recordValue: "origin",
      chartSet: {
        color_name: "Accent",
        type: "v",
        add_grid: true,
        bar_width: "0.8",
        legend_pos: "right"
      },
      themeSet: {
        main_title: "",
        main_title_font: "sans",
        main_title_size: "14",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "sans",
        x_title_size: "14",
        x_text_size: "14",
        x_text_font: "sans",
        x_text_rotate: "0",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "sans",
        y_title_size: "14",
        y_text_size: "14",
        y_text_font: "sans",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      updateing: true
    };
    this.timer = null;
  }

  componentDidMount() {
    const param_data = store.getState().paramData.param_data;
    const project_id = param_data ? param_data.project_id : "";
    this.state.project_id = project_id;
    this.state.poll_code = md5(project_id + "_taxonomy");

    const param = {
      project_id: project_id
    };
    this.dataFromRequest(param);
    this.highchartsFn();
  }

  // 绘图方法
  highchartsFn = index => {
    Highcharts.error = function(code) {
      Highcharts.charts[0].renderer
        .text("绘图失败，请重新绘图！")
        .attr({
          fill: "#FF5050",
          zIndex: 20
        })
        .css({
          fontSize: 20
        })
        .add()
        .align({
          align: "center",
          verticalAlign: "middle"
        });
    };
    this.chartInstance = Highcharts.chart("highcharts-box", {
      chart: {
        type: "column"
        // inverted: true
      },
      credits: {
        enabled: false
      },
      title: {
        text: "百分比堆叠柱形图",
        style: {
          color: "red",
          fontSize: 16
        }
      },
      legend: {
        enabled: false
      },
      exporting: {
        enabled: false
      },
      xAxis: {
        title: {
          text: "dd",
          style: {
            color: "red",
            fontSize: 16
          }
        },
        labels: {
          rotation: -45,
          style: {
            color: "blue",
            fontSize: 16,
            fontFamily: "宋体"
          }
        },
        categories: ["苹果", "橘子", "梨", "葡萄", "香蕉"],
        lineWidth: 1,
        gridLineWidth: 1,
        tickWidth: 1
      },
      yAxis: {
        min: 0,
        title: {
          text: "水果消费总量",
          style: {
            color: "red",
            fontSize: 16
          }
        },
        labels: {
          // rotation: -45,
          style: {
            color: "blue",
            fontSize: 16,
            fontFamily: "宋体"
          }
        },
        lineWidth: 1,
        gridLineWidth: 1,
        tickWidth: 1
      },
      tooltip: {
        pointFormat:
          '<span style="color:{series.color}">{series.name}</span>: <b>{point.y}</b>' +
          "({point.percentage:.0f}%)<br/>",
        shared: true
      },
      plotOptions: {
        column: {
          stacking: "percent"
        },
        series: {
          pointWidth: 20,
          pointPadding: 0,
          groupPadding: 0
        }
      },
      legend: {
        enabled: true,
        layout: "vertical",
        align: "right",
        verticalAlign: "middle",
        title: {
          text: "图例",
          style: {
            color: "red",
            fontSize: 16
          }
        },
        itemStyle: {
          color: "red",
          fontWeight: "bold"
        }
      },
      series: [
        {
          name: "小张",
          data: [5, 3, 4, 7, 2]
        },
        {
          name: "小彭",
          data: [2, 2, 3, 2, 1]
        },
        {
          name: "小潘",
          data: [3, 4, 4, 2, 5]
        }
      ],
      noData: {
        style: {
          fontWeight: "bold",
          fontSize: "15px",
          color: "#303030"
        }
      }
    });
  };
  updateChartMethods = (poll_code, image_url) => {
    pollMethods(
      callbackValue => {
        this.pollMethodsCallBack();
        if (callbackValue.state === "finish") {
          this.setState(
            {
              reSet: true,
              png_url: callbackValue.png_url,
              pdf_url: callbackValue.pdf_url
            },
            () => {
              this.setState({
                reSet: false
              });
            }
          );
        } else {
          if (callbackValue === "error") {
            message.error("绘图失败！");
          }
        }
      },
      poll_code,
      image_url
    );
  };

  dataFromRequest = param => {
    handleFetchPostJson(processApi.speciesClassificationApi, param).then(
      res => {
        if (res.data && res.data.code === 2000) {
          let table_data = res.data.table.table_data || [];
          let originalResponse = dataReorganization(table_data);
          this.setState(
            {
              columns: originalResponse.columns,
              originalData: originalResponse.data,
              columns_backend: originalResponse.columns,
              plainOptions: originalResponse.plainOptions,
              img_data: res.data.img_data,
              png_url: res.data.png_url,
              pdf_url: res.data.pdf_url,
              reSet: true,
              downloadOptions: res.data.table.down_table,
              tableOptions: res.data.select_content,
              otuData: res.data.select_content[0]
            },
            () => {
              this.setState({
                dataSource: originalResponse.data,
                reSet: false
              });
            }
          );

          this.updateChartMethods(this.state.poll_code, res.data.img_data);
          this.timer = setInterval(() => {
            this.updateChartMethods(this.state.poll_code, res.data.img_data);
          }, 2000);
        } else {
          message.error(res.data.message);
        }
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

  selectChange = value => {
    this.state.otuData = value;
  };

  selectClick = index => {
    const selected = this.state.selected;
    const selectedVale = this.state.selectedValue;
    const chartSet = this.state.chartSet;
    for (let i = 0; i < selected.length; i++) {
      if (i === index) {
        selected[i] = true;
      } else {
        selected[i] = false;
      }
    }
    chartSet["type"] = selectedVale[selected.indexOf(true)];
    this.setState({
      selected: selected,
      chartSet: chartSet
    });
  };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    const xAxisSet = this.state.xAxisSet;

    if (obj_name === "chartSet") {
      chartSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    }
  };

  checkboxChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["add_grid"] = value;
    this.setState({
      chartSet: chartSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;

    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else {
      yAxisSet[name] = value;
    }
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;

    if (obj_name === "themeSet") {
      type === "font"
        ? (themeSet["main_title_font"] = value)
        : (themeSet["main_title_size"] = value);
    } else if (obj_name === "xAxisSet") {
      style === "title"
        ? type === "font"
          ? (xAxisSet["x_title_font"] = value)
          : (xAxisSet["x_title_size"] = value)
        : style === "tag"
        ? type === "font"
          ? (xAxisSet["x_text_font"] = value)
          : (xAxisSet["x_text_size"] = value)
        : "";
    } else {
      style === "title"
        ? type === "font"
          ? (yAxisSet["y_title_font"] = value)
          : (yAxisSet["y_title_size"] = value)
        : style === "tag"
        ? type === "font"
          ? (yAxisSet["y_text_font"] = value)
          : (yAxisSet["y_text_size"] = value)
        : "";
    }
  };

  radioChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["legend_pos"] = value;
    this.setState({
      chartSet: chartSet
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else {
          yAxisSet[name] = `#${hex}`;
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

  submitClick = () => {};

  updateChart = () => {
    const chartParam = {
      ...this.state.chartSet,
      ...this.state.themeSet,
      ...this.state.xAxisSet,
      ...this.state.yAxisSet
    };
    chartParam["add_grid"] = chartParam.add_grid === true ? "TRUE" : "FALSE";
    chartParam["project_id"] = this.state.project_id;
    handleFetchPostJson(processApi.taxonomyApi, chartParam).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          updateing: true
        });
        this.timer = setInterval(() => {
          this.updateChartMethods(this.state.poll_code, this.state.img_data);
        }, 2000);
      } else {
        message.error(res.data.message);
      }
    });
  };

  pollMethodsCallBack = () => {
    this.setState({
      updateing: false
    });
    clearInterval(this.timer);
  };

  componentWillUnmount() {
    removeColPickMethod();
    clearInterval(this.timer);
  }

  // 显示隐藏修改样品名称
  renameSelect = () => {
    this.setState(state => ({
      analysisVisible: state.analysisVisible ? false : true
    }));
  };
  // 显示隐藏修改样品名称
  showRename = () => {
    this.setState(state => ({
      analysisVisible: state.analysisVisible ? false : true
    }));
  };

  recordSelect = value => {};
  exportFile = type => {
    if (type === "print") {
      this.chartInstance.print();
    } else {
      this.chartInstance.exportChart(downloadType[type]);
    }
  };
  // 分组方案选择
  groupSelect = value => {
    console.log(value);
    if (value === "new") {
      this.setState({
        groupVisible: true
      });
    }
  };
  showNewGroup = () => {
    this.setState(state => ({
      groupVisible: state.groupVisible ? false : true
    }));
  };
  render() {
    const {
      tableOptions,
      otuData,
      columns,
      dataSource,
      plainOptions,
      downloadOptions,
      img_data,
      png_url,
      pdf_url,
      reSet,
      selected,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      updateing
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="物种分类学注释"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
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
                <div className="project-overview">
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        rename: true,
                        visible: this.state.analysisVisible,
                        recordValue: this.state.recordValue,
                        recordArr: this.state.recordArr,
                        recordSelect: this.recordSelect,
                        renameSelect: this.renameSelect,
                        showRename: this.showRename,
                        exportFile: this.exportFile,
                        exportArr: exportArr
                      }}
                    />
                  </div>
                  <div
                    id="highcharts-box"
                    style={{ width: "auto", height: "100%" }}
                  ></div>
                  {/* {img_data !== "" && (
                    <DownloadComponent
                      png_url={png_url}
                      pdf_url={pdf_url}
                      reSet={reSet}
                    />
                  )}
                  <div className="image-container">
                    <div className="image">
                      <Zmage src={img_data + `?key=${new Date().getTime()}`} />
                    </div>
                    {updateing && (
                      <div>
                        <div className="image-mark"></div>
                        <div className="image-mark-spin">
                          <Spin size="large" tip="正在绘图..." />
                        </div>
                      </div>
                    )}
                  </div> */}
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
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="物种分类学注释结果统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                  />
                  <TableComponent dataSource={dataSource} columns={columns} />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent
                    collapseData={speciesClassification_data}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <AnalysisSetComponent
                    {...{
                      groupSelect: this.groupSelect,
                      visible: this.state.groupVisible,
                      showNewGroup: this.showNewGroup
                    }}
                  />
                  {/* <div className="form-container">
                    <SelectAnalysisComponent
                      value={otuData}
                      selectOptionsArr={tableOptions}
                      labelName="OTU表格"
                      selectChange={this.selectChange}
                    />
                  </div> */}
                  <div className="button-container">
                    {tableOptions.length === 1 || tableOptions.length === 0 ? (
                      <Button disabled>运行</Button>
                    ) : (
                      <Button
                        className="form-content-button"
                        onClick={this.submitClick}
                      >
                        运行
                      </Button>
                    )}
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
                          <SelectComponent
                            selectOptionsArr={plotColor}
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
                            <span className="form-label">图表类型</span>
                            <div className="form-element">
                              <SelectedIcon
                                selectClick={this.selectClick}
                                selected={selected}
                                iconSelectedArr={iconSelectedArr}
                              />
                            </div>
                          </div>

                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加网络线"
                            checked={chartSet.add_grid}
                            checkboxChartChange={this.checkboxChartChange}
                          />

                          <RadioComponent
                            radioArr={[
                              { value: "top", name: "上" },
                              { value: "bottom", name: "下" },
                              { value: "left", name: "左" },
                              { value: "right", name: "右" }
                            ]}
                            value={chartSet.legend_pos}
                            labelName="图注位置"
                            radioChartChange={this.radioChartChange}
                          />

                          <SelectComponent
                            selectOptionsArr={barWidthArr}
                            value={chartSet.bar_width}
                            labelName="条形宽度"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "bar_width"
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
                <div className="update-chart-container">
                  {updateing ? (
                    <div className="button-element">
                      <Icon type="loading" /> 绘图中
                    </div>
                  ) : (
                    <div className="button-element" onClick={this.updateChart}>
                      更新绘图
                    </div>
                  )}
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}

export default SpeciesClassification;
