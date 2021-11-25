import React, { Component } from "react";
import { Input, Icon, Select, message } from "antd";
import ExportJsonExcel from "js-export-excel";
import {
  columnsData,
  storageFn,
  storageDel,
  fontSizeArr
} from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponent from "../common/plotCommon/UploadfileComponent";
import {
  handleFetchPostJson,
  GETSERIALIZE,
  handleFetchGet
} from "../../request/request";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  CategorySet,
  NumberSet
} from "../common/plotCommon/SetComponent";
import api from "../../fetch/fetch";
import $ from "jquery";
import "../../utils/canvas2svg";
import "../../utils/jvenn";
import "../../style/venn";

const { TextArea } = Input;
const { Option } = Select;

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "svg",
    txt: "下载 SVG 图片"
  }
];
// 图表设置数组
const plotStyleLayout = [
  {
    chart: "chart-type-one",
    default: "venn-classic",
    active: "venn-classiced",
    absolute: "absolute-one",
    absoluteOne: "absolute-one-item1",
    absoluteTwo: "absolute-one-item2",
    title: "经典韦恩图"
  },
  {
    chart: "chart-type-two",
    default: "venn-sawtooth",
    active: "venn-sawtoothed",
    absolute: "absolute-two",
    absoluteOne: "absolute-two-item1",
    absoluteTwo: "absolute-two-item2",
    title: "齿轮韦恩图"
  }
];

const classFont = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];

// 导出数据转换
const transformExcelExport = params => {
  if (!params || (params && !params.length)) {
    message.warning("暂无数据！");
    return;
  }
  let arr = [];
  let option = {};
  option.fileName = `数据信息`;
  params.forEach(item => {
    arr.push({
      value: item
    });
  });
  option.datas = [
    {
      sheetData: [...arr],
      sheetName: "sheet",
      sheetFilter: ["value"],
      sheetHeader: ["数据"]
    }
  ];

  let toExcel = new ExportJsonExcel(option); //new
  toExcel.saveExcel(); //保存
};

export default class Venn extends Component {
  constructor(props) {
    super(props);
    this.state = {
      downloadUrl: "",
      cloudFile: false,
      previewBool: false,
      plotTitle: "韦恩图", //图形title
      tab: -1, //图表切换0：图表数据，1：图表调整
      submitState: 0, //提交绘图0：提交，2：禁止提交
      fileState: 0, //上传文件类型状态1：本地，2：云端，3：示例
      select: false, //上传文件下拉true：显示，false：隐藏
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      uploadState: false, //文件上传成功
      error: "", //文件上传错误
      columns: [], //表格头部
      data: [], //表格内容
      series: [], //
      otherSeries: [], //
      plot_file_path: "", //文件路径
      submitTxt: "提交绘图",
      plot_style: "classic", //图表样式
      class_font: "Arial", //类别字体
      class_fontsize: "12", //类别字号
      class_fontcolor: "", //类别字体颜色
      class_color: "", //类别填充颜色
      num_font: "Arial", //数值字体
      num_fontsize: "12", //数值字号
      num_fontcolor: "666666", //数值颜色
      num_fontcolorrgb: "RGB(102, 102, 102)", //数值颜色rgb
      project_id: "", //项目ID
      vennValue: "",
      labelName: "",
      labelFill: "",
      labelArr: [], //类别名
      labelOtherArr: [],
      plotStyle: ["classic", "edwards"],
      fontColorState: "rgba(0, 102, 0, .5)",
      fillColorState: "rgba(0, 102, 0, .5)",
      colors: [
        "rgba(0, 102, 0, .5)",
        "rgba(90, 155, 212, .5)",
        "rgba(241, 90, 96, .5)",
        "rgba(250, 220, 91, .5)",
        "rgba(255, 117, 0, .5)",
        "rgba(192, 152, 83, .5)"
      ],
      labelColors: [
        "rgba(0, 102, 0)",
        "rgba(90, 155, 212)",
        "rgba(241, 90, 96)",
        "rgba(250, 220, 91)",
        "rgba(255, 117, 0)",
        "rgba(192, 152, 83)"
      ],
      isFontweight: false
    };

    // 防止组件未挂载完就触发setState
    this.ready = true;
    this.documentReady = false;
    this.timer = null; //定时器
    this.chartInstance = null; //绘图实例
    this.chartPlot = "successed"; //绘图成功
    this.fontIndex = 0; //类别标签字体index
    this.fillIndex = 0; //类别标签填充色index
    this.chartOpen = false; //图表调整
  }

