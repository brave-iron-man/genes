import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import echarts from "echarts/lib/echarts";
import "echarts/lib/chart/parallel";
// import "echarts/lib/component/tooltip";
// import "echarts/lib/component/toolbox";
import "echarts/lib/component/title";
import "echarts/lib/component/legend";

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
  MultiCheckedIconComponent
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
let timerResize = null;
let timerSelect = null;
const opacityRe = /^((0(\.|(\.\d{0,1})?))|1)?$/;
const lineRe = /^(([0-4](\.|(\.\d{0,1})?))|5)?$/;
const axisLineRe = /^(([0-9](\.|(\.\d{0,1})?))|10)?$/;

const layoutArr = [
  {
    name: "水平",
    value: "horizontal"
  },
  {
    name: "垂直",
    value: "vertical"
  }
];

const lineArr = [
  {
    name: (
      <img src={require("./../../image/plot_line.svg")} style={{ width: 60 }} />
    ),
    value: "solid"
  },
  {
    name: (
      <img
        src={require("./../../image/plot_spacing.svg")}
        style={{ width: 60 }}
      />
    ),
    value: "dashed"
  },
  {
    name: (
      <img src={require("./../../image/plot_dot.svg")} style={{ width: 60 }} />
    ),
    value: "dotted"
  }
];

const blurObj = {
  line_width: 1,
  line_opacity: 1,
  axis_line_width: 1
};
export default class ParallelPlot extends Component {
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
    modalVisible: false,
    parallelAxis: [],

    colorsArr: discreteColorsCollection["NPG"],
    color_name: "NPG",
    layout: "horizontal",

    line_width: 1,
    line_opacity: 1,
    line_style: "solid",
    line_group: "",
    lineGroup: [],

    main_title: "",
    main_title_font: "Arial",
    main_title_size: 14,
    main_title_color: "#000000",

    axis_label_font: "Arial",
    axis_label_size: 12,
    axis_label_color: "#000000",
    axis_line_width: 1,
    axis_line_style: "solid",
    axis_line_color: "#000000",
    axis_title_font: "Arial",
    axis_title_size: 14,
    axis_title_color: "#000000",

