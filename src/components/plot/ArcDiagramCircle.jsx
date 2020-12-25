import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import echarts from "echarts/lib/echarts";
import "echarts/lib/chart/graph";
import "echarts/lib/component/tooltip";
import "echarts/lib/component/toolbox";
import "echarts/lib/component/title";
import "echarts/lib/component/legend";
// import 'zrender/lib/svg/svg';
// import "echarts/extension/dataTool";
import $ from "jquery";

import Uploadfile from "../common/plotCommon/Uploadfile";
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
  TooltipComponent,
  ThemeSetComponent,
  discreteColorsArr,
  LineStyleComponent,
  CloudTitleComponent,
  FileUploadComponent,
  CustomColorComponent,
  ChartColorsComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection,
  MultiCheckedIconComponent
} from "../common/plotCommon/PlotComponent";
import {
  RadioWordwrap,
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
let timerResize = null;

const re = /^(0|[1-9][0-9]{0,1}|100)$/;

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  }
];

const nodeSwitchArr = [
  {
    name: "单色",
    value: "moncolor"
  },
  {
    name: "多色",
    value: "multicolor"
  }
];

const radioArr = [
  {
    name: "默认",
    value: "default"
  },
  {
    name: "自定义",
    value: "custom"
  }
];

const lineShapeArr = [
  {
    value: "solid",
    img: require("../../image/straigh_line.png")
  },
  {
    value: "dashed",
    img: require("../../image/short_straight_line.png")
  },
  {
    value: "dotted",
    img: require("../../image/point.png")
  }
];

