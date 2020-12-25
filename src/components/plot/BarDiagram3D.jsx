import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import echarts from "echarts/lib/echarts";
import echartsGL from "echarts-gl";
import "echarts/lib/component/tooltip";
import "echarts/lib/component/title";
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
  CloudTitleComponent,
  FileUploadComponent,
  WidthHeightComponent,
  ChartColorsComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent
} from "../common/plotCommon/PlotComponent";
import {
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
let timerResize = null;

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  }
];

export default class BarDiagram3D extends Component {
  state = {
    tab: 0,
    width: 0,
    height: 0,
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
    x_label: [],
    y_label: [],
    plot_data: [],
    dataSource: [],

    depth: 60,
    chartWidth: 150,
    chartHeight: 80,
    chartColor: "eighth_color",
    chartStyleArr: [
      {
        checked: false,
        txt: "显示网格线"
      },
      {
        checked: true,
        txt: "显示分割区域"
      }
    ],

    main_title: "",
    main_title_size: "16",
    main_title_font: "Arial",
    main_title_color: "#000000",

    x_title: "",
    x_title_size: "12",
    x_title_margin: 20,
    x_title_font: "Arial",
    x_title_color: "#000000",
    x_text_size: "12",
    x_text_margin: "8",
    x_text_font: "Arial",
    x_text_interval: "0",
    x_text_color: "#000000",

    y_title: "",
    y_title_size: "12",
    y_title_margin: 20,
    y_title_font: "Arial",
    y_title_color: "#000000",
    y_text_size: "12",
    y_text_margin: "8",
    y_text_font: "Arial",
    y_text_interval: "0",
    y_text_color: "#000000",

    z_title: "",
    z_title_size: "12",
    z_title_margin: 20,
    z_title_font: "Arial",
    z_title_color: "#000000",
    z_text_size: "12",
    z_text_font: "Arial",
    z_text_color: "#000000"
  };

