import React, { Component } from "react";
import { Input, Icon, Select, Radio, message } from "antd";
import echarts from "echarts/lib/echarts";
import "echarts/lib/chart/boxplot";
import "echarts/lib/component/tooltip";
import "echarts/lib/component/toolbox";
import "echarts/lib/component/title";
import "echarts/lib/component/legend";
import "echarts/extension/dataTool";
import {
  columnsData,
  storageFn,
  storageDel,
  rotate,
  fontSize,
  download,
  fontSizeArr
} from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponent from "../common/plotCommon/UploadfileComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  valueArr,
  SelectIconColumnStyle,
  SelectIconStyleComponent
} from "../common/analysisCommon/FormComponent";
import { disGraColorsCollection } from "./../common/plotCommon/PlotComponent";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet
} from "../common/plotCommon/SetComponent";
import {
  handleFetchPostJson,
  GETSERIALIZE,
  handleFetchGet
} from "../../request/request";
import api from "../../fetch/fetch";
import $ from "jquery";
import "../../style/mutualBoxplot";

const { Option } = Select;
let myEcharts = null, // echarts实例
  options = {}, //echarts参数
  timer = null, //定时器
  dataEcharts = [], // 绘图数据、异常值、x轴的label
  colorArr = ["暂无颜色"], //图表颜色列表
  typeArr = ["v", "h"], // 图表类型
  otherEchartsData = [],
  otherEchartsLabel = [];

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

// 图表类型样式
const typeStyle = [
  {
    active: "mb-type-vertical-active",
    deactive: "mb-type-vertical",
    txt: "垂直交互盒形图"
  },
  {
    active: "mb-type-horizontal-active",
    deactive: "mb-type-horizontal",
    txt: "水平交互盒形图"
  }
];

// X、Y轴label
let dataCategory = {
  v: {
    x: {
      data: []
    },
    y: {}
  },
  h: {
    x: {},
    y: {
      data: []
    }
  }
};
// 图注位置
let legendPosition = {
  top: {
    top: "25px",
    right: "auto",
    bottom: "auto",
    orient: "horizontal"
  },
  bottom: {
    top: "auto",
    right: "auto",
    bottom: "0px",
    orient: "horizontal"
  },
  right: {
    top: "center",
    right: "0px",
    bottom: "auto",
    orient: "vertical"
  }
};

