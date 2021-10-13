import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import * as echarts from "echarts";
import "echarts/extension/dataTool";

import $ from "jquery";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorModalOtherComponent from "../common/plotCommon/ColorModalOtherComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  storageFn,
  downloadImg,
  columnsData,
  familyStaticArr,
  fontSizeStaticArr
} from "../../utils/utils";
import {
  TableModal,
  NodeSizeInput,
  SingleCheckbox,
  SelectComponent,
  TooltipComponent,
  ZoomOutComponent,
  discreteColorsArr,
  gradientColorsArr,
  ThemeSetComponent,
  CloudTitleComponent,
  ChartColorsComponent,
  CustomColorComponent,
  SelectInputComponent,
  TableSubmitComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection,
  PureFileUploadComponent,
  DiscreteGradientComponent,
  MultiCheckedIconComponent,
  gradientColorsCollectionOther,
  MultiCheckedIconOtherComponent
} from "../common/plotCommon/PlotComponent";
import {
  valueArr,
  SlideSwitch,
  RadioWordwrap,
  InputAddonComponent,
  MultiSelectComponent,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";

import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";

import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";
const { Panel } = Collapse;

let timer = null;
let timerSelect = null;

const rotateArr = [0, 30, 45, 60, 90];
const layoutArr = [
  {
    icon: "icon-group_box_line_1",
    iconActive: "icon-group_box_line",
    value: "vertical",
    title: "垂直"
  },
  {
    icon: "icon-a-g_groupboxline",
    iconActive: "icon-a-verticalgroupingboxline",
    value: "horizontal",
    title: "水平"
  }
];
export default class GroupBoxPlot extends Component {
  state = {
    tab: 0,
    error: "",
    update: false,
    project_id: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    modalVisible: false,
    zoomIn: false,
    columns: [],
    plot_data: [],
    dataSource: [],
    categoryArr: [],
    sampleArr: [],

    colorsArr: discreteColorsCollection["NPG"],
    color_name: "NPG",
    layout: "vertical",
    dataZoom: true,

    main_title: "",
    main_title_font: "Arial",
    main_title_size: 14,
    main_title_color: "#000000",

    x_title: "",
    x_title_font: "Arial",
    x_title_size: 14,
    x_title_color: "#000000",
    x_label_rotate: 0,

    y_title: "",
    y_title_font: "Arial",
    y_title_size: 14,
    y_title_color: "#000000",
    y_label_rotate: 0,

    legend_label_font: "Arial",
    legend_label_size: 14,
    legend_label_color: "#000000"
  };

  componentDidMount() {
    this.container = document.querySelector("#pci-img-bullet");
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("GroupBoxPlot")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("GroupBoxPlot")),
          zoomIn: false
        },
        () => {
          this.surfaceChart();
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
    clearTimeout(timerSelect);
    sessionStorage.removeItem("GroupBoxPlot");
  }

  // 示例接口
  sampleFn = type => {
    let { layout, colorsArr } = this.state;
    handleFetchGet(api.common_sample + "?plot_type=GroupBoxPlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path,
              ...this.dataFn(data.json.plot_data, colorsArr, layout)
            };
          }
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.surfaceChart();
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
          let dataObj = columnsData(data);
          stateObj = {
            submitState: 0,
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

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.common_result, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          let colorsArr = discreteColorsCollection[data.param_data.color_name];
          this.setState(
            {
              tab: 1,
              colorsArr,
              project_id: id,
              submitState: 2,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path,
              ...this.dataFn(data.plot_data.plot_data, colorsArr)
            },
            () => {
              this.surfaceChart();
              sessionStorage.setItem(
                "GroupBoxPlot",
                JSON.stringify(this.state)
              );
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

  // 提交分析
  submitImg = () => {
    const { submitState, plot_file_path, colorsArr } = this.state;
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
      data_file: plot_file_path,
      plot_name: "GroupBoxPlot",
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            tab: 1,
            project_id: data.project_id,
            ...this.dataFn(data.plot_data.plot_data, colorsArr)
          };
          message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              this.updateFn();
              this.surfaceChart();
              sessionStorage.setItem(
                "GroupBoxPlot",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch(err => {
        this.setState({
          submitState: 0
        });
        message.error("提交失败！");
      });
  };

  // 更新
  updateFn = () => {
    const { project_id } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          sessionStorage.setItem("GroupBoxPlot", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  dataFn = (params, colors) => {
    if (!params) {
      return {
        sampleArr: [],
        categoryArr: [],
        plot_data: []
      };
    }

    let plot_data = [];
    let categoryArr = [];
    params.data.forEach((item, index) => {
      categoryArr.push({
        name: params.category[index],
        color: colors[index],
        selected: !index
      });
      let obj = echarts.dataTool.prepareBoxplotData(item, {
        layout: "horizontal"
      });
      plot_data.push(obj.boxData);
    });

    return {
      plot_data,
      categoryArr,
      sampleArr: params.sample
    };
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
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
    if (name === "color_name") {
      obj = {
        colorsArr: discreteColorsCollection[value]
      };
    }
    this.setState(
      {
        ...obj,
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
          this.surfaceChart();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    let { layout } = this.state;
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#themeSet-title-color",
          "themeSet",
          "main_title_color"
        );
      });
    }

    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxisSet-title-color",
          "xAxisSet",
          layout === "vertical" ? "x_title_color" : "y_title_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxisSet-title-color",
          "yAxisSet",
          layout === "vertical" ? "y_title_color" : "x_title_color"
        );
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#legendSet-label-color",
          "legendSet",
          "legend_label_color"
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
      onBeforeShow: () => {
        $(type).colpickSetColor(obj[name], true);
      },
      onSubmit: (hsb, hex, rgb, el) => {
        this.setState(
          {
            [name]: "#" + hex
          },
          () => {
            this.updateFn();
            this.surfaceChart();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  customColorChange = () => {
    this.setState({
      modalVisible: true
    });
  };

  selectColorCallback = (type, categoryArr, color_name) => {
    let obj = {};
    if (type === "ok") {
      let colorsArr = [];
      if (categoryArr.length >= discreteColorsCollection[color_name].length) {
        categoryArr.forEach(item => {
          colorsArr.push(item.color);
        });
      } else {
        discreteColorsCollection[color_name].forEach((item, index) => {
          colorsArr.push(
            categoryArr.length - 1 >= index ? categoryArr[index].color : item
          );
        });
      }
      obj = {
        colorsArr,
        color_name,
        categoryArr
      };
    }
    this.setState(
      {
        ...obj,
        modalVisible: false
      },
      () => {
        if (type === "ok") {
          this.updateFn();
          this.surfaceChart();
        }
      }
    );
  };

  // 绘图放大
  zoomInFn = () => {
    let { zoomIn } = this.state;
    this.setState(
      {
        zoomIn: !zoomIn
      },
      () => {
        this.myEcharts.dispose();
        this.surfaceChart();
      }
    );
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) return;
    let svg = document.querySelector("#pci-img-surface svg");
    downloadImg(
      svg,
      "分组盒形图",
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
      zoomIn,
      columns,
      update,
      colorsArr,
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
      modalVisible,
      categoryArr,
      sampleArr,

      ...other
    } = this.state;
    return {
      ...other
    };
  };

  formatter = params => {
    return [
      "group: " + params.seriesName,
      "sample: " + params.name,
      "upper: " + params.data[0],
      "Q1: " + params.data[1],
      "median: " + params.data[2],
      "Q3: " + params.data[3],
      "lower: " + params.data[4]
    ].join("<br/>");
  };

  // 绘图方法
  surfaceChart = () => {
    const {
      colorsArr,
      plot_data,
      categoryArr,
      sampleArr,

      color_name,
      layout,
      dataZoom,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_title,
      x_title_font,
      x_title_size,
      x_title_color,
      x_label_rotate,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color,
      y_label_rotate,

      legend_label_font,
      legend_label_size,
      legend_label_color
    } = this.state;
    if (!plot_data.length) return;
    let series = [];
    plot_data.forEach((item, index) => {
      series.push({
        name: categoryArr[index].name,
        type: "boxplot",
        data: item,
        tooltip: { formatter: this.formatter }
      });
    });

    let xaxis = {
      type: "category",
      data: sampleArr,
      boundaryGap: true,
      nameGap: 60,
      nameLocation: "center",
      name: x_title,
      nameTextStyle: {
        color: x_title_color,
        fontFamily: x_title_font,
        fontSize: x_title_size
      },
      axisLine: {
        onZero: false
      },
      axisLabel: {
        formatter: "{value}",
        rotate: x_label_rotate
      },
      splitLine: {
        show: false
      },
      splitArea: {
        show: true,
        areaStyle: {
          color: ["#fefefe", "#f6f8fc"]
        }
      }
    };
    let yaxis = {
      type: "value",
      name: y_title,
      nameLocation: "center",
      nameGap: 40,
      nameTextStyle: {
        color: y_title_color,
        fontFamily: y_title_font,
        fontSize: y_title_size
      },
      axisLabel: {
        rotate: y_label_rotate
      }
    };

    let container = document.querySelector("#pci-img-surface");
    this.myEcharts = echarts.init(container, null, { renderer: "svg" });
    this.myEcharts.clear();
    let options = {
      color: colorsArr,
      backgroundColor: "#fff",
      tooltip: {
        trigger: "item",
        axisPointer: {
          type: "shadow"
        }
      },
      title: {
        text: main_title,
        left: "center",
        padding: [30, 0, 0, 0],
        textStyle: {
          color: main_title_color,
          fontFamily: main_title_font,
          fontSize: main_title_size
        }
      },
      legend: {
        top: "center",
        right: 10,
        orient: "vertical",
        textStyle: {
          color: legend_label_color,
          fontFamily: legend_label_font,
          fontSize: legend_label_size
        },
        data: categoryArr
      },
      grid: {
        left: !dataZoom ? "7%" : layout === "vertical" ? "5%" : "11%",
        right: "13.5%",
        bottom: !dataZoom ? "10%" : layout === "vertical" ? "16%" : "10%"
      },
      xAxis: {
        ...(layout === "vertical" ? xaxis : yaxis)
      },
      yAxis: {
        ...(layout === "vertical" ? yaxis : xaxis)
      },
      dataZoom: [
        {
          type: "inside",
          [layout === "vertical" ? "xAxisIndex" : "yAxisIndex"]: [0],
          start: 0,
          end: 20
        },
        {
          show: dataZoom,
          type: "slider",
          [layout === "vertical" ? "xAxisIndex" : "yAxisIndex"]: [0],
          start: 0,
          end: 20,
          ...(layout === "vertical" ? {} : { left: "left" })
        }
      ],
      series: series
    };
    this.myEcharts.setOption(options);
    // echarts自适应
    window.onresize = this.myEcharts.resize;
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

      zoomIn,
      columns,
      dataSource,
      categoryArr,

      color_name,
      layout,
      dataZoom,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_title,
      x_title_font,
      x_title_size,
      x_title_color,
      x_label_rotate,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color,
      y_label_rotate,

      legend_label_font,
      legend_label_size,
      legend_label_color,

      modalVisible
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <ColorModalOtherComponent
            color_name={color_name}
            modalVisible={modalVisible}
            category_color={categoryArr}
            selectColorCallback={this.selectColorCallback}
          />
          <ZoomOutComponent zoomOut={zoomIn} zoomOutFn={this.zoomInFn} />
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="分组盒形图"
              helpBool={true}
              helpTitle="查看帮助"
              downloadState={true}
              zoomIn={this.zoomInFn}
              fullscreenState={true}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div
              style={{ display: "flex", alignItems: "center" }}
              className="pc-item1-img"
            >
              <div
                id="pci-img-surface"
                className={`pci-img-surface ${
                  zoomIn ? " pci-img-svg--zoom" : ""
                }`}
                style={{
                  position: "absolute",
                  width: "100%",
                  minWidth: 500,
                  height: "100%"
                  // top: "50%",
                  // left: "50%",
                  // paddingBottom: 20,
                  // transform: "translate(-50%, -50%)"
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            <PureFileUploadComponent
              tab={tab}
              error={error}
              fileTab={this.fileTab}
              uploadState={uploadState}
              sample_path={sample_path}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
            />

            <TableSubmitComponent
              tab={tab}
              columns={columns}
              textareaHide={true}
              tooltipVisible={true}
              submitTxt={submitTxt}
              dataSource={dataSource}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              submitState={submitState}
              onCancelBtn={false}
              tooltipStyle={{
                marginBottom: 10
              }}
              tableBoxStyle={{
                marginTop: 0
              }}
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
                    <TooltipComponent content="图表设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ChartColorsComponent
                    labelName="图表颜色"
                    customColor={true}
                    selectValue={color_name}
                    colorArrIcon={discreteColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "color_name")
                    }
                    customColorChange={this.customColorChange}
                    selectStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    chartColorsBox={{
                      paddingLeft: 25
                    }}
                  />
                  <MultiCheckedIconOtherComponent
                    labelName="图形样式"
                    iconArr={layoutArr}
                    checkedValue={layout}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      minWidth: 86,
                      marginRight: 10
                    }}
                    iconStyle={{
                      fontSize: 40
                    }}
                    iconContainerStyle={{
                      // marginBottom: 15,
                      marginRight: 24
                    }}
                    multiCheckedIconStyle={{
                      paddingLeft: 25,
                      marginTop: 25,
                      marginBottom: 0,
                      alignItems: "center"
                    }}
                    multiChange={(value, index) =>
                      this.selectChange(value, "layout")
                    }
                  />
                  <SingleCheckbox
                    labelName="区域缩放"
                    checkedName="显示"
                    checked={dataZoom}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    singleBoxStyle={{
                      marginTop: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "dataZoom")
                    }
                  />
                </Panel>
                <Panel
                  key="themeSet"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    inputValue={main_title}
                    colorBg={main_title_color}
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    colorClass="themeSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "main_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "themeSet");
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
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
                    inputValue={layout === "vertical" ? x_title : y_title}
                    colorBg={
                      layout === "vertical" ? x_title_color : y_title_color
                    }
                    sizeValue={
                      layout === "vertical" ? x_title_size : y_title_size
                    }
                    familyArr={familyStaticArr}
                    familyValue={
                      layout === "vertical" ? x_title_font : y_title_font
                    }
                    sizeArr={fontSizeStaticArr}
                    colorClass="xAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(
                        e.target.value,
                        layout === "vertical" ? "x_title" : "y_title"
                      )
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? layout === "vertical"
                            ? "x_title_size"
                            : "y_title_size"
                          : layout === "vertical"
                          ? "x_title_font"
                          : "y_title_font";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  <SelectComponent
                    labelName="旋转角度"
                    value={
                      layout === "vertical" ? x_label_rotate : y_label_rotate
                    }
                    selectArr={rotateArr}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginLeft: 5,
                      marginRight: 10
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      marginTop: 25
                    }}
                    selectChange={value =>
                      this.selectChange(
                        value,
                        layout === "vertical"
                          ? "x_label_rotate"
                          : "y_label_rotate"
                      )
                    }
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
                    inputValue={layout === "vertical" ? y_title : x_title}
                    colorBg={
                      layout === "vertical" ? y_title_color : x_title_color
                    }
                    sizeValue={
                      layout === "vertical" ? y_title_size : x_title_size
                    }
                    familyValue={
                      layout === "vertical" ? y_title_font : x_title_font
                    }
                    colorClass="yAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(
                        e.target.value,
                        layout === "vertical" ? "y_title" : "x_title"
                      )
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? layout === "vertical"
                            ? "y_title_size"
                            : "x_title_size"
                          : layout === "vertical"
                          ? "y_title_font"
                          : "x_title_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  <SelectComponent
                    labelName="旋转角度"
                    value={
                      layout === "vertical" ? y_label_rotate : x_label_rotate
                    }
                    selectArr={rotateArr}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginLeft: 5,
                      marginRight: 10
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      marginTop: 25
                    }}
                    selectChange={value =>
                      this.selectChange(
                        value,
                        layout === "vertical"
                          ? "y_label_rotate"
                          : "x_label_rotate"
                      )
                    }
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={legend_label_color}
                    sizeValue={legend_label_size}
                    familyArr={familyStaticArr}
                    familyValue={legend_label_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="legendSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_label_size"
                          : "legend_label_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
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