  componentDidMount() {
    this.container = document.getElementById("pc-img-box-diagram");
    this.setState({
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("barDiagram3D")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("barDiagram3D"))
        },
        () => {
          this.echartsFn();
        }
      );
    } else {
      this.sampleFn("default");
    }
    // $(window).bind("resize", this.resizeFn);

    this.echartsFn();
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
    clearTimeout(timerResize);
    $(window).unbind("resize", this.resizeFn);
    sessionStorage.removeItem("barDiagram3D");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=TDBarPlot")
      // handleFetchGet(api.arc_sample )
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
              this.echartsFn();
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
      // handleFetchPostJson(api.arc_preview, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              tab: 1,
              submitState: 2,
              ...data.plot_data,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path
            },
            () => {
              this.echartsFn();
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

  resizeFn = () => {
    const { plot_data } = this.state;
    if (!plot_data.length) return;
    this.setState({
      update: true,
      width: this.container.clientWidth,
      height: this.container.clientHeight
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
    if (name === "family" || name === "size") {
      obj[name === "family" ? "l_title_font" : "l_title_size"] = value;
    } else {
      obj[name] = value;
    }

    this.setState(obj, () => {
      // this.echartsFn();
      this.updateFn();
    });
  };

  // 图表类型、样式
  multiChange = (value, index, type) => {
    let { chartStyleArr } = this.state;
    chartStyleArr[index].checked = value;
    this.setState(
      {
        chartStyleArr
      },
      () => {
        // this.echartsFn();
        this.updateFn();
      }
    );
  };

  // 花瓣形状、大小、间隙
  sliderChange = (value, name, type) => {
    let obj = {};
    if (name === "left") {
      obj.chartWidth = value;
    } else if (name === "right") {
      obj.chartHeight = value;
    } else {
      obj[name] = value;
    }
    this.setState(
      {
        ...obj
      },
      () => {
        clearTimeout(timerInput);
        timerInput = setTimeout(() => {
          // this.echartsFn();
          this.updateFn();
        }, 1000);
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#theme-set-color",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxis-set-title-color",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#xAxis-set-text-color",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxis-set-title-color",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#yAxis-set-text-color",
          "yAxisSet",
          "y_text_color"
        );
      });
    }
    if (key.includes("zAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#zAxis-set-title-color",
          "zAxisSet",
          "z_title_color"
        );
        this.bindColpickMethods(
          "#zAxis-set-text-color",
          "zAxisSet",
          "z_text_color"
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

  // 绘图
  echartsFn = () => {
    const {
      x_label,
      y_label,
      plot_data,

      depth,
      chartWidth,
      chartColor,
      chartHeight,
      chartStyleArr,

      main_title,
      main_title_size,
      main_title_font,
      main_title_color,

      x_title,
      x_title_font,
      x_title_size,
      x_title_color,
      x_title_margin,
      x_text_font,
      x_text_size,
      x_text_color,
      x_text_margin,
      x_text_interval,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color,
      y_title_margin,
      y_text_font,
      y_text_size,
      y_text_color,
      y_text_margin,
      y_text_interval,

      z_title,
      z_title_font,
      z_title_size,
      z_title_color,
      z_title_margin,
      z_text_font,
      z_text_size,
      z_text_color
    } = this.state;
    let container = document.getElementById("pc-img-box-diagram");
    this.myEcharts && this.myEcharts.clear();
    this.myEcharts = echarts.init(container);
    // var hours = [
    //   "12a",
    //   "1a",
    //   "2a",
    //   "3a",
    //   "4a",
    //   "5a",
    //   "6a",
    //   "7a",
    //   "8a",
    //   "9a",
    //   "10a",
    //   "11a",
    //   "12p",
    //   "1p",
    //   "2p",
    //   "3p",
    //   "4p",
    //   "5p",
    //   "6p",
    //   "7p",
    //   "8p",
    //   "9p",
    //   "10p",
    //   "11p"
    // ];
    // var days = [
    //   "Saturday",
    //   "Friday",
    //   "Thursday",
    //   "Wednesday",
    //   "Tuesday",
    //   "Monday",
    //   "Sunday"
    // ];

    // var data = [
    //   [0, 0, 5],
    //   [0, 1, 1],
    //   [0, 2, 0],
    //   [0, 3, 0],
    //   [0, 4, 0],
    //   [0, 5, 0],
    //   [0, 6, 0],
    //   [0, 7, 0],
    //   [0, 8, 0],
    //   [0, 9, 0],
    //   [0, 10, 0],
    //   [0, 11, 2],
    //   [0, 12, 4],
    //   [0, 13, 1],
    //   [0, 14, 1],
    //   [0, 15, 3],
    //   [0, 16, 4],
    //   [0, 17, 6],
    //   [0, 18, 4],
    //   [0, 19, 4],
    //   [0, 20, 3],
    //   [0, 21, 3],
    //   [0, 22, 2],
    //   [0, 23, 5],
    //   [1, 0, 7],
    //   [1, 1, 0],
    //   [1, 2, 0],
    //   [1, 3, 0],
    //   [1, 4, 0],
    //   [1, 5, 0],
    //   [1, 6, 0],
    //   [1, 7, 0],
    //   [1, 8, 0],
    //   [1, 9, 0],
    //   [1, 10, 5],
    //   [1, 11, 2],
    //   [1, 12, 2],
    //   [1, 13, 6],
    //   [1, 14, 9],
    //   [1, 15, 11],
    //   [1, 16, 6],
    //   [1, 17, 7],
    //   [1, 18, 8],
    //   [1, 19, 12],
    //   [1, 20, 5],
    //   [1, 21, 5],
    //   [1, 22, 7],
    //   [1, 23, 2],
    //   [2, 0, 1],
    //   [2, 1, 1],
    //   [2, 2, 0],
    //   [2, 3, 0],
    //   [2, 4, 0],
    //   [2, 5, 0],
    //   [2, 6, 0],
    //   [2, 7, 0],
    //   [2, 8, 0],
    //   [2, 9, 0],
    //   [2, 10, 3],
    //   [2, 11, 2],
    //   [2, 12, 1],
    //   [2, 13, 9],
    //   [2, 14, 8],
    //   [2, 15, 10],
    //   [2, 16, 6],
    //   [2, 17, 5],
    //   [2, 18, 5],
    //   [2, 19, 5],
    //   [2, 20, 7],
    //   [2, 21, 4],
    //   [2, 22, 2],
    //   [2, 23, 4],
    //   [3, 0, 7],
    //   [3, 1, 3],
    //   [3, 2, 0],
    //   [3, 3, 0],
    //   [3, 4, 0],
    //   [3, 5, 0],
    //   [3, 6, 0],
    //   [3, 7, 0],
    //   [3, 8, 1],
    //   [3, 9, 0],
    //   [3, 10, 5],
    //   [3, 11, 4],
    //   [3, 12, 7],
    //   [3, 13, 14],
    //   [3, 14, 13],
    //   [3, 15, 12],
    //   [3, 16, 9],
    //   [3, 17, 5],
    //   [3, 18, 5],
    //   [3, 19, 10],
    //   [3, 20, 6],
    //   [3, 21, 4],
    //   [3, 22, 4],
    //   [3, 23, 1],
    //   [4, 0, 1],
    //   [4, 1, 3],
    //   [4, 2, 0],
    //   [4, 3, 0],
    //   [4, 4, 0],
    //   [4, 5, 1],
    //   [4, 6, 0],
    //   [4, 7, 0],
    //   [4, 8, 0],
    //   [4, 9, 2],
    //   [4, 10, 4],
    //   [4, 11, 4],
    //   [4, 12, 2],
    //   [4, 13, 4],
    //   [4, 14, 4],
    //   [4, 15, 14],
    //   [4, 16, 12],
    //   [4, 17, 1],
    //   [4, 18, 8],
    //   [4, 19, 5],
    //   [4, 20, 3],
    //   [4, 21, 7],
    //   [4, 22, 3],
    //   [4, 23, 0],
    //   [5, 0, 2],
    //   [5, 1, 1],
    //   [5, 2, 0],
    //   [5, 3, 3],
    //   [5, 4, 0],
    //   [5, 5, 0],
    //   [5, 6, 0],
    //   [5, 7, 0],
    //   [5, 8, 2],
    //   [5, 9, 0],
    //   [5, 10, 4],
    //   [5, 11, 1],
    //   [5, 12, 5],
    //   [5, 13, 10],
    //   [5, 14, 5],
    //   [5, 15, 7],
    //   [5, 16, 11],
    //   [5, 17, 6],
    //   [5, 18, 0],
    //   [5, 19, 5],
    //   [5, 20, 3],
    //   [5, 21, 4],
    //   [5, 22, 2],
    //   [5, 23, 0],
    //   [6, 0, 1],
    //   [6, 1, 0],
    //   [6, 2, 0],
    //   [6, 3, 0],
    //   [6, 4, 0],
    //   [6, 5, 0],
    //   [6, 6, 0],
    //   [6, 7, 0],
    //   [6, 8, 0],
    //   [6, 9, 0],
    //   [6, 10, 1],
    //   [6, 11, 0],
    //   [6, 12, 2],
    //   [6, 13, 1],
    //   [6, 14, 3],
    //   [6, 15, 4],
    //   [6, 16, 0],
    //   [6, 17, 0],
    //   [6, 18, 0],
    //   [6, 19, 0],
    //   [6, 20, 1],
    //   [6, 21, 2],
    //   [6, 22, 2],
    //   [6, 23, 6]
    // ];

    let options = {
      title: {
        text: main_title,
        textStyle: {
          fontSize: main_title_size,
          color: main_title_color,
          fontFamily: main_title_font
        },
        textAlign: "center",
        left: "50%"
      },
      tooltip: {},
      visualMap: {
        max: 20,
        top: "50%",
        right: 0,
        inRange: {
          color: heatMapColors[chartColor]
        }
      },
      xAxis3D: {
        type: "category",
        data: x_label,
        // data: hours,
        name: x_title,
        nameGap: x_title_margin,
        nameTextStyle: {
          color: x_title_color,
          fontSize: x_title_size,
          fontFamily: x_title_font
        },
        axisLabel: {
          interval: Number(x_text_interval),
          margin: Number(x_text_margin),
          textStyle: {
            color: x_text_color,
            fontSize: x_text_size,
            fontFamily: x_text_font,
            align: "middle"
          }
        }
      },
      yAxis3D: {
        type: "category",
        data: y_label,
        // data: days,
        name: y_title,
        nameGap: y_title_margin,
        nameTextStyle: {
          color: y_title_color,
          fontSize: y_title_size,
          fontFamily: y_title_font
        },
        axisLabel: {
          interval: Number(y_text_interval),
          margin: Number(y_text_margin),
          textStyle: {
            color: y_text_color,
            fontSize: y_text_size,
            fontFamily: y_text_font
          }
        }
      },
      zAxis3D: {
        type: "value",
        name: z_title,
        nameGap: z_title_margin,
        nameTextStyle: {
          color: z_title_color,
          fontSize: z_title_size,
          fontFamily: z_title_font
        },
        axisLabel: {
          textStyle: {
            color: z_text_color,
            fontSize: z_text_size,
            fontFamily: z_text_font
          }
        }
      },
      grid3D: {
        boxWidth: chartWidth,
        boxHeight: chartHeight,
        boxDepth: depth,
        viewControl: {
          // projection: 'orthographic'
        },
        splitLine: {
          show: chartStyleArr[0].checked
        },
        splitArea: {
          show: chartStyleArr[1].checked
        },
        light: {
          main: {
            intensity: 1.2,
            shadow: true
          },
          ambient: {
            intensity: 0.3
          }
        }
      },
      series: [
        {
          type: "bar3D",
          data: plot_data.map(function(item) {
            return {
              value: [item[1], item[0], item[2]]
            };
          }),
          shading: "lambert",

          // label: {
          //   textStyle: {
          //     fontSize: 16,
          //     borderWidth: 1
          //   }
          // },

          emphasis: {
            label: {
              textStyle: {
                fontSize: 20,
                color: "#43aeff",
                fontWeight: "bold"
              }
            },
            itemStyle: {
              color: "#43aeff"
            }
          }
        }
      ]
    };

    this.myEcharts.setOption(options);
    // echarts自适应
    window.onresize = this.myEcharts.resize;
    // 下面写法可以让多个图例自适应;
    // window.onresize = function() {
    //   myEcharts.resize();
    // };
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
      error,
      width,
      height,
      columns,
      x_label,
      y_label,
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
      // handleFetchPostJson(api.arc, {
      plot_name: "TDBarPlot",
      data_file: plot_file_path,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState(
            {
              tab: 1,
              ...data.plot_data,
              project_id: data.project_id
            },
            () => {
              this.echartsFn();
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
              sessionStorage.setItem(
                "barDiagram3D",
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
  updateFn = value => {
    const { project_id, plot_data } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          if (!plot_data.length) return;
          this.echartsFn();
          history.replace(location.pathname);
          sessionStorage.setItem("barDiagram3D", JSON.stringify(this.state));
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

      depth,
      chartWidth,
      chartColor,
      chartHeight,
      chartStyleArr,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_title,
      x_title_font,
      x_title_size,
      x_title_color,
      x_text_font,
      x_text_size,
      x_text_color,
      x_text_margin,
      x_title_margin,
      x_text_interval,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color,
      y_text_font,
      y_text_size,
      y_text_color,
      y_text_margin,
      y_title_margin,
      y_text_interval,

      z_title,
      z_title_font,
      z_title_size,
      z_title_color,
      z_text_font,
      z_text_size,
      z_text_color,
      z_title_margin
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="3D旋转柱状图"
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
                    <TooltipComponent content="图表设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ChartColorsComponent
                    labelName="图表颜色"
                    selectValue={chartColor}
                    colorArrIcon={heatMapColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "chartColor", "chartSet")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    chartColorsBox={{
                      paddingLeft: 25
                    }}
                  />

                  <MultiCheckboxComponent
                    labelName="图表样式"
                    checkedArr={chartStyleArr}
                    checkboxChartChange={(value, index) =>
                      this.multiChange(value, index, "chartStyle")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    checkedStyle={{
                      marginLeft: 20
                    }}
                    checkboxStyle={{
                      marginBottom: 20
                    }}
                    checkedContainer={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                  />
                  <WidthHeightComponent
                    leftValue={chartWidth}
                    rightValue={chartHeight}
                    inputChange={this.sliderChange}
                  />

                  <NodeSizeInput
                    iconType="symbol"
                    labelName="图形深度"
                    iconLeft="icon-flat"
                    iconRight="icon-solid"
                    sliderValue={Number(depth)}
                    sliderChange={value =>
                      this.sliderChange(value, "depth", "slider")
                    }
                    inputValue={depth}
                    inputChange={e =>
                      this.sliderChange(e.target.value, "depth", "input")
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
                      this.sliderChange(e.target.value, "main_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "themeSet");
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
                    colorClass="xAxis-set-title-color"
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
                  <InputAddonComponent
                    labelName="标题轴间距"
                    inputValue={x_title_margin}
                    onChange={e =>
                      this.sliderChange(e.target.value, "x_title_margin")
                    }
                    inputStyle={{
                      width: 230,
                      marginLeft: 20
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    inputAddonStyle={{
                      paddingLeft: 25,
                      marginTop: 24,
                      marginBottom: 15
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={x_text_color}
                    sizeValue={x_text_size}
                    colorClass="xAxis-set-text-color"
                    familyValue={x_text_font}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_text_size" : "x_text_font";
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
                  <InputAddonComponent
                    labelName="标签隐藏"
                    inputValue={x_text_interval}
                    onChange={e =>
                      this.sliderChange(e.target.value, "x_text_interval")
                    }
                    inputStyle={{
                      width: 230,
                      marginLeft: 20
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    inputAddonStyle={{
                      paddingLeft: 25,
                      marginTop: 24,
                      marginBottom: 15
                    }}
                  />
                  <InputAddonComponent
                    labelName="标签轴间距"
                    inputValue={x_text_margin}
                    onChange={e =>
                      this.sliderChange(e.target.value, "x_text_margin")
                    }
                    inputStyle={{
                      width: 230,
                      marginLeft: 20
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    inputAddonStyle={{
                      paddingLeft: 25,
                      marginTop: 24,
                      marginBottom: 15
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
                    colorClass="yAxis-set-title-color"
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
                  <InputAddonComponent
                    labelName="标题轴间距"
                    inputValue={y_title_margin}
                    onChange={e =>
                      this.sliderChange(e.target.value, "y_title_margin")
                    }
                    inputStyle={{
                      width: 230,
                      marginLeft: 20
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    inputAddonStyle={{
                      paddingLeft: 25,
                      marginTop: 24,
                      marginBottom: 15
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={y_text_color}
                    sizeValue={y_text_size}
                    colorClass="yAxis-set-text-color"
                    familyValue={y_text_font}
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
                  <InputAddonComponent
                    labelName="标签隐藏"
                    inputValue={y_text_interval}
                    onChange={e =>
                      this.sliderChange(e.target.value, "y_text_interval")
                    }
                    inputStyle={{
                      width: 230,
                      marginLeft: 20
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    inputAddonStyle={{
                      paddingLeft: 25,
                      marginTop: 24,
                      marginBottom: 15
                    }}
                  />
                  <InputAddonComponent
                    labelName="标签轴间距"
                    inputValue={y_text_margin}
                    onChange={e =>
                      this.sliderChange(e.target.value, "y_text_margin")
                    }
                    inputStyle={{
                      width: 230,
                      marginLeft: 20
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    inputAddonStyle={{
                      paddingLeft: 25,
                      marginTop: 24,
                      marginBottom: 15
                    }}
                  />
                </Panel>
                <Panel
                  key="zAxisSet"
                  header={
                    <TooltipComponent content="Z轴设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={z_title}
                    colorBg={z_title_color}
                    sizeValue={z_title_size}
                    familyValue={z_title_font}
                    colorClass="zAxis-set-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "z_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "z_title_size" : "z_title_font";
                      this.selectChange(value, font, "zAxisSet");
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
                  <InputAddonComponent
                    labelName="标题轴间距"
                    inputValue={z_title_margin}
                    onChange={e =>
                      this.sliderChange(e.target.value, "z_title_margin")
                    }
                    inputStyle={{
                      width: 230,
                      marginLeft: 20
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    inputAddonStyle={{
                      paddingLeft: 25,
                      marginTop: 24,
                      marginBottom: 15
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={z_text_color}
                    sizeValue={z_text_size}
                    colorClass="zAxis-set-text-color"
                    familyValue={z_text_font}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "z_text_size" : "z_text_font";
                      this.selectChange(value, font, "zAxisSet");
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
