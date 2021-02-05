import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import * as d3 from "d3";
import $ from "jquery";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  storageFn,
  storageDel,
  colorPrefix,
  downloadImg,
  columnsData,
  gradienLineColors,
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
let resizeTimer = null;
const margin = { top: 20, right: 30, bottom: 30, left: 40 };
export const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 图片"
  }
];
const colorArrIcon = [
  {
    icon: "icon-turbo",
    name: "方案一",
    value: "interpolateTurbo"
  },
  {
    icon: "icon-Greys",
    name: "方案二",
    value: "interpolateGreys"
  },
  {
    icon: "icon-Warm",
    name: "方案三",
    value: "interpolateWarm"
  },
  {
    icon: "icon-Cool",
    name: "方案四",
    value: "interpolateCool"
  },
  {
    icon: "icon-RdPu1",
    name: "方案五",
    value: "interpolateRdPu"
  },
  {
    icon: "icon-YlGnBu",
    name: "方案六",
    value: "interpolateYlGnBu"
  },
  {
    icon: "icon-YlOrRd",
    name: "方案七",
    value: "interpolateYlOrRd"
  },
  {
    icon: "icon-Rainbow",
    name: "方案八",
    value: "interpolateRainbow"
  },
  {
    icon: "icon-Sinebow",
    name: "方案九",
    value: "interpolateSinebow"
  }
];
export default class TimeLinePlot extends Component {
  state = {
    tab: 0,
    error: "",
    width: 0,
    height: 0,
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

    chartColor: "interpolateTurbo",

    x_title: "",
    x_text_font: "Arial",
    x_text_size: "12",
    x_text_color: "#000000",
    x_title_font: "Arial",
    x_title_size: "12",
    x_title_color: "#000000",
    x_text_rotate: "30",

    y_title: "",
    y_text_font: "Arial",
    y_text_size: "12",
    y_text_color: "#000000",
    y_title_font: "Arial",
    y_title_size: "12",
    y_title_color: "#000000"
  };

