import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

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

const echarts5 = require("../../utils/echarts.min.js");
const ecStat = require("../../utils/ecStat.min.js");

const numberRe = /^\d*$/;
const orderRe = /^(([1-5][0-9]?)?|[1-9]|60)$/;
const scatterRe = /^(([1][0-9]?)|[1-9]|20|0)?$/;
const lineRe = /^([1-9]|10)?$/;

let timer = null;
let timerSelect = null;

const blurObj = {
  order: 3,
  scatter_size: 10,
  line_width: 2,
  x_title_gap: 35,
  y_title_gap: 70
};

const rotateArr = [0, 30, 45, 60, 90];
const methodArr = [
  {
    txt: "多项式",
    value: "polynomial",
    name: <IconFontSymbol icon="icon-polynomial" style={{ fontSize: 20 }} />
  },
  {
    txt: "对数",
    value: "logarithmic",
    name: <IconFontSymbol icon="icon-index" style={{ fontSize: 20 }} />
  },
  {
    txt: "指数",
    value: "exponential",
    name: <IconFontSymbol icon="icon-logarithm" style={{ fontSize: 20 }} />
  }
];

const scatterSymbolArr = [
  {
    name: <IconFontSymbol icon="icon-circle2" style={{ fontSize: 18 }} />,
    value: "circle"
  },
  {
    name: <IconFontSymbol icon="icon-rect1" style={{ fontSize: 18 }} />,
    value: "rect"
  },
  {
    name: <IconFontSymbol icon="icon-rect_1" style={{ fontSize: 18 }} />,
    value: "roundRect"
  },
  {
    name: <IconFontSymbol icon="icon-triangle4" style={{ fontSize: 18 }} />,
    value: "triangle"
  },
  {
    name: <IconFontSymbol icon="icon-diamond2" style={{ fontSize: 18 }} />,
    value: "diamond"
  },
  {
    name: <IconFontSymbol icon="icon-pin1" style={{ fontSize: 18 }} />,
    value: "pin"
  },
  {
    name: <IconFontSymbol icon="icon-arrow1" style={{ fontSize: 18 }} />,
    value: "arrow"
  }
];

const lineStyleArr = [
  {
    name: (
      <img
        src={require("./../../image/plot_line.svg")}
        style={{ width: 160 }}
      />
    ),
    value: "solid"
  },
  {
    name: (
      <img
        src={require("./../../image/plot_spacing.svg")}
        style={{ width: 160 }}
      />
    ),
    value: "dashed"
  },
  {
    name: (
      <img src={require("./../../image/plot_dot.svg")} style={{ width: 160 }} />
    ),
    value: "dotted"
  }
];

export default class NonLineRegPlot extends Component {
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

    zoomIn: false,
    columns: [],
    plot_data: [],
    dataSource: [],

    method: "polynomial",
    equation: true,
    order: 3,

    scatter_size: 10,
    scatter_symbol: "circle",
    scatter_color: "#7088ce",

    line_width: 2,
    line_style: "solid",
    line_color: "#91cc75",

    main_title: "",
    main_title_font: "Arial",
    main_title_size: 14,
    main_title_color: "#000000",

    x_title: "",
    x_title_gap: 30,
    x_title_font: "Arial",
    x_title_size: 12,
    x_title_color: "#000000",
    x_label_font: "Arial",
    x_label_size: 12,
    x_label_color: "#000000",
    x_label_rotate: 0,