    legend_label_font: "Arial",
    legend_label_size: 12,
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
    } else if (sessionStorage.getItem("ParallelPlot")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("ParallelPlot")),
          zoomIn: false
        },
        () => {
          this.parallelChart();
        }
      );
    } else {
      this.sampleFn("default");
    }
    // $(window).bind("resize", this.resizeFn);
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
    clearTimeout(timerResize);
    clearTimeout(timerSelect);
    sessionStorage.removeItem("ParallelPlot");
    // $(window).unbind("resize", this.resizeFn);
  }

  // 示例接口
  sampleFn = type => {
    let { colorsArr } = this.state;
    handleFetchGet(api.common_sample + "?plot_type=ParallelPlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              // plot_data: data.json.plot_data,
              plot_file_path: data.data.data_path,
              ...this.dataFn(
                data.json.plot_data.data,
                data.json.plot_data.axisTitle,
                colorsArr
              )
            };
          }
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.parallelChart();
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
              ...this.dataFn(
                data.plot_data.plot_data.data,
                data.plot_data.plot_data.axisTitle,
                colorsArr
              )
            },
            () => {
              this.parallelChart();
              sessionStorage.setItem(
                "ParallelPlot",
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
    const { colorsArr, submitState, plot_file_path } = this.state;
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
      plot_name: "ParallelPlot",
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
            ...this.dataFn(
              data.plot_data.plot_data.data,
              data.plot_data.plot_data.axisTitle,
              colorsArr
            )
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
              this.parallelChart();
              sessionStorage.setItem(
                "ParallelPlot",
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
          sessionStorage.setItem("ParallelPlot", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  resizeFn = () => {
    this.setState({
      update: true
    });
    clearTimeout(timerResize);
    timerResize = setTimeout(() => {
      clearTimeout(timerResize);
      if (this.state.update && this.state.plot_data.length) {
        this.parallelChart();
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  legendFn = (arr, colorsArr) => {
    let legendArr = [];
    arr.forEach((item, index) => {
      if (!index) {
        legendArr.push(
          {
            selected: true,
            name: item.targetName,
            color: colorsArr[0]
          },
          {
            selected: false,
            name: item.realName,
            color: colorsArr[1]
          }
        );
        item.ranges.forEach((val, j) => {
          legendArr.push({
            name: val.name,
            selected: false,
            color: colorsArr[(j % colorsArr.length) + 2]
          });
        });
      }
    });
    return legendArr;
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
    let { plot_data, lineGroup, line_group } = this.state;
    if (name === "color_name") {
      obj = {
        colorsArr: discreteColorsCollection[value]
      };
    } else if (name === "line_group") {
      obj = {
        line_style: lineGroup[value].group
      };
    } else if (name === "line_style") {
      lineGroup[line_group].group = value;
      plot_data[line_group].lineStyle.type = value;
    } else if (name === "line_width" || name === "line_opacity") {
      let lineType = name === "line_width" ? "width" : "opacity";
      plot_data.forEach(item => {
        item.lineStyle[lineType] = value;
      });
    }

    this.setState(
      {
        ...obj,
        lineGroup,
        plot_data,
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
          this.parallelChart();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
  };

  inputChange = (value, name) => {
    let Obj = {};
    let { plot_data } = this.state;
    if (name === "line_width") {
      if (!lineRe.test(value)) return;
      plot_data.forEach(item => {
        item.lineStyle.width = value;
      });
    } else if (name === "line_opacity") {
      if (!opacityRe.test(value)) return;
      plot_data.forEach(item => {
        item.lineStyle.opacity = value;
      });
    } else if (name === "axis_line_width") {
      if (!axisLineRe.test(value)) return;
    }
    this.setState(
      {
        plot_data,
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.parallelChart();
          this.updateFn();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
  };

  inputBlur = (value, type) => {
    let { plot_data } = this.state;
    if (!this.state[type]) {
      if (type === "line_width") {
        plot_data.forEach(item => {
          item.lineStyle.width = blurObj[type];
        });
      } else if (type === "line_opacity") {
        plot_data.forEach(item => {
          item.lineStyle.opacity = blurObj[type];
        });
      }
      this.setState(
        {
          [type]: blurObj[type]
        },
        () => {
          this.parallelChart();
          this.updateFn();
        }
      );
    }
  };
  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#themeSet-title-color",
          "themeSet",
          "main_title_color"
        );
      });
    }

    if (key.includes("axisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#axisSet-title-color",
          "axisSet",
          "axis_title_color"
        );
        this.bindColpickMethods(
          "#axisSet-label-color",
          "axisSet",
          "axis_label_color"
        );
        this.bindColpickMethods(
          "#axisSet-line-color",
          "axisSet",
          "axis_line_color"
        );
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#lgendSet-label-color",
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
        this.setState(
          {
            [name]: "#" + hex
          },
          () => {
            this.updateFn();
            this.parallelChart();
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
        this.parallelChart();
      }
    );
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) return;
    let svg = document.querySelector("#pci-img-parallel svg");
    downloadImg(
      svg,
      "平行线图",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  customColorChange = () => {
    this.setState({
      modalVisible: true
    });
  };

  selectColorCallback = (type, lineGroup, color_name) => {
    let obj = {};
    if (type === "ok") {
      let colorsArr = [];
      if (lineGroup.length >= discreteColorsCollection[color_name].length) {
        lineGroup.forEach(item => {
          colorsArr.push(item.color);
        });
      } else {
        discreteColorsCollection[color_name].forEach((item, index) => {
          colorsArr.push(
            lineGroup.length - 1 >= index ? lineGroup[index].color : item
          );
        });
      }
      obj = {
        colorsArr,
        color_name,
        lineGroup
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
          this.parallelChart();
        }
      }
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
      line_style,
      line_group,
      lineGroup,
      colorsArr,
      plot_data,
      cloudFile,
      submitTxt,
      project_id,
      dataSource,
      submitState,
      modalVisible,
      sample_path,
      uploadState,
      isFontweight,
      parallelAxis,
      plot_file_path,

      ...other
    } = this.state;
    return {
      ...other
    };
  };

  dataFn = (data, axisTitleArr, colorsArr) => {
    // let { colorsArr } = this.state;
    let lineGroup = [];
    let parallelAxis = [];
    // let data = [
    //   {
    //     name: "北京",
    //     data: [
    //       [1, 55, 9, 56, "良"],
    //       [2, 25, 11, 21, "优"],
    //       [3, 56, 7, 63, "良"],
    //       [4, 33, 7, 29, "优"],
    //       [5, 42, 24, 44, "优"],
    //       [6, 82, 58, 90, "良"],
    //       [7, 74, 49, 77, "良"],
    //       [8, 78, 55, 80, "良"],
    //       [9, 267, 216, 280, "重度污染"],
    //       [10, 185, 127, 216, "中度污染"],
    //       [11, 39, 19, 38, "优"],
    //       [12, 41, 11, 40, "优"],
    //       [13, 64, 38, 74, "良"],
    //       [14, 108, 79, 120, "轻度污染"],
    //       [15, 108, 63, 116, "轻度污染"],
    //       [16, 33, 6, 29, "优"],
    //       [17, 94, 66, 110, "良"],
    //       [18, 186, 142, 192, "中度污染"],
    //       [19, 57, 31, 54, "良"],
    //       [20, 22, 8, 17, "优"],
    //       [21, 39, 15, 36, "优"],
    //       [22, 94, 69, 114, "良"],
    //       [23, 99, 73, 110, "良"],
    //       [24, 31, 12, 30, "优"],
    //       [25, 42, 27, 43, "优"],
    //       [26, 154, 117, 157, "中度污染"],
    //       [27, 234, 185, 230, "重度污染"],
    //       [28, 160, 120, 186, "中度污染"],
    //       [29, 134, 96, 165, "轻度污染"],
    //       [30, 52, 24, 60, "良"],
    //       [31, 46, 5, 49, "优"]
    //     ]
    //   },
    //   {
    //     name: "上海",
    //     data: [
    //       [1, 91, 45, 125, "良"],
    //       [2, 65, 27, 78, "良"],
    //       [3, 83, 60, 84, "良"],
    //       [4, 109, 81, 121, "轻度污染"],
    //       [5, 106, 77, 114, "轻度污染"],
    //       [6, 109, 81, 121, "轻度污染"],
    //       [7, 106, 77, 114, "轻度污染"],
    //       [8, 89, 65, 78, "良"],
    //       [9, 53, 33, 47, "良"],
    //       [10, 80, 55, 80, "良"],
    //       [11, 117, 81, 124, "轻度污染"],
    //       [12, 99, 71, 142, "良"],
    //       [13, 95, 69, 130, "良"],
    //       [14, 116, 87, 131, "轻度污染"],
    //       [15, 108, 80, 121, "轻度污染"],
    //       [16, 134, 83, 167, "轻度污染"],
    //       [17, 79, 43, 107, "良"],
    //       [18, 71, 46, 89, "良"],
    //       [19, 97, 71, 113, "良"],
    //       [20, 84, 57, 91, "良"],
    //       [21, 87, 63, 101, "良"],
    //       [22, 104, 77, 119, "轻度污染"],
    //       [23, 87, 62, 100, "良"],
    //       [24, 168, 128, 172, "中度污染"],
    //       [25, 65, 45, 51, "良"],
    //       [26, 39, 24, 38, "优"],
    //       [27, 39, 24, 39, "优"],
    //       [28, 93, 68, 96, "良"],
    //       [29, 188, 143, 197, "中度污染"],
    //       [30, 174, 131, 174, "中度污染"],
    //       [31, 187, 143, 201, "中度污染"]
    //     ]
    //   }
    // ];

    // let axisTitleArr = ["日期", "AQI", "PM2.5", "PM10"];
    // let axisTitleArr = ["日期", "AQI", "PM2.5", "PM10", "等级"];
    // let categoryArr = [
    //   "优",
    //   "良",
    //   "轻度污染",
    //   "中度污染",
    //   "重度污染",
    //   "严重污染"
    // ];
    axisTitleArr.forEach((item, index) => {
      parallelAxis.push({
        dim: index,
        name: item
      });
    });
    // parallelAxis[axisTitleArr.length - 1].type = "category";
    // parallelAxis[axisTitleArr.length - 1].data = categoryArr;

    data.forEach((item, index) => {
      lineGroup.push({
        name: item.name,
        value: index,
        group: "solid",
        selected: !index,
        color: colorsArr[index % colorsArr.length]
      });
      item.type = "parallel";
      item.lineStyle = {
        type: "solid",
        width: 1,
        opacity: 1
      };
    });

    return {
      lineGroup,
      parallelAxis,
      line_group: 0,
      plot_data: data,
      line_style: "solid"
    };
  };

  // 绘图方法
  parallelChart = () => {
    const {
      parallelAxis,
      colorsArr,
      plot_data,
      line_group,
      lineGroup,

      layout,
      color_name,

      line_width,
      line_opacity,
      line_style,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      axis_label_font,
      axis_label_size,
      axis_label_color,

      axis_line_width,
      axis_line_style,
      axis_line_color,

      axis_title_font,
      axis_title_size,
      axis_title_color,

      legend_label_font,
      legend_label_size,
      legend_label_color
    } = this.state;

    if (!plot_data.length) return;

    let container = document.querySelector("#pci-img-parallel");
    this.myEcharts && this.myEcharts.clear();
    this.myEcharts = echarts.init(container, null, { renderer: "svg" });
    let options = {
      color: colorsArr,
      title: {
        text: main_title,
        left: "center",
        padding: [10, 0, 0, 0],
        textStyle: {
          color: main_title_color,
          fontFamily: main_title_font,
          fontSize: main_title_size
        }
      },
      // tooltip: {},
      legend: {
        bottom: 0,
        data: lineGroup,
        textStyle: {
          color: legend_label_color,
          fontFamily: legend_label_font,
          fontSize: legend_label_size
        }
      },
      parallelAxis: parallelAxis,
      parallel: {
        top: "11%",
        right: "13%",
        layout: layout,
        parallelAxisDefault: {
          nameLocation: "end",
          nameTextStyle: {
            fontSize: axis_title_size,
            fontFamily: axis_title_font,
            color: axis_title_color
          },
          axisLine: {
            lineStyle: {
              type: axis_line_style,
              color: axis_line_color,
              width: axis_line_width
            }
          },
          axisLabel: {
            color: axis_label_color,
            fontSize: axis_label_size,
            fontFamily: axis_label_font
          }
        }
      },
      series: plot_data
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

      line_group,
      lineGroup,

      layout,
      color_name,

      line_width,
      line_opacity,
      line_style,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      axis_label_font,
      axis_label_size,
      axis_label_color,
      axis_line_width,
      axis_line_style,
      axis_line_color,
      axis_title_font,
      axis_title_size,
      axis_title_color,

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
            category_color={lineGroup}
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
              title="平行线图"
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
                id="pci-img-parallel"
                className={`pci-img-parallel ${
                  zoomIn ? " pci-img-svg--zoom" : ""
                }`}
                style={{
                  position: "absolute",
                  width: "80%",
                  minWidth: 500,
                  height: "100%",
                  top: "50%",
                  left: "50%",
                  paddingBottom: 20,
                  transform: "translate(-50%, -50%)"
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
                  <RadioWordwrap
                    value={layout}
                    labelName="图表方向"
                    radioArr={layoutArr}
                    radioStyle={{
                      paddingLeft: 25,
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "layout")}
                  />
                </Panel>
                <Panel
                  key="trendLineSet"
                  header={
                    <TooltipComponent
                      content="趋势线设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <MultiSelectComponent
                    labelName="样式"
                    selectLeftValue={line_group}
                    selectRightValue={line_style}
                    selectLeftArr={lineGroup}
                    selectRightArr={lineArr}
                    selectLeftChange={value =>
                      this.selectChange(value, "line_group")
                    }
                    selectRightChange={value =>
                      this.selectChange(value, "line_style")
                    }
                    labelNameStyle={{
                      display: "inline-block",
                      marginLeft: 25,
                      width: 86
                    }}
                    selectStyle={{
                      marginLeft: 4
                    }}
                  />
                  <NodeSizeInput
                    endMax={10}
                    step={0.1}
                    sliderMax={10}
                    labelName="粗细"
                    sliderValue={Number(line_width)}
                    sliderChange={value =>
                      this.selectChange(value, "line_width", "slider")
                    }
                    inputValue={line_width.toString()}
                    inputBlur={e =>
                      this.inputBlur(e.target.value, "line_width")
                    }
                    inputChange={e =>
                      this.inputChange(e.target.value, "line_width", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 6
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 225
                    }}
                    inputWrapStyle={{
                      width: 225
                    }}
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={Number(line_opacity)}
                    sliderChange={value =>
                      this.selectChange(value, "line_opacity", "slider")
                    }
                    inputValue={line_opacity.toString()}
                    inputBlur={e =>
                      this.inputBlur(e.target.value, "line_opacity")
                    }
                    inputChange={e =>
                      this.inputChange(e.target.value, "line_opacity", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 6
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 225
                    }}
                    inputWrapStyle={{
                      width: 225
                    }}
                  />
                </Panel>
                <Panel
                  key="axisSet"
                  header={
                    <TooltipComponent
                      content="坐标轴设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    labelName="标题样式"
                    colorBg={axis_title_color}
                    sizeValue={axis_title_size}
                    familyArr={familyStaticArr}
                    familyValue={axis_title_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="axisSet-title-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "axis_title_size" : "axis_title_font";
                      this.selectChange(value, font, "axisSet");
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
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    labelName="标签样式"
                    colorBg={axis_label_color}
                    sizeValue={axis_label_size}
                    familyArr={familyStaticArr}
                    familyValue={axis_label_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="axisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "axis_label_size" : "axis_label_font";
                      this.selectChange(value, font, "axisSet");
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
                      marginTop: 25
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
                    轴线样式
                  </div>
                  <CustomColorComponent
                    colorBg={axis_line_color}
                    labelName="颜色"
                    colorClass="axisSet-line-color"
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
                  <SelectComponent
                    labelName="样式"
                    value={axis_line_style}
                    selectArr={lineArr}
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
                      this.selectChange(value, "axis_line_style")
                    }
                  />
                  <NodeSizeInput
                    endMax={5}
                    step={0.1}
                    sliderMax={5}
                    labelName="粗细"
                    sliderValue={Number(axis_line_width)}
                    sliderChange={value =>
                      this.selectChange(value, "axis_line_width", "slider")
                    }
                    inputValue={axis_line_width.toString()}
                    inputBlur={e =>
                      this.inputBlur(e.target.value, "axis_line_width")
                    }
                    inputChange={e =>
                      this.inputChange(
                        e.target.value,
                        "axis_line_width",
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
                      marginRight: 6
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 225
                    }}
                    inputWrapStyle={{
                      width: 225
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
                    colorClass="lgendSet-label-color"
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
