import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";
import $ from "jquery";
import Zmage from "react-zmage";
import arrayMove from "array-move";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  storageFn,
  storageDel,
  colorPrefix,
  downloadImg,
  columnsData,
  colorNameObj,
  lineShapeStatic,
  familyStaticArr,
  fontSizeStaticArr,
  gradienLineColors,
  cloudPlotMsgSuccess
} from "../../utils/utils";
import {
  TableModal,
  NodeSizeInput,
  heatMapColors,
  SingleCheckbox,
  SliderComponent,
  SwitchComponnet,
  heatMapColorsArr,
  TooltipComponent,
  ThemeSetComponent,
  ChartTypeComponent,
  CloudTitleComponent,
  FileUploadComponent,
  WidthHeightComponent,
  CustomColorComponent,
  ChartColorsComponent,
  SelectInputComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  PureFileUploadComponent,
  TableSubmitComponent,
  DiscreteGradientComponent
} from "../common/plotCommon/PlotComponent";
import {
  CheckedGroup,
  RadioWordwrap,
  ColpickComponent,
  SelectOwnComponent,
  InputAddonComponent,
  MultiCheckboxComponent
} from "../common/analysisCommon/FormComponent";
import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";
import SortContainerChecked from "../common/analysisCommon/SortContainerChecked";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  discreteColors_first,
  discreteColors_second
} from "../../utils/colorsSet";
import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";

const { Panel } = Collapse;

let timer = null;
// let re = /^(0|0\.?|0\.[0-9]*|1)$/;
const re = /^(0|[1-9]+[0-9]*)$/;
const capsizeRe = /^(0\.?|0\.0[0-9]*|0\.1?)$/;
const percentRe = /^(0\.?|0\.0[0-9]*|0\.1?|[1-9][0-9]?(\.?|\.[0-9]*)|100)$/;

const imgStyle = {
  position: "relative",
  top: "50%",
  transform: "translateY(-50%)",
  width: "90%"
};
const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 图片"
  }
];

const fillModeArr = [
  {
    name: "颜色",
    value: "color"
  },
  {
    name: "图案",
    value: "pattern"
  },
  {
    name: "无",
    value: "boxonly"
  }
];

const barSpaceArr = [0, 0.02, 0.05, 0.08, 0.1, 0.12, 0.15, 0.18, 0.2];

const errorRangeArr = [
  {
    name: "无",
    value: "None"
  },
  {
    name: "标准差",
    value: "sd"
  },
  {
    name: "百分比",
    value: "percent"
  }
];

const rotateArr = [-90, -60, -45, 0, 45, 60, 90];
const legendPositionArr = [
  {
    name: "best",
    value: 0
  },
  {
    name: "upper right",
    value: 1
  },
  {
    name: "upper left",
    value: 2
  },
  {
    name: "lower left",
    value: 3
  },
  {
    name: "lower right",
    value: 4
  },
  {
    name: "center right",
    value: 7
  },
  {
    name: "upper center",
    value: 9
  }
];

export default class ErrorBarplot extends Component {
  state = {
    tab: 0,
    error: "",
    imgHeight: 0,
    imgParentHeight: 0,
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

    columns: [],
    dataSource: [],
    plotImg: "",

    settings_style: "color",
    chartColor: "NPG",

    draw_params_alpha: 0.75,
    settings_bar_pad: 0.2,

    barSwitch: true,
    draw_params_ls: "solid",
    draw_params_edgecolor: "#666666",
    draw_params_lw: 1,

    gridSwitch: true,
    grid_params_ls: "longdashdot",
    grid_params_color: "#000000",
    grid_params_lw: 0,

    errorSwitch: true,
    draw_params_ci: "percent",
    errorInput: 95,
    draw_params_errcolor: "#000000",
    draw_params_errwidth: 2,
    draw_params_capsize: 0.03,

    checkedAll: false,
    indeterminate: false,
    draw_params_hue_order: [],
    plainOptions: [],

    x_label_params_title: "",
    x_label_params_font: "Arial",
    x_label_params_fontsize: 16,
    x_label_params_color: "#000000",
    x_tick_params_labelfont: "Arial",
    x_tick_params_labelsize: 12,
    x_tick_params_labelcolor: "#000000",
    x_tick_params_labelrotation: 45,

    y_label_params_title: "",
    y_label_params_font: "Arial",
    y_label_params_fontsize: 16,
    y_label_params_color: "#000000",
    y_tick_params_labelfont: "Arial",
    y_tick_params_labelsize: 12,
    y_tick_params_labelcolor: "#000000",

    legend_parmas_title: "",
    legend_parmas_title_size: 16,
    legend_parmas_title_font: "Arial",
    legend_parmas_label_size: 12,
    legend_parmas_label_font: "Arial",
    legend_parmas_pos: 0
  };

