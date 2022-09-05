import React, { PureComponent } from "react";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import { Input, Select, Radio, message } from "antd";
import {
  columnsData,
  storageFn,
  colorPrefix,
  fontSizeArr
} from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import { setItem, getItem, removeItem } from "../../utils/tableMethods";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet
} from "../common/plotCommon/SetComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import api from "../../fetch/fetch";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import { IconFont } from "../common/IconFontComponent";
import { fontFamilyJS } from "../../utils/utils";
import "../../style/barplot";

const { Option } = Select;
Exporting(Highcharts);
// 图注位置
const legendPos = {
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
// 图注形状
const markerSymbol = [
  {
    value: "circle",
    icon: "icon-round"
  },
  {
    value: "square",
    icon: "icon-square"
  },
  {
    value: "diamond",
    icon: "icon-diamond1"
  },
  {
    value: "triangle",
    icon: "icon-triangle"
  },
  {
    value: "triangledown",
    icon: "icon-Inverted_triangle"
  }
];
// 图注大小
const markerRadius = [5, 6, 7, 8, 9, 10];

// 坐标轴的公共参数
const axisParams = {
  startOnTick: true,
  endOnTick: true,
  gridLineWidth: 1,
  lineColor: "#999",
  lineWidth: 1,
  minorTickInterval: "auto",
  showFirstLabel: true,
  showLastLabel: true,
  tickColor: "#999",
  tickWidth: 1
};

// 绘图颜色
const colorArr = [
  "#7cb5ec",
  "#434348",
  "#90ed7d",
  "#f7a35c",
  "#8085e9",
  "#f15c80",
  "#e4d354",
  "#2b908f",
  "#f45b5b",
  "#91e8e1"
];

// 绘图数据
const plotData = data => {
  let plot = {
    data: [],
    legend: [],
    color: []
  };
  data.map((item, index) => {
    plot.data.push({
      name: item.group,
      data: item.value,
      marker: {
        symbol: "circle",
        radius: 5
      }
    });
    plot.legend.push({
      name: item.group,
      classShape: {
        index: 0,
        value: "circle"
      },
      classColor: {
        index: 0,
        value: colorArr[index % 10]
      },
      classValue: {
        index: 0,
        value: 5
      }
    });
    plot.color.push(colorArr[index % 10]);
  });
  return plot;
};

// 合并类别形状、颜色、大小
const legendJoin = data => {
  let legend = {
    color: "",
    shape: "",
    value: ""
  };
  data.forEach((item, index) => {
    legend.color +=
      item.classColor.value + (data.length !== index + 1 ? "," : "");
    legend.shape +=
      item.classShape.value + (data.length !== index + 1 ? "," : "");
    legend.value +=
      item.classValue.value + (data.length !== index + 1 ? "," : "");
  });
  return legend;
};

export default class Barplot extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      tab: 0, //图表切换0：图表数据，1：图表调整
      submitState: 0, //提交绘图0：提交，2：禁止提交
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      uploadState: false, //文件上传成功
      columns: [], //表格头部
      data: [], //表格内容
      series: [], //
      otherSeries: [], //
      align: "center", //legend水平方向位置
      verticalAlign: "bottom", //legend垂直方向的位置
      layout: "horizontal", //
      plot_file_path: "", //文件路径
      classValue: 5,
      classShape: "circle",
      classColor: "#7cb5ec",
      legend_pos: "bottom", //图注位置;默认right;
      maintitle: "", //主标题
      maintitle_font: "Arial", //主标题字体
      maintitle_fontsize: "14", //主标题字体大小
      maintitle_color: "#666666", //主标题字体颜色
      maintitle_colorrgb: "RGB(102, 102, 102)", //主标题字体颜色rgb
      x_axis_title: "", //
      x_axis_font: "Arial", //X轴字体
      x_axis_fontsize: "14", //X轴字体大小
      x_axis_rotate: "0", //X轴文字旋转角度
      x_axis_color: "#666666", //X轴字体颜色
      x_axis_colorrgb: "RGB(102, 102, 102)", //X轴字体颜色rgb
      y_axis_title: "", //
      y_axis_font: "Arial", //Y轴字体
      y_axis_fontsize: "14", //Y轴字体大小
      y_axis_color: "#666666", //Y轴字体颜色
      y_axis_colorrgb: "RGB(102, 102, 102)", //Y轴字体颜色rgb
      xaxisRotate: ["0", "45", "90"], //X轴文字旋转角度;默认0
      project_id: "", //项目ID
      legend: [],
      color: [],
      otherColor: [],
      otherColor: [],
      chartOpen: false
    };
    this.chartInstance = null; //绘图实例
    this.project_state = "successed"; //绘图成功
  }

  componentDidMount() {
    // 刷新是调用调用原来的数据
    if (getItem("ScatterPlot")) {
      this.setState(
        {
          updateState: 2,
          ...getItem("ScatterPlot").submit,
          ...getItem("ScatterPlot").other
        },
        () => {
          this.highchartsFn();
          this.colorSelectWrap();
        }
      );
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
        this.colorSelectWrap();
      }
    }
  }

  previewData = project_id => {
    handleFetchGet(
      `${cloudApi[location.pathname.split("/")[2]]}/${project_id}`
    ).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data.result_list[0],
          param_data = res.data.result_list[1].para_list;
        this.setState({
          project_id: project_id
        });
        this.barPlotYun(resource.return_data_path, param_data);
      } else {
        message.warning(res.data.message);
      }
    });
  };

  componentWillUnmount() {
    removeItem("ScatterPlot");
    this.chartInstance = null;
  }

  colorSelectWrap = () => {
    // 图注颜色
    this.colorSelect(".shape-color", ".legend-color-colpick");
    // 主题颜色
    this.colorSelect(".theme-color", ".theme-color-colpick");
    // X轴颜色
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    // Y轴颜色
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
  };

  // Highcharts的color
  highchartsColors = () => {
    let colors = this.state.color.map((color, index) => {
      return {
        radialGradient: {
          cx: 0.4,
          cy: 0.3,
          r: 0.5
        },
        stops: [
          [0, color],
          [1, Highcharts.Color(color).brighten(-0.2).get("rgb")]
        ]
      };
    });
    return colors;
  };
  // 绘图方法
  highchartsFn = index => {
    Highcharts.error = function (code) {
      this.project_state = "failed";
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
    Highcharts.setOptions({
      lang: {
        noData: "暂无数据",
        viewFullscreen: "全屏显示",
        downloadJPEG: "下载 JPEG 图片",
        downloadPDF: "下载 PDF 文件",
        downloadPNG: "下载 PNG 图片",
        downloadSVG: "下载 SVG 文件",
        printChart: "打印图表"
      }
    });
    this.project_state = "successed";
    var dafaultMenuItem =
      Highcharts.getOptions().exporting.buttons.contextButton.menuItems;
    this.chartInstance = Highcharts.chart("highcharts-box", {
      chart: {
        type: "scatter"
      },
      credits: {
        enabled: false
      },
      colors: this.highchartsColors(),
      title: {
        text: this.state.maintitle,
        style: {
          color: this.state.maintitle_color,
          fontSize: this.state.maintitle_fontsize + "px",
          fontFamily: this.state.maintitle_font
        }
      },
      legend: {
        align: this.state.align,
        verticalAlign: this.state.verticalAlign,
        layout: this.state.layout
      },
      exporting: {
        filename: "scatter",
        buttons: {
          contextButton: {
            menuItems: [
              dafaultMenuItem[0],
              dafaultMenuItem[3],
              dafaultMenuItem[4],
              dafaultMenuItem[5],
              dafaultMenuItem[6],
              dafaultMenuItem[1]
            ]
          }
        }
      },
      xAxis: {
        title: {
          text: this.state.x_axis_title,
          style: {
            color: this.state.x_axis_color,
            fontSize: this.state.x_axis_fontsize + "px",
            fontFamily: this.state.x_axis_font
          }
        },
        labels: {
          rotation: Number(this.state.x_axis_rotate)
        },
        ...axisParams
      },
      yAxis: {
        min: 0,
        title: {
          text: this.state.y_axis_title,
          style: {
            color: this.state.y_axis_color,
            fontSize: this.state.y_axis_fontsize + "px",
            fontFamily: this.state.y_axis_font
          }
        },
        ...axisParams
      },
      tooltip: {
        headerFormat: "<b>{series.name}</b><br>",
        pointFormat:
          "{point.x} " +
          this.state.columns[1].title +
          ", {point.y} " +
          this.state.columns[2].title
      },
      series: this.state.series,
      noData: {
        style: {
          fontWeight: "bold",
          fontSize: "15px",
          color: "#303030"
        }
      }
    });
  };

  //每次选择后颜色固定
  fixColor = val => {
    if (val === ".theme-color") {
      return colorPrefix(this.state.maintitle_color);
    } else if (val === ".xaxis-color") {
      return colorPrefix(this.state.x_axis_color);
    } else if (val === ".yaxis-color") {
      return colorPrefix(this.state.y_axis_color);
    } else {
      return colorPrefix(this.state.classColor);
    }
  };

  // 颜色
  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        // 更新颜色
        if (val === ".theme-color") {
          this.setState(
            {
              maintitle_color: "#" + hex,
              maintitle_colorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.chartInstance.title.update({
                style: {
                  color: this.state.maintitle_color
                }
              });
              this.updateFn();
            }
          );
        } else if (val === ".xaxis-color") {
          this.setState(
            {
              x_axis_color: "#" + hex,
              x_axis_colorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.chartInstance.xAxis[0].setTitle({
                style: {
                  color: this.state.x_axis_color
                }
              });
              this.updateFn();
            }
          );
        } else if (val === ".yaxis-color") {
          this.setState(
            {
              y_axis_color: "#" + hex,
              y_axis_colorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.chartInstance.update({
                yAxis: {
                  title: {
                    style: {
                      color: this.state.y_axis_color
                    }
                  }
                }
              });
              this.updateFn();
            }
          );
        } else {
          let color = [...this.state.color];
          let legend = [...this.state.legend];
          color[legend[0].classColor.index] = "#" + hex;
          legend[legend[0].classColor.index].classColor.value = "#" + hex;
          this.setState(
            {
              color: color,
              legend: legend,
              classColor: "#" + hex
            },
            () => {
              this.chartInstance.update({
                colors: this.highchartsColors()
              });
              this.updateFn();
            }
          );
        }
        $(el).colpickHide();
      }
    });
  };

  //通过路径获取数据
  barPlotYun = (path, param_data) => {
    handleFetchPostJson(api.scatter_yun, { yun_data_path: path }).then(res => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        let series = plotData(res.data.plot_data.out);
        let params = {
          tab: 1,
          submitState: 1,
          series: [...series.data],
          legend: [...series.legend],
          color: [...series.color],
          classValue: 5,
          classShape: "circle",
          classColor: "#7cb5ec"
        };
        param_data.forEach(item => {
          params[item.en_name] = item.value;
        });
        this.setState(
          {
            ...params,
            data: data.data,
            columns: data.columns,
            otherColor: [...series.color],
            otherLegend: [...series.legend],
            otherSeries: [...series.data],
            plot_file_path: res.data.yun_data_path,
            chartOpen: true
          },
          () => {
            this.colorSelectWrap();
            this.highchartsFn();
          }
        );
      }
    });
  };

  //示例文件
  sampleFn = () => {
    handleFetchGet(cloudApi.ScatterPlot).then(res => {
      if (res.data.code === 2000) {
        let data = columnsData(res.data);
        let series = plotData(res.data.plot_data.out);
        this.setState(
          {
            submitState: 0,
            data: data.data,
            columns: data.columns,
            otherSeries: [...series.data],
            otherLegend: [...series.legend],
            otherColor: [...series.color],
            plot_file_path: res.data.sample_filepath,
            series: [...series.data],
            legend: [...series.legend],
            color: [...series.color]
          },
          () => {
            this.highchartsFn();
          }
        );
      }
    });
  };

  // 图标数据
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 图表调整切换
  diagramFn = name => {
    if (!storageFn("token") || !this.state.chartOpen) return;
    switch (name) {
      case "graph":
        this.setState(({ graphState }) => ({
          graphState: graphState ? false : true
        }));
        break;
      case "theme":
        this.setState(({ themeState }) => ({
          themeState: themeState ? false : true
        }));
        break;
      case "xaxis":
        this.setState(({ xaxisState }) => ({
          xaxisState: xaxisState ? false : true
        }));
        break;
      case "yaxis":
        this.setState(({ yaxisState }) => ({
          yaxisState: yaxisState ? false : true
        }));
        break;
    }
  };

  //选择图表颜色
  chartColorFn = (value, type) => {
    let legend = [...this.state.legend];
    let index = legend.findIndex(val => val.name === value);
    legend[0][type].index = index;
    this.setState(
      {
        legend: legend,
        [type]: legend[index][type].value
      },
      () => {
        this.updateFn();
      }
    );
  };

  // 选择类别形状、类别大小
  legendValue = (value, type, marker) => {
    let legend = [...this.state.legend];
    let series = [...this.state.series];
    legend[legend[0][type].index][type].value = value;
    series[legend[0][type].index].marker[marker] = value;
    this.setState(
      {
        series: series,
        [type]: value,
        legend: legend
      },
      () => {
        this.chartInstance.update({
          series: series
        });
        this.updateFn();
      }
    );
  };

  //图注位置
  radioPosition = e => {
    this.setState(
      {
        ...legendPos[e.target.value],
        legend_pos: e.target.value
      },
      () => {
        this.chartInstance.update({
          legend: {
            ...legendPos[e.target.value]
          }
        });
        this.updateFn();
      }
    );
  };

  //主题标题
  themeFn = e => {
    if (e.target.value.length <= 12) {
      this.setState(
        {
          maintitle: e.target.value
        },
        () => {
          this.chartInstance.title.update({
            text: this.state.maintitle,
            style: {
              color: this.state.maintitle_color,
              fontFamily: this.state.maintitle_font,
              fontSize: this.state.maintitle_fontsize + "px"
            }
          });
          this.updateFn();
        }
      );
    }
  };

  //选择主题字体family
  themeFontFn = value => {
    this.setState(
      {
        maintitle_font: value
      },
      () => {
        this.chartInstance.title.update({
          style: {
            fontFamily: this.state.maintitle_font
          }
        });
        this.updateFn();
      }
    );
  };

  //选择主题字体大小
  themeFontsizeFn = value => {
    this.setState(
      {
        maintitle_fontsize: value
      },
      () => {
        this.chartInstance.title.update({
          style: {
            fontSize: this.state.maintitle_fontsize + "px"
          }
        });
        this.updateFn();
      }
    );
  };

  //X轴标题
  xaxisFn = e => {
    if (e.target.value.length <= 12) {
      this.setState(
        {
          x_axis_title: e.target.value
        },
        () => {
          this.chartInstance.xAxis[0].setTitle({
            text: this.state.x_axis_title,
            style: {
              color: this.state.x_axis_color,
              fontFamily: this.state.x_axis_font,
              fontSize: this.state.x_axis_fontsize + "px"
            }
          });
          this.updateFn();
        }
      );
    }
  };

  //X轴字体family
  xaxisFontFn = value => {
    this.setState(
      {
        x_axis_font: value
      },
      () => {
        this.chartInstance.xAxis[0].setTitle({
          style: {
            fontFamily: this.state.x_axis_font
          }
        });
        this.updateFn();
      }
    );
  };

  //X轴字体大小
  xaxisFontsizeFn = value => {
    this.setState(
      {
        x_axis_fontsize: value
      },
      () => {
        this.chartInstance.xAxis[0].setTitle({
          style: {
            fontSize: this.state.x_axis_fontsize + "px"
          }
        });
        this.updateFn();
      }
    );
  };

  //X轴文字旋转角度
  xaxisRotateFn = value => {
    this.setState(
      {
        x_axis_rotate: value
      },
      () => {
        this.chartInstance.xAxis[0].update({
          labels: {
            rotation: Number(this.state.x_axis_rotate)
          }
        });
        this.updateFn();
      }
    );
  };

  //Y轴标题
  yaxisFn = e => {
    if (e.target.value.length <= 12) {
      this.setState(
        {
          y_axis_title: e.target.value
        },
        () => {
          this.chartInstance.yAxis[0].setTitle({
            text: this.state.y_axis_title,
            style: {
              color: this.state.y_axis_color,
              fontFamily: this.state.y_axis_font,
              fontSize: this.state.y_axis_fontsize + "px"
            }
          });
          this.updateFn();
        }
      );
    }
  };

  //Y轴字体family
  yaxisFontFn = value => {
    this.setState(
      {
        y_axis_font: value
      },
      () => {
        this.chartInstance.yAxis[0].setTitle({
          style: {
            fontFamily: this.state.y_axis_font
          }
        });
        this.updateFn();
      }
    );
  };

  //Y轴字体大小
  yaxisFontsizeFn = value => {
    this.setState(
      {
        y_axis_fontsize: value
      },
      () => {
        this.chartInstance.yAxis[0].setTitle({
          style: {
            fontSize: this.state.y_axis_fontsize + "px"
          }
        });
        this.updateFn();
      }
    );
  };

  // 柱状图参数
  paramsFn = () => {
    let legend = legendJoin(this.state.legend);
    var params = {
      plot_filepath: this.state.plot_file_path,
      project_state: this.project_state,
      class_shape: legend.shape,
      class_value: legend.value,
      class_color: legend.color,
      legend_pos: this.state.legend_pos,
      maintitle: this.state.maintitle,
      maintitle_font: this.state.maintitle_font,
      maintitle_fontsize: this.state.maintitle_fontsize,
      maintitle_color: this.state.maintitle_color,
      x_axis_title: this.state.x_axis_title,
      x_axis_rotate: this.state.x_axis_rotate,
      x_axis_font: this.state.x_axis_font,
      x_axis_fontsize: this.state.x_axis_fontsize,
      x_axis_color: this.state.x_axis_color,
      y_axis_title: this.state.y_axis_title,
      y_axis_font: this.state.y_axis_font,
      y_axis_fontsize: this.state.y_axis_fontsize,
      y_axis_color: this.state.y_axis_color
    };
    return params;
  };

  //保存参数
  saveArg = () => {
    var plotparams = {
      submit: this.paramsFn(),
      other: {
        tab: this.state.tab,
        data: this.state.data,
        align: this.state.align,
        layout: this.state.layout,
        series: this.state.series,
        columns: this.state.columns,
        color: this.state.color,
        legend: this.state.legend,
        plotTitle: this.state.plotTitle,
        fileState: this.state.fileState,
        classShape: this.state.classShape,
        classValue: this.state.classValue,
        classColor: this.state.classColor,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        xaxisState: this.state.xaxisState,
        yaxisState: this.state.yaxisState,
        submitState: this.state.submitState,
        project_id: this.state.project_id,
        verticalAlign: this.state.verticalAlign,
        x_axis_colorrgb: this.state.x_axis_colorrgb,
        y_axis_colorrgb: this.state.y_axis_colorrgb,
        maintitle_colorrgb: this.state.maintitle_colorrgb,
        chartOpen: this.state.chartOpen
      }
    };
    setItem("ScatterPlot", plotparams);
  };

  //提交绘图
  submitImg = () => {
    if (this.state.series.length) {
      if (this.state.otherSeries[0].data[0].length !== 2) {
        message.warning("数据格式有误！");
        return;
      }
    }
    this.setState(
      {
        submitState: 2,
        tab: 1,
        classValue: 5,
        classShape: "circle",
        classColor: "#7cb5ec",
        color: [...this.state.otherColor],
        series: [...this.state.otherSeries],
        legend: [...this.state.otherLegend],
        chartOpen: true
      },
      () => {
        this.highchartsFn();
        this.updateFn("submit");
      }
    );
  };

  //更新绘图
  updateFn = type => {
    var params;
    if (type == "submit") {
      params = this.paramsFn();
    } else {
      params = Object.assign(this.paramsFn(), {
        project_id: this.state.project_id
      });
    }
    handleFetchPostJson(cloudApi.ScatterPlot, params).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            project_id: res.data.project_id
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  callBackFile = (obj, type, originData) => {
    if (type == obj) {
      this.sampleFn();
    } else {
      let plot_data = [],
        group = [];
      originData.show_data.forEach((item, index) => {
        if (index > 0 && group.indexOf(item[0]) == -1) {
          group.push(item[0]);
        }
      });
      group.forEach(item => {
        let obj = {};
        obj.group = item;
        obj.value = [];
        plot_data.push(obj);
      });
      plot_data.forEach((data, i) => {
        originData.show_data.forEach((item, index) => {
          if (index > 0) {
            if (data.group == item[0]) {
              let arr = [];
              arr[0] = Number(item[1]);
              arr[1] = Number(item[2]);
              data.value.push(arr);
            }
          }
        });
      });

      let series = plotData(plot_data);
      this.setState({
        submitState: 0,
        data: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path,

        otherSeries: [...series.data],
        otherLegend: [...series.legend],
        otherColor: [...series.color],
        series: [...series.data],
        legend: [...series.legend],
        color: [...series.color]
      });
    }
  };

  render() {
    const {
      legend,
      submitState,
      tab,
      chartOpen,
      plot_file_path,
      graphState,
      themeState,
      classColor,
      columns,
      data,
      classShape,
      legend_pos,
      classValue,
      maintitle,
      maintitle_color,
      maintitle_colorrgb,
      maintitle_font,
      maintitle_fontsize,
      xaxisState,
      x_axis_color,
      x_axis_colorrgb,
      x_axis_font,
      x_axis_fontsize,
      x_axis_rotate,
      x_axis_title,
      xaxisRotate,
      yaxisState,
      y_axis_color,
      y_axis_colorrgb,
      y_axis_font,
      y_axis_fontsize,
      y_axis_title
    } = this.state;

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            <CloudTitleComponent helpBool={true} />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                <div id="highcharts-box" className="plot-area"></div>
              </div>
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            {/* 文件上传 */}
            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={data}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />

            {/*分界线*/}
            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={graphState}>
                  {/* 图表颜色 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">类别形状</div>
                    <Select
                      value={
                        legend.length && legend[legend[0].classShape.index].name
                      }
                      onChange={e => this.chartColorFn(e, "classShape")}
                      className="chart-color-select"
                      style={{ width: 114 }}
                    >
                      {legend.map((val, index) => (
                        <Option key={val.name} value={val.name}>
                          {val.name}
                        </Option>
                      ))}
                    </Select>
                    <Select
                      style={{ width: 90, marginLeft: 14 }}
                      value={classShape}
                      onChange={e =>
                        this.legendValue(e, "classShape", "symbol")
                      }
                    >
                      {markerSymbol.map((item, index) => (
                        <Option key={item.value} value={item.value}>
                          <IconFont icon={item.icon} />
                        </Option>
                      ))}
                    </Select>
                  </div>
                  {/* 图表颜色 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">类别大小</div>
                    <Select
                      value={
                        legend.length && legend[legend[0].classValue.index].name
                      }
                      onChange={e => this.chartColorFn(e, "classValue")}
                      className="chart-color-select"
                      style={{ width: 114 }}
                    >
                      {legend.map((val, index) => (
                        <Option key={val.name} value={val.name}>
                          {val.name}
                        </Option>
                      ))}
                    </Select>
                    <Select
                      style={{ width: 90, marginLeft: 14 }}
                      value={classValue}
                      onChange={e =>
                        this.legendValue(e, "classValue", "radius")
                      }
                    >
                      {markerRadius.map((val, index) => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  {/* 图表颜色 */}
                  <div className="color-template-box">
                    <div className="chart-color">
                      <div className="chart-color-item1">类别颜色</div>
                      <Select
                        value={
                          legend.length &&
                          legend[legend[0].classColor.index].name
                        }
                        onChange={e => this.chartColorFn(e, "classColor")}
                        className="chart-color-select"
                        style={{ width: 114 }}
                      >
                        {legend.map((val, index) => (
                          <Option key={val.name} value={val.name}>
                            {val.name}
                          </Option>
                        ))}
                      </Select>
                      <div
                        style={{
                          width: 38,
                          height: 34,
                          padding: 5,
                          marginLeft: 14,
                          cursor: "pointer",
                          borderRadius: "2px 2px 0px 0px",
                          border: "1px solid #ccc"
                        }}
                        className="shape-color"
                      >
                        <div
                          style={{
                            width: "100%",
                            height: "100%",
                            background: `${classColor}`
                          }}
                        ></div>
                      </div>
                    </div>
                    <div className="colpick-move legend-color-colpick"></div>
                  </div>
                  {/* 图注位置 */}
                  <div className="legend">
                    <div className="legend-item1" style={{ marginRight: 30 }}>
                      图注位置
                    </div>
                    <div className="legend-item2">
                      <Radio.Group
                        onChange={this.radioPosition}
                        value={legend_pos}
                      >
                        <Radio value={"top"}>
                          <span className="span-right">上</span>
                        </Radio>
                        <Radio value={"bottom"}>
                          <span className="span-right">下</span>
                        </Radio>
                        <Radio value={"right"}>右</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                </ItemListContainer>
                {/* 主标题设置 */}
                <ThemeSet
                  themeState={themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={themeState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={maintitle}
                      onChange={this.themeFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={maintitle_font}
                      onChange={this.themeFontFn}
                      className="family-item2"
                    >
                      {fontFamilyJS.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={maintitle_fontsize}
                      onChange={this.themeFontsizeFn}
                      className="size-item2"
                    >
                      {fontSizeArr.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      {/* 颜色 */}
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: maintitle_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {maintitle_colorrgb}
                        </div>
                        <div className="theme-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move theme-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* X轴设置 */}
                <XaxisSet
                  xaxisState={xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    {/* 标题 */}
                    <div className="caption-item1">标题</div>
                    <Input
                      value={x_axis_title}
                      onChange={this.xaxisFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={x_axis_font}
                      onChange={this.xaxisFontFn}
                      className="family-item2"
                    >
                      {fontFamilyJS.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={x_axis_fontsize}
                      onChange={this.xaxisFontsizeFn}
                      className="size-item2"
                    >
                      {fontSizeArr.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 文字旋转角度 */}
                  <div className="angle">
                    <div className="angle-item1">文字旋转角度</div>
                    <Select
                      value={x_axis_rotate}
                      onChange={this.xaxisRotateFn}
                      className="size-item2"
                    >
                      {xaxisRotate.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 颜色 */}
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: x_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {x_axis_colorrgb}
                        </div>
                        <div className="xaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* Y轴设置 */}
                <YaxisSet
                  yaxisState={yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={yaxisState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={y_axis_title}
                      onChange={this.yaxisFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  {/* 字体 */}
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={y_axis_font}
                      onChange={this.yaxisFontFn}
                      className="family-item2"
                    >
                      {fontFamilyJS.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 字号 */}
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={y_axis_fontsize}
                      onChange={this.yaxisFontsizeFn}
                      className="size-item2"
                    >
                      {fontSizeArr.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 颜色 */}
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: y_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {y_axis_colorrgb}
                        </div>
                        <div className="yaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
