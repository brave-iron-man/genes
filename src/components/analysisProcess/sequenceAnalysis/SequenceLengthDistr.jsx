import React, { Component } from "react";
import { Tabs, Icon, Collapse, Button, message, Spin, Radio } from "antd";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import {
  SelectComponent,
  CheckboxComponent,
  RadioComponent,
  SelectAnalysisComponent
} from "../../common/analysisCommon/FormComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import { customPanelStyle, plotColor } from "../../../utils/utils";
import { IconFont } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod,
  pollMethods
} from "../../../utils/tableMethods";
import $ from "jquery";
import md5 from "md5";
import { sequentialDenoising_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
Exporting(Highcharts);
const { TabPane } = Tabs;
const { Panel } = Collapse;
const iconSelectedArr = [
  {
    icon: "icon-gray_sequence_level",
    iconActive: "icon-sequence_level",
    name: "垂直柱状图"
  },
  {
    icon: "icon-gray_sequence_vertical",
    iconActive: "icon-sequence_vertical",
    name: "水平柱状图"
  }
];

const barWidthArr = ["0.5", "0.8", "1", "1.2"];

class SequentialDenoising extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      tableFile: "",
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
      loading: false,
      selected: [true, false],
      selectedValue: ["v", "h"],
      analysisVisible: false,
      groudVisible: false,
      chartSet: {
        color_name: "Accent",
        type: "v",
        add_grid: true,
        bar_width: "0.8"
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
    this.state.poll_code = md5(project_id + "_sequences");

    const param = { project_id: project_id };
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
    Highcharts.setOptions({
      lang: {
        noData: "暂无数据",
        downloadJPEG: "下载 JPEG 图片",
        downloadPDF: "下载 PDF 文件",
        downloadPNG: "下载 PNG 图片",
        downloadSVG: "下载 SVG 文件",
        printChart: "打印图表"
      }
    });
    var dafaultMenuItem = Highcharts.getOptions().exporting.buttons
      .contextButton.menuItems;
    this.chartInstance = Highcharts.chart("highcharts-box", {
      chart: {
        type: "column"
        // inverted: true
      },
      credits: {
        enabled: false
      },
      title: {
        text: "",
        style: {
          color: "red",
          fontSize: 18,
          fontFamily: "宋体"
        }
      },
      legend: {
        enabled: false
      },
      exporting: {
        filename: "column",
        buttons: {
          contextButton: {
            menuItems: [
              dafaultMenuItem[3],
              dafaultMenuItem[4],
              dafaultMenuItem[5],
              dafaultMenuItem[6],
              dafaultMenuItem[1]
            ]
          }
        }
      },
      xAxis: {
        type: "category",
        labels: {
          rotation: -45,
          style: {
            color: "blue",
            fontSize: 16,
            fontFamily: "宋体"
          }
        },
        lineWidth: 1,
        gridLineWidth: 1,
        visible: true,
        tickWidth: 1
      },
      yAxis: {
        min: 0,
        title: {
          text: "",
          style: {
            color: "red",
            fontSize: 16,
            fontFamily: "宋体"
          }
        },
        labels: {
          style: {
            color: "blue",
            fontSize: 16,
            fontFamily: "宋体"
          }
        },
        lineWidth: 1,
        gridLineWidth: 1,
        minorGridLineWidth: 0,
        visible: true,
        tickWidth: 1
      },
      tooltip: {
        pointFormat: "人口总量: <b>{point.y:.1f} 百万</b>"
      },
      plotOptions: {
        series: {
          pointWidth: 20,
          pointPadding: 0,
          groupPadding: 0
        }
      },
      series: [
        {
          name: "总人口",
          data: [
            ["上海", 24.25],
            ["卡拉奇", 23.5],
            ["北京", 21.51],
            ["德里", 16.78],
            ["拉各斯", 16.06],
            ["天津", 15.2],
            ["伊斯坦布尔", 14.16],
            ["东京", 13.51],
            ["广州", 13.08],
            ["孟买", 12.44],
            ["莫斯科", 12.19],
            ["圣保罗", 12.03],
            ["深圳", 10.46],
            ["雅加达", 10.07],
            ["拉合尔", 10.05],
            ["首尔", 9.99],
            ["武汉", 9.78],
            ["金沙萨", 9.73],
            ["开罗", 9.27],
            ["墨西哥", 8.87]
          ]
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
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.sequentialDenoisingApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data = res.data.table.table_data || [];
        let originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            reSet: true,
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            downloadOptions: res.data.table.down_table,
            tableOptions: res.data.select_content,
            tableFile: res.data.select_content[0],
            loading: false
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
    });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    let arr = [];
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
    this.state.tableFile = value;
  };

  callback = key => {
    if (key === "secondTab") {
      this.setState(
        {
          reSet: true
        },
        () => {
          this.state.reSet = false;
        }
      );
    }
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
    handleFetchPostJson(processApi.sequencesApi, chartParam).then(res => {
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
  showRenameAlert = () => {
    console.log(11);
    this.setState(state => ({
      analysisVisible: state.analysisVisible ? false : true
    }));
  };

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
      tableFile,
      columns,
      plainOptions,
      dataSource,
      downloadOptions,
      reSet,
      img_data,
      png_url,
      pdf_url,
      loading,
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
          secondTitle="序列去噪或聚类"
        />
        {/* <NewGroup /> */}
        <div className="analysis-process-content">
          <div className="left-process-content" style={{ paddingBottom: 0 }}>
            <Tabs
              defaultActiveKey="firstTab"
              onChange={this.callback}
              style={{ height: "100%" }}
              className="tabs-height"
            >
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
                <div
                  className="project-overview"
                  style={{ height: "100%", paddingBottom: 10 }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        visible: this.state.analysisVisible,
                        showRenameAlert: this.showRenameAlert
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
                    title="每样本测序量统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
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
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={sequentialDenoising_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        groupSelect: this.groupSelect,
                        groupVisible: this.state.groupVisible,
                        showNewGroup: this.showNewGroup
                      }}
                    />
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginTop: 26
                      }}
                    >
                      <span
                        style={{
                          color: "rgba(0, 0, 0, 0.4)",
                          fontSize: 14,
                          marginRight: 38,
                          fontFamily: "PingFang-SC-Medium,PingFang-SC"
                        }}
                      >
                        纵坐标
                      </span>
                      <div>
                        <Radio>
                          <span
                            style={{
                              fontSize: 14,
                              fontFamily: "PingFang-SC-Medium,PingFang-SC"
                            }}
                          >
                            序列数目
                          </span>
                        </Radio>
                        <Radio>
                          <span
                            style={{
                              fontSize: 14,
                              fontFamily: "PingFang-SC-Medium,PingFang-SC"
                            }}
                          >
                            百分比
                          </span>
                        </Radio>
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        whiteSpace: "nowrap",
                        marginTop: 26
                      }}
                    >
                      <span
                        style={{
                          color: "rgba(0, 0, 0, 0.4)",
                          fontSize: 14,
                          marginRight: 24,
                          fontFamily: "PingFang-SC-Medium,PingFang-SC"
                        }}
                      >
                        数据处理
                      </span>
                      <div>
                        <Radio>
                          <span
                            style={{
                              fontSize: 14,
                              marginRight: 42,
                              fontFamily: "PingFang-SC-Medium,PingFang-SC"
                            }}
                          >
                            无
                          </span>
                        </Radio>
                        <Radio>
                          <span
                            style={{
                              fontSize: 14,
                              fontFamily: "PingFang-SC-Medium,PingFang-SC"
                            }}
                          >
                            组内样本求均值
                          </span>
                        </Radio>
                        <br />
                        <br />
                        <Radio>
                          <span
                            style={{
                              fontSize: 14,
                              fontFamily: "PingFang-SC-Medium,PingFang-SC"
                            }}
                          >
                            按组求总体平均值
                          </span>
                        </Radio>
                      </div>
                    </div>
                    {/* <SelectAnalysisComponent
                      value={tableFile}
                      selectOptionsArr={tableOptions}
                      selectChange={this.selectChange}
                      labelName="表格文件"
                    /> */}
                  </div>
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

export default SequentialDenoising;