    y_title: "",
    y_title_gap: 70,
    y_title_font: "Arial",
    y_title_size: 12,
    y_title_color: "#000000",
    y_label_font: "Arial",
    y_label_size: 12,
    y_label_color: "#000000"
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
    } else if (sessionStorage.getItem("NonLineRegPlot")) {
      this.setState(
        {
          zoomIn: false,
          ...JSON.parse(sessionStorage.getItem("NonLineRegPlot"))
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
    sessionStorage.removeItem("NonLineRegPlot");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=NonLineRegPlot")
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
              plot_data: data.json.plot_data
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
          this.setState(
            {
              tab: 1,
              project_id: id,
              submitState: 2,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_data: data.plot_data.plot_data,
              plot_file_path: data.data_file.path
            },
            () => {
              this.surfaceChart();
              sessionStorage.setItem(
                "NonLineRegPlot",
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
      data_file: plot_file_path,
      plot_name: "NonLineRegPlot",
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
            project_id: data.project_id
          };
          message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            submitTxt: "提交绘图",
            plot_data: data.plot_data.plot_data,
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              this.updateFn();
              this.surfaceChart();
              sessionStorage.setItem(
                "NonLineRegPlot",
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
          sessionStorage.setItem("NonLineRegPlot", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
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
    this.setState(
      {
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

  inputChange = (value, type) => {
    if (type === "order") {
      if (!orderRe.test(value)) return;
    } else if (type === "scatter_size") {
      if (!scatterRe.test(value)) return;
    } else if (type === "line_width") {
      if (!lineRe.test(value)) return;
    } else if (type === "x_title_gap") {
      if (!(numberRe.test(value) && value <= 150)) return;
    } else if (type === "y_title_gap") {
      if (!(numberRe.test(value) && value <= 55)) return;
    }
    this.setState(
      {
        [type]: value
      },
      () => {
        timerSelect = setTimeout(() => {
          this.updateFn();
          this.surfaceChart();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
  };

  inputBlur = (value, type) => {
    if (!this.state[type]) {
      this.setState(
        {
          [type]: blurObj[type]
        },
        () => {
          timerSelect = setTimeout(() => {
            this.updateFn();
            this.surfaceChart();
            clearTimeout(timerSelect);
          }, 500);
        }
      );
    }
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-scatter-color",
          "chartSet",
          "scatter_color"
        );
        this.bindColpickMethods(
          "#chartSet-line-color",
          "chartSet",
          "line_color"
        );
      });
    }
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
          "x_title_color"
        );
        this.bindColpickMethods(
          "#xAxisSet-label-color",
          "xAxisSet",
          "x_label_color"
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
          "#yAxisSet-label-color",
          "yAxisSet",
          "y_label_color"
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
      "非线性回归图",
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
    return {
      ...other
    };
  };

  // 绘图方法
  surfaceChart = () => {
    const {
      plot_data,

      method,
      equation,
      order,
      scatter_size,
      scatter_symbol,
      scatter_color,
      line_width,
      line_style,
      line_color,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_title,
      x_title_font,
      x_title_size,
      x_title_color,
      x_label_font,
      x_label_size,
      x_label_color,
      x_label_rotate,
      x_title_gap,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color,
      y_label_font,
      y_label_size,
      y_label_color,
      y_title_gap
    } = this.state;
    if (!plot_data.length) return;

    let container = document.querySelector("#pci-img-surface");
    this.myEcharts = echarts5.init(container, null, { renderer: "svg" });
    echarts5.registerTransform(ecStat.transform.regression);
    this.myEcharts.clear();
    let options = {
      dataset: [
        {
          source: plot_data
        },
        {
          transform: {
            type: "ecStat:regression",
            config: { method: method, order: Number(order) }
          }
        }
      ],
      backgroundColor: "#fff",
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "cross"
        }
      },
      title: {
        text: main_title,
        left: "center",
        top: 16,
        // padding: [30, 0, 0, 0],
        textStyle: {
          color: main_title_color,
          fontFamily: main_title_font,
          fontSize: main_title_size
        }
      },
      xAxis: {
        name: x_title,
        nameGap: x_title_gap,
        nameLocation: "center",
        nameTextStyle: {
          color: x_title_color,
          fontSize: x_title_size,
          fontFamily: x_title_font
        },
        axisLabel: {
          color: x_label_color,
          fontSize: x_label_size,
          rotate: x_label_rotate,
          fontFamily: x_label_font
        },
        splitLine: {
          show: false
        }
      },
      yAxis: {
        name: y_title,
        nameGap: y_title_gap,
        nameLocation: "center",
        nameTextStyle: {
          color: y_title_color,
          fontSize: y_title_size,
          fontFamily: y_title_font
        },
        axisLabel: {
          color: y_label_color,
          fontSize: y_label_size,
          fontFamily: y_label_font
        },
        splitLine: { show: false }
      },
      grid: {
        left: "15%",
        right: "15%"
      },
      series: [
        {
          name: "scatter",
          type: "scatter",
          symbolSize: Number(scatter_size),
          symbol: scatter_symbol,
          itemStyle: {
            color: scatter_color
          },
          zlevel: 1
        },
        {
          name: "line",
          type: "line",
          smooth: false,
          datasetIndex: 1,
          symbolSize: 0,
          symbol: "circle",
          lineStyle: {
            width: Number(line_width),
            color: line_color,
            type: line_style
          },
          label: { show: equation, fontSize: 16 },
          labelLayout: { dx: -20 },
          encode: { label: 2, tooltip: 1 }
        }
      ]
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

      method,
      equation,
      order,

      scatter_size,
      scatter_symbol,
      scatter_color,

      line_width,
      line_style,
      line_color,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_title,
      x_title_gap,
      x_title_font,
      x_title_size,
      x_title_color,
      x_label_font,
      x_label_size,
      x_label_color,
      x_label_rotate,

      y_title,
      y_title_gap,
      y_title_font,
      y_title_size,
      y_title_color,
      y_label_font,
      y_label_size,
      y_label_color
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <ZoomOutComponent zoomOut={zoomIn} zoomOutFn={this.zoomInFn} />
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="非线性回归图"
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
                  {/* <RadioWordwrap
                    value={method}
                    labelName="回归方法"
                    radioArr={methodArr}
                    radioStyle={{
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 41
                    }}
                    radioGroupSubStyle={{
                      marginBottom: 10
                    }}
                    radioChange={value => this.selectChange(value, "method")}
                  /> */}
                  <SelectComponent
                    labelName="回归方法"
                    value={method}
                    selectArr={methodArr}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 20
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      paddingLeft: 25
                    }}
                    selectChange={value => this.selectChange(value, "method")}
                  />
                  <InputAddonComponent
                    inputValue={order}
                    labelName="回归阶数"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 25,
                      marginRight: 35
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      display: method === "polynomial" ? "flex" : "none",
                      marginTop: 25
                    }}
                    disabled={method === "polynomial" ? false : true}
                    onBlur={e => this.inputBlur(e.target.value, "order")}
                    onChange={e => this.inputChange(e.target.value, "order")}
                    placeholder="默认值为1，区间为[1-60]"
                  />
                  <SingleCheckbox
                    labelName="回归方程"
                    checkedName="显示"
                    checked={equation}
                    labelNameStyle={{
                      marginRight: 20
                    }}
                    singleBoxStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "equation")
                    }
                  />
                  <div
                    style={{
                      marginLeft: 25,
                      marginTop: 25,
                      fontSize: 14,
                      fontWeight: "bold",
                      fontFamily: "PingFang",
                      color: "rgba(0, 0, 0, 0.6)"
                    }}
                  >
                    散点设置
                  </div>
                  <InputAddonComponent
                    inputValue={scatter_size}
                    labelName="大小"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 35,
                      marginRight: 35
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    onBlur={e => this.inputBlur(e.target.value, "scatter_size")}
                    onChange={e =>
                      this.inputChange(e.target.value, "scatter_size")
                    }
                    placeholder="默认值为10，区间为[0-20]"
                  />
                  <SelectComponent
                    labelName="散点形状"
                    value={scatter_symbol}
                    selectArr={scatterSymbolArr}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      paddingLeft: 35,
                      marginTop: 25
                    }}
                    selectChange={value =>
                      this.selectChange(value, "scatter_symbol")
                    }
                  />
                  <CustomColorComponent
                    colorBg={scatter_color}
                    labelName="颜色"
                    colorClass="chartSet-scatter-color"
                    customColorStyle={{
                      paddingLeft: 35
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />

                  <div
                    style={{
                      marginLeft: 25,
                      marginTop: 25,
                      fontSize: 14,
                      fontWeight: "bold",
                      fontFamily: "PingFang",
                      color: "rgba(0, 0, 0, 0.6)"
                    }}
                  >
                    线条设置
                  </div>
                  <InputAddonComponent
                    inputValue={line_width}
                    labelName="粗细"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 35,
                      marginRight: 35
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    onBlur={e => this.inputBlur(e.target.value, "line_width")}
                    onChange={e =>
                      this.inputChange(e.target.value, "line_width")
                    }
                    placeholder="默认值为1，区间为[1-10]"
                  />
                  <SelectComponent
                    labelName="样式"
                    value={line_style}
                    selectArr={lineStyleArr}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginLeft: 5,
                      marginRight: 9
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      marginTop: 25
                    }}
                    selectChange={value =>
                      this.selectChange(value, "line_style")
                    }
                  />
                  <CustomColorComponent
                    colorBg={line_color}
                    labelName="颜色"
                    colorClass="chartSet-line-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 9
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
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
                    inputValue={x_title}
                    colorBg={x_title_color}
                    sizeValue={x_title_size}
                    familyArr={familyStaticArr}
                    familyValue={x_title_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="xAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "x_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_title_size" : "x_title_font";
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
                  <InputAddonComponent
                    inputValue={x_title_gap}
                    labelName="轴间距"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 25,
                      marginRight: 35
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    onBlur={e => this.inputBlur(e.target.value, "x_title_gap")}
                    onChange={e =>
                      this.inputChange(e.target.value, "x_title_gap")
                    }
                    placeholder="默认值为35，区间为[0-55]"
                  />
                  <ThemeSetRotateComponent
                    rotateArr={rotateArr}
                    colorBg={x_label_color}
                    sizeValue={x_label_size}
                    familyValue={x_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    rotateValue={x_label_rotate}
                    colorClass="xAxisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_label_size"
                          : type === "rotate"
                          ? "x_label_rotate"
                          : "x_label_font";
                      this.selectChange(value, font, "xAxisSet");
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
                  <InputAddonComponent
                    inputValue={y_title_gap}
                    labelName="轴间距"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 25,
                      marginRight: 35
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    onBlur={e => this.inputBlur(e.target.value, "y_title_gap")}
                    onChange={e =>
                      this.inputChange(e.target.value, "y_title_gap")
                    }
                    placeholder="默认值为70，区间为[0-150]"
                  />
                  <ThemeSetRotateComponent
                    colorBg={y_label_color}
                    sizeValue={y_label_size}
                    familyValue={y_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    rotateHide={true}
                    colorClass="yAxisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "y_label_size"
                          : type === "rotate"
                          ? "y_label_rotate"
                          : "y_label_font";
                      this.selectChange(value, font, "yAxisSet");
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
