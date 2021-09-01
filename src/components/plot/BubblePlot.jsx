import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import $ from "jquery";
import Highcharts from "highcharts";
import HighchartsMore from "highcharts/highcharts-more";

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
HighchartsMore(Highcharts);

let timer = null;
let timerSelect = null;
const rotateArr = [0, 30, 45, 60, 90, 270];
const bubbleImg = require("./../../image/bubble.svg");
const shadingModel = [
  {
    name: "按分组",
    value: "group"
  },
  {
    name: "按样品",
    value: "sample"
  }
];

const legendArr = [
  {
    name: "上",
    value: "top"
  },
  {
    name: "右",
    value: "right"
  },
  {
    name: "下",
    value: "bottom"
  }
];
const legendObj = {
  top: {
    align: "center",
    layout: "horizontal",
    verticalAlign: "top"
  },
  right: {
    align: "right",
    layout: "vertical",
    verticalAlign: "middle"
  },
  bottom: {
    align: "center",
    layout: "horizontal",
    verticalAlign: "bottom"
  }
};

export default class BubblePlot extends Component {
  state = {
    tab: 0,
    error: "",
    project_id: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    tableVisible: false,
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    zoomIn: false,
    columns: [],
    dataSource: [],
    plot_data: [],
    category_color: [],
    modalVisible: false,
    plot_data_origin: [],
    colorArr: discreteColorsCollection["NPG"],

    group_status: true,
    shading_model: "group",
    color_name: "NPG",
    grid_line: false,
    data_enable: true,

    data_font: "Arial",
    data_size: 12,
    data_color: "#000000",

    main_title: "",
    main_title_font: "Arial",
    main_title_size: 14,
    main_title_color: "#000000",

    x_title: "",
    x_title_font: "Arial",
    x_title_size: 12,
    x_title_color: "#000000",
    x_label_font: "Arial",
    x_label_size: 12,
    x_label_color: "#000000",
    x_label_rotation: 0,

    y_title: "",
    y_title_font: "Arial",
    y_title_size: 12,
    y_title_color: "#000000",
    y_label_font: "Arial",
    y_label_size: 12,
    y_label_color: "#000000",

    legend_label_color: "#000000",
    legend_label_font: "Arial",
    legend_label_size: 12,
    legend_location: "right"
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("BubblePlot")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("BubblePlot")),
          zoomIn: false,
          tableVisible: false
        },
        () => {
          this.highchartsFn();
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
    sessionStorage.removeItem("BubblePlot");
  }

  // 示例接口
  sampleFn = type => {
    let { colorArr, shading_model } = this.state;
    handleFetchGet(api.common_sample + "?plot_type=BubblePlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path,
              plot_data_origin: data.json.plot_data,
              ...this.dataFn(data.json.plot_data, colorArr, shading_model)
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.highchartsFn();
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
          let colorArr = discreteColorsCollection[data.param_data.color_name];
          this.setState(
            {
              tab: 1,
              project_id: id,
              submitState: 2,
              ...data.param_data,
              colorArr: colorArr,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path,
              plot_data_origin: data.plot_data.plot_data,
              ...this.dataFn(
                data.plot_data.plot_data,
                colorArr,
                data.param_data.shading_model
              )
            },
            () => {
              this.highchartsFn();
              sessionStorage.setItem("BubblePlot", JSON.stringify(this.state));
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
    const { colorArr, shading_model, submitState, plot_file_path } = this.state;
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
      plot_name: "BubblePlot",
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        let obj = {};

        if (data.code === 2000) {
          history.replace(location.pathname);
          let groupObj =
            data.plot_data.plot_data &&
            data.plot_data.plot_data.length &&
            data.plot_data.plot_data[0].type
              ? {
                  group_status: true
                }
              : {
                  group_status: false
                };
          obj = {
            tab: 1,
            ...groupObj,
            project_id: data.project_id,
            plot_data_origin: data.plot_data.plot_data,
            ...this.dataFn(data.plot_data.plot_data, colorArr, shading_model)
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
              this.highchartsFn();
              sessionStorage.setItem("BubblePlot", JSON.stringify(this.state));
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
          sessionStorage.setItem("BubblePlot", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  markerFn = (colorArr, len) => {
    return {
      marker: {
        fillColor: {
          radialGradient: { cx: 0.4, cy: 0.3, r: 0.7 },
          stops: [
            [0, "rgba(255,255,255,0.5)"],
            [
              1,
              Highcharts.Color(colorArr[len % colorArr.length])
                .setOpacity(0.5)
                .get("rgba")
            ]
          ]
        }
      }
    };
  };

  dataFn = (arr, colorArr, model) => {
    if (!arr.length || Object.prototype.toString.call(arr) !== "[object Array]")
      return [];
    let plot_data = [];
    let category_color = [];
    if (model === "group") {
      if (arr[0].type) {
        arr.forEach(item => {
          if (plot_data.length) {
            let index = plot_data.findIndex(val => val.name === item.type);
            if (index !== -1) {
              plot_data[index].data.push(item);
            } else {
              category_color.push({
                name: item.type,
                selected: false
              });
              plot_data.push({
                data: [item],
                name: item.type,
                ...this.markerFn(colorArr, plot_data.length)
              });
            }
          } else {
            category_color.push({
              name: item.type,
              selected: false
            });
            plot_data.push({
              name: item.type,
              data: [item],
              ...this.markerFn(colorArr, plot_data.length)
            });
          }
        });
      } else {
        arr.forEach((item, index) => {
          plot_data.push({
            name: item.name,
            data: [item],
            ...this.markerFn(colorArr, index)
          });
          category_color.push({
            selected: !index,
            name: item.name
          });
        });
        // category_color.push({
        //   selected: true,
        //   name: "color"
        // });
        // plot_data = [
        //   {
        //     data: arr,
        //     marker: {
        //       fillColor: {
        //         radialGradient: { cx: 0.4, cy: 0.3, r: 0.7 },
        //         stops: [
        //           [0, "rgba(255,255,255,0.5)"],
        //           [1, Highcharts.Color(colorArr[0]).setOpacity(0.5).get("rgba")]
        //         ]
        //       }
        //     }
        //   }
        // ];
      }
    } else {
      arr.forEach((item, index) => {
        plot_data.push({
          name: item.name,
          data: [item],
          ...this.markerFn(colorArr, index)
        });
        category_color.push({
          selected: !index,
          name: item.name
        });
      });
    }
    category_color.forEach((item, index) => {
      item.selected = !index;
      item.color = colorArr[index % colorArr.length];
    });
    return {
      plot_data,
      category_color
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
    let { plot_data, colorArr, shading_model, plot_data_origin } = this.state;
    if (name === "shading_model") {
      obj = {
        ...this.dataFn(plot_data_origin, colorArr, value)
      };
    } else if (name === "color_name") {
      obj = {
        colorArr: discreteColorsCollection[value],
        ...this.dataFn(
          plot_data_origin,
          discreteColorsCollection[value],
          shading_model
        )
      };
    }
    // else if (name === "color_name") {
    //   let category_color = [];
    //   plot_data.forEach((item, index) => {
    //     item.marker = {
    //       ...this.markerFn(discreteColorsCollection[value], index).marker
    //     };
    //   });
    //   obj = {
    //     plot_data,
    //     colorArr: discreteColorsCollection[value]
    //   };
    // }
    this.setState(
      {
        ...obj,
        [name]: value
      },
      () => {
        this.highchartsFn();
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
        }, 500);
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("dataSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#dataSet-label-color",
          "dataSet",
          "data_color"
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
            this.highchartsFn();
            this.updateFn();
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
        this.highchartsFn();
      }
    );
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) return;
    let svg = document.querySelector("#pci-img-bubble svg");
    downloadImg(
      svg,
      "气泡图",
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

  selectColorCallback = (type, category_color, color_name) => {
    let { shading_model, plot_data_origin } = this.state;
    let obj = {};
    if (type === "ok") {
      let colorArr = [];
      if (
        category_color.length >= discreteColorsCollection[color_name].length
      ) {
        category_color.forEach(item => {
          colorArr.push(item);
        });
      } else {
        discreteColorsCollection[color_name].forEach((item, index) => {
          colorArr.push(
            category_color.length - 1 >= index
              ? category_color[index].color
              : item
          );
        });
      }
      obj = {
        colorArr,
        color_name,
        ...this.dataFn(plot_data_origin, colorArr, shading_model)
      };
    }
    this.setState(
      {
        ...obj,
        modalVisible: false
      },
      () => {
        if (type === "ok") {
          this.highchartsFn();
          this.updateFn();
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
      colorArr,
      plot_data,
      cloudFile,
      submitTxt,
      project_id,
      dataSource,
      submitState,
      modalVisible,
      tableVisible,
      sample_path,
      uploadState,
      isFontweight,
      category_color,
      plot_file_path,
      legend_location,
      plot_data_origin,

      ...other
    } = this.state;
    return {
      ...other
    };
  };

  // 绘图方法
  highchartsFn = () => {
    const {
      colorArr,
      plot_data,

      group_status,
      shading_model,
      color_name,
      grid_line,
      data_enable,

      data_font,
      data_size,
      data_color,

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

      legend_label_color,
      legend_label_font,
      legend_label_size,
      legend_location
    } = this.state;
    Highcharts.error = function (code) {
      this.chartPlot = "failed";
      Highcharts.charts[0].renderer
        .text("绘图失败，请重新绘图！")
        .attr({
          fill: "#FF5050",
          zIndex: 20
        })
        .css({
          fontSize: 20
        })
        .add()
        .align({
          align: "center",
          verticalAlign: "middle"
        });
    };
    this.chartPlot = "successed";
    this.chartInstance = Highcharts.chart("pci-img-bubble", {
      chart: {
        type: "bubble",
        zoomType: "xy",
        plotBorderWidth: 1,
        plotBorderColor: "#999"
      },
      credits: {
        enabled: false
      },
      colors: colorArr,
      exporting: {
        enabled: false
      },
      legend: {
        enabled: true,
        ...legendObj[legend_location],
        itemMarginBottom: 5,
        itemStyle: {
          color: legend_label_color,
          fontFamily: legend_label_font,
          fontSize: legend_label_size + "px"
        }
      },
      title: {
        text: main_title,
        style: {
          color: main_title_color,
          fontSize: main_title_size + "px",
          fontFamily: main_title_font
        }
      },
      tooltip: {
        useHTML: true,
        headerFormat: "<table>",
        pointFormat:
          (group_status && shading_model === "group"
            ? '<tr><td style="color: {series.color}">{series.name} </td></tr>'
            : "") +
          "<tr><td>Name: {point.name}</td></tr><tr><tr><td>X: {point.x}</td></tr>" +
          "<tr><td>Y: {point.y}</td></tr><tr><td>Value: {point.z}</td></tr>",
        footerFormat: "</table>"
      },
      xAxis: {
        title: {
          text: x_title,
          style: {
            color: x_title_color,
            fontSize: x_title_size + "px",
            fontFamily: x_title_font
          }
        },
        labels: {
          rotation: x_label_rotation,
          style: {
            color: x_label_color,
            fontFamily: x_label_font,
            fontSize: x_label_size + "px"
          }
        },
        tickWidth: 1,
        tickColor: "#999",
        lineWidth: 1,
        gridLineWidth: grid_line ? 1 : 0,
        lineColor: "#999"
      },
      yAxis: {
        title: {
          text: y_title,
          style: {
            color: y_title_color,
            fontSize: y_title_size + "px",
            fontFamily: y_title_font
          }
        },
        labels: {
          style: {
            color: y_label_color,
            fontFamily: y_label_font,
            fontSize: y_label_size + "px"
          }
        },
        tickWidth: 1,
        tickColor: "#999",
        lineWidth: 1,
        lineColor: "#999",
        gridLineWidth: grid_line ? 1 : 0,
        tickPixelInterval: 50
      },
      plotOptions: {
        series: {
          dataLabels: {
            enabled: data_enable,
            format: "{point.name}",
            // inside: false,
            style: {
              color: data_color,
              fontSize: data_size + "px",
              fontFamily: data_font
            }
          }
        }
      },
      series: plot_data,
      noData: {
        style: {
          fontWeight: "bold",
          fontSize: "15px",
          color: "#303030"
        }
      }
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
      tableVisible,
      isFontweight,
      plot_file_path,

      zoomIn,
      columns,
      dataSource,

      group_status,
      shading_model,
      color_name,
      grid_line,
      data_enable,
      data_font,
      data_size,
      data_color,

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

      legend_label_color,
      legend_label_font,
      legend_label_size,
      legend_location,

      modalVisible,
      category_color
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <ColorModalOtherComponent
            color_name={color_name}
            modalVisible={modalVisible}
            category_color={category_color}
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
              title="气泡图"
              helpBool={true}
              helpTitle="查看帮助"
              downloadState={true}
              zoomIn={this.zoomInFn}
              fullscreenState={true}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div className="pc-item1-img">
              <div
                id="pci-img-bubble"
                className={`pci-img-bubble ${
                  zoomIn ? " pci-img-svg--zoom" : ""
                }`}
                style={{
                  position: "absolute",
                  width: "80%",
                  minWidth: 500,
                  height: "80%",
                  top: "50%",
                  left: "50%",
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
              onCancelBtn={true}
              tooltipStyle={{
                marginBottom: 10
              }}
              tableBoxStyle={{
                marginTop: 0
              }}
              tooltipTxt="下框仅展示部分上传数据"
              onCancel={() => this.selectChange(true, "tableVisible")}
            />
            <TableModal
              title="示例数据"
              modalStyle={{
                marginBottom: 15
              }}
              img={bubbleImg}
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
                    <TooltipComponent content="图表设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <RadioWordwrap
                    value={shading_model}
                    labelName="着色模式"
                    radioArr={shadingModel}
                    radioStyle={{
                      display: group_status ? "flex" : "none",
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value =>
                      this.selectChange(value, "shading_model")
                    }
                  />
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

                  <SingleCheckbox
                    labelName="网格线"
                    checkedName="添加"
                    checked={grid_line}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    singleBoxStyle={{
                      marginTop: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "grid_line")
                    }
                  />
                </Panel>
                <Panel
                  key="dataSet"
                  header={
                    <TooltipComponent content="标签设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <SingleCheckbox
                    labelName="标签"
                    checkedName="显示"
                    checked={data_enable}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "data_enable")
                    }
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={data_color}
                    sizeValue={data_size}
                    familyValue={data_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorClass="dataSet-label-color"
                    selectChange={(value, type) => {
                      let font = type === "size" ? "data_size" : "data_font";
                      this.selectChange(value, font, "dataSet");
                    }}
                    labelNameStyle={{
                      display: "none",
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
                    themeBox={{
                      display: data_enable ? "block" : "none",
                      marginTop: 20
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
                  <ThemeSetRotateComponent
                    colorBg={x_label_color}
                    sizeValue={x_label_size}
                    familyArr={familyStaticArr}
                    familyValue={x_label_font}
                    sizeArr={fontSizeStaticArr}
                    rotateValue={x_label_rotation}
                    rotateArr={rotateArr}
                    colorClass="xAxisSet-label-color"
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
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={y_label_color}
                    sizeValue={y_label_size}
                    familyArr={familyStaticArr}
                    familyValue={y_label_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="yAxisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_label_size" : "y_label_font";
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
                    value={legend_location}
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
                      this.selectChange(value, "legend_location")
                    }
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