export default class ArcDiagram extends Component {
  state = {
    tab: 0,
    error: "",
    error2: "",
    columns: [],
    columns2: [],
    fileState: 0,
    fileState2: 0,
    select: false,
    submitState: 0,
    select2: false,
    dataSource: [],
    dataSource2: [],
    downloadUrl: "",
    downloadUrl2: "",
    cloudFile: false,
    cloudFile2: false,
    uploadState: false,
    plot_file_path: "",
    plot_file_path2: "",
    uploadState2: false,
    isFontweight: false,
    isFontweight2: false,
    submitTxt: "提交绘图",

    links: [],
    nodes: [],
    categories: [],

    lineColor: "#999",
    lineShape: "solid",
    multicolor: "AAAS",
    moncolor: "#3967F2",
    nodeSwitch: "multicolor",

    lineValue: 1,
    nodeValue: 10,
    nodeRadioValue: "default",
    sliderInputDisabled: true,

    nodeShapeArr: [
      {
        title: "圆形",
        checked: true,
        symbol: "circle",
        icon: "icon-g_circle",
        iconActive: "icon-circle"
      },
      {
        title: "矩形",
        symbol: "rect",
        checked: false,
        icon: "icon-g_rect",
        iconActive: "icon-rect"
      },
      {
        checked: false,
        title: "圆角矩形",
        symbol: "roundRect",
        icon: "icon-g_roundRect",
        iconActive: "icon-roundRect"
      },
      {
        checked: false,
        title: "三角形",
        symbol: "triangle",
        icon: "icon-g_triangle1",
        iconActive: "icon-triangle2"
      },
      {
        checked: false,
        title: "菱形",
        symbol: "rect",
        icon: "icon-g_jiao_diamond",
        iconActive: "icon-jiao_diamond"
      },
      {
        checked: false,
        symbol: "pin",
        title: "大头针",
        icon: "icon-g_pin",
        iconActive: "icon-pin"
      },
      {
        title: "箭头",
        symbol: "arrow",
        checked: false,
        icon: "icon-g_arrow",
        iconActive: "icon-arrow"
      }
    ],

    main_title: "",
    main_title_size: "16",
    main_title_font: "Arial",
    main_title_color: "#000000",

    l_text_size: "10",
    l_text_font: "Arial",
    l_text_color: "#000000",

    legend_text_size: "12",
    legend_text_font: "Arial",
    legend_text_color: "#000000"
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("arcDiagramCircle")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("arcDiagramCircle"))
        },
        () => {
          this.echartsFn();
        }
      );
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
          plot_file_path2: "",
          plot_file_path: this.props.args.path
        },
        () => {
          this.cloudFileFn(this.props.args.path, "data");
        }
      );
    }

    if (this.state.cloudFile2 && this.props.args.path) {
      this.setState(
        {
          submitState: 0,
          cloudFile2: false,
          // plot_file_path: "",
          plot_file_path2: this.props.args.path
        },
        () => {
          this.cloudFileFn(this.props.args.path, "group");
        }
      );
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    clearTimeout(timerInput);
    clearTimeout(timerResize);
    $(window).unbind("resize", this.resizeFn);
    sessionStorage.removeItem("arcDiagramCircle");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.circle_sample)
      .then(({ data }) => {
        let nodes = [];
        let stateObj = {};
        if (data.code === 2000) {
          const dataObj = columnsData(data.link);
          const groupObj = columnsData(data.node);
          if (type === "preview") {
            this.setState({
              downloadUrl: data.link.data_path,
              downloadUrl2: data.node.data_path
            });
            return;
          } else if (type === "data") {
            stateObj = {
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.link.data_path
            };
          } else if (type === "group") {
            stateObj = {
              columns2: groupObj.columns,
              dataSource2: groupObj.data,
              plot_file_path2: data.node.data_path
            };
          } else {
            data.json.nodes.forEach((item, index) => {
              nodes.push({
                ...item,
                symbolSize: item.value
              });
            });
            stateObj = {
              nodes,
              categories: data.json.categories,
              links: data.json.links,
              // nodes: data.json.nodes,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              columns2: groupObj.columns,
              dataSource2: groupObj.data,
              plot_file_path: data.link.data_path,
              plot_file_path2: data.node.data_path
            };
          }
          stateObj.error = "";
          stateObj.error2 = "";
          stateObj.submitState = 0;
          stateObj.downloadUrl = data.link.data_path;
          stateObj.downloadUrl2 = data.node.data_path;
        } else {
          if (type === "preview") {
            message.error(data.message);
            return;
          }
          stateObj = {
            downloadUrl: "",
            downloadUrl2: "",
            error: data.message || "示例文件出错啦",
            error2: data.message || "示例文件出错啦"
          };
        }
        this.setState(stateObj, () => {
          if (type === "default") {
            this.echartsFn();
          }
        });
      })
      .catch(err => {
        message.error("获取示例数据失败！");
      });
  };

  // 云端接口
  cloudFileFn = (path, type) => {
    handleFetchPostJson(fetch.select_pdata, {
      select_path: path
    })
      .then(({ data }) => {
        let stateObj = {};
        let disappear = {};
        if (data.code === 2000) {
          if (type === "data") {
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
            let groupObj = columnsData({
              show_data: data.show_data
            });
            stateObj = {
              uploadState2: true,
              isFontweight2: true,
              error2: "文件上传成功！",
              columns2: groupObj.columns,
              dataSource2: groupObj.data,
              plot_file_path2: data.data_path
            };
            disappear = {
              error2: "",
              uploadState2: false
            };
          }
        } else {
          stateObj =
            type === "data"
              ? {
                  uploadState: false,
                  error: data.message
                }
              : {
                  uploadState2: false,
                  error2: data.message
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
    handleFetchPostJson(api.circle_previw, {
      project_id: id
    })
      .then(({ data }) => {
        let nodes = [];
        if (data.code === 2000) {
          const dataObj = columnsData(data.link);
          const groupObj = columnsData(data.node);
          data.plot_data.nodes.forEach((item, index) => {
            nodes.push({
              ...item,
              symbolSize: item.value
            });
          });
          this.setState(
            {
              nodes,
              tab: 1,
              submitState: 2,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              columns2: groupObj.columns,
              dataSource2: groupObj.data,
              links: data.plot_data.links,
              plot_file_path: data.link.data_path,
              plot_file_path2: data.node.data_path,
              categories: data.plot_data.categories
            },
            () => {
              this.echartsFn();
            }
          );
        } else {
          this.setState({
            error: data.message || "获取文件失败！",
            error2: data.message || "获取文件失败！"
          });
        }
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  resizeFn = () => {
    this.setState({
      update: true
    });
    clearTimeout(timerResize);
    timerResize = setTimeout(() => {
      clearTimeout(timerResize);
      if (this.state.update) {
        this.echartsFn();
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn("data");
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile: true
      });
    }
    this.setState({
      select: false,
      fileState: index
    });
  };

  fileTab2 = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn("group");
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile2: true
      });
    }
    this.setState({
      select2: false,
      fileState2: index
    });
  };

  showUpload = () => {
    const { select } = this.state;
    this.setState({
      error: "",
      select: !select
    });
  };

  showUpload2 = () => {
    const { select2 } = this.state;
    this.setState({
      error2: "",
      select2: !select2
    });
  };

  // 选择类
  selectChange = (value, name, type) => {
    let obj = {};
    let { nodes, nodeValue, nodeRadioValue } = this.state;
    if (name === "nodeRadioValue") {
      obj[name] = value;
      obj.sliderInputDisabled = value === "default" ? true : false;
    } else if (type === "input") {
      if (value.length && !re.test(value)) return;
      obj[name] = value;
    } else if (type === "themeSet" && (name === "family" || name === "size")) {
      obj[name === "family" ? "main_title_font" : "main_title_size"] = value;
    } else if (type === "labelSet" && (name === "family" || name === "size")) {
      obj[name === "family" ? "l_text_font" : "l_text_size"] = value;
    } else if (type === "legendSet" && (name === "family" || name === "size")) {
      obj[name === "family" ? "legend_text_font" : "legend_text_size"] = value;
    } else {
      obj[name] = value;
    }
    if (name === "nodeRadioValue") {
      nodes.forEach((item, index) => {
        nodes[index].symbolSize = value === "custom" ? nodeValue : item.value;
      });
    } else if (nodeRadioValue === "custom" && name === "nodeValue") {
      nodes.forEach((item, index) => {
        nodes[index].symbolSize = value;
      });
    }

    this.setState(
      {
        ...obj,
        nodes
      },
      () => {
        // this.echartsFn();
        if (
          name === "nodeValue" ||
          name === "lineValue" ||
          name === "main_title"
        ) {
          clearTimeout(timerInput);
          timerInput = setTimeout(() => {
            this.updateFn();
          }, 500);
        } else {
          this.updateFn();
        }
      }
    );
  };

  // 图表类型、样式
  multiChange = (value, index, type) => {
    let { nodeShapeArr } = this.state;
    nodeShapeArr.forEach((item, i) => {
      nodeShapeArr[i].checked = false;
    });
    nodeShapeArr[index].checked = true;
    this.setState(
      {
        nodeShapeArr
      },
      () => {
        // this.echartsFn();
        this.updateFn();
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chart-set-color", "chartSet", "moncolor");
        this.bindColpickMethods(
          "#chart-set-line-color",
          "chartSet",
          "lineColor"
        );
      });
    }
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#theme-set-color",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#label-set-color", "labelSet", "l_text_color");
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#legend-set-color",
          "legendSet",
          "legend_text_color"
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
            // this.echartsFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  // echarts绘图
  echartsFn = () => {
    const {
      links,
      nodes,
      moncolor,
      lineColor,
      lineValue,
      lineShape,
      nodeSwitch,
      categories,
      multicolor,
      main_title,
      nodeShapeArr,
      main_title_size,
      main_title_color,
      main_title_font,
      l_text_color,
      l_text_size,
      l_text_font,
      legend_text_size,
      legend_text_font,
      legend_text_color
    } = this.state;
    let nodeObj = {};
    let lineObj = {};
    let colorsArr = discreteColorsCollection[multicolor];
    if (nodeSwitch === "moncolor") {
      nodeObj = {
        color: moncolor
      };
      lineObj = {
        color: lineColor
      };
    } else {
      if (!categories.length) {
        nodeObj = {
          color: function(params) {
            return colorsArr[params.dataIndex % colorsArr.length];
          }
        };
      }

      lineObj = {
        color: "source"
      };
    }
    if (!categories.length) {
      nodes.forEach((item, i) => {
        delete item.category;
      });
    }

    let index = nodeShapeArr.findIndex((item, i) => item.checked === true);
    let symbol = index === -1 ? "circle" : nodeShapeArr[index].symbol;
    var container = document.getElementById("pc-img-box-diagram");
    this.myEcharts && this.myEcharts.clear();
    this.myEcharts = echarts.init(container, null, { renderer: "svg" });
    let options = {
      color: colorsArr,
      title: {
        text: main_title,
        left: "center",
        textStyle: {
          color: main_title_color,
          fontFamily: main_title_font,
          fontSize: main_title_size
        }
      },
      tooltip: {},
      legend: {
        show: categories.length ? true : false,
        top: "center",
        right: "0px",
        bottom: "auto",
        orient: "vertical",
        textStyle: {
          color: legend_text_color,
          fontFamily: legend_text_font,
          fontSize: legend_text_size
        }
      },
      animationDurationUpdate: 1500,
      animationEasingUpdate: "quinticInOut",
      series: [
        {
          width: "50%",
          name: "graph",
          type: "graph",
          layout: "circular",
          roam: true,
          label: {
            show: true,
            position: "right",
            formatter: "{b}",
            color: l_text_color,
            fontSize: l_text_size,
            fontFamily: l_text_font
          },
          circular: {
            rotateLabel: true
          },
          data: nodes,
          links: links,
          categories: categories,
          symbol: symbol,
          itemStyle: {
            ...nodeObj
          },
          lineStyle: {
            ...lineObj,
            curveness: 0.3,
            width: lineValue,
            type: lineShape
          }
        }
      ]
    };
    this.myEcharts.setOption(options);
    // echarts自适应
    window.onresize = this.myEcharts.resize;
    // 下面写法可以让多个图例自适应
    // window.onresize = function(){
    //     myEcharts.resize();
    // }
  };

  // 下载
  downloadButton = type => {
    let canvas = document.querySelector("#pc-img-box-diagram canvas");
    if (!canvas) {
      message.warning("暂无数据！");
      return;
    }

    let a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "3D旋转柱状图";
    a.click();
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      links,
      nodes,
      error,
      error2,
      select,
      select2,
      columns,
      columns2,
      submitTxt,
      fileState,
      cloudFile,
      fileState2,
      categories,
      cloudFile2,
      project_id,
      dataSource,
      submitState,
      uploadState,
      dataSource2,
      downloadUrl,
      downloadUrl2,
      uploadState2,
      isFontweight,
      isFontweight2,
      downloadUrlObj,
      plot_file_path,
      plot_file_path2,
      ...other
    } = this.state;
    return other;
  };

  // 提交分析
  submitImg = () => {
    const { submitState, plot_file_path, plot_file_path2 } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    } else if (!plot_file_path2) {
      message.warning("请上传分组文件！");
      return;
    }
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.circle, {
      link_file: plot_file_path,
      node_file: plot_file_path2,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        let obj = {};
        let nodes = [];
        if (data.code === 2000) {
          history.replace(location.pathname);
          data.plot_data.nodes.forEach((item, index) => {
            nodes.push({
              ...item,
              symbolSize: item.value
            });
          });
          obj = {
            nodes,
            tab: 1,
            links: data.plot_data.links,
            // ...data.plot_data,
            project_id: data.project_id,
            categories: data.plot_data.categories
          };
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
              this.echartsFn();
              sessionStorage.setItem(
                "arcDiagramCircle",
                JSON.stringify(this.state)
              );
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
    const { project_id } = this.state;
    if (!project_id) return;
    handleFetchPut(api.circle, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.echartsFn();
          history.replace(location.pathname);
          sessionStorage.setItem(
            "arcDiagramCircle",
            JSON.stringify(this.state)
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  callBackFile = (obj, success, type) => {
    let stateObj = {};
    let disappear = {};
    if (success) {
      if (type === "first_props") {
        let dataObj = columnsData(obj);
        stateObj = {
          submitState: 0,
          uploadState: true,
          isFontweight: true,
          plot_file_path2: "",
          error: "文件上传成功",
          dataSource: dataObj.data,
          columns: dataObj.columns,
          plot_file_path: obj.file_save_path
        };
        disappear = {
          error: "",
          uploadState: false
        };
      } else {
        let groupObj = columnsData(obj);
        stateObj = {
          submitState: 0,
          uploadState2: true,
          isFontweight2: true,
          error2: "文件上传成功",
          columns2: groupObj.columns,
          dataSource2: groupObj.data,
          plot_file_path2: obj.file_save_path
        };
        disappear = {
          error2: "",
          uploadState2: false
        };
      }
    } else {
      stateObj =
        type === "first_props"
          ? {
              ...obj.error,
              uploadState: false
            }
          : {
              ...obj.error,
              uploadState2: false
            };
    }
    this.setState(stateObj, () => {
      if (obj.code !== 2000) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        this.setState(disappear);
      }, 3000);
    });
  };

  render() {
    const {
      tab,
      error,
      error2,
      select,
      select2,
      columns,
      columns2,
      dataSource,
      dataSource2,
      fileState,
      fileState2,
      uploadState,
      uploadState2,
      submitTxt,
      downloadUrl,
      downloadUrl2,
      submitState,
      isFontweight,
      isFontweight2,
      plot_file_path,
      plot_file_path2,

      categories,

      moncolor,
      lineColor,
      multicolor,
      lineShape,
      nodeSwitch,
      nodeShapeArr,

      nodeValue,
      lineValue,
      nodeRadioValue,
      sliderInputDisabled,

      main_title,
      main_title_size,
      main_title_font,
      main_title_color,

      l_text_size,
      l_text_font,
      l_text_color,

      legend_text_size,
      legend_text_font,
      legend_text_color
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="交互环形相关图"
              helpTitle="查看帮助"
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  position: "fixed",
                  top: 175,
                  right: 515,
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
                  height: "calc(100% - 60px)"
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            {/* 上传+表格+提交按钮 */}
            <Uploadfile
              tab={tab}
              error={error}
              select={select}
              columns={columns}
              data={dataSource}
              submitTxt={submitTxt}
              fileState={fileState}
              fileTab={this.fileTab}
              uploadState={uploadState}
              downloadUrl={downloadUrl}
              // uploadProps={uploadProps}
              submitState={submitState}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              showUpload={this.showUpload}
              plot_file_path={plot_file_path}
              /*********** 
               这是分割线
                
                *************/
              error2={error2}
              select2={select2}
              columns2={columns2}
              data2={dataSource2}
              fileState2={fileState2}
              fileTab2={this.fileTab2}
              downloadUrl2={downloadUrl2}
              uploadState2={uploadState2}
              // uploadProps2={uploadProps2}
              isFontweight2={isFontweight2}
              showUpload2={this.showUpload2}
              callBackFile={this.callBackFile}
              plot_file_path2={plot_file_path2}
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
                  <RadioWordwrap
                    value={nodeSwitch}
                    radioArr={nodeSwitchArr}
                    labelName="节点颜色"
                    radioChange={value =>
                      this.selectChange(value, "nodeSwitch", "chartSet")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginLeft: 25,
                      marginRight: 20
                    }}
                  />

                  <ChartColorsComponent
                    labelName="图表颜色"
                    selectValue={multicolor}
                    colorArrIcon={discreteColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "multicolor", "chartSet")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      opacity: 0
                    }}
                    chartColorsBox={{
                      display: nodeSwitch === "multicolor" ? "flex" : "none",
                      paddingLeft: 25,
                      marginTop: 15,
                      marginBottom: 25
                    }}
                    selectStyle={{
                      width: 230
                    }}
                  />

                  <CustomColorComponent
                    colorBg={moncolor}
                    colorClass="chart-set-color"
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      opacity: 0
                    }}
                    customColorStyle={{
                      display: nodeSwitch === "multicolor" ? "none" : "flex",
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    customTemplatStyle={{
                      width: 230
                    }}
                  />

                  <NodeSizeInput
                    iconType="symbol"
                    radioArr={radioArr}
                    radioValue={nodeRadioValue}
                    radioChange={e =>
                      this.selectChange(
                        e.target.value,
                        "nodeRadioValue",
                        "chartSet"
                      )
                    }
                    sliderValue={Number(nodeValue)}
                    sliderDisabled={sliderInputDisabled}
                    sliderChange={value =>
                      this.selectChange(value, "nodeValue", "slider")
                    }
                    inputValue={nodeValue.toString()}
                    inputDisabled={sliderInputDisabled}
                    inputChange={e =>
                      this.selectChange(e.target.value, "nodeValue", "input")
                    }
                  />

                  <MultiCheckedIconComponent
                    labelName="节点形状"
                    iconArr={nodeShapeArr}
                    multiChange={(value, index) =>
                      this.multiChange(value, index)
                    }
                    multiCheckedIconStyle={{
                      marginTop: 25,
                      marginBottom: 20,
                      paddingLeft: 25,
                      alignItems: "inherit"
                    }}
                    multiCheckedIconWrap={{
                      width: 230
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginTop: 5,
                      marginRight: 20,
                      whiteSpace: "nowrap"
                    }}
                    iconContainerStyle={{
                      marginBottom: 15
                    }}
                  />

                  <CustomColorComponent
                    labelName="线条颜色"
                    colorBg={lineColor}
                    colorClass="chart-set-line-color"
                    customColorStyle={{
                      paddingLeft: 25
                    }}
                    customTemplatStyle={{
                      width: 230
                    }}
                    colorDisabled={nodeSwitch === "multicolor" ? true : false}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                  />

                  <NodeSizeInput
                    iconType="symbol"
                    labelName="线条粗细"
                    // radioArr={radioArr}
                    iconLeft="icon-fine"
                    iconRight="icon-Crude"
                    // radioValue={lineRadioValue}
                    // radioChange={e =>
                    //   this.selectChange(
                    //     e.target.value,
                    //     "lineRadioValue",
                    //     "chartSet"
                    //   )
                    // }
                    sliderValue={Number(lineValue)}
                    // sliderDisabled={lineSliderInputDisabled}
                    sliderChange={value =>
                      this.selectChange(value, "lineValue", "slider")
                    }
                    inputValue={lineValue.toString()}
                    // inputDisabled={lineSliderInputDisabled}
                    inputChange={e =>
                      this.selectChange(e.target.value, "lineValue", "input")
                    }
                    nodeSizeStyle={{
                      marginTop: 25
                    }}
                    radioStyle={{
                      display: "none"
                    }}
                    nodeSizeWrap={{
                      marginTop: -7
                    }}
                  />

                  <LineStyleComponent
                    value={lineShape}
                    lineShapeArr={lineShapeArr}
                    selectChange={value =>
                      this.selectChange(value, "lineShape")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    selectStyle={{
                      width: 230
                    }}
                    lineStyleBox={{
                      marginTop: 24,
                      paddingLeft: 25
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
                    inputValue={main_title}
                    colorBg={main_title_color}
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    colorClass="theme-set-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "main_title")
                    }
                    selectChange={(value, type) =>
                      this.selectChange(value, type, "themeSet")
                    }
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    inputStyle={{
                      width: 230
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  />
                </Panel>
                <Panel
                  key="labelSet"
                  header={
                    <TooltipComponent content="标签设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={l_text_color}
                    sizeValue={l_text_size}
                    familyValue={l_text_font}
                    colorClass="label-set-color"
                    selectChange={(value, type) =>
                      this.selectChange(value, type, "labelSet")
                    }
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    inputStyle={{
                      width: 230
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  style={{ display: categories.length ? "block" : "none" }}
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={legend_text_color}
                    sizeValue={legend_text_size}
                    colorClass="legend-set-color"
                    familyValue={legend_text_font}
                    selectChange={(value, type) =>
                      this.selectChange(value, type, "legendSet")
                    }
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    inputStyle={{
                      width: 230
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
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