  componentDidMount() {
    this.imgEleParent = document.querySelector(".pc-img-box-diagram");
    this.imgEle = document.querySelector(".pci-box-diagram-zmage");
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("errorBar")) {
      this.setState({
        ...JSON.parse(sessionStorage.getItem("errorBar")),
        loading: false
      });
    } else {
      this.sampleFn("default");
    }
    $(window).bind("resize", this.resizeFn);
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
    sessionStorage.removeItem("errorBar");
    $(window).unbind("resize", this.resizeFn);
  }
  resizeFn = () => {
    this.setState({
      update: true,
      imgHeight: this.imgEle.clientHeight,
      imgParentHeight: this.imgEleParent.clientHeight
    });
  };

  // 获取分组信息
  groupList = path => {
    handleFetchPostJson(api.group_list, {
      data_file: path
    })
      .then(res => {
        var obj = {};
        if (res.status === 200) {
          let plainOptions = [],
            draw_params_hue_order = [];
          res.data.forEach(item => {
            let obj = {};
            obj["name"] = item;
            obj["checked"] = true;
            plainOptions.push(obj);
            draw_params_hue_order.push(obj);
          });

          obj = {
            plainOptions,
            draw_params_hue_order,
            checkedAll: res.data.length ? true : false
          };
        } else {
          obj = {
            plainOptions: [],
            checkedAll: false,
            draw_params_hue_order: []
          };
        }
        this.setState(obj);
      })
      .catch(err => {});
  };
  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.errorbar + "demo")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data_file);
            obj = {
              ...data.plot_data,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data_file.path,
              plotImg: data.plot_data.png + "?random=" + new Date().getTime()
            };
            this.groupList(data.data_file.path);
          }
          obj.submitState = 0;
          obj.sample_path = data.data_file.path;
          obj.imgParentHeight = this.imgEleParent.clientHeight;
          obj.imgHeight = this.imgEle.clientHeight;
          this.setState(obj);
        } else {
          message.error(data.message);
          this.setState({
            plainOptions: [],
            checkedAll: false,
            draw_params_hue_order: []
          });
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
          this.groupList(data.data_path);
        } else {
          stateObj = {
            plainOptions: [],
            checkedAll: false,
            draw_params_hue_order: [],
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
    handleFetchGet(api.errorbar + id)
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          var draw_params_hue_order = [];
          data.param_data.plainOptions.forEach((item, index) => {
            draw_params_hue_order.push({
              name: item.name,
              checked:
                data.param_data.draw_params_hue_order.indexOf(item.name) !== -1
                  ? true
                  : false
            });
          });
          this.setState({
            tab: 1,
            submitState: 2,
            ...data.plot_data,
            ...data.param_data,
            draw_params_hue_order,
            columns: dataObj.columns,
            dataSource: dataObj.data,
            plot_file_path: data.data_file.path,
            plotImg: data.plot_data.png + "?random=" + new Date().getTime()
          });
        } else {
          message.error(data.message);
          this.setState({
            plainOptions: [],
            checkedAll: false,
            draw_params_hue_order: []
          });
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
        this.groupList(data.file_save_path);
      } else {
        this.setState({
          error: data.message,
          plainOptions: [],
          checkedAll: false,
          draw_params_hue_order: []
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

  // 防抖
  debounceFn = (fn, wait) => {
    this.setState({
      debounce: true
    });
    let dTimer = null;
    clearTimeout(dTimer);
    dTimer = setTimeout(() => {
      if (this.state.debounce) {
        fn && fn();
      }
      this.setState({
        debounce: false
      });
    }, wait || 500);
  };

  // 分组信息
  selectGroupChange = (value, name) => {
    if (this.state.loading) {
      message.warning("正在加载中，请稍后再试！");
      return;
    }
    this.setState({
      [name]: JSON.parse(value)
    });
  };
  // 选择类
  selectChange = (value, name, type) => {
    if (this.state.loading) {
      message.warning("正在加载中，请稍后再试！");
      return;
    }
    let obj = {};
    let { chartType } = this.state;
    if (name === "chartType") {
      chartType.forEach((item, index) => {
        chartType[index].checked = false;
      });
      chartType[value].checked = true;
      obj.chartType = chartType;
    } else if (
      name === "draw_params_lw" ||
      name === "grid_params_lw" ||
      name === "draw_params_errwidth"
    ) {
      if (!(!value.length || re.test(value))) return;
      obj[name] = value;
    } else if (name === "draw_params_capsize") {
      if (!(!value.length || capsizeRe.test(value))) return;
      obj[name] = value;
    } else if (name === "draw_params_alpha") {
      if (type === "input") {
        if (!(!value.length || (re.test(value) && value <= 1))) return;
      }
      obj[name] = value;
    } else if (name === "errorInput") {
      if (!(!value.length || percentRe.test(value))) return;
      obj[name] = value;
    } else {
      obj[name] = value;
    }

    this.setState(obj, () => {
      if (
        name === "barSwitch" ||
        name === "gridSwitch" ||
        name === "errorSwitch" ||
        name === "tableVisible"
      )
        return;
      this.debounceFn(this.updateFn);
    });
  };

  onCheckAllChange = e => {
    if (this.state.loading) {
      message.warning("正在加载中，请稍后再试！");
      return;
    }
    const { draw_params_hue_order } = this.state;
    draw_params_hue_order.forEach(item => {
      if (e.target.checked) {
        item.checked = true;
      } else {
        item.checked = false;
      }
    });
    this.setState(
      {
        indeterminate: false,
        draw_params_hue_order,
        checkedAll: e.target.checked
      },
      () => {
        this.debounceFn(this.updateFn);
      }
    );
  };

  onSortEnd = ({ oldIndex, newIndex }) => {
    if (this.state.loading) {
      message.warning("正在加载中，请稍后再试！");
      return;
    }
    let { draw_params_hue_order } = this.state;
    this.setState(
      {
        draw_params_hue_order: arrayMove(
          draw_params_hue_order,
          oldIndex,
          newIndex
        )
      },
      () => {
        this.updateFn();
      }
    );
  };

  checkElementChange = (e, name) => {
    if (this.state.loading) {
      message.warning("正在加载中，请稍后再试！");
      return;
    }
    const { draw_params_hue_order, plainOptions } = this.state;
    const checked = e.target.checked;
    let checkedNum = 0,
      checkedArr = [];
    draw_params_hue_order.forEach(item => {
      if (item.name == name) {
        item.checked = checked;
      }
    });
    draw_params_hue_order.forEach(item => {
      if (item.checked == true) {
        checkedArr.push(item.name);
      }
    });
    checkedNum = checkedArr.length;
    this.setState(
      {
        draw_params_hue_order,
        indeterminate: checkedNum < plainOptions.length,
        checkedAll: checkedNum === plainOptions.length
      },
      () => {
        this.updateFn();
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-grid-color",
          "chartSet",
          "grid_params_color"
        );
        this.bindColpickMethods(
          "#chartSet-error-color",
          "chartSet",
          "draw_params_errcolor"
        );
        this.bindColpickMethods(
          "#chartSet-bar-color",
          "chartSet",
          "draw_params_edgecolor"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxisSet-title-color",
          "xAxisSet",
          "x_label_params_color"
        );
        this.bindColpickMethods(
          "#xAxisSet-text-color",
          "xAxisSet",
          "x_tick_params_labelcolor"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxisSet-title-color",
          "yAxisSet",
          "y_label_params_color"
        );
        this.bindColpickMethods(
          "#yAxisSet-text-color",
          "yAxisSet",
          "y_tick_params_labelcolor"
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
        this.setState(
          {
            [name]: "#" + hex
          },
          () => {
            this.updateFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  // 下载
  downloadButton = type => {
    if (!this.state[type]) {
      message.warning("暂无数据！");
      return;
    }
    location.href = this.state[type];
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      pdf,
      png,
      error,
      loading,
      columns,
      plotImg,
      debounce,
      plot_data,
      cloudFile,
      submitTxt,
      project_id,
      dataSource,
      submitState,
      tableVisible,
      sample_path,
      uploadState,
      isFontweight,
      imgHeight,
      imgParentHeight,
      plot_file_path,

      chartColor,
      errorInput,

      settings_style,
      draw_params_lw,
      grid_params_lw,
      draw_params_ci,
      draw_params_alpha,
      draw_params_errwidth,
      draw_params_capsize,
      draw_params_hue_order,

      ...other
    } = this.state;
    var arr = [];
    draw_params_hue_order.forEach(item => {
      if (item.checked) arr.push(item.name);
    });

    return {
      ...other,
      errorInput,
      chartColor,
      settings_group: true,
      draw_params_hue_order: arr,
      draw_params_alpha: Number(draw_params_alpha),
      draw_params_lw: Number(draw_params_lw),
      grid_params_lw: Number(grid_params_lw),
      draw_params_errwidth: Number(draw_params_errwidth),
      draw_params_capsize: Number(draw_params_capsize),
      draw_params_ci:
        draw_params_ci === "percent" ? Number(errorInput) : draw_params_ci,
      settings_style: settings_style === "color" ? chartColor : settings_style
    };
  };

  // 提交分析
  submitImg = () => {
    let params = this.saveArg();
    const { submitState, plot_file_path, draw_params_hue_order } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    } else if (!params.draw_params_hue_order.length) {
      message.warning("分组或样品不能为空！");
      return;
    }
    this.setState({
      loading: true,
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.errorbar, {
      data_file: plot_file_path,
      plot_param: params
    })
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            tab: 1,
            ...data.plot_data,
            project_id: data.project_id,
            plotImg: data.plot_data.png + "?random=" + new Date().getTime()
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
              sessionStorage.setItem("errorBar", JSON.stringify(this.state));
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
    const { project_id, draw_params_hue_order } = this.state;
    if (!project_id) return;
    let params = this.saveArg();
    if (!params.draw_params_hue_order.length) {
      message.warning("分组或样品不能为空！");
      return;
    }
    this.setState({
      loading: true
    });
    handleFetchPut(api.errorbar, {
      project_id: project_id,
      plot_param: params
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState({
            ...data.plot_data,
            plotImg: data.plot_data.png + "?random=" + new Date().getTime()
          });
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("errorBar", JSON.stringify(this.state));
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

  render() {
    const {
      tab,
      error,
      loading,
      submitTxt,
      sample_path,
      tableVisible,
      uploadState,
      submitState,
      isFontweight,
      plot_file_path,
      imgHeight,
      imgParentHeight,

      plotImg,
      columns,
      dataSource,

      settings_style,
      chartColor,
      settings_bar_pad,
      draw_params_alpha,
      grid_params_ls,
      grid_params_color,
      grid_params_lw,
      draw_params_errcolor,
      draw_params_errwidth,
      draw_params_capsize,
      gridSwitch,
      errorSwitch,
      barSwitch,
      draw_params_ls,
      draw_params_edgecolor,
      draw_params_lw,
      draw_params_ci,
      errorInput,
      checkedAll,
      indeterminate,
      draw_params_hue_order,

      x_label_params_title,
      x_label_params_font,
      x_label_params_fontsize,
      x_label_params_color,
      x_tick_params_labelfont,
      x_tick_params_labelsize,
      x_tick_params_labelcolor,
      x_tick_params_labelrotation,

      y_label_params_title,
      y_label_params_font,
      y_label_params_fontsize,
      y_label_params_color,
      y_tick_params_labelfont,
      y_tick_params_labelsize,
      y_tick_params_labelcolor,

      legend_parmas_title,
      legend_parmas_title_size,
      legend_parmas_title_font,
      legend_parmas_label_size,
      legend_parmas_label_font,
      legend_parmas_pos
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="误差柱状图"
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
                    style={
                      imgParentHeight <= imgHeight
                        ? {
                            width: "90%"
                          }
                        : imgStyle
                    }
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
              onCancelBtn={true}
              tooltipStyle={{
                marginBottom: 10
              }}
              tableBoxStyle={{
                marginTop: 0
              }}
              onCancel={() => this.selectChange(true, "tableVisible")}
              tooltipTxt="下框仅展示部分上传数据"
            />
            <TableModal
              title="示例数据"
              modalStyle={{
                marginBottom: 15
              }}
              visible={tableVisible}
              onCancel={() => this.selectChange(false, "tableVisible")}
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
                  <RadioWordwrap
                    value={settings_style}
                    labelName="填充模式"
                    radioArr={fillModeArr}
                    radioChange={value =>
                      this.selectChange(value, "settings_style")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: 25
                    }}
                    radioStyle={{
                      marginTop: 15
                    }}
                  />
                  <DiscreteGradientComponent
                    labelName="图表颜色"
                    selectValue={chartColor}
                    discreteArr={[
                      ...discreteColors_second.filter(
                        (item, index) =>
                          item.name !== "Paired" || item.name !== "Accent"
                      ),
                      ...discreteColors_first
                    ]}
                    disabled={settings_style === "color" ? false : true}
                    selectChange={value =>
                      this.selectChange(value, "chartColor", "chartSet")
                    }
                    discreteGradientStyle={{
                      marginTop: 25
                    }}
                  />

                  <NodeSizeInput
                    step={0.001}
                    labelName="透明度"
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7
                    }}
                    endMax={1}
                    sliderMax={1}
                    sliderValue={Number(draw_params_alpha)}
                    sliderChange={value =>
                      this.selectChange(value, "draw_params_alpha", "slider")
                    }
                    inputValue={draw_params_alpha.toString()}
                    inputChange={e =>
                      this.selectChange(
                        e.target.value,
                        "draw_params_alpha",
                        "input"
                      )
                    }
                    inputStyle={{ width: 62 }}
                  />

                  <SelectOwnComponent
                    labelName="条形间距"
                    selectValue={settings_bar_pad}
                    selectArr={barSpaceArr}
                    selectChange={value =>
                      this.selectChange(value, "settings_bar_pad")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginLeft: 25,
                      marginRight: 6
                    }}
                    selectBoxStyle={{
                      marginTop: 25
                    }}
                  />

                  <SwitchComponnet
                    checked={barSwitch}
                    labelName="柱形边框设置"
                    switchChange={checked =>
                      this.selectChange(checked, "barSwitch")
                    }
                    switchBoxStyle={{
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      fontWeight: 600
                    }}
                  />
                  <div className={`${barSwitch ? "" : " hide"}`}>
                    <SelectOwnComponent
                      labelName="线条样式"
                      selectValue={draw_params_ls}
                      selectArr={lineShapeStatic}
                      selectChange={value =>
                        this.selectChange(value, "draw_params_ls")
                      }
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        fontSize: 14,
                        textAlign: "center",
                        whiteSpace: "nowrap",
                        fontFamily: "PingFang"
                      }}
                      selectStyle={{
                        width: 230,
                        marginLeft: 20
                      }}
                      selectBoxStyle={{
                        marginTop: 25,
                        paddingLeft: 25,
                        marginBottom: 25
                      }}
                    />

                    <CustomColorComponent
                      colorBg={draw_params_edgecolor}
                      labelName="线条颜色"
                      colorClass="chartSet-bar-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 20,
                        textAlign: "center"
                      }}
                      customTemplatStyle={{
                        width: 230
                      }}
                    />
                    <InputAddonComponent
                      labelName="线条粗细"
                      placeholder="取值范围建议在[0, 3]"
                      inputValue={draw_params_lw}
                      onChange={e =>
                        this.selectChange(e.target.value, "draw_params_lw")
                      }
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginLeft: 25,
                        marginRight: 20,
                        textAlign: "center"
                      }}
                      inputStyle={{
                        width: 230,
                        marginLeft: 0
                      }}
                    />
                  </div>

                  <SwitchComponnet
                    checked={gridSwitch}
                    labelName="网格线设置"
                    switchChange={checked =>
                      this.selectChange(checked, "gridSwitch")
                    }
                    switchBoxStyle={{
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      fontWeight: 600
                    }}
                  />
                  <div className={`${gridSwitch ? "" : " hide"}`}>
                    <SelectOwnComponent
                      labelName="线条样式"
                      selectValue={grid_params_ls}
                      selectArr={lineShapeStatic}
                      selectChange={value =>
                        this.selectChange(value, "grid_params_ls")
                      }
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        fontSize: 14,
                        textAlign: "center",
                        whiteSpace: "nowrap",
                        fontFamily: "PingFang"
                      }}
                      selectStyle={{
                        width: 230,
                        marginLeft: 20
                      }}
                      selectBoxStyle={{
                        marginTop: 25,
                        paddingLeft: 25,
                        marginBottom: 25
                      }}
                    />

                    <CustomColorComponent
                      colorBg={grid_params_color}
                      labelName="线条颜色"
                      colorClass="chartSet-grid-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 20,
                        textAlign: "center"
                      }}
                      customTemplatStyle={{
                        width: 230
                      }}
                    />
                    <InputAddonComponent
                      labelName="线条粗细"
                      placeholder="取值范围建议在[0, 3]"
                      inputValue={grid_params_lw}
                      onChange={e =>
                        this.selectChange(e.target.value, "grid_params_lw")
                      }
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginLeft: 25,
                        marginRight: 20,
                        textAlign: "center"
                      }}
                      inputStyle={{
                        width: 230,
                        marginLeft: 0
                      }}
                    />
                  </div>

                  <SwitchComponnet
                    title="分组中只有单个样品时无误差线"
                    checked={errorSwitch}
                    labelName="误差线设置"
                    switchChange={checked =>
                      this.selectChange(checked, "errorSwitch")
                    }
                    switchBoxStyle={{
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      fontWeight: 600
                    }}
                  />
                  <div className={`${errorSwitch ? "" : " hide"}`}>
                    <SelectInputComponent
                      suffix="%"
                      labelName="置信区间"
                      selectValue={draw_params_ci}
                      inputValue={errorInput}
                      selectArr={errorRangeArr}
                      selectChange={value =>
                        this.selectChange(value, "draw_params_ci")
                      }
                      labelNameStyle={{
                        textAlign: "center"
                      }}
                      inputChange={e =>
                        this.selectChange(e.target.value, "errorInput")
                      }
                      selectInputBox={{
                        marginTop: 25
                      }}
                      inputStyle={{
                        display: draw_params_ci === "percent" ? "block" : "none"
                      }}
                    />

                    <CustomColorComponent
                      colorBg={draw_params_errcolor}
                      labelName="线条颜色"
                      colorClass="chartSet-error-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 20,
                        textAlign: "center"
                      }}
                      customTemplatStyle={{
                        width: 230
                      }}
                    />
                    <InputAddonComponent
                      labelName="线条粗细"
                      placeholder="取值范围建议在[0, 5]"
                      inputValue={draw_params_errwidth}
                      onChange={e =>
                        this.selectChange(
                          e.target.value,
                          "draw_params_errwidth"
                        )
                      }
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginLeft: 25,
                        marginRight: 20,
                        textAlign: "center"
                      }}
                      inputStyle={{
                        width: 230,
                        marginLeft: 0
                      }}
                    />
                    <InputAddonComponent
                      labelName="帽子宽度"
                      placeholder="取值范围[0, 0.1]"
                      inputValue={draw_params_capsize}
                      onChange={e =>
                        this.selectChange(e.target.value, "draw_params_capsize")
                      }
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginLeft: 25,
                        marginRight: 20,
                        textAlign: "center"
                      }}
                      inputStyle={{
                        width: 230,
                        marginLeft: 0
                      }}
                    />
                  </div>
                </Panel>
                <Panel
                  key="paramsSet"
                  header={
                    <TooltipComponent content="参数调整" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <SingleCheckbox
                    labelName="分组/样品"
                    checkedName="全选"
                    title="拖动标签可排序"
                    disabled={!draw_params_hue_order.length}
                    checked={checkedAll}
                    indeterminate={indeterminate}
                    checkedChange={e => this.onCheckAllChange(e)}
                    singleBoxStyle={{
                      marginTop: 9
                    }}
                  />
                  <div
                    style={{
                      width: 230,
                      height: 150,
                      padding: 10,
                      marginTop: 15,
                      marginLeft: 131,
                      overflow: "auto",
                      border: "1px solid #ddd"
                    }}
                  >
                    <SortContainerChecked
                      arr={draw_params_hue_order}
                      axis="y"
                      onSortEnd={this.onSortEnd}
                      checkElementChange={this.checkElementChange}
                    />
                  </div>
                </Panel>
                <Panel
                  key="xAxisSet"
                  header={
                    <TooltipComponent content="X轴设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={x_label_params_title}
                    colorBg={x_label_params_color}
                    sizeValue={x_label_params_fontsize}
                    familyValue={x_label_params_font}
                    colorClass="xAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "x_label_params_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_label_params_fontsize"
                          : "x_label_params_font";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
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
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorBg={x_tick_params_labelcolor}
                    sizeValue={x_tick_params_labelsize}
                    familyValue={x_tick_params_labelfont}
                    rotateValue={x_tick_params_labelrotation}
                    rotateArr={rotateArr}
                    colorClass="xAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_tick_params_labelsize"
                          : type === "family"
                          ? "x_tick_params_labelfont"
                          : "x_tick_params_labelrotation";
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
                    inputValue={y_label_params_title}
                    colorBg={y_label_params_color}
                    sizeValue={y_label_params_fontsize}
                    familyValue={y_label_params_font}
                    colorClass="yAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "y_label_params_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "y_label_params_fontsize"
                          : "y_label_params_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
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
                    colorBg={y_tick_params_labelcolor}
                    sizeValue={y_tick_params_labelsize}
                    familyValue={y_tick_params_labelfont}
                    colorClass="yAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "y_tick_params_labelsize"
                          : "y_tick_params_labelfont";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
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
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <SelectOwnComponent
                    labelName="方向"
                    selectValue={legend_parmas_pos}
                    selectArr={legendPositionArr}
                    selectChange={value =>
                      this.selectChange(value, "legend_parmas_pos")
                    }
                    selectBoxStyle={{
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      fontSize: 14,
                      width: 86,
                      marginLeft: 25,
                      marginRight: 20
                    }}
                    selectStyle={{
                      width: 230,
                      marginLeft: 0
                    }}
                  />
                  <ThemeSetComponent
                    colorHide={true}
                    inputValue={legend_parmas_title}
                    sizeValue={legend_parmas_title_size}
                    familyValue={legend_parmas_title_font}
                    inputChange={e =>
                      this.selectChange(e.target.value, "legend_parmas_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_parmas_title_size"
                          : "legend_parmas_title_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorWrapStyle={{
                      display: "none"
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
                    colorHide={true}
                    sizeValue={legend_parmas_label_size}
                    familyValue={legend_parmas_label_font}
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_parmas_label_size"
                          : "legend_parmas_label_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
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