  componentDidMount() {
    this.container = document.querySelector("#pc-img-box-diagram");
    this.setState(
      {
        width: this.container.clientWidth,
        height: this.container.clientHeight
      },
      () => {
        this.draw();
      }
    );
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("gradientLine")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("gradientLine"))
        },
        () => {
          this.draw();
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
    $(window).unbind("resize", this.resizeFn);
    sessionStorage.removeItem("gradientline");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=TimeLinePlot")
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
              ...data.plot_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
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

  resizeFn = () => {
    this.setState({
      update: true,
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (this.state.update) {
        this.draw();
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

  // 图表展开折叠
  collapseChange = key => {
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
    let total = arr.reduce(function(prev, curr) {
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
      width,
      height,
      plot_data,

      chartColor,

      x_title,
      x_text_font,
      x_text_size,
      x_text_color,
      x_title_font,
      x_title_size,
      x_title_color,
      x_text_rotate,

      y_title,
      y_text_font,
      y_text_size,
      y_text_color,
      y_title_font,
      y_title_size,
      y_title_color
    } = this.state;
    if (!plot_data.length) return;
    $("#pc-img-box-diagram svg").remove();
    var originData = [
      { date: "2011-10-01", value2: 45, value: 62.7 },
      { date: "2011-10-02", value2: 50, value: 59.9 },
      { date: "2011-10-03", value2: 45.2, value: 59.1 },
      { date: "2011-10-04", value2: 50.5, value: 58.8 },
      { date: "2011-10-05", value2: 60, value: 58.7 },
      { date: "2011-10-06", value2: 51, value: 57 },
      { date: "2011-10-07", value2: 48, value: 56.7 },
      { date: "2011-10-08", value2: 50.6, value: 56.8 },
      { date: "2011-10-09", value2: 62, value: 56.7 },
      { date: "2011-10-10", value2: 63, value: 60.1 },
      { date: "2011-10-11", value2: 64, value: 61.1 },
      { date: "2011-10-12", value2: 65, value: 61.5 },
      { date: "2011-10-13", value2: 66, value: 64.3 },
      { date: "2011-10-14", value2: 67, value: 67.1 },
      { date: "2011-10-15", value2: 68, value: 64.6 },
      { date: "2011-10-16", value2: 43, value: 61.6 },
      { date: "2011-10-17", value2: 44, value: 61.1 },
      { date: "2011-10-18", value2: 46, value: 59.2 },
      { date: "2011-10-19", value2: 47, value: 58.9 },
      { date: "2011-10-20", value2: 49, value: 57.2 },
      { date: "2011-10-21", value2: 53, value: 56.4 },
      { date: "2011-10-22", value2: 52, value: 60.7 },
      { date: "2011-10-23", value2: 54, value: 65.1 },
      { date: "2011-10-24", value2: 55, value: 60.9 },
      { date: "2011-10-25", value2: 56, value: 56.1 },
      { date: "2011-10-26", value2: 57, value: 54.6 },
      { date: "2011-10-27", value2: 59, value: 56.1 },
      { date: "2011-10-28", value2: 68.5, value: 58.1 },
      { date: "2011-10-29", value2: 67.5, value: 57.5 },
      { date: "2011-10-30", value2: 66.5, value: 57.7 },
      { date: "2011-10-31", value2: 65.5, value: 55.1 },
      { date: "2011-11-01", value2: 64.5, value: 57.9 },
      { date: "2011-11-02", value2: 63.5, value: 64.6 },
      { date: "2011-11-03", value2: 62.5, value: 56.2 },
      { date: "2011-11-04", value2: 61.5, value: 50.5 },
      { date: "2011-11-05", value2: 60.5, value: 51.3 },
      { date: "2011-11-06", value2: 59.5, value: 52.6 },
      { date: "2011-11-07", value2: 58.5, value: 51.4 },
      { date: "2011-11-08", value2: 57.5, value: 50.6 },
      { date: "2011-11-09", value2: 56.5, value: 54.6 },
      { date: "2011-11-10", value2: 55.5, value: 55.6 },
      { date: "2011-11-11", value2: 54.5, value: 53.9 },
      { date: "2011-11-12", value2: 53.5, value: 54 },
      { date: "2011-11-13", value2: 52.5, value: 53.8 },
      { date: "2011-11-14", value2: 51.5, value: 53.5 },
      { date: "2011-11-15", value2: 50.5, value: 53.4 },
      { date: "2011-11-16", value2: 49.5, value: 52.2 },
      { date: "2011-11-17", value2: 48.5, value: 52.7 },
      { date: "2011-11-18", value2: 47.5, value: 53.1 },
      { date: "2011-11-19", value2: 46.5, value: 49 },
      { date: "2011-11-20", value2: 45.5, value: 50.4 },
      { date: "2011-11-21", value2: 44.5, value: 51.1 },
      { date: "2011-11-22", value2: 43.5, value: 52.3 },
      { date: "2011-11-23", value2: 42.5, value: 54.6 },
      { date: "2011-11-24", value2: 42.8, value: 55.1 },
      { date: "2011-11-25", value2: 43.8, value: 51.5 },
      { date: "2011-11-26", value2: 44.8, value: 53.6 },
      { date: "2011-11-27", value2: 45.8, value: 52.3 },
      { date: "2011-11-28", value2: 46.8, value: 51 },
      { date: "2011-11-29", value2: 47.8, value: 49.5 },
      { date: "2011-11-30", value2: 48.8, value: 49.8 },
      { date: "2011-12-01", value2: 49.8, value: 60.4 },
      { date: "2011-12-02", value2: 50.8, value: 62.2 },
      { date: "2011-12-03", value2: 51.8, value: 58.3 },
      { date: "2011-12-04", value2: 52.8, value: 52.7 },
      { date: "2011-12-05", value2: 53.8, value: 51.5 },
      { date: "2011-12-06", value2: 54.8, value: 49.9 },
      { date: "2011-12-07", value2: 55.8, value: 48.6 },
      { date: "2011-12-08", value2: 56.8, value: 46.4 },
      { date: "2011-12-09", value2: 57.8, value: 49.8 },
      { date: "2011-12-10", value2: 58.8, value: 52.1 },
      { date: "2011-12-11", value2: 59.8, value: 48.8 },
      { date: "2011-12-12", value2: 60.8, value: 47.4 },
      { date: "2011-12-13", value2: 61.8, value: 47.2 },
      { date: "2011-12-14", value2: 62.8, value: 46.1 },
      { date: "2011-12-15", value2: 63.8, value: 48.8 },
      { date: "2011-12-16", value2: 64.8, value: 47.9 },
      { date: "2011-12-17", value2: 65.8, value: 49.8 },
      { date: "2011-12-18", value2: 66.8, value: 49.1 },
      { date: "2011-12-19", value2: 67.8, value: 48.3 },
      { date: "2011-12-20", value2: 68.8, value: 49.3 },
      { date: "2011-12-21", value2: 68.4, value: 48.4 },
      { date: "2011-12-22", value2: 67.4, value: 53.3 },
      { date: "2011-12-23", value2: 66.4, value: 47.5 },
      { date: "2011-12-24", value2: 65.4, value: 47.9 },
      { date: "2011-12-25", value2: 64.4, value: 48.9 },
      { date: "2011-12-26", value2: 63.4, value: 45.9 },
      { date: "2011-12-27", value2: 62.4, value: 47.2 },
      { date: "2011-12-28", value2: 61.4, value: 48.9 },
      { date: "2011-12-29", value2: 60.4, value: 50.9 },
      { date: "2011-12-30", value2: 59.4, value: 52.9 },
      { date: "2011-12-31", value2: 58.4, value: 50.1 },
      { date: "2012-01-01", value2: 57.4, value: 53.9 },
      { date: "2012-01-02", value2: 56.4, value: 53.1 },
      { date: "2012-01-03", value2: 55.4, value: 49.7 },
      { date: "2012-01-04", value2: 54.4, value: 52.7 },
      { date: "2012-01-05", value2: 53.4, value: 52.6 },
      { date: "2012-01-06", value2: 52.4, value: 49 },
      { date: "2012-01-07", value2: 51.4, value: 51 },
      { date: "2012-01-08", value2: 50.4, value: 56.8 },
      { date: "2012-01-09", value2: 49.4, value: 52.3 },
      { date: "2012-01-10", value2: 48.4, value: 51.6 },
      { date: "2012-01-11", value2: 47.4, value: 49.8 },
      { date: "2012-01-12", value2: 46.4, value: 51.9 },
      { date: "2012-01-13", value2: 45.4, value: 53.7 },
      { date: "2012-01-14", value2: 44.4, value: 52.9 },
      { date: "2012-01-15", value2: 43.4, value: 49.7 },
      { date: "2012-01-16", value2: 42.4, value: 45.3 },
      { date: "2012-01-17", value2: 42.2, value: 43.6 },
      { date: "2012-01-18", value2: 43.2, value: 45 },
      { date: "2012-01-19", value2: 44.2, value: 47.3 },
      { date: "2012-01-20", value2: 45.2, value: 51.4 },
      { date: "2012-01-21", value2: 46.2, value: 53.7 },
      { date: "2012-01-22", value2: 47.2, value: 48.3 },
      { date: "2012-01-23", value2: 48.2, value: 52.9 },
      { date: "2012-01-24", value2: 49.2, value: 49.1 },
      { date: "2012-01-25", value2: 50.2, value: 52.1 },
      { date: "2012-01-26", value2: 51.2, value: 53.6 },
      { date: "2012-01-27", value2: 52.2, value: 50.4 },
      { date: "2012-01-28", value2: 53.2, value: 50.3 },
      { date: "2012-01-29", value2: 54.2, value: 53.8 },
      { date: "2012-01-30", value2: 55.2, value: 51.9 },
      { date: "2012-01-31", value2: 56.2, value: 50 },
      { date: "2012-02-01", value2: 57.2, value: 50 },
      { date: "2012-02-02", value2: 58.2, value: 51.3 },
      { date: "2012-02-03", value2: 59.2, value: 51.5 },
      { date: "2012-02-04", value2: 60.2, value: 52 },
      { date: "2012-02-05", value2: 61.2, value: 53.8 },
      { date: "2012-02-06", value2: 62.2, value: 54.6 },
      { date: "2012-02-07", value2: 63.2, value: 54.3 },
      { date: "2012-02-08", value2: 64.2, value: 51.9 },
      { date: "2012-02-09", value2: 65.2, value: 53.8 },
      { date: "2012-02-10", value2: 66.2, value: 53.9 },
      { date: "2012-02-11", value2: 67.2, value: 52.3 },
      { date: "2012-02-12", value2: 68.2, value: 50.1 },
      { date: "2012-02-13", value2: 68.1, value: 49.5 },
      { date: "2012-02-14", value2: 67.1, value: 48.6 },
      { date: "2012-02-15", value2: 66.1, value: 49.9 },
      { date: "2012-02-16", value2: 65.1, value: 52.4 },
      { date: "2012-02-17", value2: 64.1, value: 49.9 },
      { date: "2012-02-18", value2: 63.1, value: 51.6 },
      { date: "2012-02-19", value2: 62.1, value: 47.8 },
      { date: "2012-02-20", value2: 61.1, value: 48.7 },
      { date: "2012-02-21", value2: 60.1, value: 49.7 },
      { date: "2012-02-22", value2: 59.1, value: 53.4 },
      { date: "2012-02-23", value2: 58.1, value: 54.1 },
      { date: "2012-02-24", value2: 57.1, value: 55.9 },
      { date: "2012-02-25", value2: 56.1, value: 51.7 },
      { date: "2012-02-26", value2: 55.1, value: 47.7 },
      { date: "2012-02-27", value2: 54.1, value: 45.4 },
      { date: "2012-02-28", value2: 53.1, value: 47 },
      { date: "2012-02-29", value2: 52.1, value: 49.8 },
      { date: "2012-03-01", value2: 51.1, value: 48.9 },
      { date: "2012-03-02", value2: 50.1, value: 48.1 },
      { date: "2012-03-03", value2: 49.1, value: 50.7 },
      { date: "2012-03-04", value2: 48.1, value: 55 },
      { date: "2012-03-05", value2: 47.1, value: 48.8 },
      { date: "2012-03-06", value2: 46.1, value: 48.4 },
      { date: "2012-03-07", value2: 45.1, value: 49.9 },
      { date: "2012-03-08", value2: 44.1, value: 49.2 },
      { date: "2012-03-09", value2: 43.1, value: 51.7 },
      { date: "2012-03-10", value2: 42.1, value: 49.3 },
      { date: "2012-03-11", value2: 42.6, value: 50 },
      { date: "2012-03-12", value2: 43.6, value: 48.6 },
      { date: "2012-03-13", value2: 44.6, value: 53.9 },
      { date: "2012-03-14", value2: 45.6, value: 55.2 },
      { date: "2012-03-15", value2: 46.6, value: 55.9 },
      { date: "2012-03-16", value2: 47.6, value: 54.6 },
      { date: "2012-03-17", value2: 48.6, value: 48.2 },
      { date: "2012-03-18", value2: 49.6, value: 47.1 },
      { date: "2012-03-19", value2: 50.6, value: 45.8 },
      { date: "2012-03-20", value2: 51.6, value: 49.7 },
      { date: "2012-03-21", value2: 52.6, value: 51.4 },
      { date: "2012-03-22", value2: 53.6, value: 51.4 },
      { date: "2012-03-23", value2: 54.6, value: 48.4 },
      { date: "2012-03-24", value2: 55.6, value: 49 },
      { date: "2012-03-25", value2: 56.6, value: 46.4 },
      { date: "2012-03-26", value2: 57.6, value: 49.7 },
      { date: "2012-03-27", value2: 58.6, value: 54.1 },
      { date: "2012-03-28", value2: 59.6, value: 54.6 },
      { date: "2012-03-29", value2: 60.6, value: 52.3 },
      { date: "2012-03-30", value2: 61.6, value: 54.5 },
      { date: "2012-03-31", value2: 62.6, value: 56.2 },
      { date: "2012-04-01", value2: 63.6, value: 51.1 },
      { date: "2012-04-02", value2: 64.6, value: 50.5 },
      { date: "2012-04-03", value2: 65.6, value: 52.2 },
      { date: "2012-04-04", value2: 66.6, value: 50.6 },
      { date: "2012-04-05", value2: 67.6, value: 47.9 },
      { date: "2012-04-06", value2: 68.6, value: 47.4 },
      { date: "2012-04-07", value2: 68.7, value: 49.4 },
      { date: "2012-04-08", value2: 67.7, value: 50 },
      { date: "2012-04-09", value2: 66.7, value: 51.3 },
      { date: "2012-04-10", value2: 65.7, value: 53.8 },
      { date: "2012-04-11", value2: 64.7, value: 52.9 },
      { date: "2012-04-12", value2: 63.7, value: 53.9 },
      { date: "2012-04-13", value2: 62.7, value: 50.2 },
      { date: "2012-04-14", value2: 61.7, value: 50.9 },
      { date: "2012-04-15", value2: 60.7, value: 51.5 },
      { date: "2012-04-16", value2: 59.7, value: 51.9 },
      { date: "2012-04-17", value2: 58.7, value: 53.2 },
      { date: "2012-04-18", value2: 59.7, value: 53 },
      { date: "2012-04-19", value2: 58.7, value: 55.1 },
      { date: "2012-04-20", value2: 57.7, value: 55.8 },
      { date: "2012-04-21", value2: 56.7, value: 58 },
      { date: "2012-04-22", value2: 55.7, value: 52.8 },
      { date: "2012-04-23", value2: 54.7, value: 55.1 },
      { date: "2012-04-24", value2: 53.7, value: 57.9 },
      { date: "2012-04-25", value2: 52.7, value: 57.5 },
      { date: "2012-04-26", value2: 51.7, value: 55.3 },
      { date: "2012-04-27", value2: 50.7, value: 53.5 },
      { date: "2012-04-28", value2: 49.7, value: 54.7 },
      { date: "2012-04-29", value2: 48.7, value: 54 },
      { date: "2012-04-30", value2: 46.7, value: 53.4 },
      { date: "2012-05-01", value2: 45.7, value: 52.7 },
      { date: "2012-05-02", value2: 44.7, value: 50.7 },
      { date: "2012-05-03", value2: 43.7, value: 52.6 },
      { date: "2012-05-04", value2: 42.7, value: 53.4 },
      { date: "2012-05-05", value2: 42.9, value: 53.1 },
      { date: "2012-05-06", value2: 43.9, value: 56.5 },
      { date: "2012-05-07", value2: 44.9, value: 55.3 },
      { date: "2012-05-08", value2: 45.9, value: 52 },
      { date: "2012-05-09", value2: 46.9, value: 52.4 },
      { date: "2012-05-10", value2: 47.9, value: 53.4 },
      { date: "2012-05-11", value2: 48.9, value: 53.1 },
      { date: "2012-05-12", value2: 50.9, value: 49.9 },
      { date: "2012-05-13", value2: 51.9, value: 52 },
      { date: "2012-05-14", value2: 52.9, value: 56 },
      { date: "2012-05-15", value2: 53.9, value: 53 },
      { date: "2012-05-16", value2: 54.9, value: 51 },
      { date: "2012-05-17", value2: 55.9, value: 51.4 },
      { date: "2012-05-18", value2: 56.9, value: 52.2 },
      { date: "2012-05-19", value2: 57.9, value: 52.4 },
      { date: "2012-05-20", value2: 58.9, value: 54.5 },
      { date: "2012-05-21", value2: 59.9, value: 52.8 },
      { date: "2012-05-22", value2: 60.9, value: 53.9 },
      { date: "2012-05-23", value2: 61.9, value: 56.5 },
      { date: "2012-05-24", value2: 62.9, value: 54.7 },
      { date: "2012-05-25", value2: 63.9, value: 52.5 },
      { date: "2012-05-26", value2: 64.9, value: 52.1 },
      { date: "2012-05-27", value2: 65.9, value: 52.2 },
      { date: "2012-05-28", value2: 66.9, value: 52.9 },
      { date: "2012-05-29", value2: 67.9, value: 52.1 },
      { date: "2012-05-30", value2: 68.9, value: 52.1 },
      { date: "2012-05-31", value2: 68.6, value: 53.3 },
      { date: "2012-06-01", value2: 67.6, value: 54.8 },
      { date: "2012-06-02", value2: 66.6, value: 54 },
      { date: "2012-06-03", value2: 65.6, value: 52.3 },
      { date: "2012-06-04", value2: 64.6, value: 55.3 },
      { date: "2012-06-05", value2: 63.6, value: 53.5 },
      { date: "2012-06-06", value2: 62.6, value: 54.1 },
      { date: "2012-06-07", value2: 61.6, value: 53.9 },
      { date: "2012-06-08", value2: 60.6, value: 54.4 },
      { date: "2012-06-09", value2: 59.6, value: 55 },
      { date: "2012-06-10", value2: 58.6, value: 60 },
      { date: "2012-06-11", value2: 57.6, value: 57.2 },
      { date: "2012-06-12", value2: 56.6, value: 55.1 },
      { date: "2012-06-13", value2: 55.6, value: 53.3 },
      { date: "2012-06-14", value2: 54.6, value: 53.4 },
      { date: "2012-06-15", value2: 53.6, value: 54.6 },
      { date: "2012-06-16", value2: 52.6, value: 57 },
      { date: "2012-06-17", value2: 51.6, value: 55.6 },
      { date: "2012-06-18", value2: 50.6, value: 52.5 },
      { date: "2012-06-19", value2: 49.6, value: 53.9 },
      { date: "2012-06-20", value2: 48.6, value: 55.3 },
      { date: "2012-06-21", value2: 47.6, value: 53.3 },
      { date: "2012-06-22", value2: 46.6, value: 54.1 },
      { date: "2012-06-23", value2: 45.6, value: 55.2 },
      { date: "2012-06-24", value2: 44.6, value: 55.8 },
      { date: "2012-06-25", value2: 43.6, value: 56.8 },
      { date: "2012-06-26", value2: 42.6, value: 57.5 },
      { date: "2012-06-27", value2: 42.05, value: 57.7 },
      { date: "2012-06-28", value2: 43.05, value: 56.6 },
      { date: "2012-06-29", value2: 44.05, value: 56.4 },
      { date: "2012-06-30", value2: 45.05, value: 58.4 },
      { date: "2012-07-01", value2: 46.05, value: 58.8 },
      { date: "2012-07-02", value2: 47.05, value: 56.4 },
      { date: "2012-07-03", value2: 48.05, value: 56.5 },
      { date: "2012-07-04", value2: 49.05, value: 55.8 },
      { date: "2012-07-05", value2: 50.05, value: 54.8 },
      { date: "2012-07-06", value2: 51.05, value: 54.9 },
      { date: "2012-07-07", value2: 52.05, value: 54.7 },
      { date: "2012-07-08", value2: 53.05, value: 52.8 },
      { date: "2012-07-09", value2: 54.05, value: 53.7 },
      { date: "2012-07-10", value2: 55.05, value: 53.1 },
      { date: "2012-07-11", value2: 56.05, value: 52.7 },
      { date: "2012-07-12", value2: 57.05, value: 52 },
      { date: "2012-07-13", value2: 58.05, value: 53.4 },
      { date: "2012-07-14", value2: 59.05, value: 54 },
      { date: "2012-07-15", value2: 60.05, value: 54 },
      { date: "2012-07-16", value2: 61.05, value: 54.5 },
      { date: "2012-07-17", value2: 62.05, value: 56.7 },
      { date: "2012-07-18", value2: 63.05, value: 57.5 },
      { date: "2012-07-19", value2: 64.05, value: 57.1 },
      { date: "2012-07-20", value2: 65.05, value: 58.1 },
      { date: "2012-07-21", value2: 66.05, value: 57.6 },
      { date: "2012-07-22", value2: 67.05, value: 56 },
      { date: "2012-07-23", value2: 68.05, value: 56.6 },
      { date: "2012-07-24", value2: 68.01, value: 57.8 },
      { date: "2012-07-25", value2: 67.01, value: 57.5 },
      { date: "2012-07-26", value2: 66.01, value: 56.4 },
      { date: "2012-07-27", value2: 65.01, value: 55.3 },
      { date: "2012-07-28", value2: 64.01, value: 55 },
      { date: "2012-07-29", value2: 63.01, value: 55.6 },
      { date: "2012-07-30", value2: 62.01, value: 55.6 },
      { date: "2012-07-31", value2: 61.01, value: 55.9 },
      { date: "2012-08-01", value2: 60.01, value: 55.4 },
      { date: "2012-08-02", value2: 59.01, value: 54.4 },
      { date: "2012-08-03", value2: 58.01, value: 53.7 },
      { date: "2012-08-04", value2: 57.01, value: 54.1 },
      { date: "2012-08-05", value2: 56.01, value: 57.8 },
      { date: "2012-08-06", value2: 55.01, value: 58.2 },
      { date: "2012-08-07", value2: 54.01, value: 58 },
      { date: "2012-08-08", value2: 53.01, value: 57 },
      { date: "2012-08-09", value2: 52.01, value: 55 },
      { date: "2012-08-10", value2: 51.01, value: 54.8 },
      { date: "2012-08-11", value2: 50.01, value: 53 },
      { date: "2012-08-12", value2: 49.01, value: 52.5 },
      { date: "2012-08-13", value2: 48.01, value: 53.3 },
      { date: "2012-08-14", value2: 47.01, value: 53.9 },
      { date: "2012-08-15", value2: 46.01, value: 56.2 },
      { date: "2012-08-16", value2: 45.01, value: 57.1 },
      { date: "2012-08-17", value2: 44.01, value: 55.3 },
      { date: "2012-08-18", value2: 43.01, value: 56.2 },
      { date: "2012-08-19", value2: 42.01, value: 54.3 },
      { date: "2012-08-20", value2: 42.08, value: 53.1 },
      { date: "2012-08-21", value2: 43.08, value: 53.4 },
      { date: "2012-08-22", value2: 44.08, value: 54.5 },
      { date: "2012-08-23", value2: 45.08, value: 55.7 },
      { date: "2012-08-24", value2: 46.08, value: 54.8 },
      { date: "2012-08-25", value2: 47.08, value: 53.8 },
      { date: "2012-08-26", value2: 48.08, value: 56.5 },
      { date: "2012-08-27", value2: 49.08, value: 58.3 },
      { date: "2012-08-28", value2: 50.08, value: 58.7 },
      { date: "2012-08-29", value2: 51.08, value: 57.5 },
      { date: "2012-08-30", value2: 52.08, value: 55.9 },
      { date: "2012-08-31", value2: 53.08, value: 55.4 },
      { date: "2012-09-01", value2: 54.08, value: 55.7 },
      { date: "2012-09-02", value2: 55.08, value: 53.1 },
      { date: "2012-09-03", value2: 56.08, value: 53.5 },
      { date: "2012-09-04", value2: 57.08, value: 52.5 },
      { date: "2012-09-05", value2: 58.08, value: 54.5 },
      { date: "2012-09-06", value2: 59.08, value: 56.3 },
      { date: "2012-09-07", value2: 60.08, value: 56.4 },
      { date: "2012-09-08", value2: 61.08, value: 56.5 },
      { date: "2012-09-09", value2: 62.08, value: 56.4 },
      { date: "2012-09-10", value2: 63.08, value: 55.4 },
      { date: "2012-09-11", value2: 64.08, value: 56.2 },
      { date: "2012-09-12", value2: 65.08, value: 55.7 },
      { date: "2012-09-13", value2: 66.08, value: 54.3 },
      { date: "2012-09-14", value2: 67.08, value: 55.2 },
      { date: "2012-09-15", value2: 68.08, value: 54.3 },
      { date: "2012-09-16", value2: 68.55, value: 52.9 },
      { date: "2012-09-17", value2: 67.55, value: 54.8 },
      { date: "2012-09-18", value2: 66.55, value: 54.8 },
      { date: "2012-09-19", value2: 65.55, value: 56.8 },
      { date: "2012-09-20", value2: 64.55, value: 55.4 },
      { date: "2012-09-21", value2: 45, value: 55.8 },
      { date: "2012-09-22", value2: 63.55, value: 55.9 },
      { date: "2012-09-23", value2: 62.55, value: 52.8 },
      { date: "2012-09-24", value2: 60.55, value: 54.5 },
      { date: "2012-09-25", value2: 59.55, value: 53.3 },
      { date: "2012-09-26", value2: 58.55, value: 53.6 },
      { date: "2012-09-27", value2: 57.55, value: 52.1 },
      { date: "2012-09-28", value2: 56.555, value: 52.6 },
      { date: "2012-09-29", value2: 55.55, value: 53.9 },
      { date: "2012-09-30", value2: 54.55, value: 55.1 }
    ];
    var data = [];
    plot_data.forEach((item, index) => {
      data.push({
        date: new Date(item.date),
        value: item.value,
        value2: item.value2
      });
    });
    function ke(e) {
      (this.id = e), (this.href = new URL(`#${e}`, location) + "");
    }
    var $e = 0;
    ke.prototype.toString = function() {
      return "url(" + this.href + ")";
    };
    const DOM = {
      uid: function(e) {
        return new ke("O-" + (null == e ? "" : e + "-") + ++$e);
      }
    };

    const x = d3
      .scaleUtc()
      .domain(d3.extent(data, d => d.date))
      .range([margin.left, width - margin.right]);

    const y = d3
      .scaleLinear()
      .domain(d3.extent(data, d => d.value))
      .nice()
      .range([height - margin.bottom, margin.top]);

    const color = d3.scaleSequential(y.domain(), gradienLineColors[chartColor]);

    const xAxis = g =>
      g
        .attr("transform", `translate(0,${height - margin.bottom})`)
        .call(
          d3
            .axisBottom(x)
            .ticks(width / 80)
            .tickSizeOuter(0)
        )
        .call(g => g.select(".domain").remove());

    const yAxis = g =>
      g
        .attr("transform", `translate(${margin.left},0)`)
        .call(d3.axisLeft(y))
        .call(g => g.select(".domain").remove())
        .call(g =>
          g
            .select(".tick:last-of-type text")
            .append("tspan")
            .text(data.y)
        );

    const line = d3
      .line()
      .curve(d3.curveStep)
      .defined(d => !isNaN(d.value))
      .x(d => x(d.date))
      .y(d => y(d.value));

    const svg = d3
      .select("#pc-img-box-diagram")
      .append("svg")
      .attr("width", width)
      .attr("height", height);

    const gradient = DOM.uid();

    svg
      .append("g")
      .attr("class", "xAxis")
      .call(xAxis)
      .selectAll("text")
      .attr("font-size", x_text_size)
      .attr("font-family", x_text_font)
      .attr("fill", x_text_color)
      .attr("transform", `rotate(${x_text_rotate})`);

    if (x_text_rotate == 90) {
      d3.select(".xAxis")
        .attr("text-anchor", "inherit")
        .selectAll("text")
        .attr("y", null)
        .attr("dy", null)
        .attr("dominant-baseline", "central")
        .attr("dx", "1em");
    } else if (x_text_rotate < 90 && x_text_rotate > 0) {
      d3.select(".xAxis")
        .attr("text-anchor", "inherit")
        .selectAll("text")
        .attr("dx", "0.5em");
    } else {
      d3.select(".xAxis").attr("text-anchor", "middle");
    }

    var xAxisObj = d3
      .select(".xAxis")
      .node()
      .getBBox();

    svg
      .append("g")
      .attr("class", "yAxis")
      .call(yAxis)
      .selectAll("text")
      .attr("font-size", y_text_size)
      .attr("font-family", y_text_font)
      .attr("fill", y_text_color);

    var yAxisObj = d3
      .select(".yAxis")
      .node()
      .getBBox();

    svg
      .append("linearGradient")
      .attr("class", "linear-gradient")
      .attr("id", gradient.id)
      .attr("gradientUnits", "userSpaceOnUse")
      .attr("x1", 0)
      .attr("y1", height - margin.bottom)
      .attr("x2", 0)
      .attr("y2", margin.top)
      .selectAll("stop")
      .data(d3.ticks(0, 1, 10))
      .join("stop")
      .attr("offset", d => d)
      .attr("stop-color", color.interpolator());

    svg
      .append("path")
      .attr("class", "path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", gradient)
      .attr("stroke-width", 1.5)
      .attr("stroke-linejoin", "round")
      .attr("stroke-linecap", "round")
      .attr("d", line);

    svg
      .append("g")
      .attr("class", "xAxis-title")
      .append("text")
      .text(x_title)
      .attr("font-size", x_title_size)
      .attr("font-family", x_title_font)
      .attr("fill", x_title_color)
      .attr("text-anchor", "middle");

    svg
      .append("g")
      .attr("class", "yAxis-title")
      .append("text")
      .text(y_title)
      .attr("font-size", y_title_size)
      .attr("font-family", y_title_font)
      .attr("fill", y_title_color)
      .attr("text-anchor", "middle");

    var xAxisTitleObj = d3
      .select(".xAxis-title")
      .node()
      .getBBox();

    var yAxisTitleObj = d3
      .select(".yAxis-title")
      .node()
      .getBBox();

    var xT = 0;
    var yT = 0;
    if (yAxisObj.width > 40) {
      xT = y_title
        ? yAxisTitleObj.height + 10 + yAxisObj.width - 40
        : yAxisObj.width - 40;
      yT = y_title
        ? yAxisObj.width + 10 + yAxisTitleObj.height
        : yAxisTitleObj.height;
    } else {
      xT = y_title ? yAxisTitleObj.height + 10 : 0;
      yT = y_title ? yAxisTitleObj.height + 10 + 40 : 40;
    }

    d3.select(".xAxis").attr(
      "transform",
      `translate(${xT}, ${height - margin.bottom})`
    );
    d3.select(".yAxis").attr("transform", `translate(${yT}, 0)`);
    d3.select(".linear-gradient").attr("transform", `translate(${xT}, 0)`);
    d3.select(".path").attr("transform", `translate(${xT}, 0)`);

    d3.select(".xAxis-title").attr(
      "transform",
      `translate(${(xAxisObj.width +
        yAxisObj.width +
        yAxisTitleObj.height +
        10) /
        2}, ${xAxisObj.height + yAxisObj.height + 15})`
    );

    d3.select(".yAxis-title")
      .select("text")
      .attr(
        "transform",
        `rotate(-90) translate(${-yAxisObj.height / 2}, ${
          yAxisTitleObj.height
        })`
      );

    var pathObj = d3
      .select(".path")
      .node()
      .getBBox();
    svg
      .attr(
        "width",
        (pathObj.width > xAxisObj.width ? pathObj.width : xAxisObj.width) +
          yAxisObj.width +
          yAxisTitleObj.height +
          10 +
          (y_title ? yAxisTitleObj.height + 5 : 0)
      )
      .attr(
        "height",
        xAxisObj.height + yAxisObj.height + xAxisTitleObj.height + 15
      );
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) {
      message.warning("暂无数据！");
      return;
    }
    let svg = document.querySelector("#pc-img-box-diagram svg");
    downloadImg(
      svg,
      "TimeLinePlot",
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
      width,
      height,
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
      plot_name: "TimeLinePlot",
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
              sessionStorage.setItem(
                "gradientline",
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
    const { project_id, plot_data } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          if (!plot_data.length) return;
          this.draw();
          history.replace(location.pathname);
          sessionStorage.setItem("gradientline", JSON.stringify(this.state));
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

      chartColor,

      x_title,
      x_text_font,
      x_text_size,
      x_text_color,
      x_title_font,
      x_title_size,
      x_title_color,
      x_text_rotate,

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
              title="时间序列图"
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
                  <ChartColorsComponent
                    labelName="图表颜色"
                    selectValue={chartColor}
                    colorArrIcon={colorArrIcon}
                    selectChange={value =>
                      this.selectChange(value, "chartColor", "chartSet")
                    }
                    selectStyle={{
                      width: 230
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    chartColorsBox={{
                      marginTop: 25,
                      paddingLeft: 25,
                      marginBottom: 25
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
                    colorBg={x_text_color}
                    sizeValue={x_text_size}
                    familyValue={x_text_font}
                    rotateValue={x_text_rotate}
                    rotateArr={[0, 30, 45, 60, 90]}
                    colorClass="xAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_text_size"
                          : type === "family"
                          ? "x_text_font"
                          : "x_text_rotate";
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
