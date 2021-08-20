import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import $ from "jquery";
import Zmage from "react-zmage";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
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
const sizeRe = /^(([0-1](\.?|\.[0-9]?))|2)?$/;
const opacityRe = /^((0(\.|(\.\d{0,1})?))|1)?$/;
const middleSizeRe = /^(([0-4](\.?|\.[0-9]?))|5)?$/;

const violinArr = ["A", "B", "D"];
const boxplotArr = ["A", "C", "E"];
const pointArr = ["B", "C", "F"];

const fontFamilyArr = ["sans", "serif", "mono"];

const rotateArr = [0, 30, 45, 60, 90, 270];

const directionArr = [
  {
    name: "水平",
    value: "h"
  },
  {
    name: "垂直",
    value: "v"
  }
];

const fillMode = [
  {
    name: "彩色",
    value: "color"
  },
  {
    name: "单色",
    value: "trans"
  }
];
const pointFill = [
  {
    name: "彩色",
    value: "color"
  },
  {
    name: "单色",
    value: "grey"
  }
];
const violinTrim = [
  {
    name: "是",
    value: true
  },
  {
    name: "否",
    value: false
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

const colorValue = {
  AAAS: "first_color",
  NPG: "seventh_color",
  NEJM: "third_color",
  JAMA: "fourth_color",
  report: "fifth_color",
  DEF: "sixth_color",
  Lancet: "second_color",
  BrBG: "eighth_color",
  PiYG: "ninth_color",
  RdBu: "tenth_color",
  bl2rd: "eleventh_color",
  gnbu: "twelfth_color",
  Gwr: "thirteenth_color",
  matlablike: "fourteenth_color",
  Bwr: "fifteenth_color"
};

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

const blurObj = {
  violin_alpha: 0.5,
  violin_adjust: 0.8,
  boxplot_alpha: 0.5,
  boxplot_width: 15,
  point_width: 10,
  point_size: 2,
  point_alpha: 0.5
};

export default class HighBoxplot extends Component {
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
    submitTxt: "提交绘图",
    updateTxt: "更新绘图",

    columns: [],
    dataSource: [],
    plotImg: "",
    downloadUrl: {},

    color_name: "NPG",
    type: "A",
    direction: "v",
    gg_theme: "theme_grid",

    violinChecked: false,
    boxplotChecked: false,
    pointChecked: false,

    violin_fill: "color",
    violin_alpha: 0.5,
    violin_trim: true,
    violin_adjust: 0.8,

    boxplot_fill: "color",
    boxplot_alpha: 0.5,
    boxplot_colour: "#000000",
    boxplot_width: 15,
    outlier_shape: false,

    point_fill: "color",
    point_width: 10,
    point_shape: 1,
    point_size: 2,
    point_alpha: 0.5,

    main_title: "Main Title",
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
    legend_pos: "right",

    chartType: [
      {
        type: "A",
        checked: true,
        title: "小提琴箱线图",
        icon: "icon-g_Violin_box_line",
        iconActive: "icon-Violin_box_line"
      },
      {
        type: "B",
        checked: false,
        title: "小提琴散点图",
        icon: "icon-g_Violin_Scatter",
        iconActive: "icon-Violin_Scatter"
      },
      {
        type: "C",
        title: "箱线散点图",
        checked: false,
        icon: "icon-g_box_line_scatter",
        iconActive: "icon-Box_line_scatter"
      },
      {
        type: "D",
        title: "小提琴图",
        checked: false,
        icon: "icon-g_violin",
        iconActive: "icon-violin"
      },
      {
        type: "E",
        title: "箱线图",
        checked: false,
        icon: "icon-g_Box_line",
        iconActive: "icon-Box_line"
      },
      {
        type: "F",
        title: "散点图",
        checked: false,
        icon: "icon-g_scatter1",
        iconActive: "icon-Scatter"
      }
    ],
    ggTheme: [
      {
        checked: true,
        type: "theme_grid",
        title: "全网格边框",
        icon: "icon-g_Network_border",
        iconActive: "icon-Network_border"
      },
      {
        checked: false,
        type: "theme_few",
        title: "全边框无网格",
        icon: "icon-g_full_border",
        iconActive: "icon-full_border"
      },
      {
        checked: false,
        title: "左下边框",
        type: "theme_classic",
        icon: "icon-g_left_border",
        iconActive: "icon-left_border"
      },
      {
        checked: false,
        title: "全网格下边框",
        type: "theme_gdocs",
        icon: "icon-g_bottom_border",
        iconActive: "icon-a-bottomborder"
      },
      {
        checked: false,
        title: "全网格无边框",
        type: "theme_minimal",
        icon: "icon-g_rimless",
        iconActive: "icon-Rimless"
      },
      {
        checked: false,
        title: "背景网格",
        type: "theme_gray",
        icon: "icon-g_bg_network",
        iconActive: "icon-bg_network"
      }
    ]
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("MatchstickPlot")) {
      this.setState({
        loading: false,
        ...JSON.parse(sessionStorage.getItem("MatchstickPlot"))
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
    sessionStorage.removeItem("MatchstickPlot");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.highbox_sample)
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
          const markGroupOrigin = this.markGroupFn(data.show_data);
          stateObj = {
            submitState: 0,
            markGroupOrigin,
            uploadState: true,
            markGroupState: true,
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
        const markGroupOrigin = this.markGroupFn(data.show_data);
        this.setState(
          {
            submitState: 0,
            markGroupOrigin,
            uploadState: true,
            isFontweight: true,
            markGroupState: true,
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
    let { chartType, ggTheme } = this.state;
    handleFetchPostJson(api.highbox_preview, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          ggTheme.forEach(item => {
            item.checked =
              item.type === data.param_data.gg_theme ? true : false;
          });
          chartType.forEach(item => {
            item.checked = item.type === data.param_data.type ? true : false;
          });
          const dataObj = columnsData(data.data_file);
          const markGroup = this.markGroupFn(data.data_file.show_data);
          this.setState(
            {
              tab: 1,
              ggTheme,
              chartType,
              markGroup,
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
              sessionStorage.setItem(
                "MatchstickPlot",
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
    const { loading, submitState, plot_file_path } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState || loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    } else if (this.paramsCondition()) {
      return;
    }

    this.setState({
      loading: true,
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.highbox, {
      data_file: plot_file_path,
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
            updateState: 2,
            downloadUrl: {
              ...data.plot_data
            },
            markGroupState: false,
            project_id: data.project_id,
            plotImg:
              data.plot_data.png.preview + "?random=" + new Date().getTime()
          };
          message.success("绘图成功！");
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
              sessionStorage.setItem(
                "MatchstickPlot",
                JSON.stringify(this.state)
              );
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
    if (!project_id || loading || this.paramsCondition()) return;
    this.setState({
      loading: true,
      updateState: 1,
      updateTxt: "更新中..."
    });
    handleFetchPut(api.highbox, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg()
      }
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
          message.success("更新成功！");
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
              sessionStorage.setItem(
                "MatchstickPlot",
                JSON.stringify(this.state)
              );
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

  paramsCondition = () => {
    let {
      violin_alpha,
      violin_adjust,
      boxplot_alpha,
      boxplot_width,
      point_width,
      point_size,
      point_alpha
    } = this.state;
    if (!violin_alpha && violin_alpha !== 0) {
      message.warning("请输入小提琴透明度！");
      return true;
    } else if (!Number(violin_adjust)) {
      message.warning("请输入小提琴带宽矫正！");
      return true;
    } else if (!boxplot_alpha && boxplot_alpha !== 0) {
      message.warning("请输入箱线图透明度！");
      return true;
    } else if (!boxplot_width) {
      message.warning("请输入箱线图图形宽度！");
      return true;
    } else if (!point_width) {
      message.warning("请输入散点带宽矫正！");
      return true;
    } else if (!point_size) {
      message.warning("请输入散点形状大小！");
      return true;
    } else if (!point_alpha && point_alpha !== 0) {
      message.warning("请输入散点透明度！");
      return true;
    }
  };

  // 标记组
  markGroupFn = arr => {
    if (Object.prototype.toString.call(arr) !== "[object Array]") return [];
    arr = arr.slice(1);
    let markGroup = [];
    arr.forEach(item => {
      markGroup.push(item[0]);
    });
    return markGroup;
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
      [name]: name === "color_name" ? bpColor[value] : value
    });
  };

  inputChange = (value, name) => {
    if (
      name === "violin_alpha" ||
      name === "boxplot_alpha" ||
      name === "point_alpha"
    ) {
      if (!opacityRe.test(value)) return;
    } else if (name === "violin_adjust") {
      if (!sizeRe.test(value)) return;
    } else if (name === "boxplot_width" || name === "point_width") {
      if (!bSize.test(value)) return;
    } else if (name === "point_size") {
      if (!middleSizeRe.test(value)) return;
    }
    this.setState({
      [name]: value
    });
  };

  inputBlur = (value, type) => {
    if (!this.state[type]) {
      this.setState({
        [type]: blurObj[type]
      });
    }
  };

  selectChartChange = (name, check, index) => {
    let obj = {};
    let { ggTheme, chartType } = this.state;
    if (name === "type") {
      chartType.forEach(item => {
        item.checked = false;
      });
      chartType[index].checked = true;
      obj.type = chartType[index].type;
    } else {
      ggTheme.forEach(item => {
        item.checked = false;
      });
      ggTheme[index].checked = true;
      obj.gg_theme = ggTheme[index].type;
    }

    this.setState({
      ...obj,
      ggTheme,
      chartType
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
          "#legendSet-title-color",
          "legendSet",
          "legend_title_color"
        );
        this.bindColpickMethods(
          "#legendSet-text-color",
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

      ggTheme,
      chartType,
      violinChecked,
      boxplotChecked,
      pointChecked,

      ...other
    } = this.state;
    return {
      ...other,
      violin_alpha: Number(other.violin_alpha),
      violin_adjust: Number(other.violin_adjust),
      boxplot_alpha: Number(other.boxplot_alpha),
      boxplot_width: Number(other.boxplot_width),
      point_width: Number(other.point_width),
      point_size: Number(other.point_size),
      point_alpha: Number(other.point_alpha),
      main_title_size: Number(other.main_title_size),
      x_title_size: Number(other.x_title_size),
      x_label_size: Number(other.x_label_size),
      x_label_rotation: Number(other.x_label_rotation),
      y_title_size: Number(other.y_title_size),
      y_label_size: Number(other.y_label_size),
      y_label_rotation: Number(other.y_label_rotation),
      legend_title_size: Number(other.legend_title_size),
      legend_label_size: Number(other.legend_label_size)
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
      plot_file_path,

      plotImg,
      columns,
      dataSource,

      color_name,
      type,
      chartType,
      ggTheme,
      direction,
      gg_theme,
      violinChecked,
      boxplotChecked,
      pointChecked,

      violin_fill,
      violin_alpha,
      violin_trim,
      violin_adjust,

      boxplot_fill,
      boxplot_alpha,
      boxplot_colour,
      boxplot_width,
      outlier_shape,

      point_fill,
      point_width,
      point_shape,
      point_size,
      point_alpha,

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
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="高级盒形图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div className="pc-item1-img">
              <div
                id="pci-img-diagram"
                className="pci-img-diagram"
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  textAlign: "center"
                }}
              >
                <Spin
                  tip="正在加载中..."
                  spinning={loading}
                  wrapperClassName="spin-loading-lollipop"
                >
                  <Zmage
                    src={plotImg}
                    style={{
                      width: "65%"
                    }}
                    className="pcii-diagram-zmage"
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
                    <TooltipComponent content="图表设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <SelectIconColumnStyle
                    value={colorValue[color_name]}
                    labelName="图表颜色"
                    colorBool={true}
                    selectChartChange={value =>
                      this.selectChange(value, "color_name")
                    }
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectBoxStyle={{
                      marginTop: 0,
                      paddingLeft: 25
                    }}
                    selectStyle={{
                      width: 210
                    }}
                  />
                  <MultiCheckedIconComponent
                    labelName="图表类型"
                    iconArr={chartType}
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
                      marginBottom: 15,
                      marginRight: 15
                    }}
                    multiCheckedIconStyle={{
                      paddingLeft: 25,
                      marginTop: 25,
                      marginBottom: 0,
                      alignItems: "flex-start"
                    }}
                    multiChange={(check, index) =>
                      this.selectChartChange("type", check, index)
                    }
                  />
                  <MultiCheckedIconComponent
                    labelName="主题样式"
                    iconArr={ggTheme}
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
                      marginBottom: 15,
                      marginRight: 15
                    }}
                    multiCheckedIconStyle={{
                      paddingLeft: 25,
                      marginTop: 15,
                      marginBottom: 0,
                      alignItems: "flex-start"
                    }}
                    multiChange={(check, index) =>
                      this.selectChartChange("gg_theme", check, index)
                    }
                  />
                  <RadioWordwrap
                    value={direction}
                    labelName="图表方向"
                    radioArr={directionArr}
                    radioStyle={{
                      marginTop: 15,
                      paddingLeft: 25
                    }}
                    radioGroupSubStyle={{
                      marginRight: 10
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "direction")}
                  />
                  <div
                    className={`${
                      violinArr.indexOf(type) !== -1 ? "" : " hide"
                    }`}
                  >
                    <SlideSwitch
                      labelName="小提琴设置"
                      checked={violinChecked}
                      switchContainer={{
                        paddingLeft: 25,
                        marginTop: 25,
                        justifyContent: "inherit"
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 10
                      }}
                      switchChange={value =>
                        this.selectChange(value, "violinChecked")
                      }
                    />
                    <div className={`${violinChecked ? "" : " hide"}`}>
                      <RadioWordwrap
                        value={violin_fill}
                        labelName="填充模式"
                        radioArr={fillMode}
                        radioStyle={{
                          marginTop: 25,
                          paddingLeft: 35
                        }}
                        radioGroupSubStyle={{
                          marginRight: 10
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 0
                        }}
                        radioChange={value =>
                          this.selectChange(value, "violin_fill")
                        }
                      />
                      <NodeSizeInput
                        endMax={1}
                        step={0.1}
                        sliderMax={1}
                        labelName="透明度"
                        sliderValue={Number(violin_alpha)}
                        sliderChange={value =>
                          this.selectChange(value, "violin_alpha", "slider")
                        }
                        inputValue={violin_alpha.toString()}
                        inputBlur={e =>
                          this.inputBlur(e.target.value, "violin_alpha")
                        }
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
                          marginTop: -7,
                          marginLeft: -10
                        }}
                        labelNameStyle={{
                          marginRight: 0
                        }}
                        inputStyle={{ width: 62 }}
                        sliderStyle={{
                          width: 210
                        }}
                        inputWrapStyle={{
                          width: 210
                        }}
                      />
                      <RadioWordwrap
                        value={violin_trim}
                        labelName="去除尾部"
                        radioArr={violinTrim}
                        radioStyle={{
                          marginTop: 25,
                          paddingLeft: 35
                        }}
                        radioGroupSubStyle={{
                          marginRight: 10
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 0
                        }}
                        radioChange={value =>
                          this.selectChange(value, "violin_trim")
                        }
                      />
                      <InputAddonComponent
                        value={violin_adjust}
                        labelName="带宽矫正"
                        placeholder="取值范围(0,2]，保留1位小数"
                        inputAddonStyle={{
                          paddingLeft: 35,
                          marginTop: 25,
                          marginBottom: 25
                        }}
                        inputStyle={{
                          width: 210,
                          marginLeft: 0
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86
                        }}
                        onBlur={e => {
                          this.inputBlur(e.target.value, "violin_adjust");
                        }}
                        onChange={e =>
                          this.inputChange(e.target.value, "violin_adjust")
                        }
                      />
                    </div>
                  </div>
                  <div
                    className={`${
                      boxplotArr.indexOf(type) !== -1 ? "" : " hide"
                    }`}
                  >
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
                        marginRight: 10
                      }}
                      switchChange={value =>
                        this.selectChange(value, "boxplotChecked")
                      }
                    />
                    <div className={`${boxplotChecked ? "" : " hide"}`}>
                      <RadioWordwrap
                        value={boxplot_fill}
                        labelName="填充模式"
                        radioArr={fillMode}
                        radioStyle={{
                          marginTop: 25,
                          paddingLeft: 35
                        }}
                        radioGroupSubStyle={{
                          marginRight: 10
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 0
                        }}
                        radioChange={value =>
                          this.selectChange(value, "boxplot_fill")
                        }
                      />
                      <NodeSizeInput
                        endMax={1}
                        step={0.1}
                        sliderMax={1}
                        labelName="透明度"
                        sliderValue={Number(boxplot_alpha)}
                        sliderChange={value =>
                          this.selectChange(value, "boxplot_alpha", "slider")
                        }
                        inputValue={boxplot_alpha.toString()}
                        inputBlur={e => {
                          this.inputBlur(e.target.value, "boxplot_alpha");
                        }}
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
                          marginTop: -7,
                          marginLeft: -10
                        }}
                        labelNameStyle={{
                          marginRight: 0
                        }}
                        inputStyle={{ width: 62 }}
                        sliderStyle={{
                          width: 210
                        }}
                        inputWrapStyle={{
                          width: 210
                        }}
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
                          marginRight: 0
                        }}
                        customTemplatStyle={{
                          width: 210,
                          background: "#fff"
                        }}
                      />
                      <InputAddonComponent
                        value={boxplot_width}
                        labelName="图形宽度"
                        placeholder="取值范围[0,20]"
                        inputAddonStyle={{
                          paddingLeft: 35,
                          marginTop: 25,
                          marginBottom: 25
                        }}
                        inputStyle={{
                          width: 210,
                          marginLeft: 0
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86
                        }}
                        onBlur={e =>
                          this.inputBlur(e.target.value, "boxplot_width")
                        }
                        onChange={e =>
                          this.inputChange(e.target.value, "boxplot_width")
                        }
                      />
                      <RadioWordwrap
                        value={outlier_shape}
                        labelName="异常值"
                        radioArr={violinTrim}
                        radioStyle={{
                          marginTop: 25,
                          paddingLeft: 35
                        }}
                        radioGroupSubStyle={{
                          marginRight: 10
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 0
                        }}
                        radioChange={value =>
                          this.selectChange(value, "outlier_shape")
                        }
                      />
                    </div>
                  </div>
                  <div
                    className={`${
                      pointArr.indexOf(type) !== -1 ? "" : " hide"
                    }`}
                  >
                    <SlideSwitch
                      labelName="散点设置"
                      checked={pointChecked}
                      switchContainer={{
                        paddingLeft: 25,
                        marginTop: 25,
                        justifyContent: "inherit"
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 10
                      }}
                      switchChange={value =>
                        this.selectChange(value, "pointChecked")
                      }
                    />
                    <div className={`${pointChecked ? "" : " hide"}`}>
                      <RadioWordwrap
                        value={point_fill}
                        labelName="填充模式"
                        radioArr={pointFill}
                        radioStyle={{
                          marginTop: 25,
                          paddingLeft: 35
                        }}
                        radioGroupSubStyle={{
                          marginRight: 10
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 0
                        }}
                        radioChange={value =>
                          this.selectChange(value, "point_fill")
                        }
                      />
                      <NodeSizeInput
                        endMax={1}
                        step={0.1}
                        sliderMax={1}
                        labelName="透明度"
                        sliderValue={Number(point_alpha)}
                        sliderChange={value =>
                          this.selectChange(value, "point_alpha", "slider")
                        }
                        inputValue={point_alpha.toString()}
                        inputBlur={e =>
                          this.inputBlur(e.target.value, "point_alpha")
                        }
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
                          marginTop: -7,
                          marginLeft: -10
                        }}
                        labelNameStyle={{
                          marginRight: 0
                        }}
                        inputStyle={{ width: 62 }}
                        sliderStyle={{
                          width: 210
                        }}
                        inputWrapStyle={{
                          width: 210
                        }}
                      />
                      <InputAddonComponent
                        value={point_width}
                        labelName="图形宽度"
                        placeholder="取值范围[0,20]"
                        inputAddonStyle={{
                          paddingLeft: 35,
                          marginTop: 25,
                          marginBottom: 25
                        }}
                        inputStyle={{
                          width: 210,
                          marginLeft: 0
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86
                        }}
                        onBlur={e =>
                          this.inputBlur(e.target.value, "point_width")
                        }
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
                          marginRight: 0
                        }}
                        selectStyle={{
                          width: 80
                        }}
                        inputStyle={{
                          width: 115
                        }}
                        selectChange={value =>
                          this.selectChange(value, "point_shape")
                        }
                        onBlur={e =>
                          this.inputBlur(e.target.value, "point_size")
                        }
                        inputChange={e =>
                          this.inputChange(e.target.value, "point_size")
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
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <ThemeSetComponent
                    familyArr={fontFamilyArr}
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
                  {/* <RadioWordwrap
                    value={loc}
                    labelName="位置"
                    radioArr={locArr}
                    radioStyle={{
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    radioGroupSubStyle={{
                      marginRight: 0
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "loc")}
                  /> */}
                </Panel>
                <Panel
                  key="xAxisSet"
                  header={
                    <TooltipComponent content="X轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={x_title}
                    colorBg={x_title_color}
                    sizeValue={x_title_size}
                    familyArr={fontFamilyArr}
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
                  <ThemeSetRotateComponent
                    colorBg={x_label_color}
                    sizeValue={x_label_size}
                    familyArr={fontFamilyArr}
                    familyValue={x_label_font}
                    sizeArr={fontSizeStaticArr}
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
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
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
                    <TooltipComponent content="Y轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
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
                    familyArr={fontFamilyArr}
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
                  <ThemeSetRotateComponent
                    colorBg={y_label_color}
                    sizeValue={y_label_size}
                    familyArr={fontFamilyArr}
                    familyValue={y_label_font}
                    sizeArr={fontSizeStaticArr}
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
                    <TooltipComponent content="图例设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={legend_title}
                    colorBg={legend_title_color}
                    sizeValue={legend_title_size}
                    familyValue={legend_title_font}
                    colorClass="legendSet-title-color"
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
                    familyArr={fontFamilyArr}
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
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    familyArr={fontFamilyArr}
                    sizeArr={fontSizeStaticArr}
                    colorBg={legend_label_color}
                    sizeValue={legend_label_size}
                    familyValue={legend_label_font}
                    rotateValue={y_label_rotation}
                    colorClass="legendSet-text-color"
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
                    themeBox={{
                      marginTop: 20
                    }}
                    rotateBox={{
                      paddingLeft: 10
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