export default class MutualBoxplot extends Component {
  constructor(props) {
    super(props);
    // 绘图参数
    let plot = JSON.parse(storageFn("plotMB"));
    this.state = {
      downloadUrl: "",
      cloudFile: false,
      previewBool: false, // 判断是不是新的项目
      plotTitle: "交互盒形图", //图形title
      // plotTitle: plot ? plot.other.plotTitle : "交互盒形图", //图形title
      tabMB: storageFn("tabMB") ? Number(storageFn("tabMB")) : 0, //图表切换0：图表数据，1：图表调整
      submitState: plot ? plot.other.submitState : 0, //提交绘图0：提交，2：禁止提交
      fileState: plot ? plot.other.fileSate : 0, //上传文件类型状态1：本地，2：云端，3：示例
      select: false, //上传文件下拉true：显示，false：隐藏
      graphState: plot ? plot.other.graphState : false, //图表设置
      themeState: plot ? plot.other.themeState : false, //主标题设置
      xaxisState: plot ? plot.other.xaxisState : false, //X轴设置
      yaxisState: plot ? plot.other.yaxisState : false, //Y轴设置
      uploadState: false, //文件上传成功
      error: "", //文件上传错误
      data: plot ? plot.other.data : [], //表格内容
      columns: plot ? plot.other.columns : [], //表格头部
      echartsData: plot ? plot.other.echartsData : [], //绘图数据
      echartsLabel: plot ? plot.other.echartsLabel : [], //坐标轴label
      plot_file_path: plot ? plot.other.plot_file_path : "", //文件路径
      saveAsImage: plot ? plot.other.saveAsImage : false, //显示下载icon
      submitTxt: "提交绘图",
      color: plot ? plot.submit.color : "first_color", //图表颜色
      type: plot ? plot.submit.type : "v", //图表类型
      show_outlier: plot ? plot.submit.show_outlier : "TRUE", //显示异常值
      show_legend: plot ? plot.submit.show_legend : "TRUE", //显示图注
      legend_pos: plot ? plot.submit.legend_pos : "bottom", //图注位置;默认right;
      maintitle: plot ? plot.submit.maintitle : "", //主标题
      maintitle_font: plot ? plot.submit.maintitle_font : "Arial", //主标题字体
      maintitle_fontsize: plot ? plot.submit.maintitle_fontsize : "14", //主标题字体大小
      maintitle_color: plot ? plot.submit.maintitle_color : "#666666", //主标题字体颜色
      maintitle_colorrgb: plot
        ? plot.other.maintitle_colorrgb
        : "RGB(102, 102, 102)", //主标题字体颜色rgb
      x_axis_title: plot ? plot.submit.x_axis_title : "", //
      x_axis_font: plot ? plot.submit.x_axis_font : "Arial", //X轴字体
      x_axis_fontsize: plot ? plot.submit.x_axis_fontsize : "14", //X轴字体大小
      x_axis_rotate: plot ? plot.submit.x_axis_rotate : "0", //X轴文字旋转角度
      x_axis_color: plot ? plot.submit.x_axis_color : "#666666", //X轴字体颜色
      x_axis_colorrgb: plot ? plot.other.x_axis_colorrgb : "RGB(102, 102, 102)", //X轴字体颜色rgb
      y_axis_title: plot ? plot.submit.y_axis_title : "", //
      y_axis_font: plot ? plot.submit.y_axis_font : "Arial", //Y轴字体
      y_axis_fontsize: plot ? plot.submit.y_axis_fontsize : "14", //Y轴字体大小
      y_axis_color: plot ? plot.submit.y_axis_color : "#666666", //Y轴字体颜色
      y_axis_colorrgb: plot ? plot.other.y_axis_colorrgb : "RGB(102, 102, 102)", //Y轴字体颜色rgb
      project_id: plot ? plot.other.project_id : "", //项目ID
      chartOpen: plot ? plot.other.chartOpen : false, //判断是否提交绘图
      isFontweight: false,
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
      ]
    };

