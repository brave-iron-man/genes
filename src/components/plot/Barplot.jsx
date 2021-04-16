import React, { Component } from "react";
import Highcharts from "highcharts";
import Highcharts3D from "highcharts/highcharts-3d";
import Exporting from "highcharts/modules/exporting";
import { Input, Icon, Select, Radio, message, Tooltip } from "antd";
import {
  fontSizeArr,
  columnsData,
  storageFn,
  storageDel,
  colorPrefix
} from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponent from "../common/plotCommon/UploadfileComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet
} from "../common/plotCommon/SetComponent";
import {
  valueArr,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";

import {
  SingleCheckbox,
  SelectComponent
} from "../common/plotCommon/PlotComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import {
  handleFetchPostJson,
  GETSERIALIZE,
  handleFetchGet
} from "../../request/request";
import api from "../../fetch/fetch";
import $ from "jquery";
import "../../style/barplot";

const { Option } = Select;
Exporting(Highcharts);
Highcharts3D(Highcharts);
const chartType = [
  {
    icon: "icon-g_histogram",
    active: "icon-histogram",
    txt: "多个垂直柱状图",
    select: true
  },
  {
    icon: "icon-g_accumulation",
    active: "icon-accumulation",
    txt: "垂直堆积柱状图",
    select: false
  },
  {
    icon: "icon-g_percentage",
    active: "icon-percentage",
    txt: "垂直百分比堆积图",
    select: false
  },
  {
    icon: "icon-g_cluster",
    active: "icon-cluster",
    txt: "多个水平柱状图",
    select: false
  },
  {
    icon: "icon-g_percentage_accumulation",
    active: "icon-percentage_accumulation",
    txt: "水平堆积柱状图",
    select: false
  },
  {
    icon: "icon-g_strip",
    active: "icon-strip",
    txt: "水平百分比堆积图",
    select: false
  },
  {
    icon: "icon-g_three_clusters",
    active: "icon-three_clusters",
    txt: "3D柱状图",
    select: false
  },
  {
    icon: "icon-g_sacked_cluster",
    active: "icon-sacked_cluster",
    txt: "3D堆积柱状图",
    select: false
  },
  {
    icon: "icon-g_hundred",
    active: "icon-hundred",
    txt: "3D百分比堆积图",
    select: false
  },
  {
    icon: "icon-single_horizontal_histogram",
    active: "icon-single_histogram",
    txt: "单个垂直柱状图",
    select: false
  },
  {
    icon: "icon-g_single_horizontal_histogram",
    active: "icon-g_single_histogram",
    txt: "单个水平柱状图",
    select: false
  }
];
let timer = null; //定时器
const barPaddingArr = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
export default class Barplot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      previewBool: false,
      cloudFile: false,
      plotTitle: "柱状图", //图形title
      tab: -1, //图表切换0：图表数据，1：图表调整
      submitState: 0, //提交绘图0：提交，2：禁止提交
      fileState: 0, //上传文件类型状态1：本地，2：云端，3：示例
      select: false, //上传文件下拉true：显示，false：隐藏
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      uploadState: false, //文件上传成功
      error: "", //文件上传错误
      columns: [], //表格头部
      data: [], //表格内容
      categories: [], //x轴lables
      otherCategories: [], //
      series: [], //
      singleSeries: [],
      otherSeries: [], //
      inverted: false, //X轴、Y轴反转
      stacking: null, //堆叠
      enabled3d: false, //开启3d
      reversed: false, //图例显示顺序反转
      align: "center", //legend水平方向位置
      verticalAlign: "bottom", //legend垂直方向的位置
      layout: "horizontal", //
      plot_file_path: "", //文件路径
      submitTxt: "提交绘图",
      plot_color: "first_color", //图表颜色
      plot_style: "0", //图表样式
      add_grid: true,
      point_padding: 0.1,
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
      x_label_font: "Arial",
      x_label_fontsize: "14",
      x_label_color: "#666666",
      x_label_colorrgb: "RGB(102, 102, 102)",

      y_axis_title: "", //
      y_axis_font: "Arial", //Y轴字体
      y_axis_fontsize: "14", //Y轴字体大小
      y_axis_color: "#666666", //Y轴字体颜色
      y_axis_colorrgb: "RGB(102, 102, 102)", //Y轴字体颜色rgb
      y_label_font: "Arial",
      y_label_fontsize: "14",
      y_label_color: "#666666",
      y_label_colorrgb: "RGB(102, 102, 102)",
      plotColor: ["暂无颜色"], //图表颜色列表
      // maintitleFont: ["serif", "sans", "mono"], //主标题字体列表
      maintitleFont: [
        { name: "Arial", value: "Arial" },
        { name: "Times New Roman", value: "Times New Roman" },
        { name: "Calibri", value: "Calibri" },
        { name: "verdana", value: "verdana" },
        { name: "微软雅黑", value: "Microsoft Yahei" },
        { name: "宋体", value: "SimSun" },
        { name: "仿宋", value: "FangSong" },
        { name: "楷体", value: "KaiTi" },
        { name: "黑体", value: "SimHei" }
      ], //主标题字体列表
      maintitleFontsize: ["12", "13", "14", "15", "16"], //主标题字体大小列表
      xaxisRotate: ["0", "45", "90"], //X轴文字旋转角度;默认0
      project_id: "", //项目ID
      downloadUrl: "",
      chartType: [...JSON.parse(JSON.stringify(chartType))],
      plotStyle: [
        {
          inverted: false,
          enabled: false,
          lEnabled: true,
          reversed: false,
          stacking: null,
          type: "linear"
        },
        {
          inverted: false,
          enabled: false,
          lEnabled: true,
          reversed: false,
          stacking: "normal",
          type: "linear"
        },
        {
          inverted: false,
          enabled: false,
          lEnabled: true,
          reversed: false,
          stacking: "percent",
          type: "linear"
        },
        {
          inverted: true,
          enabled: false,
          lEnabled: true,
          reversed: true,
          stacking: null,
          type: "linear"
        },
        {
          inverted: true,
          enabled: false,
          lEnabled: true,
          reversed: true,
          stacking: "normal",
          type: "linear"
        },
        {
          inverted: true,
          enabled: false,
          lEnabled: true,
          reversed: true,
          stacking: "percent",
          type: "linear"
        },
        {
          inverted: false,
          enabled: true,
          lEnabled: true,
          reversed: false,
          stacking: null,
          type: "linear"
        },
        {
          inverted: false,
          enabled: true,
          lEnabled: true,
          reversed: false,
          stacking: "normal",
          type: "linear"
        },
        {
          inverted: false,
          enabled: true,
          lEnabled: true,
          reversed: false,
          stacking: "percent",
          type: "linear"
        },
        {
          inverted: false,
          enabled: false,
          reversed: false,
          lEnabled: false,
          stacking: null,
          type: "category"
        },
        {
          inverted: true,
          enabled: false,
          lEnabled: false,
          reversed: false,
          stacking: null,
          type: "category"
        }
      ],
      plotStyleOne: [
        {
          chart: "chart-type-one",
          default: "bar-base",
          active: "bar-based",
          absolute: "absolute-one",
          absoluteOne: "absolute-one-item1",
          absoluteTwo: "absolute-one-item2",
          title: "垂直柱状图"
        },
        {
          chart: "chart-type-two",
          default: "bar-stack",
          active: "bar-stacked",
          absolute: "absolute-two",
          absoluteOne: "absolute-two-item1",
          absoluteTwo: "absolute-two-item2",
          title: "垂直堆积柱状图"
        },
        {
          chart: "chart-type-three",
          default: "bar-stack-p",
          active: "bar-stacked-p",
          absolute: "absolute-three",
          absoluteOne: "absolute-three-item1",
          absoluteTwo: "absolute-three-item2",
          title: "垂直百分比堆积图"
        }
      ],
      plotStyleTwo: [
        {
          chart: "chart-type-four",
          default: "bar-base-h",
          active: "bar-based-h",
          absolute: "absolute-four",
          absoluteOne: "absolute-four-item1",
          absoluteTwo: "absolute-four-item2",
          title: "水平柱状图"
        },
        {
          chart: "chart-type-five",
          default: "bar-stack-h",
          active: "bar-stacked-h",
          absolute: "absolute-five",
          absoluteOne: "absolute-five-item1",
          absoluteTwo: "absolute-five-item2",
          title: "水平堆积柱状图"
        },
        {
          chart: "chart-type-six",
          default: "bar-stack-ph",
          active: "bar-stacked-ph",
          absolute: "absolute-six",
          absoluteOne: "absolute-six-item1",
          absoluteTwo: "absolute-six-item2",
          title: "水平百分比堆积图"
        }
      ],
      plotStyleThree: [
        {
          default: "bar-3dbase",
          active: "bar-3dbased",
          absolute: "absolute-seven",
          absoluteOne: "absolute-seven-item1",
          absoluteTwo: "absolute-seven-item2",
          title: "3D柱状图"
        },
        {
          default: "bar-3dstack",
          active: "bar-3dstacked",
          absolute: "absolute-eight",
          absoluteOne: "absolute-eight-item1",
          absoluteTwo: "absolute-eight-item2",
          title: "3D堆积柱形图"
        },
        {
          default: "bar-3dstack-p",
          active: "bar-3dstacked-p",
          absolute: "absolute-nine",
          absoluteOne: "absolute-nine-item1",
          absoluteTwo: "absolute-nine-item2",
          title: "3D百分比堆积图"
        }
      ],
      isFontweight: false
    };

    // 防止组件未挂载完就触发setState
    this.ready = true;
    this.documentReady = false;
    this.chartInstance = null; //绘图实例
    this.chartPlot = "successed"; //绘图成功
    this.chartOpen = false; //图表调整
  }

  componentDidMount() {
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    // 刷新是调用调用原来的数据
    if (storageFn("plot")) {
      var plot = JSON.parse(storageFn("plot"));
      this.chartOpen = plot.noState.chartOpen;
      this.setState(
        {
          ...plot.submit,
          ...plot.other
        },
        () => {
          this.highchartsFn();
          this.colorSelectWrap();
        }
      );
    } else {
      if (this.props.location.state) {
        this.barPlotYun(this.props.location.state.path, true);
      } else {
        this.sampleFn();
        this.colorSelectWrap();
      }
    }

    // 判断点击事件发生在区域外的两个条件：
    // 1.点击事件的对象不是目标区域本身
    // 2.事件对象不是目标区域的子元素
    $(document).mouseup(e => {
      var popSelect = $(".upload-item2"),
        popBtn = $(".upload-btn");
      if (
        !popSelect.is(e.target) &&
        popSelect.has(e.target).length === 0 &&
        !popBtn.is(e.target) &&
        popBtn.has(e.target).length === 0
      ) {
        if (this.documentReady) {
          this.setState({
            select: false
          });
        }
      }
    });
  }

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false
        },
        () => {
          this.barPlotYun(this.props.args.path);
        }
      );
    }
  }

  componentWillUnmount() {
    storageDel("tab");
    storageDel("plot");
    this.ready = false;
    this.documentReady = false;
    this.chartInstance = null;
    clearTimeout(timer);
  }

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect(".theme-color", ".theme-color-colpick");
    // X轴颜色
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".xaxis-label-color", ".xaxis-label-color-colpick");
    // Y轴颜色
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".yaxis-label-color", ".yaxis-label-color-colpick");
  };

  // 绘图方法
  highchartsFn = index => {
    const {
      series,
      singleSeries,
      chartType,
      plot_style,
      plotStyle,
      add_grid,
      point_padding,
      x_label_font,
      x_label_color,
      x_label_fontsize,
      y_label_font,
      y_label_color,
      y_label_fontsize
    } = this.state;
    Highcharts.error = function(code) {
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
    this.chartPlot = "successed";
    var dafaultMenuItem = Highcharts.getOptions().exporting.buttons
      .contextButton.menuItems;
    this.chartInstance = Highcharts.chart("highcharts-box", {
      chart: {
        type: "column",
        inverted: this.state.inverted,
        options3d: {
          enabled: this.state.enabled3d,
          alpha: 15,
          beta: 15,
          depth: 50,
          viewDistance: 25
        }
      },
      colors: valueArr[this.state.plot_color],
      credits: {
        enabled: false
      },
      title: {
        text: this.state.maintitle,
        style: {
          color: this.state.maintitle_color,
          fontSize: this.state.maintitle_fontsize + "px",
          fontFamily: this.state.maintitle_font
        }
      },
      legend: {
        enabled: plotStyle[plot_style].lEnabled,
        reversed: this.state.reversed,
        align: this.state.align,
        verticalAlign: this.state.verticalAlign,
        layout: this.state.layout
      },
      exporting: {
        filename: "barplot",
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
          rotation: Number(this.state.x_axis_rotate),
          style: {
            color: x_label_color,
            fontFamily: x_label_font,
            fontSize: x_label_fontsize + "px"
          }
        },
        tickWidth: 1,
        tickColor: "#999",
        lineWidth: 1,
        gridLineWidth: add_grid ? 1 : 0,
        lineColor: "#999",
        // gridLineWidth: 1,
        endOnTick: true,
        tickPixelInterval: 50,
        minorTickInterval: "auto",
        type: plotStyle[plot_style].type,
        categories: plot_style <= 8 ? this.state.categories : null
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
        labels: {
          style: {
            color: y_label_color,
            fontFamily: y_label_font,
            fontSize: y_label_fontsize + "px"
          }
        },
        minorTickInterval: "auto",
        minorGridLineWidth: 0,
        tickWidth: 1,
        tickColor: "#999",
        lineWidth: 1,
        lineColor: "#999",
        // gridLineWidth: 1,
        gridLineWidth: add_grid ? 1 : 0,
        endOnTick: true,
        tickPixelInterval: 50
      },
      plotOptions: {
        column: {
          borderWidth: 0
        },
        series: {
          stacking: this.state.stacking,
          // borderWidth: 0,
          // pointWidth: 20,
          pointPadding: point_padding
          // groupPadding: 0
        }
      },
      series: plot_style <= 8 ? series : singleSeries,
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
    } else {
      return colorPrefix(this.state.y_axis_color);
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
        } else if (val === ".xaxis-label-color") {
          this.setState(
            {
              x_label_color: "#" + hex,
              x_label_colorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.chartInstance.update({
                xAxis: {
                  labels: {
                    style: {
                      color: this.state.x_label_color
                    }
                  }
                }
              });
              this.updateFn();
            }
          );
        } else if (val === ".yaxis-label-color") {
          this.setState(
            {
              y_label_color: "#" + hex,
              y_label_colorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.chartInstance.update({
                yAxis: {
                  labels: {
                    style: {
                      color: this.state.y_label_color
                    }
                  }
                }
              });
              this.updateFn();
            }
          );
        } else {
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
        }
        $(el).colpickHide();
      }
    });
  };

  //通过路径获取数据
  barPlotYun = (path, type) => {
    handleFetchPostJson(api.barplot_yun, { yun_data_path: path })
      .then(res => {
        if (res.data.code === 2000) {
          let singleSeries = [
            {
              data: []
            }
          ];
          res.data.plot_data.serials.forEach((item, index) => {
            singleSeries[0].data.push([item.name, item.data[0]]);
          });
          if (this.ready) {
            var data = columnsData(res.data);
            let params = type
              ? {
                  tab: 1,
                  project_id: "",
                  submitState: 1,
                  plotTitle: "柱状图",
                  series: res.data.plot_data.serials,
                  categories: res.data.plot_data.category
                }
              : {
                  submitState: 0
                };
            type &&
              this.props.location.state &&
              this.props.location.state.params.forEach(item => {
                params[item.en_name] = item.value;
              });
            this.setState(
              {
                ...params,
                singleSeries,
                data: data.data,
                uploadState: true,
                isFontweight: true,
                columns: data.columns,
                plot_file_path: res.data.sample_filepath,
                otherCategories: res.data.plot_data.category,
                otherSeries: res.data.plot_data.serials,
                error: "文件上传成功"
              },
              () => {
                timer = setTimeout(() => {
                  this.setState({
                    error: "",
                    uploadState: false
                  });
                }, 3000);
                if (type) {
                  this.chartOpen = true;
                  this.colorSelectWrap();
                  this.highchartsFn();
                  // this.updateFn();
                }
              }
            );
          }
        }
      })
      .catch(err => {});
  };

  //示例文件
  sampleFn = index => {
    GETSERIALIZE(api.barplotSample)
      .then(res => {
        if (res.data.code === 2000) {
          let downloadUrl = res.data.sample_filepath;
          if (this.ready) {
            let singleSeries = [
              {
                data: []
              }
            ];
            res.data.plot_data.serials.forEach((item, index) => {
              singleSeries[0].data.push([item.name, item.data[0]]);
            });
            var data = columnsData(res.data);
            if (index === 3) {
              this.setState({
                downloadUrl,
                singleSeries,
                submitState: 0,
                data: data.data,
                columns: data.columns,
                otherSeries: res.data.plot_data.serials,
                plot_file_path: res.data.sample_filepath,
                isFontweight: true,
                otherCategories: res.data.plot_data.category,
                error: ""
              });
            } else {
              this.setState(
                {
                  downloadUrl,
                  singleSeries,
                  data: data.data,
                  columns: data.columns,
                  series: res.data.plot_data.serials,
                  otherSeries: res.data.plot_data.serials,
                  categories: res.data.plot_data.category,
                  otherCategories: res.data.plot_data.category,
                  plot_file_path: res.data.sample_filepath,
                  isFontweight: false,
                  submitState: 0,
                  error: ""
                },
                () => {
                  this.highchartsFn();
                }
              );
            }
          }
        } else {
          this.setState({
            downloadUrl: "",
            error: (res && res.data && res.data.message) || "示例文件出错啦"
          });
        }
      })
      .catch(err => {});
  };

  // 图标数据
  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  //选择上传方式
  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return;
    } else if (index === 3) {
      this.sampleFn(index);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile: true
      });
    }
    this.setState({
      fileState: index,
      select: false
    });
  };

  // 显示上传文件下拉
  showUpload = () => {
    if (this.state.select) {
      this.setState({
        select: false,
        error: ""
      });
    } else {
      this.setState({
        select: true,
        error: ""
      });
    }
  };

  // 图表调整切换
  diagramFn = name => {
    if (!storageFn("token") || !this.chartOpen) return;
    switch (name) {
      case "graph":
        if (this.state.graphState) {
          this.setState({
            graphState: false
          });
        } else {
          this.setState({
            graphState: true
          });
        }
        break;
      case "theme":
        if (this.state.themeState) {
          this.setState({
            themeState: false
          });
        } else {
          this.setState({
            themeState: true
          });
        }
        break;
      case "xaxis":
        if (this.state.xaxisState) {
          this.setState({
            xaxisState: false
          });
        } else {
          this.setState({
            xaxisState: true
          });
        }
        break;
      case "yaxis":
        if (this.state.yaxisState) {
          this.setState({
            yaxisState: false
          });
        } else {
          this.setState({
            yaxisState: true
          });
        }
        break;
    }
  };

  //选择图表颜色
  chartColorFn = value => {
    this.setState({
      plot_color: value
    });
  };
  selectChartChange = (value, name) => {
    this.setState({
      [name]: value
    });
    this.chartInstance.update({
      colors: valueArr[value]
    });
  };

  // 切换图表类型
  chartTypeFn = index => {
    let { chartType, plotStyle, categories, series, singleSeries } = this.state;
    chartType.forEach((item, i) => {
      chartType[i].select = false;
    });
    chartType[index].select = true;
    this.setState(
      {
        chartType,
        plot_style: JSON.stringify(index),
        enabled3d: plotStyle[index].enabled,
        inverted: plotStyle[index].inverted,
        reversed: plotStyle[index].reversed,
        stacking: plotStyle[index].stacking
      },
      () => {
        // this.chartInstance.update({
        //   chart: {
        //     inverted: plotStyle[index].inverted,
        //     options3d: {
        //       enabled: plotStyle[index].enabled
        //     }
        //   },
        //   legend: {
        //     reversed: plotStyle[index].reversed,
        //     enabled: plotStyle[index].lEnabled
        //   },
        //   xAxis: {
        //     type: plotStyle[index].type,
        //     categories: index <= 8 ? categories : null
        //   },
        //   plotOptions: {
        //     series: {
        //       stacking: plotStyle[index].stacking
        //     }
        //   },
        //   series: index <= 8 ? series : singleSeries
        // });
        this.highchartsFn();
        this.updateFn();
      }
    );
  };

  checkboxChartChange = e => {
    this.setState({
      add_grid: e.target.checked
    });
    this.chartInstance.update({
      xAxis: {
        gridLineWidth: e.target.checked ? 1 : 0
      },
      yAxis: {
        gridLineWidth: e.target.checked ? 1 : 0
      }
    });
  };

  pointPaddingFn = value => {
    this.setState({
      point_padding: value
    });
    this.chartInstance.update({
      plotOptions: {
        series: {
          pointPadding: value
        }
      }
    });
  };
  //图注位置
  radioPosition = e => {
    if (e.target.value === "top") {
      this.setState(
        {
          align: "center",
          layout: "horizontal",
          verticalAlign: "top",
          legend_pos: e.target.value
        },
        () => {
          this.chartInstance.update({
            legend: {
              align: "center",
              layout: "horizontal",
              verticalAlign: "top"
            }
          });
          this.updateFn();
        }
      );
    } else if (e.target.value === "bottom") {
      this.setState(
        {
          align: "center",
          layout: "horizontal",
          verticalAlign: "bottom",
          legend_pos: e.target.value
        },
        () => {
          this.chartInstance.update({
            legend: {
              align: "center",
              layout: "horizontal",
              verticalAlign: "bottom"
            }
          });
          this.updateFn();
        }
      );
    } else {
      this.setState(
        {
          align: "right",
          layout: "vertical",
          verticalAlign: "middle",
          legend_pos: e.target.value
        },
        () => {
          this.chartInstance.update({
            legend: {
              align: "right",
              layout: "vertical",
              verticalAlign: "middle"
            }
          });
          this.updateFn();
        }
      );
    }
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

  //X轴label字体family
  xLabelFontFn = value => {
    this.setState(
      {
        x_label_font: value
      },
      () => {
        this.chartInstance.update({
          xAxis: {
            labels: {
              style: {
                fontFamily: value
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  //X轴label字体大小
  xLabelFontSizeFn = value => {
    this.setState(
      {
        x_label_fontsize: value
      },
      () => {
        this.chartInstance.update({
          xAxis: {
            labels: {
              style: {
                fontSize: value + "px"
              }
            }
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

  // Y轴字体family
  yLabelFontFn = value => {
    this.setState(
      {
        y_label_font: value
      },
      () => {
        this.chartInstance.update({
          yAxis: {
            labels: {
              style: {
                fontFamily: value
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  // Y轴label字体大小
  yLabelFontSizeFn = value => {
    this.setState(
      {
        y_label_fontsize: value
      },
      () => {
        this.chartInstance.update({
          yAxis: {
            labels: {
              style: {
                fontSize: value + "px"
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  //文件上传前判断文件类型及大小
  beforeUpload = file => {
    var arr = [".txt", ".tsv", ".csv"];
    var name = file.name.substr(file.name.length - 4);
    if (arr.indexOf(name) === -1) {
      this.setState({
        error: "文件格式不正确！"
      });
      return false;
    } else if (file.size / 1024 / 1024 > 2) {
      this.setState({
        error: "文件最大不超过2M！"
      });
      return false;
    }
  };

  //文件上传
  fileChange = file => {
    if (file.file.status === "done") {
      const formData = new FormData();
      formData.append("localfile", file.file.originFileObj);
      handleFetchPostJson(api.barplotLocal, formData)
        .then(res => {
          if (res.data.code === 2000) {
            if (this.ready) {
              // let singleSeries = [
              //   {
              //     data: []
              //   }
              // ];
              // res.data.plot_data.serials.forEach((item, index) => {
              //   singleSeries[0].data.push([item.name, item.data[0]]);
              // });
              var data = columnsData(res.data);
              this.setState(
                {
                  submitState: 0,
                  // singleSeries,
                  data: data.data,
                  uploadState: true,
                  columns: data.columns,
                  plot_file_path: res.data.local_filepath,
                  isFontweight: true,
                  otherCategories: res.data.plot_data.category,
                  otherSeries: res.data.plot_data.serials,
                  error: "文件上传成功"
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
            }
          } else {
            this.setState({
              error:
                (res && res.data && res.data.message) ||
                "文件格式有问题，请重新上传！"
            });
          }
        })
        .catch(err => {});
    } else if (file.file.status === "error") {
      this.setState({
        error: "文件上传失败"
      });
    }
  };

  // 柱状图参数
  paramsFn = () => {
    var params = {
      plot_filepath: this.state.plot_file_path,
      project_state: this.chartPlot,
      plot_color: this.state.plot_color,
      plot_style: this.state.plot_style,
      add_grid: this.state.add_grid,
      point_padding: this.state.point_padding,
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
        chartType: this.state.chartType,
        singleSeries: this.state.singleSeries,
        data: this.state.data,
        align: this.state.align,
        layout: this.state.layout,
        series: this.state.series,
        inverted: this.state.inverted,
        stacking: this.state.stacking,
        reversed: this.state.reversed,
        columns: this.state.columns,
        enabled3d: this.state.enabled3d,
        plotTitle: this.state.plotTitle,
        fileState: this.state.fileState,
        categories: this.state.categories,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        otherSeries: this.state.otherSeries,
        xaxisState: this.state.xaxisState,
        yaxisState: this.state.yaxisState,
        submitState: this.state.submitState,
        project_id: this.state.project_id,
        verticalAlign: this.state.verticalAlign,
        otherCategories: this.state.otherCategories,
        x_axis_colorrgb: this.state.x_axis_colorrgb,
        y_axis_colorrgb: this.state.y_axis_colorrgb,
        x_label_colorrgb: this.state.x_label_colorrgb,
        y_label_colorrgb: this.state.y_label_colorrgb,
        maintitle_colorrgb: this.state.maintitle_colorrgb
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("plot", JSON.stringify(plotparams));
  };

  //提交绘图
  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (this.state.submitState) {
      return;
    }
    this.chartOpen = true;
    this.setState(
      {
        categories: this.state.otherCategories,
        series: this.state.otherSeries,
        plotTitle: "柱状图",
        submitState: 1,
        previewBool: true,
        project_id: "",
        tab: 1
      },
      () => {
        this.highchartsFn();
        this.updateFn();
      }
    );
  };

  //更新绘图
  updateFn = () => {
    var params;
    if (this.state.project_id) {
      params = Object.assign(this.paramsFn(), {
        project_id: this.state.project_id
      });
    } else if (
      !this.state.previewBool &&
      this.props.location.state &&
      this.props.location.state.project_id
    ) {
      params = Object.assign(this.paramsFn(), {
        project_id:
          this.props.location.state && this.props.location.state.project_id
      });
    } else {
      params = this.paramsFn();
    }
    handleFetchPostJson(api.barplot, params)
      .then(res => {
        if (res.data.code === 2000) {
          this.saveArg();
          this.setState({
            project_id: res.data.project_id
          });
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {});
  };

  render() {
    this.documentReady = true;
    // 本地文件上传
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.setState({
            error: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.setState({
            error: "文件最大不超过2M！"
          });
          return false;
        }
      },
      onError(err) {
        this.setState({
          error: "文件上传失败"
        });
      },
      customRequest: ({
        action,
        data,
        file,
        filename,
        headers,
        onError,
        onProgress,
        onSuccess,
        withCredentials
      }) => {
        handleFetchGet(api.storage)
          .then(res => {
            if (res.data.code === 2000) {
              let storage =
                res.data.storage.indexOf("M") !== -1
                  ? res.data.storage.replace(/M/, "") / 1024
                  : Number(res.data.storage.replace(/G/, ""));
              let storageAll = Number(res.data.total_storage.replace(/G/, ""));
              if (
                storage + 0.2 + file.size / 1024 / 1024 / 1024 <=
                storageAll
              ) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson(api.barplotLocal, formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      if (this.ready) {
                        let singleSeries = [
                          {
                            data: []
                          }
                        ];
                        res.data.plot_data.serials.forEach((item, index) => {
                          singleSeries[0].data.push([item.name, item.data[0]]);
                        });
                        var data = columnsData(res.data);
                        this.setState(
                          {
                            singleSeries,
                            submitState: 0,
                            data: data.data,
                            uploadState: true,
                            columns: data.columns,
                            plot_file_path: res.data.local_filepath,
                            isFontweight: true,
                            otherCategories: res.data.plot_data.category,
                            otherSeries: res.data.plot_data.serials,
                            error: "文件上传成功"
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
                      }
                    } else {
                      this.setState({
                        error:
                          (res && res.data && res.data.message) ||
                          "文件格式有问题，请重新上传！"
                      });
                    }
                  })
                  .catch(onError);
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch(err => {});
      }
    };
    const {
      add_grid,
      point_padding,
      x_label_font,
      x_label_color,
      x_label_fontsize,
      x_label_colorrgb,

      y_label_font,
      y_label_color,
      y_label_fontsize,
      y_label_colorrgb
    } = this.state;
    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            {/* <div className="title">{this.state.plotTitle}</div> */}
            <CloudTitleComponent
              title="柱状图"
              helpBool={true}
              helpTitle="查看帮助"
            />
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
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tab} />

            {/* 文件上传 */}
            <UploadfileComponent
              tab={this.state.tab}
              plot_file_path={this.state.plot_file_path}
              showUpload={this.showUpload}
              downloadUrl={this.state.downloadUrl}
              select={this.state.select}
              fileTab={this.fileTab}
              uploadProps={uploadProps}
              // beforeUpload={this.beforeUpload}
              // fileChange={this.fileChange}
              fileState={this.state.fileState}
              uploadState={this.state.uploadState}
              error={this.state.error}
              columns={this.state.columns}
              data={this.state.data}
              submitState={this.state.submitState}
              submitTxt={this.state.submitTxt}
              submitImg={this.submitImg}
              isElse={true}
              isFontweight={this.state.isFontweight}
            />

            {/*分界线*/}
            <AdjustmentContainer tab={this.state.tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />

                <ItemListContainer tips={this.state.graphState}>
                  {/* 图表颜色 */}
                  <SelectIconColumnStyle
                    value={this.state.plot_color}
                    labelName="图表颜色"
                    selectChartChange={value =>
                      this.selectChartChange(value, "plot_color")
                    }
                  />
                  {/* <div className="chart-color">
                    <div className="chart-color-item1">图表颜色</div>
                    <Select
                      value={this.state.plot_color}
                      onChange={this.chartColorFn}
                      className="chart-color-select"
                    >
                      {this.state.plotColor.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div> */}
                  {/* 图表类型 */}
                  <div className="chart-type">
                    <div className="chart-type-item1">图表类型</div>
                    <div className="chart-type-item2">
                      {this.state.chartType.map((item, index) => (
                        <Tooltip
                          title={item.txt}
                          key={item.icon}
                          overlayClassName="chart-type-tooltip"
                        >
                          <div
                            style={{
                              marginRight: 20,
                              marginBottom: 20,
                              cursor: "pointer"
                            }}
                            onClick={() => this.chartTypeFn(index)}
                          >
                            <IconFontSymbol
                              style={{ fontSize: 40 }}
                              icon={item.select ? item.active : item.icon}
                            />
                          </div>
                        </Tooltip>
                      ))}
                      {/* <div className="chart-top">
                        {this.state.plotStyleOne.map((val, index) => (
                          <div
                            onClick={() => this.chartTypeFn(index)}
                            className={`tooltip-wrap ${val.chart} ${
                              this.state.plot_style == index
                                ? " chart-active"
                                : ""
                            }`}
                            key={val.title}
                          >
                            <div
                              className={`${val.default} ${
                                this.state.plot_style == index ? val.active : ""
                              }`}
                            >
                              <div className={`tooltip ${val.absolute}`}>
                                <div
                                  className={`tooltip-item1 ${val.absoluteOne}`}
                                >
                                  {val.title}
                                </div>
                                <Icon
                                  type="caret-up"
                                  className={`tooltip-item2 ${val.absoluteTwo}`}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div> */}
                      {/* <div className="chart-center">
                        {this.state.plotStyleTwo.map((val, index) => (
                          <div
                            onClick={() => this.chartTypeFn(index + 3)}
                            className={`tooltip-wrap ${val.chart} ${
                              this.state.plot_style == index + 3
                                ? " chart-active"
                                : ""
                            }`}
                            key={val.title}
                          >
                            <div
                              className={`${val.default} ${
                                this.state.plot_style == index + 3
                                  ? val.active
                                  : ""
                              }`}
                            >
                              <div className={`tooltip ${val.absolute}`}>
                                <div
                                  className={`tooltip-item1 ${val.absoluteOne}`}
                                >
                                  {val.title}
                                </div>
                                <Icon
                                  type="caret-up"
                                  className={`tooltip-item2 ${val.absoluteTwo}`}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div> */}
                      {/* <div className="chart-bottom">
                        {this.state.plotStyleThree.map((val, index) => (
                          <div
                            onClick={() => this.chartTypeFn(index + 6)}
                            className={`tooltip-wrap ${
                              this.state.plot_style == index + 6
                                ? " chart-active"
                                : ""
                            }`}
                            key={val.title}
                          >
                            <div
                              className={`${val.default} ${
                                this.state.plot_style == index + 6
                                  ? val.active
                                  : ""
                              }`}
                            >
                              <div className={`tooltip ${val.absolute}`}>
                                <div
                                  className={`tooltip-item1 ${val.absoluteOne}`}
                                >
                                  {val.title}
                                </div>
                                <Icon
                                  type="caret-up"
                                  className={`tooltip-item2 ${val.absoluteTwo}`}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div> */}
                    </div>
                  </div>
                  <SingleCheckbox
                    labelName="图表样式"
                    checkedName="添加网络线"
                    checked={add_grid}
                    checkedChange={this.checkboxChartChange}
                    singleBoxStyle={{
                      paddingLeft: 0,
                      marginTop: 25
                    }}
                  />
                  <SelectComponent
                    labelName="条形间距"
                    value={point_padding}
                    selectArr={barPaddingArr}
                    selectChange={this.pointPaddingFn}
                    selectBox={{
                      paddingLeft: 0,
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      marginRight: 49
                    }}
                  />
                  {/* 图注位置 */}
                  <div className="legend">
                    <div className="legend-item1">图注位置</div>
                    <div className="legend-item2">
                      {/* <Radio.Group>  */}
                      <Radio.Group
                        onChange={this.radioPosition}
                        value={this.state.legend_pos}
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
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={this.state.maintitle}
                      onChange={this.themeFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.maintitle_font}
                      onChange={this.themeFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.maintitle_fontsize}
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
                          style={{ background: this.state.maintitle_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.maintitle_colorrgb}
                        </div>
                        <div className="theme-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move theme-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* X轴设置 */}
                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    {/* 标题 */}
                    <div className="caption-item1">标题</div>
                    <Input
                      value={this.state.x_axis_title}
                      onChange={this.xaxisFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.x_axis_font}
                      onChange={this.xaxisFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.x_axis_fontsize}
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
                    <div className="angle-item1">旋转角度</div>
                    <Select
                      value={this.state.x_axis_rotate}
                      onChange={this.xaxisRotateFn}
                      className="size-item2"
                    >
                      {this.state.xaxisRotate.map(val => (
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
                          style={{ background: this.state.x_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.x_axis_colorrgb}
                        </div>
                        <div className="xaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-color-colpick"></div>
                  </div>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={x_label_font}
                      onChange={this.xLabelFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={x_label_fontsize}
                      onChange={this.xLabelFontSizeFn}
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
                          style={{ background: x_label_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {x_label_colorrgb}
                        </div>
                        <div className="xaxis-label-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-label-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* Y轴设置 */}
                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={this.state.y_axis_title}
                      onChange={this.yaxisFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  {/* 字体 */}
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.y_axis_font}
                      onChange={this.yaxisFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 字号 */}
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.y_axis_fontsize}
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
                          style={{ background: this.state.y_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.y_axis_colorrgb}
                        </div>
                        <div className="yaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-color-colpick"></div>
                  </div>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={y_label_font}
                      onChange={this.yLabelFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={y_label_fontsize}
                      onChange={this.yLabelFontSizeFn}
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
                          style={{ background: y_label_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {y_label_colorrgb}
                        </div>
                        <div className="yaxis-label-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move yaxis-label-color-colpick"></div>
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