  componentDidMount() {
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    // 刷新是调用调用原来的数据
    if (storageFn("plot")) {
      var plot = JSON.parse(storageFn("plot"));
      this.fontIndex = plot.noState.fontIndex;
      this.fillIndex = plot.noState.fillIndex;
      this.chartOpen = plot.noState.chartOpen;
      this.setState(
        {
          ...plot.submit,
          ...plot.other
        },
        () => {
          this.vennFn();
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
    clearTimeout(this.timer);
  }

  //绘图venn
  vennFn = () => {
    var _this = this;
    $("#example").jvenn({
      displayMode: this.state.plot_style,
      displayStat: false,
      displaySwitch: false,
      shortNumber: false,
      fontSize: this.state.num_fontsize + "px",
      color: "#" + this.state.num_fontcolor,
      fontFamily: this.state.num_font,
      classFontSize: this.state.class_fontsize + "px",
      classFontFamily: this.state.class_font,
      exporting: true,
      colors: this.state.colors,
      series: this.state.series,
      labelColors: this.state.labelColors,
      fnClickCallback: function () {
        var value = "";
        this.list.forEach(val => {
          value += val + "\n";
        });
        _this.list = this.list;
        _this.setState({
          vennValue: value
        });
      }
    });
  };

  colorSelectWrap = () => {
    // 类别字体颜色
    this.colorSelect(
      ".label-fontcolor",
      ".fontcolor-colpick",
      this.state.fontColorState
    );
    // 类别画图填充色
    this.colorSelect(
      ".label-fillcolor",
      ".fillcolor-colpick",
      this.state.fillColorState
    );
    // 数值颜色
    this.colorSelect(
      ".number-color",
      ".number-color-colpick",
      "#" + this.state.num_fontcolor
    );
  };
  // 颜色
  colorSelect = (val, el, color) => {
    $(val).colpick({
      layout: "rgbhex",
      color: color,
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        // 更新颜色
        if (val === ".number-color") {
          this.setState(
            {
              num_fontcolor: hex,
              num_fontcolorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.vennFn();
              this.saveArg();
            }
          );
        } else if (val === ".label-fontcolor") {
          let arr = [...this.state.labelColors];
          arr[this.fontIndex] =
            "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ")";
          this.setState(
            {
              labelColors: arr,
              fontColorState: "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ")"
            },
            () => {
              this.vennFn();
              this.saveArg();
            }
          );
        } else {
          let arr = [...this.state.colors];
          arr[this.fillIndex] =
            "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ", .5)";
          this.setState(
            {
              colors: arr,
              fillColorState:
                "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ", .5)"
            },
            () => {
              this.vennFn();
              this.saveArg();
            }
          );
        }
        $(el).colpickHide();
      }
    });
  };

  //通过路径获取数据
  barPlotYun = (path, type) => {
    handleFetchPostJson(api.vennplot_yun, { yun_data_path: path })
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            var arr = [];
            res.data.plot_data.forEach(val => {
              arr.push(val.name);
            });
            let params = type
              ? {
                  tab: 1,
                  project_id: "",
                  submitState: 1,
                  plotTitle: "韦恩图",
                  series: res.data.plot_data.serials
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
                labelOtherArr: arr,
                columns: data.columns,
                plot_file_path: res.data.sample_filepath,
                isFontweight: true,
                otherSeries: res.data.plot_data,
                error: "文件上传成功"
              },
              () => {
                this.timer = setTimeout(() => {
                  this.setState({
                    error: "",
                    uploadState: false
                  });
                }, 3000);
                if (type) {
                  this.chartOpen = true;
                  this.colorSelectWrap();
                  this.vennFn();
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
    GETSERIALIZE(api.vennplotSample)
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            var arr = [];
            res.data.plot_data.forEach(val => {
              arr.push(val.name);
            });
            this.setState(
              {
                error: "",
                submitState: 0,
                data: data.data,
                labelArr: arr,
                labelOtherArr: arr,
                columns: data.columns,
                series: res.data.plot_data,
                otherSeries: res.data.plot_data,
                downloadUrl: res.data.sample_filepath,
                plot_file_path: res.data.sample_filepath,
                isFontweight: index === 3 ? true : false,
                labelName: res.data.plot_data[0].name,
                labelFill: res.data.plot_data[0].name
              },
              () => {
                if (index !== 3) {
                  this.vennFn();
                }
              }
            );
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
    }
  };

  // 切换图表类型
  chartTypeFn = val => {
    this.setState(
      {
        plot_style: val
      },
      () => {
        this.vennFn();
        this.updateFn();
      }
    );
  };

  //选择主题字体family
  themeFontFn = value => {
    this.setState(
      {
        class_font: value
      },
      () => {
        this.vennFn();
        this.updateFn();
      }
    );
  };

  //选择主题字体大小
  themeFontsizeFn = value => {
    this.setState(
      {
        class_fontsize: value
      },
      () => {
        this.vennFn();
        this.updateFn();
      }
    );
  };

  //类别字体颜色
  labelfontColor = val => {
    let index = this.state.labelArr.indexOf(val);
    this.fontIndex = index;
    this.setState(
      {
        labelName: val,
        fontColorState: this.state.labelColors[index]
      },
      () => {
        this.saveArg();
      }
    );
  };

  //切换字体颜色
  switchNameFn = () => {
    this.colorSelect(
      ".label-fontcolor",
      ".fontcolor-colpick",
      this.state.fontColorState
    );
  };

  //类别填充色
  labelFillFn = val => {
    let index = this.state.labelArr.indexOf(val);
    this.fillIndex = index;
    this.setState(
      {
        labelFill: val,
        fillColorState: this.state.colors[index]
      },
      () => {
        this.saveArg();
      }
    );
  };

  //切换填充色
  switchFillFn = () => {
    this.colorSelect(
      ".label-fillcolor",
      ".fillcolor-colpick",
      this.state.fillColorState
    );
  };

  //数值字体family
  numFontFn = value => {
    this.setState(
      {
        num_font: value
      },
      () => {
        this.vennFn();
        this.updateFn();
      }
    );
  };

  //数值字体大小
  numFontsizeFn = value => {
    this.setState(
      {
        num_fontsize: value
      },
      () => {
        this.vennFn();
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
      handleFetchPostJson(api.vennplotLocal, formData)
        .then(res => {
          if (res.data.code === 2000) {
            if (this.ready) {
              var data = columnsData(res.data);
              var arr = [];
              res.data.plot_data.forEach(val => {
                arr.push(val.name);
              });
              this.setState(
                {
                  submitState: 0,
                  data: data.data,
                  uploadState: true,
                  labelOtherArr: arr,
                  columns: data.columns,
                  plot_file_path: res.data.local_filepath,
                  isFontweight: true,
                  otherSeries: res.data.plot_data,
                  error: "文件上传成功"
                },
                () => {
                  this.timer = setTimeout(() => {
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
    var fontcolor = {},
      fillcolor = {};
    this.state.labelArr.forEach((val, index) => {
      fontcolor[val] = this.state.labelColors[index];
      fillcolor[val] = this.state.colors[index];
    });
    var params = {
      plot_filepath: this.state.plot_file_path,
      project_state: this.chartPlot,
      plot_style: this.state.plot_style,
      class_font: this.state.class_font,
      class_fontsize: this.state.class_fontsize,
      class_fontcolor: JSON.stringify(fontcolor),
      class_color: JSON.stringify(fillcolor),
      num_font: this.state.num_font,
      num_fontsize: this.state.num_fontsize,
      num_fontcolor: "#" + this.state.num_fontcolor
    };
    return params;
  };

  //保存参数
  saveArg = () => {
    var plotparams = {
      submit: this.paramsFn(),
      other: {
        data: this.state.data,
        colors: this.state.colors,
        series: this.state.series,
        columns: this.state.columns,
        labelArr: this.state.labelArr,
        labelOtherArr: this.state.labelOtherArr,
        labelName: this.state.labelName,
        labelFill: this.state.labelFill,
        plotTitle: this.state.plotTitle,
        fileState: this.state.fileState,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        labelColors: this.state.labelColors,
        otherSeries: this.state.otherSeries,
        xaxisState: this.state.xaxisState,
        submitState: this.state.submitState,
        project_id: this.state.project_id,
        fontColorState: this.state.fontColorState,
        fillColorState: this.state.fillColorState,
        num_fontcolorrgb: this.state.num_fontcolorrgb
      },
      noState: {
        fontIndex: this.fontIndex,
        fillIndex: this.fillIndex,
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
        series: this.state.otherSeries,
        labelArr: this.state.labelOtherArr,
        labelName: this.state.labelOtherArr[0],
        labelFill: this.state.labelOtherArr[0],
        plotTitle: "韦恩图",
        submitState: 1,
        previewBool: true,
        project_id: "",
        tab: 1
      },
      () => {
        this.vennFn();
        this.updateFn();
        storageFn("tab", this.state.tab);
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
    handleFetchPostJson(api.vennplot, params)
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

  downloadButton = type => {
    if (!this.state.series.length) {
      message.warning("暂无数据！");
      return;
    }
    if (type === "png") {
      $("#example-format-png").click();
    } else {
      $("#example-format-svg").click();
    }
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
                handleFetchPostJson(api.vennplotLocal, formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      if (this.ready) {
                        var data = columnsData(res.data);
                        var arr = [];
                        res.data.plot_data.forEach(val => {
                          arr.push(val.name);
                        });
                        this.setState(
                          {
                            submitState: 0,
                            data: data.data,
                            uploadState: true,
                            labelOtherArr: arr,
                            columns: data.columns,
                            plot_file_path: res.data.local_filepath,
                            isFontweight: true,
                            otherSeries: res.data.plot_data,
                            error: "文件上传成功"
                          },
                          () => {
                            this.timer = setTimeout(() => {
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
      <div className="plot venn-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            {/* <div className="title">{this.state.plotTitle}</div> */}
            <CloudTitleComponent
              title="韦恩图"
              helpBool={true}
              helpTitle="查看帮助"
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="example-box">
                <div id="example" className="plot-content-top"></div>
              </div>
              <div className="plot-content-bottom">
                <div className="plot-content-bottom-title">
                  点击Venn图中数字显示关联元素
                  <div
                    className="pc-bottom-title-download"
                    onClick={() => transformExcelExport(this.list)}
                  >
                    <Icon
                      type="vertical-align-bottom"
                      className="pcb-title-download-icon"
                    />
                    下载
                  </div>
                </div>
                <div className="plot-content-bottom-textarea">
                  <TextArea
                    value={this.state.vennValue}
                    disabled={true}
                    className="venn-textarea"
                  />
                </div>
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
                  {/* 图表类型 */}
                  <div className="chart-type">
                    <div className="chart-type-item1">图表类型</div>
                    <div className="chart-type-item2">
                      <div className="chart-top">
                        {plotStyleLayout.map((val, index) => (
                          <div
                            onClick={() =>
                              this.chartTypeFn(this.state.plotStyle[index])
                            }
                            className={`tooltip-wrap ${val.chart} ${
                              this.state.plot_style ===
                              this.state.plotStyle[index]
                                ? " chart-active"
                                : ""
                            }`}
                            key={val.title}
                          >
                            <div
                              className={`${val.default} ${
                                this.state.plot_style ===
                                this.state.plotStyle[index]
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
                      </div>
                    </div>
                  </div>
                </ItemListContainer>

                {/* 类别设置 */}

                <CategorySet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />

                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1" style={{ marginRight: 58 }}>
                      字体
                    </div>
                    <Select
                      value={this.state.class_font}
                      onChange={this.themeFontFn}
                      className="family-item2"
                    >
                      {classFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1" style={{ marginRight: 58 }}>
                      字号
                    </div>
                    <Select
                      value={this.state.class_fontsize}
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
                      <div
                        className="color-template-item1"
                        style={{ marginRight: 58 }}
                      >
                        颜色
                      </div>
                      <div
                        className="color-template-item2 color-template-style"
                        style={{ justifyContent: "inherit" }}
                      >
                        <Select
                          value={this.state.labelName}
                          onChange={this.labelfontColor}
                          className="size-item2 size-width"
                        >
                          {this.state.labelArr.map(val => (
                            <Option key={val}>{val}</Option>
                          ))}
                        </Select>
                        <div
                          className="class-fontcolor label-fontcolor"
                          style={{ marginLeft: 20 }}
                          onClick={this.switchNameFn}
                        >
                          <div
                            className="class-fontcolor-item"
                            style={{ background: this.state.fontColorState }}
                          ></div>
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move font-color-colpick fontcolor-colpick"></div>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      {/* 颜色 */}
                      <div className="color-template-item1">填充图形</div>
                      <div
                        className="color-template-item2 color-template-style"
                        style={{ justifyContent: "inherit" }}
                      >
                        <Select
                          value={this.state.labelFill}
                          onChange={this.labelFillFn}
                          className="size-item2 size-width"
                        >
                          {this.state.labelArr.map(val => (
                            <Option key={val}>{val}</Option>
                          ))}
                        </Select>
                        <div
                          className="class-fontcolor label-fillcolor"
                          style={{ marginLeft: 20 }}
                        >
                          <div
                            onClick={this.switchFillFn}
                            className="class-fontcolor-item"
                            style={{ background: this.state.fillColorState }}
                          ></div>
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move font-color-colpick fillcolor-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* 数值设置 */}
                <NumberSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.num_font}
                      onChange={this.numFontFn}
                      className="family-item2"
                    >
                      {classFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.num_fontsize}
                      onChange={this.numFontsizeFn}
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
                          style={{ background: "#" + this.state.num_fontcolor }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.num_fontcolorrgb}
                        </div>
                        <div className="number-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move number-color-colpick"></div>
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