    // 防止组件未挂载完就触发setState
    this.ready = true;
    this.documentReady = false;
  }

  componentDidMount() {
    // 刷新是调用调用原来的数据
    if (storageFn("plotMB") && storageFn("token")) {
      this.echartsFn();
      this.colorSelectWrap();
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
    storageDel("tabMB");
    storageDel("plotMB");
    this.ready = false;
    clearTimeout(timer);
    this.documentReady = false;
  }

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect(
      ".theme-color",
      ".theme-color-colpick",
      this.state.maintitle_color,
      "maintitle_color",
      "maintitle_colorrgb",
      "t"
    );
    // X轴颜色
    this.colorSelect(
      ".xaxis-color",
      ".xaxis-color-colpick",
      this.state.x_axis_color,
      "x_axis_color",
      "x_axis_colorrgb",
      "x"
    );
    // Y轴颜色
    this.colorSelect(
      ".yaxis-color",
      ".yaxis-color-colpick",
      this.state.y_axis_color,
      "y_axis_color",
      "y_axis_colorrgb",
      "y"
    );
  };
  // 颜色
  colorSelect = (val, el, color, hexColor, rgbColor, type) => {
    $(val).colpick({
      layout: "rgbhex",
      color: color,
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        // 更新颜色
        this.setState(
          {
            [hexColor]: "#" + hex,
            [rgbColor]: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          },
          () => {
            this.txyTitle("color", this.state[hexColor], type);
          }
        );
        $(el).colpickHide();
      }
    });
  };

  //转换数据
  handleData = () => {
    dataEcharts = echarts.dataTool.prepareBoxplotData(this.state.echartsData, {
      layout: this.state.type === "v" ? "horizontal" : "vertical"
    });
    dataCategory.v.x.data = this.state.echartsLabel;
    dataCategory.h.y.data = this.state.echartsLabel;
  };

  // 主标题/X/Y轴color、fontSize、fontFamily
  txyTitle = (name, val, type) => {
    switch (type) {
      case "t":
        options.title.textStyle[name] = val;
        break;
      case "x":
        if (this.state.type === "v") {
          options.xAxis.nameTextStyle[name] = val;
        } else {
          options.yAxis.nameTextStyle[name] = val;
        }
        break;
      case "y":
        if (this.state.type === "v") {
          options.yAxis.nameTextStyle[name] = val;
        } else {
          options.xAxis.nameTextStyle[name] = val;
        }
        break;
    }
    myEcharts.setOption(options);
    this.updateFn();
  };

  // echarts绘图
  echartsFn = () => {
    const { color } = this.state;
    var container = document.getElementById("echarts-box");
    myEcharts = echarts.init(container, null, { renderer: "svg" });
    this.handleData();
    options = {
      color: disGraColorsCollection[bpColor[color]],
      title: {
        text: this.state.maintitle,
        left: "center",
        textStyle: {
          color: this.state.maintitle_color,
          fontSize: this.state.maintitle_fontsize,
          fontFamily: this.maintitle_font
        }
      },
      tooltip: {},
      legend: {
        show: this.state.show_legend === "TRUE" ? true : false,
        top: legendPosition[this.state.legend_pos].top,
        right: legendPosition[this.state.legend_pos].right,
        bottom: legendPosition[this.state.legend_pos].bottom,
        orient: legendPosition[this.state.legend_pos].orient
      },
      toolbox: {
        feature: {
          saveAsImage: {
            show: this.state.saveAsImage,
            icon: "image://" + download
          }
        },
        top: 10,
        right: 20
      },
      xAxis: {
        type: this.state.type === "v" ? "category" : "value",
        name:
          this.state.type === "v"
            ? this.state.x_axis_title
            : this.state.y_axis_title,
        nameTextStyle: {
          color:
            this.state.type === "v"
              ? this.state.x_axis_color
              : this.state.y_axis_color,
          fontSize:
            this.state.type === "v"
              ? this.state.x_axis_fontsize
              : this.state.y_axis_fontsize,
          fontFamily:
            this.state.type === "v"
              ? this.state.x_axis_font
              : this.state.y_axis_font
        },
        ...dataCategory[this.state.type].x,
        boundaryGap: true,
        nameGap: 25,
        nameLocation: "center",
        axisLabel: {
          rotate: this.state.type === "v" ? this.state.x_axis_rotate : 0
        },
        splitLine: {
          show: false
        },
        axisLine: {
          show: true,
          onZero: this.state.type === "v" ? false : true
        },
        axisTick: {
          show: true
        },
        splitArea: {
          show: this.state.type === "v" ? false : true,
          areaStyle: {
            opacity: 0.5
          }
        }
      },
      yAxis: {
        type: this.state.type === "v" ? "value" : "category",
        name:
          this.state.type === "v"
            ? this.state.y_axis_title
            : this.state.x_axis_title,
        nameGap: 40,
        ...dataCategory[this.state.type].y,
        nameTextStyle: {
          color:
            this.state.type === "v"
              ? this.state.y_axis_color
              : this.state.x_axis_color,
          fontSize:
            this.state.type === "v"
              ? this.state.y_axis_fontsize
              : this.state.x_axis_fontsize,
          fontFamily:
            this.state.type === "v"
              ? this.state.y_axis_font
              : this.state.x_axis_font
        },
        nameLocation: "center",
        boundaryGap: true,
        axisLabel: {
          rotate: this.state.type === "v" ? 0 : this.state.x_axis_rotate
        },
        splitLine: {
          show: false
        },
        axisLine: {
          show: true,
          onZero: this.state.type === "v" ? true : false
        },
        axisTick: {
          show: true
        },
        splitArea: {
          show: this.state.type === "v" ? true : false,
          areaStyle: {
            opacity: 0.5
          }
        }
      },
      series: [
        {
          name: "boxplot",
          type: "boxplot",
          data: dataEcharts.boxData,
          tooltip: {
            formatter: function(param) {
              return [
                "Experiment " + param.name + ": ",
                "upper: " + param.data[5],
                "Q3: " + param.data[4],
                "median: " + param.data[3],
                "Q1: " + param.data[2],
                "lower: " + param.data[1]
              ].join("<br/>");
            }
          }
        },
        {
          name: "outlier",
          type: "scatter",
          data: this.state.show_outlier === "TRUE" ? dataEcharts.outliers : []
        }
      ]
    };
    myEcharts.setOption(options);
    // echarts自适应
    window.onresize = myEcharts.resize;
    // 下面写法可以让多个图例自适应
    // window.onresize = function(){
    //     myEcharts.resize();
    // }
  };

  //通过路径获取数据
  barPlotYun = (path, type) => {
    handleFetchPostJson(api.mutubox_yun, { yun_data_path: path })
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            otherEchartsData = res.data.plot_data.box_data;
            otherEchartsLabel = res.data.plot_data.header_data;
            let params = type
              ? {
                  tabMB: 1,
                  project_id: "",
                  chartOpen: true,
                  submitState: 1,
                  saveAsImage: true,
                  plotTitle: "交互盒形图",
                  series: res.data.plot_data.serials,
                  categories: res.data.plot_data.category,
                  echartsLabel: otherEchartsLabel.length
                    ? otherEchartsLabel
                    : this.state.echartsLabel,
                  echartsData: otherEchartsData.length
                    ? otherEchartsData
                    : this.state.echartsData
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
                data: data.data,
                uploadState: true,
                columns: data.columns,
                plot_file_path: res.data.sample_filepath,
                isFontweight: true,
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
                  storageFn("tabMB", 1);
                  this.colorSelectWrap();
                  this.echartsFn();
                  this.updateFn();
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
    GETSERIALIZE(api.mutuboxplot_sample)
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            this.setState({
              error: "",
              downloadUrl: res.data.sample_filepath,
              submitState: 0,
              data: data.data,
              columns: data.columns,
              plot_file_path: res.data.sample_filepath,
              isFontweight: index === 3 ? true : false
            });
            otherEchartsData = res.data.plot_data.box_data;
            otherEchartsLabel = res.data.plot_data.header_data;
            if (index !== 3) {
              this.setState(
                {
                  echartsData: res.data.plot_data.box_data,
                  echartsLabel: res.data.plot_data.header_data
                },
                () => {
                  this.echartsFn();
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
      tabMB: index
    });
    storageFn("tabMB", index.toString());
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
    this.setState({
      select: this.state.select ? false : true,
      error: ""
    });
  };

  // 图表调整切换
  diagramFn = name => {
    if (!storageFn("token") || !this.state.chartOpen) return;
    switch (name) {
      case "graph":
        this.setState({
          graphState: this.state.graphState ? false : true
        });
        break;
      case "theme":
        this.setState({
          themeState: this.state.themeState ? false : true
        });
        break;
      case "xaxis":
        this.setState({
          xaxisState: this.state.xaxisState ? false : true
        });
        break;
      case "yaxis":
        this.setState({
          yaxisState: this.state.yaxisState ? false : true
        });
        break;
    }
  };

  //选择图表颜色
  selectChartChange = (value, name) => {
    if (value === "gradient_color" || value === "disperse_color") return;
    this.setState(
      {
        [name]: value
      },
      () => {
        this.updateFn();
        myEcharts.setOption({
          color: disGraColorsCollection[bpColor[value]]
        });
      }
    );
  };

  // 切换图表类型
  chartTypeFn = index => {
    this.setState(
      {
        type: typeArr[index]
      },
      () => {
        this.echartsFn();
        this.updateFn();
      }
    );
  };

  // 显示异常值
  showOutlier = e => {
    this.setState(
      {
        show_outlier: e.target.value
      },
      () => {
        options.series[1].data =
          this.state.show_outlier === "TRUE" ? dataEcharts.outliers : [];
        myEcharts.setOption(options);
        this.updateFn();
      }
    );
  };

  // 显示图注
  showLegend = e => {
    this.setState(
      {
        show_legend: e.target.value
      },
      () => {
        options.legend.show = e.target.value === "TRUE" ? true : false;
        myEcharts.setOption(options);
        this.updateFn();
      }
    );
  };

  //图注位置
  radioPosition = e => {
    this.setState(
      {
        legend_pos: e.target.value
      },
      () => {
        options.legend.top = legendPosition[e.target.value].top;
        options.legend.right = legendPosition[e.target.value].right;
        options.legend.bottom = legendPosition[e.target.value].bottom;
        options.legend.orient = legendPosition[e.target.value].orient;
        myEcharts.setOption(options, true);
        this.updateFn();
      }
    );
  };

  //主题标题
  themeFn = e => {
    // e.persist();
    let val = e.target.value;
    if (val.length <= 12) {
      this.setState(
        () => ({
          maintitle: val
        }),
        () => {
          options.title.text = val;
          myEcharts.setOption(options);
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
        this.txyTitle("fontFamily", value, "t");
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
        this.txyTitle("fontSize", value, "t");
      }
    );
  };

  //X轴标题
  xaxisFn = e => {
    let value = e.target.value;
    if (e.target.value.length <= 12) {
      this.setState(
        {
          x_axis_title: value
        },
        () => {
          if (this.state.type === "v") {
            options.xAxis.name = value;
          } else {
            options.yAxis.name = value;
          }
          myEcharts.setOption(options);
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
        this.txyTitle("fontFamily", value, "x");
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
        this.txyTitle("fontSize", value, "x");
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
        if (this.state.type === "v") {
          options.xAxis.axisLabel.rotate = value;
        } else {
          options.yAxis.axisLabel.rotate = value;
        }
        myEcharts.setOption(options);
        this.updateFn();
      }
    );
  };

  //Y轴标题
  yaxisFn = e => {
    let value = e.target.value;
    if (e.target.value.length <= 12) {
      this.setState(
        {
          y_axis_title: value
        },
        () => {
          if (this.state.type === "v") {
            options.yAxis.name = value;
          } else {
            options.xAxis.name = value;
          }
          myEcharts.setOption(options);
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
        this.txyTitle("fontFamily", value, "y");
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
        this.txyTitle("fontSize", value, "y");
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
      handleFetchPostJson(api.mutubox_local, formData)
        .then(res => {
          if (res.data.code === 2000) {
            if (this.ready) {
              var data = columnsData(res.data);
              otherEchartsData = res.data.plot_data.box_data;
              otherEchartsLabel = res.data.plot_data.header_data;
              this.setState(
                {
                  submitState: 0,
                  uploadState: true,
                  data: data.data,
                  columns: data.columns,
                  plot_file_path: res.data.local_filepath,
                  isFontweight: true,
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

  // 盒型图参数
  paramsFn = () => {
    var params = {
      plot_filepath: this.state.plot_file_path,
      project_state: this.state.echartsData.length ? "successed" : "failed",
      color: this.state.color,
      type: this.state.type,
      show_outlier: this.state.show_outlier,
      show_legend: this.state.show_legend,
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
        data: this.state.data,
        columns: this.state.columns,
        chartOpen: this.state.chartOpen,
        echartsData: this.state.echartsData,
        echartsLabel: this.state.echartsLabel,
        plotTitle: this.state.plotTitle,
        fileState: this.state.fileState,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        otherSeries: this.state.otherSeries,
        xaxisState: this.state.xaxisState,
        yaxisState: this.state.yaxisState,
        submitState: this.state.submitState,
        project_id: this.state.project_id,
        saveAsImage: this.state.saveAsImage,
        x_axis_colorrgb: this.state.x_axis_colorrgb,
        y_axis_colorrgb: this.state.y_axis_colorrgb,
        maintitle_colorrgb: this.state.maintitle_colorrgb,
        plot_file_path: this.state.plot_file_path
      }
    };
    storageFn("plotMB", JSON.stringify(plotparams));
  };

  //提交绘图
  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (this.state.submitState) {
      return;
    }
    this.setState(
      {
        echartsLabel: otherEchartsLabel.length
          ? otherEchartsLabel
          : this.state.echartsLabel,
        echartsData: otherEchartsData.length
          ? otherEchartsData
          : this.state.echartsData,
        plotTitle: "交互盒形图",
        saveAsImage: true,
        submitState: 1,
        previewBool: true,
        project_id: "",
        chartOpen: true,
        tabMB: 1
      },
      () => {
        storageFn("tabMB", 1);
        this.echartsFn();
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
    handleFetchPostJson(api.mutuboxplot, params)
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
              if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson(api.mutubox_local, formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      if (this.ready) {
                        var data = columnsData(res.data);
                        otherEchartsData = res.data.plot_data.box_data;
                        otherEchartsLabel = res.data.plot_data.header_data;
                        this.setState(
                          {
                            submitState: 0,
                            uploadState: true,
                            data: data.data,
                            columns: data.columns,
                            plot_file_path: res.data.local_filepath,
                            isFontweight: true,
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
    return (
      <div className="plot mutual-boxplot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            {/* <div className="title">{this.state.plotTitle}</div> */}
            <CloudTitleComponent
              helpBool={true}
              title="交互盒形图"
              helpTitle="查看帮助"
            />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                <div id="echarts-box" className="plot-area"></div>
              </div>
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tabMB} />

            {/* 文件上传 */}
            <UploadfileComponent
              tab={this.state.tabMB}
              downloadUrl={this.state.downloadUrl}
              plot_file_path={this.state.plot_file_path}
              showUpload={this.showUpload}
              select={this.state.select}
              fileTab={this.fileTab}
              // beforeUpload={this.beforeUpload}
              // fileChange={this.fileChange}
              uploadProps={uploadProps}
              fileState={this.state.fileState}
              uploadState={this.state.uploadState}
              error={this.state.error}
              columns={this.state.columns}
              data={this.state.data}
              submitState={this.state.submitState}
              submitTxt={this.state.submitTxt}
              submitImg={this.submitImg}
              isFontweight={this.state.isFontweight}
              isElse={true}
            />
            {/*分界线*/}

            <AdjustmentContainer tab={this.state.tabMB}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.state.chartOpen}
                />
                <ItemListContainer tips={this.state.graphState}>
                  {/* 图表颜色 */}
                  <SelectIconColumnStyle
                    colorBool={true}
                    labelName="图表颜色"
                    value={this.state.color}
                    selectChartChange={value =>
                      this.selectChartChange(value, "color")
                    }
                    selectBoxStyle={{
                      marginBottom: 15
                    }}
                  />

                  {/* 图表类型 */}
                  <div className="chart-type">
                    <div className="chart-type-item1">图表类型</div>
                    <ul className="mb-type">
                      {typeStyle.map((val, index) => (
                        <li
                          onClick={() => this.chartTypeFn(index)}
                          className="mb-type-li"
                          key={val.txt}
                        >
                          <div
                            className={`mb-type-li-border${
                              this.state.type === typeArr[index]
                                ? " mb-type-active"
                                : ""
                            }`}
                          >
                            <div
                              className={`${val.deactive} ${
                                this.state.type === typeArr[index]
                                  ? val.active
                                  : ""
                              }`}
                            ></div>
                            <div className="mb-type-title">
                              <Icon type="caret-up" className="mb-type-icon" />
                              <div className="mb-type-txt">{val.txt}</div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {/* 显示异常值 */}
                  <div className="outlier">
                    <div className="outlier-item1">显示异常值</div>
                    <div className="outlier-item2">
                      <Radio.Group
                        onChange={this.showOutlier}
                        value={this.state.show_outlier}
                      >
                        <Radio value={"TRUE"}>
                          <span className="outlier-span">是</span>
                        </Radio>
                        <Radio value={"FALSE"}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                  {/* 显示图注 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">显示图注</div>
                    <Radio.Group
                      onChange={this.showLegend}
                      value={this.state.show_legend}
                    >
                      <Radio value={"TRUE"}>
                        <span className="span-right">是</span>
                      </Radio>
                      <Radio value={"FALSE"}>
                        <span className="span-right">否</span>
                      </Radio>
                    </Radio.Group>
                  </div>
                  {/* 图注位置 */}
                  <div className="legend">
                    <div className="legend-item1">图注位置</div>
                    <div className="legend-item2">
                      <Radio.Group
                        disabled={
                          this.state.show_legend === "TRUE" ? false : true
                        }
                        onChange={this.radioPosition}
                        value={this.state.legend_pos}
                      >
                        <Radio value={"top"}>上</Radio>
                        <Radio value={"bottom"}>下</Radio>
                        <Radio value={"right"}>右</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                </ItemListContainer>

                {/* 主标题设置 */}
                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.state.chartOpen}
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
                  chartOpen={this.state.chartOpen}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    {/* 标题 */}
                    <div className="caption-item1">标题</div>
                    <Input
                      value={this.state.x_axis_title}
                      onChange={event => this.xaxisFn(event)}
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
                    <div className="angle-item1">文字旋转角度</div>
                    <Select
                      value={this.state.x_axis_rotate}
                      onChange={this.xaxisRotateFn}
                      className="size-item2"
                    >
                      {rotate.map(val => (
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
                </ItemListContainer>

                {/* Y轴设置 */}
                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.state.chartOpen}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={this.state.y_axis_title}
                      onChange={event => this.yaxisFn(event)}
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
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
