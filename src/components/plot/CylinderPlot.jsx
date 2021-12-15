import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import $ from "jquery";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  storageFn,
  storageDel,
  colorPrefix,
  downloadImg,
  columnsData,
  cloudPlotMsgSuccess
} from "../../utils/utils";
import {
  NodeSizeInput,
  heatMapColors,
  SliderComponent,
  heatMapColorsArr,
  TooltipComponent,
  ThemeSetComponent,
  ChartTypeComponent,
  CloudTitleComponent,
  FileUploadComponent,
  WidthHeightComponent,
  CustomColorComponent,
  ChartColorsComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent
} from "../common/plotCommon/PlotComponent";
import {
  RadioWordwrap,
  InputAddonComponent,
  MultiCheckboxComponent
} from "../common/analysisCommon/FormComponent";
import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";

const { Panel } = Collapse;

let timer = null;
let timerInput = null;
let re = /^(0|[1-9][0-9]?|100)$/;

const rotateArr = [0, 30, 45, 60, 90];

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 图片"
  },
  {
    type: "svg",
    txt: "下载 SVG 图片"
  }
];

export default class CylinderPlot extends Component {
  state = {
    tab: 0,
    error: "",
    project_id: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    columns: [],
    plot_data: [],
    dataSource: [],

    barTopColor: "#3bf2ff",
    barBottomColor: "#65bdfc",
    barBorderColor: "#7ab8ff",
    barWidth: 50,

    chartType: [
      {
        checked: true,
        title: "堆叠图",
        icon: "icon-g_stacked_graph",
        iconActive: "icon-stacked_graph"
      },
      {
        checked: false,
        title: "并行图",
        icon: "icon-g_parallel",
        iconActive: "icon-parallel"
      }
    ],

    x_title: "",
    x_text_font: "Arial",
    x_text_size: "12",
    x_text_color: "#000000",
    x_title_font: "Arial",
    x_title_size: "12",
    x_title_color: "#000000",
    x_text_rotation: 0,

    y_title: "",
    y_text_font: "Arial",
    y_text_size: "12",
    y_text_color: "#000000",
    y_title_font: "Arial",
    y_title_size: "12",
    y_title_color: "#000000"
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("cylinder")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("cylinder"))
        },
        () => {
          this.draw();
        }
      );
    } else {
      this.sampleFn("default");
    }
  }

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          submitState: 0,
          cloudFile: false,
          plot_file_path: this.props.args.path
        },
        () => {
          this.cloudFileFn(this.props.args.path);
        }
      );
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    clearTimeout(timerInput);
    sessionStorage.removeItem("cylinder");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=CylinderPlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              ...data.json,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.draw();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };

  // 云端接口
  cloudFileFn = path => {
    handleFetchPostJson(fetch.select_pdata, {
      select_path: path
    })
      .then(({ data }) => {
        let stateObj = {};
        let disappear = {};
        if (data.code === 2000) {
          let dataObj = columnsData({
            show_data: data.show_data
          });
          stateObj = {
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: dataObj.columns,
            dataSource: dataObj.data,
            plot_file_path: data.data_path
          };
          disappear = {
            error: "",
            uploadState: false
          };
        } else {
          stateObj = {
            uploadState: false,
            error: data.message
          };
        }
        this.setState(stateObj, () => {
          if (data.code !== 2000) return;
          timer = setTimeout(() => {
            this.setState(disappear);
          }, 3000);
        });
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.common_result, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              tab: 1,
              submitState: 2,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_data: data.plot_data,
              plot_file_path: data.data_file.path
            },
            () => {
              this.draw();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 本地上传
  localUpload = (type, data) => {
    if (type === "error") {
      this.setState({
        error: data
      });
    } else {
      if (data.code === 2000) {
        const tableObj = columnsData(data);
        this.setState(
          {
            submitState: 0,
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: tableObj.columns,
            dataSource: tableObj.data,
            plot_file_path: data.file_save_path
          },
          () => {
            timer = setTimeout(() => {
              this.setState({
                error: "",
                uploadState: false
              });
            }, 3000);
          }
        );
      } else {
        this.setState({
          error: data.message
        });
      }
    }
  };

  // 文件上传选择
  fileTab = index => {
    if (index === 2) {
      this.setState({
        cloudFile: true
      });
      this.props.args.cloudFile(1);
    } else if (index === 3) {
      this.sampleFn("default");
    }
  };

  // 选择类
  selectChange = (value, name, type) => {
    let obj = {};
    let { chartType } = this.state;
    if (name === "chartType") {
      chartType.forEach((item, index) => {
        chartType[index].checked = false;
      });
      chartType[value].checked = true;
      obj.chartType = chartType;
    } else {
      obj[name] = value;
    }

    this.setState(obj, () => {
      this.updateFn();
      // this.draw();
    });
  };

  // 花瓣形状、大小、间隙
  sliderChange = (value, name, type) => {
    let obj = {};
    if (type === "input") {
      if (!(!value.length || re.test(value))) return;
    }
    obj[name] = value;
    this.setState(
      {
        ...obj
      },
      () => {
        clearTimeout(timerInput);
        timerInput = setTimeout(() => {
          this.updateFn();
          // this.draw();
        }, 1000);
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chartSet-bar-top", "chartSet", "barTopColor");
        this.bindColpickMethods(
          "#chartSet-bar-bottom",
          "chartSet",
          "barBottomColor"
        );
        this.bindColpickMethods(
          "#chartSet-bar-border",
          "chartSet",
          "barBorderColor"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxisSet-title-color",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#xAxisSet-text-color",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxisSet-title-color",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#yAxisSet-text-color",
          "yAxisSet",
          "y_text_color"
        );
      });
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        this.setState(
          {
            [name]: "#" + hex
          },
          () => {
            this.updateFn();
            // this.draw();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  dataFn = (arr, first, second) => {
    let total = arr.reduce(function (prev, curr) {
      return prev + curr;
    });
    let one = Math.floor((arr[0] / total) * 100);
    let two = 100 - one;
    return {
      one,
      two,
      [first]: arr[0],
      [second]: arr[1]
    };
  };

  draw = () => {
    const {
      plot_data,

      barWidth,
      chartType,
      barTopColor,
      barBottomColor,
      barBorderColor,

      x_title,
      x_text_font,
      x_text_size,
      x_text_color,
      x_title_font,
      x_title_size,
      x_title_color,
      x_text_rotation,

      y_title,
      y_text_font,
      y_text_size,
      y_text_color,
      y_title_font,
      y_title_size,
      y_title_color
    } = this.state;
    var data = [];
    // Create chart instance
    var chart = am4core.create("pc-img-box-diagram", am4charts.XYChart3D);
    let t_value_one = plot_data.name[0];
    let t_value_two = plot_data.name[1];
    plot_data.data.forEach((item, index) => {
      data.push({
        ...item,
        ...this.dataFn(item.value, t_value_one, t_value_two)
      });
    });

    // chart.titles.create().text = main_title;
    // Add data
    chart.data = data;
    // Create axes
    var categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = "category";
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.grid.template.strokeOpacity = 0;
    categoryAxis.title.text = x_title;
    categoryAxis.title.fontSize = x_title_size;
    categoryAxis.title.fill = x_title_color;
    categoryAxis.title.fontFamily = x_title_font;
    categoryAxis.renderer.labels.template.fontSize = x_text_size;
    categoryAxis.renderer.labels.template.fill = x_text_color;
    categoryAxis.renderer.labels.template.fontFamily = x_text_font;
    categoryAxis.renderer.labels.template.rotation = x_text_rotation;
    categoryAxis.renderer.labels.template.verticalCenter = "middle";
    // categoryAxis.renderer.labels.template.dx = 15;
    console.log(categoryAxis.renderer.labels.template);

    var valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.renderer.grid.template.strokeOpacity = 0;

    valueAxis.title.text = y_title;
    valueAxis.title.fontSize = y_title_size;
    valueAxis.title.fill = y_title_color;
    valueAxis.title.fontFamily = y_title_font;
    valueAxis.min = -15;
    valueAxis.max = 115;
    valueAxis.strictMinMax = true;
    valueAxis.renderer.labels.template.adapter.add("text", function (text) {
      return text + "%";
    });
    valueAxis.renderer.baseGrid.disabled = true;
    valueAxis.renderer.labels.template.fontSize = y_text_size;
    valueAxis.renderer.labels.template.fill = y_text_color;
    valueAxis.renderer.labels.template.fontFamily = y_text_font;

    // Create series
    var series1 = chart.series.push(new am4charts.ConeSeries());
    series1.dataFields.valueY = "one";
    series1.dataFields.valueY_first = t_value_one;
    series1.dataFields.categoryX = "category";
    series1.columns.template.width = am4core.percent(barWidth);
    series1.columns.template.fillOpacity = 0.9;
    series1.columns.template.strokeOpacity = 1;
    series1.columns.template.strokeWidth = 2;
    series1.columns.template.fill = am4core.color(barBottomColor);
    series1.columns.template.stroke = am4core.color(barBorderColor);
    series1.name = t_value_one;
    series1.tooltipText = "[bold]{name}[/]: [bold]{valueY_first}[/]";

    var series2 = chart.series.push(new am4charts.ConeSeries());
    series2.dataFields.valueY = "two";
    series2.dataFields.valueY_second = t_value_two;
    series2.dataFields.categoryX = "category";
    series2.stacked = chartType[0].checked;
    series2.columns.template.fillOpacity = 0.2;
    series2.columns.template.strokeWidth = 2;
    series2.columns.template.strokeOpacity = 0.2;
    series2.columns.template.width = am4core.percent(barWidth);
    series2.columns.template.fill = am4core.color(barTopColor);
    series2.columns.template.stroke = am4core.color(barBorderColor);
    series2.name = t_value_two;
    series2.tooltipText = "[bold]{name}[/]: [bold]{valueY_second}[/]";

    chart.cursor = new am4charts.XYCursor();

    $("[aria-labelledby$=title]").hide();
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.data.length) {
      message.warning("暂无数据！");
      return;
    }
    let svg = document.querySelector("#pc-img-box-diagram svg");
    downloadImg(
      svg,
      "圆柱图",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      columns,
      plot_data,
      cloudFile,
      submitTxt,
      project_id,
      dataSource,
      submitState,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,
      ...other
    } = this.state;
    return other;
  };

  // 提交分析
  submitImg = () => {
    const { submitState, plot_file_path } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.common_plot, {
      plot_name: "CylinderPlot",
      data_file: plot_file_path,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState(
            {
              tab: 1,
              plot_data: data.plot_data,
              project_id: data.project_id
            },
            () => {
              this.draw();
            }
          );
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("cylinder", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        message.error("提交失败！");
        this.setState({
          submitState: 0
        });
      });
  };

  // 更新
  updateFn = () => {
    const { project_id, plot_data } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          if (!plot_data.data.length) return;
          this.draw();
          history.replace(location.pathname);
          sessionStorage.setItem("cylinder", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  render() {
    const {
      tab,
      error,
      submitTxt,
      sample_path,
      uploadState,
      submitState,
      isFontweight,
      plot_file_path,

      columns,
      dataSource,

      barWidth,
      chartType,
      barTopColor,
      barBottomColor,
      barBorderColor,

      x_title,
      x_text_font,
      x_text_size,
      x_text_color,
      x_title_font,
      x_title_size,
      x_title_color,
      x_text_rotation,

      y_title,
      y_text_font,
      y_text_size,
      y_text_color,
      y_title_font,
      y_title_size,
      y_title_color
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="圆柱图"
              helpTitle="查看帮助"
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  position: "absolute",
                  top: 20,
                  right: 9,
                  zIndex: 1
                }}
                downloadArr={downloadArr}
                downloadButton={this.downloadButton}
              />
              <div
                id="pc-img-box-diagram"
                className="pc-img-box-diagram"
                style={{
                  position: "absolute",
                  top: 40,
                  width: "100%",
                  // minHeight: 480,
                  height: "calc(100% - 60px)",
                  overflow: "auto"
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}
            <FileUploadComponent
              tab={tab}
              error={error}
              columns={columns}
              textareaHide={true}
              submitTxt={submitTxt}
              tooltipVisible={true}
              fileTab={this.fileTab}
              dataSource={dataSource}
              uploadState={uploadState}
              sample_path={sample_path}
              submitState={submitState}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
              tooltipTxt="下框仅展示部分上传数据"
            />
            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={key => this.collapseChange(key)}
              >
                <Panel
                  key="chartSet"
                  header={
                    <TooltipComponent content="全局设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <CustomColorComponent
                    colorBg={barTopColor}
                    labelName="柱上颜色"
                    colorClass="chartSet-bar-top"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    customTemplatStyle={{
                      width: 230
                    }}
                  />
                  <CustomColorComponent
                    colorBg={barBottomColor}
                    labelName="柱下颜色"
                    colorClass="chartSet-bar-bottom"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    customTemplatStyle={{
                      width: 230
                    }}
                  />
                  <CustomColorComponent
                    colorBg={barBorderColor}
                    labelName="边框颜色"
                    colorClass="chartSet-bar-border"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    customTemplatStyle={{
                      width: 230
                    }}
                  />
                  <ChartTypeComponent
                    iconArr={chartType}
                    selectChart={index => this.selectChange(index, "chartType")}
                    chartTypeBox={{
                      alignItems: "center",
                      paddingLeft: 25,
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      diplay: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    iconWrapStyle={{
                      marginBottom: 0
                    }}
                  />
                  <NodeSizeInput
                    labelName="柱形宽度"
                    sliderValue={Number(barWidth)}
                    sliderChange={value =>
                      this.sliderChange(value, "barWidth", "slider")
                    }
                    inputValue={barWidth}
                    inputChange={e =>
                      this.sliderChange(e.target.value, "barWidth", "input")
                    }
                    nodeSizeStyle={{
                      marginTop: 25,
                      alignItems: "baseline"
                    }}
                    labelNameStyle={{
                      marginRight: 11
                    }}
                    radioStyle={{
                      display: "none"
                    }}
                    nodeSizeWrap={{
                      marginTop: -7
                    }}
                    inputStyle={{
                      marginTop: 5
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                  />
                </Panel>
                <Panel
                  key="xAxisSet"
                  header={
                    <TooltipComponent content="X轴设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={x_title}
                    colorBg={x_title_color}
                    sizeValue={x_title_size}
                    familyValue={x_title_font}
                    colorClass="xAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "x_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_title_size" : "x_title_font";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateArr={rotateArr}
                    colorBg={x_text_color}
                    sizeValue={x_text_size}
                    familyValue={x_text_font}
                    rotateValue={x_text_rotation}
                    colorClass="xAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_text_size"
                          : type === "rotate"
                          ? "x_text_rotation"
                          : "x_text_font";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                  />
                </Panel>
                <Panel
                  key="yAxisSet"
                  header={
                    <TooltipComponent content="Y轴设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={y_title}
                    colorBg={y_title_color}
                    sizeValue={y_title_size}
                    familyValue={y_title_font}
                    colorClass="yAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "y_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_title_size" : "y_title_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={y_text_color}
                    sizeValue={y_text_size}
                    familyValue={y_text_font}
                    colorClass="yAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_text_size" : "y_text_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                  />
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
