import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import $ from "jquery";
import Zmage from "react-zmage";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont, IconFontSymbol } from "./../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  discreteColors_first,
  discreteColors_second
} from "../../utils/colorSet";
import {
  storageFn,
  columnsData,
  familyStaticArr,
  fontSizeStaticArr
} from "../../utils/utils";
import {
  TableModal,
  NodeSizeInput,
  SelectComponent,
  TooltipComponent,
  ThemeSetComponent,
  CloudTitleComponent,
  CustomColorComponent,
  SelectInputComponent,
  TableSubmitComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  PureFileUploadComponent,
  DiscreteGradientComponent,
  MultiCheckedIconComponent
} from "../common/plotCommon/PlotComponent";
import {
  SlideSwitch,
  RadioWordwrap,
  InputAddonComponent,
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
const vSize = /^([0-9]|10)?$/;
const bSize = /^([0-9]|(1[0-9]?)|20)?$/;
const offsetRe = /^(([0-1](\.?|\.[0-9]?))|2)?$/;
const opacityRe = /^((0(\.?|\.[0-9]?))|1)?$/;
const pointRe = /^(([0-4](\.?|\.[0-9]?))|5)?$/;

const familyArr = ["sans", "serif", "mono"];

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

const outlierShape = [
  {
    name: "不显示",
    value: false
  },
  {
    name: "显示",
    value: true
  }
];
const legendArr = [
  {
    name: "上",
    value: "top"
  },
  {
    name: "下",
    value: "bottom"
  },
  {
    name: "右",
    value: "right"
  }
];

const symbolArr = [
  {
    name: (
      <IconFont
        icon="icon-round_shape"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: 1
  },
  {
    name: (
      <IconFont
        icon="icon-square1"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: 2
  },
  {
    name: (
      <IconFont
        icon="icon-triangle3"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: 3
  },
  {
    name: (
      <IconFont
        icon="icon-Wireframe_square"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: 4
  },
  {
    name: (
      <IconFont
        icon="icon-wireframe_circle"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: 5
  },
  {
    name: (
      <IconFont
        icon="icon-Wireframe_triangle"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: 6
  },
  {
    name: (
      <IconFont
        icon="icon-plus"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: 7
  },
  {
    name: (
      <IconFont
        icon="icon-multiplication_sign"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: 8
  },
  {
    name: (
      <IconFont
        icon="icon-asterisk"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: 9
  }
];

const ggTheme = [
  "theme_grid",
  "theme_calc",
  "theme_classic",
  "theme_excel",
  "theme_few",
  "theme_gdocs",
  "theme_gray",
  "theme_minimal",
  "theme_pander",
  "theme_solarized",
  "theme_stata",
  "theme_void"
];

const rotateArr = [0, 30, 45, 60, 90, 270];

const bpColor = {
  first_color: "AAAS",
  seventh_color: "NPG",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  second_color: "Lancet",
  eighth_color: "BrBG",
  ninth_color: "PiYG",
  tenth_color: "RdBu",
  eleventh_color: "bl2rd",
  twelfth_color: "gnbu",
  thirteenth_color: "Gwr",
  fourteenth_color: "matlablike",
  fifteenth_color: "Bwr"
};

export default class CloudRain extends Component {
  state = {
    tab: 0,
    error: "",
    updateState: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    tableVisible: false,
    uploadState: false,
    isFontweight: false,
    violinChecked: false,
    pointChecked: false,
    boxplotChecked: false,
    submitTxt: "提交绘图",
    updateTxt: "更新绘图",

    columns: [],
    dataSource: [],
    plotImg: "",
    downloadUrl: {},

    color_name: "seventh_color",
    type: "A",

    iconArr: [
      {
        type: "A",
        checked: true,
        title: "云雨箱线图",
        icon: "icon-g_cloud_rain_box",
        iconActive: "icon-cloud_rain_box"
      },
      {
        type: "B",
        checked: false,
        title: "云箱线图",
        icon: "icon-g_cloud_box",
        iconActive: "icon-cloud_box1"
      },
      {
        type: "C",
        title: "云雨图",
        checked: false,
        icon: "icon-g_yunyu",
        iconActive: "icon-yunyu"
      }
    ],
    direction: "h",
    dirArr: [
      {
        name: "水平",
        value: "h"
      },
      {
        name: "垂直",
        value: "v"
      }
    ],
    gg_theme: "theme_grid",
    violin_nudge_x: 1.5,
    violin_alpha: 0.7,
    point_width: 10,
    point_size: 2,
    point_shape: 1,
    point_alpha: 0.6,
    boxplot_nudge_x: 0.2,
    boxplot_alpha: 0.4,
    boxplot_width: 20,
    boxplot_colour: "#000000",
    outlier_shape: false,

    main_title: "",
    main_title_font: "sans",
    main_title_size: 16,
    main_title_color: "#000000",

    x_title: "Variable",
    x_title_font: "sans",
    x_title_size: 14,
    x_title_color: "#000000",
    x_label_font: "sans",
    x_label_size: 12,
    x_label_color: "#000000",
    x_label_rotation: 0,

    y_title: "Value",
    y_title_font: "sans",
    y_title_size: 14,
    y_title_color: "#000000",
    y_label_font: "sans",
    y_label_size: 12,
    y_label_color: "#000000",
    y_label_rotation: 0,

    legend_title: "Variable",
    legend_title_font: "sans",
    legend_title_size: 14,
    legend_title_color: "#000000",
    legend_label_font: "sans",
    legend_label_size: 12,
    legend_label_color: "#000000",
    legend_pos: "right"
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("cloudRain")) {
      this.setState({
        loading: false,
        ...JSON.parse(sessionStorage.getItem("cloudRain"))
      });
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
    sessionStorage.removeItem("cloudRain");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.cloudrain_sample)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              downloadUrl: {
                ...data.sample_data
              },
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path,
              plotImg:
                data.sample_data.png.preview + "?random=" + new Date().getTime()
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.data.data_path;
          this.setState(obj);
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
    handleFetchPostJson(api.cloudrain_preview, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              tab: 1,
              project_id: id,
              updateState: 2,
              submitState: 2,
              downloadUrl: {
                ...data.plot_data
              },
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path,
              plotImg:
                data.plot_data.png.preview + "?random=" + new Date().getTime()
            },
            () => {
              sessionStorage.setItem("cloudRain", JSON.stringify(this.state));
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
    let params = this.saveArg();
    const { submitState, plot_file_path, loading } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState || loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }
    this.setState({
      loading: true,
      submitState: 1,
      submitTxt: "绘图中..."
    });

    handleFetchPostJson(api.cloudrain, {
      data_file: plot_file_path,
      plot_param: params
    })
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            tab: 1,
            updateState: 2,
            downloadUrl: {
              ...data.plot_data
            },
            project_id: data.project_id,
            plotImg:
              data.plot_data.png.preview + "?random=" + new Date().getTime()
          };
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            loading: false,
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("cloudRain", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        message.error("提交失败！");
        this.setState({
          submitState: 0,
          loading: false
        });
      });
  };

  // 更新
  updateFn = () => {
    const { project_id, loading } = this.state;
    if (!project_id || loading) return;
    let params = this.saveArg();
    this.setState({
      loading: true,
      updateState: 1,
      updateTxt: "更新中..."
    });
    handleFetchPut(api.cloudrain, {
      project_id: project_id,
      plot_param: params
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState({
            downloadUrl: {
              ...data.plot_data
            },
            plotImg:
              data.plot_data.png.preview + "?random=" + new Date().getTime()
          });
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false,
            updateState: 2,
            updateTxt: "更新绘图"
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("cloudRain", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        this.setState({
          loading: false
        });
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
    this.setState({
      [name]: value
    });
  };

  // 图标类型
  selectChartChange = (bool, index) => {
    let { iconArr } = this.state;
    iconArr.forEach(item => {
      item.checked = false;
    });
    iconArr[index].checked = true;
    this.setState({
      iconArr,
      type: iconArr[index].type
    });
  };

  inputChange = (value, name) => {
    if (name === "violin_nudge_x" || name === "boxplot_nudge_x") {
      if (!offsetRe.test(value)) return;
    } else if (name === "point_size") {
      if (!pointRe.test(value)) return;
    } else if (name === "point_width") {
      if (!vSize.test(value)) return;
    } else if (name === "boxplot_width") {
      if (!bSize.test(value)) return;
    } else if (
      name === "violin_alpha" ||
      name === "point_alpha" ||
      name === "boxplot_alpha"
    ) {
      if (!opacityRe.test(value)) return;
    }
    this.setState({
      [name]: value
    });
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-boxplot-color",
          "chartSet",
          "boxplot_colour"
        );
      });
    }
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#themeSet-title-color",
          "chartSet",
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
          "#xAxisSet-text-color",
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
          "#yAxisSet-text-color",
          "yAxisSet",
          "y_label_color"
        );
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#legendSet-text-color",
          "chartSet",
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
      onSubmit: (hsb, hex, rgb, el) => {
        if (this.state.loading) {
          message.warning("正在加载中，请稍后再试！");
          return;
        }
        this.setState({
          [name]: "#" + hex
        });
        $(el).colpickHide();
      }
    });
  };

  // 下载
  downloadButton = type => {
    let { downloadUrl } = this.state;
    if (!downloadUrl[type]) {
      message.warning("暂无数据！");
      return;
    }
    location.href = downloadUrl[type].down_url;
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      dirArr,
      iconArr,
      loading,
      columns,
      plotImg,
      plot_data,
      cloudFile,
      updateTxt,
      submitTxt,
      project_id,
      dataSource,
      submitState,
      updateState,
      tableVisible,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,
      downloadUrl,
      violinChecked,
      pointChecked,
      boxplotChecked,

      ...other
    } = this.state;
    return {
      ...other,
      color_name: bpColor[other.color_name],
      violin_nudge_x: Number(other.violin_nudge_x),
      violin_alpha: Number(other.violin_alpha),
      point_width: Number(other.point_width),
      point_size: Number(other.point_size),
      point_alpha: Number(other.point_alpha),
      boxplot_nudge_x: Number(other.boxplot_nudge_x),
      boxplot_alpha: Number(other.boxplot_alpha),
      boxplot_width: Number(other.boxplot_width)
    };
  };

  render() {
    const {
      tab,
      error,
      loading,
      submitTxt,
      updateTxt,
      sample_path,
      uploadState,
      updateState,
      submitState,
      tableVisible,
      isFontweight,
      violinChecked,
      pointChecked,
      boxplotChecked,
      plot_file_path,

      plotImg,
      columns,
      dataSource,

      color_name,
      iconArr,
      dirArr,
      direction,
      type,
      gg_theme,
      violin_nudge_x,
      violin_alpha,
      point_width,
      point_size,
      point_shape,
      point_alpha,
      boxplot_nudge_x,
      boxplot_alpha,
      boxplot_width,
      boxplot_colour,
      outlier_shape,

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
      x_label_rotation,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color,
      y_label_font,
      y_label_size,
      y_label_color,
      y_label_rotation,

      legend_title,
      legend_title_font,
      legend_title_size,
      legend_title_color,
      legend_label_font,
      legend_label_size,
      legend_label_color,
      legend_pos
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="云雨图"
              helpTitle="查看帮助"
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  position: "absolute",
                  top: 20,
                  right: 9,
                  zIndex: 1,
                  display: plotImg.indexOf(".gif") === -1 ? "block" : "none"
                }}
                downloadArr={downloadArr}
                downloadButton={this.downloadButton}
              />
              <div
                id="pc-img-box-diagram"
                className="pc-img-box-diagram"
                style={{
                  position: "absolute",
                  top: 52,
                  width: "100%",
                  // minHeight: 480,
                  height: "calc(100% - 60px)",
                  overflow: "auto",
                  textAlign: "center"
                }}
              >
                <Spin
                  tip="正在加载中..."
                  spinning={loading}
                  wrapperClassName="error-barplot-spin"
                >
                  <Zmage
                    src={plotImg}
                    style={{
                      width: "70%"
                    }}
                    className="pci-box-diagram-zmage"
                  />
                </Spin>
              </div>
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
            <TableModal
              title="示例数据"
              modalStyle={{
                marginBottom: 15
              }}
              visible={tableVisible}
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
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  {/* <DiscreteGradientComponent
                    labelName="图表颜色"
                    selectValue={color_name}
                    discreteArr={[
                      ...discreteColors_second.filter(
                        (item, index) =>
                          item.name !== "Paired" || item.name !== "Accent"
                      ),
                      ...discreteColors_first
                    ]}
                    selectChange={value =>
                      this.selectChange(value, "color_name", "chartSet")
                    }
                    selectStyle={{
                      width: 230
                    }}
                  /> */}
                  <SelectIconColumnStyle
                    value={color_name}
                    labelName="图表颜色"
                    colorBool={true}
                    selectChartChange={value =>
                      this.selectChange(value, "color_name")
                    }
                    selectBoxStyle={{
                      paddingLeft: 25
                    }}
                    selectStyle={{
                      width: 230
                    }}
                  />

                  <MultiCheckedIconComponent
                    labelName="图表类型"
                    iconArr={iconArr}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    multiCheckedIconStyle={{
                      paddingLeft: 25,
                      marginTop: 25,
                      marginBottom: 25
                    }}
                    multiChange={this.selectChartChange}
                  />

                  <RadioWordwrap
                    value={direction}
                    labelName="图表方向"
                    radioArr={dirArr}
                    radioStyle={{
                      paddingLeft: 25,
                      marginTop: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    radioChange={value => this.selectChange(value, "direction")}
                  />

                  <SelectComponent
                    labelName="主题样式"
                    value={gg_theme}
                    selectArr={ggTheme}
                    selectBox={{
                      paddingLeft: 25
                    }}
                    selectStyle={{
                      width: 230,
                      height: 32
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    selectChange={value => this.selectChange(value, "gg_theme")}
                  />

                  <SlideSwitch
                    labelName="云朵设置"
                    checked={violinChecked}
                    switchContainer={{
                      paddingLeft: 25,
                      marginTop: 25,
                      justifyContent: "inherit"
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    switchChange={value =>
                      this.selectChange(value, "violinChecked")
                    }
                  />
                  <div className={`${violinChecked ? "" : " hide"}`}>
                    <InputAddonComponent
                      labelName="偏移量"
                      value={violin_nudge_x}
                      inputAddonStyle={{
                        paddingLeft: 35,
                        marginTop: 25,
                        marginBottom: 25
                      }}
                      inputStyle={{
                        width: 230
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86
                      }}
                      placeholder="取值范围[0,2]，保留1位小数"
                      onChange={e =>
                        this.inputChange(e.target.value, "violin_nudge_x")
                      }
                    />
                    <NodeSizeInput
                      endMax={1}
                      step={0.01}
                      sliderMax={1}
                      labelName="透明度"
                      sliderValue={Number(violin_alpha)}
                      sliderChange={value =>
                        this.selectChange(value, "violin_alpha", "slider")
                      }
                      inputValue={violin_alpha.toString()}
                      inputChange={e =>
                        this.inputChange(
                          e.target.value,
                          "violin_alpha",
                          "input"
                        )
                      }
                      radioStyle={{
                        display: "none"
                      }}
                      iconStyle={{
                        display: "none"
                      }}
                      nodeSizeStyle={{
                        marginTop: 25,
                        paddingLeft: 35
                      }}
                      nodeSizeWrap={{
                        marginTop: -7
                      }}
                      labelNameStyle={{
                        marginRight: 9
                      }}
                      inputStyle={{ width: 62 }}
                    />
                  </div>

                  <div className={`${type === "B" ? " hide" : ""}`}>
                    <SlideSwitch
                      labelName="雨点设置"
                      checked={pointChecked}
                      switchContainer={{
                        paddingLeft: 25,
                        marginTop: 25,
                        justifyContent: "inherit"
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 20
                      }}
                      switchChange={value =>
                        this.selectChange(value, "pointChecked")
                      }
                    />

                    <div className={`${pointChecked ? "" : " hide"}`}>
                      <InputAddonComponent
                        labelName="图形大小"
                        value={point_width}
                        placeholder="取值范围[0,10]，默认值10"
                        inputAddonStyle={{
                          paddingLeft: 35,
                          marginTop: 25,
                          marginBottom: 25
                        }}
                        inputStyle={{
                          width: 230
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86
                        }}
                        onChange={e =>
                          this.inputChange(e.target.value, "point_width")
                        }
                      />
                      <SelectInputComponent
                        selectValue={point_shape}
                        inputValue={point_size}
                        labelName="形状大小"
                        placeholder="取值范围[0,5]"
                        selectArr={symbolArr}
                        selectInputBox={{
                          paddingLeft: 35
                        }}
                        labelNameStyle={{
                          marginRight: 11
                        }}
                        selectStyle={{
                          width: 80
                        }}
                        inputStyle={{
                          width: 135
                        }}
                        selectChange={value =>
                          this.selectChange(value, "point_shape")
                        }
                        inputChange={e =>
                          this.inputChange(e.target.value, "point_size")
                        }
                      />
                      <NodeSizeInput
                        endMax={1}
                        step={0.01}
                        sliderMax={1}
                        labelName="透明度"
                        sliderValue={Number(point_alpha)}
                        sliderChange={value =>
                          this.selectChange(value, "point_alpha", "slider")
                        }
                        inputValue={point_alpha.toString()}
                        inputChange={e =>
                          this.inputChange(
                            e.target.value,
                            "point_alpha",
                            "input"
                          )
                        }
                        radioStyle={{
                          display: "none"
                        }}
                        iconStyle={{
                          display: "none"
                        }}
                        nodeSizeStyle={{
                          marginTop: 25,
                          paddingLeft: 35
                        }}
                        nodeSizeWrap={{
                          marginTop: -7
                        }}
                        labelNameStyle={{
                          marginRight: 9
                        }}
                        inputStyle={{ width: 62 }}
                      />
                    </div>
                  </div>
                  <div className={`${type === "C" ? " hide" : ""}`}>
                    <SlideSwitch
                      labelName="箱线图设置"
                      checked={boxplotChecked}
                      switchContainer={{
                        paddingLeft: 25,
                        marginTop: 25,
                        justifyContent: "inherit"
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 20
                      }}
                      switchChange={value =>
                        this.selectChange(value, "boxplotChecked")
                      }
                    />
                    <div className={`${boxplotChecked ? "" : " hide"}`}>
                      <InputAddonComponent
                        value={boxplot_nudge_x}
                        labelName="偏移量"
                        placeholder="取值范围[0,2]，保留1位小数"
                        inputAddonStyle={{
                          paddingLeft: 35,
                          marginTop: 25,
                          marginBottom: 25
                        }}
                        inputStyle={{
                          width: 230
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86
                        }}
                        onChange={e =>
                          this.inputChange(e.target.value, "boxplot_nudge_x")
                        }
                      />

                      <NodeSizeInput
                        endMax={1}
                        step={0.01}
                        sliderMax={1}
                        labelName="透明度"
                        sliderValue={Number(boxplot_alpha)}
                        sliderChange={value =>
                          this.selectChange(value, "boxplot_alpha", "slider")
                        }
                        inputValue={boxplot_alpha.toString()}
                        inputChange={e =>
                          this.inputChange(
                            e.target.value,
                            "boxplot_alpha",
                            "input"
                          )
                        }
                        radioStyle={{
                          display: "none"
                        }}
                        iconStyle={{
                          display: "none"
                        }}
                        nodeSizeStyle={{
                          marginTop: 25,
                          paddingLeft: 35
                        }}
                        nodeSizeWrap={{
                          marginTop: -7
                        }}
                        labelNameStyle={{
                          marginRight: 9
                        }}
                        inputStyle={{ width: 62 }}
                      />
                      <InputAddonComponent
                        value={boxplot_width}
                        labelName="图形大小"
                        placeholder="取值范围[0,20]，默认值20"
                        inputAddonStyle={{
                          paddingLeft: 35,
                          marginTop: 25,
                          marginBottom: 25
                        }}
                        inputStyle={{
                          width: 230
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86
                        }}
                        onChange={e =>
                          this.inputChange(e.target.value, "boxplot_width")
                        }
                      />
                      <CustomColorComponent
                        colorBg={boxplot_colour}
                        labelName="颜色"
                        colorClass="chartSet-boxplot-color"
                        customColorStyle={{
                          marginTop: 25,
                          paddingLeft: 35
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 10
                        }}
                        customTemplatStyle={{
                          width: 230,
                          background: "#fff"
                        }}
                      />
                      <RadioWordwrap
                        labelName="异常值"
                        value={outlier_shape}
                        radioArr={outlierShape}
                        radioStyle={{
                          paddingLeft: 35,
                          marginTop: 25,
                          marginBottom: 25
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 11
                        }}
                        radioChange={value =>
                          this.selectChange(value, "outlier_shape")
                        }
                      />
                    </div>
                  </div>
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
                    familyArr={familyArr}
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
                      width: 155
                    }}
                    inputStyle={{
                      width: 230
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 230,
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
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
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
                      width: 155
                    }}
                    inputStyle={{
                      width: 230
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 230,
                      background: "#fff"
                    }}
                  />
                  <ThemeSetRotateComponent
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
                    colorBg={x_label_color}
                    sizeValue={x_label_size}
                    familyValue={x_label_font}
                    rotateValue={x_label_rotation}
                    rotateArr={rotateArr}
                    colorClass="xAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_label_size"
                          : type === "family"
                          ? "x_label_font"
                          : "x_label_rotation";
                      this.selectChange(value, font, "xAxisSet");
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
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                    rotateBox={{
                      paddingLeft: 10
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
                    familyArr={familyArr}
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
                      width: 155
                    }}
                    inputStyle={{
                      width: 230
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 230,
                      background: "#fff"
                    }}
                  />
                  <ThemeSetRotateComponent
                    colorBg={y_label_color}
                    sizeValue={y_label_size}
                    familyValue={y_label_font}
                    rotateValue={y_label_rotation}
                    rotateArr={rotateArr}
                    colorClass="yAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "y_label_size"
                          : type === "family"
                          ? "y_label_font"
                          : "y_label_rotation";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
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
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                    rotateBox={{
                      paddingLeft: 10
                    }}
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    colorHide={false}
                    colorBg={legend_title_color}
                    inputValue={legend_title}
                    sizeValue={legend_title_size}
                    familyValue={legend_title_font}
                    inputChange={e =>
                      this.selectChange(e.target.value, "legend_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_title_size"
                          : "legend_title_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
                    colorWrapStyle={{
                      display: "none"
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230,
                      background: "#fff"
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorHide={false}
                    colorBg={legend_label_color}
                    sizeValue={legend_label_size}
                    familyValue={legend_label_font}
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_label_size"
                          : "legend_label_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    colorClass="legendSet-text-color"
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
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
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                  />
                  <div
                    style={{
                      marginLeft: 25,
                      marginTop: 25,
                      fontSize: 14,
                      fontFamily: "PingFang",
                      color: "rgba(0, 0, 0, 0.6)"
                    }}
                  >
                    图例位置
                  </div>
                  <RadioWordwrap
                    value={legend_pos}
                    labelName="方向"
                    radioArr={legendArr}
                    radioStyle={{
                      paddingLeft: 35,
                      marginTop: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value =>
                      this.selectChange(value, "legend_pos")
                    }
                  />
                </Panel>
              </Collapse>
            </AdjustmentContainer>
            {tab === 1 && (
              <UpdateComponent
                updateImg={this.updateFn}
                updateState={updateState}
                updateTxt={updateTxt}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}
