import React, { Component } from "react";
import { saveAs } from "file-saver";
import { Input, Icon, Select, Radio, message } from "antd";
import {
  columnsData,
  storageFn,
  storageDel,
  urlPrefix,
  colorPrefix
} from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import DownloadComponent from "../common/plotCommon/DownloadComponent";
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
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  SelectIconStyleComponent,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import api from "../../fetch/fetch";
import { history } from "../../App";
import $ from "jquery";
import "../../style/boxplot";
const { Option } = Select;
let timer = null; //定时器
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

export default class Boxplot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      cloudFile: false, //判断从云端获取文件
      fileIndex: -1, //下载文件类型
      downloadState: false, //隐藏下载下拉
      tab: -1, //图表切换0：图表数据，1：图表调整
      fileState: 0, //上传文件类型状态1：本地，2：云端，3：示例
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      updateState: 0, //更新视图0：禁止更新，1：更新中,2：更新
      select: false, //上传文件下拉true：显示，false：隐藏
      chartState: 0, //图表类型
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      uploadState: false, //文件上传成功
      error: "", //文件上传错误
      columns: [], //表格头部
      data: [], //表格内容
      plot_file_path: "", //文件路径
      project_path: "", //图片路径
      submitTxt: "提交绘图",
      updateTxt: "更新绘图",
      bp_color: "first_color", //图表默认brgb
      bp_type: "boxplot", //图表类型默认boxplot
      bp_fig_direction: "v", //图表类型方向默认v
      bp_legend_pos: "right", //图注位置;默认right;
      bp_maintitle_font: "serif", //主标题字体;默认arial
      bp_maintitle_fontsize: "14", //主标题字体大小;默认12
      outline: "FALSE", //异常值
      x_axis_font: "serif", //X轴字体;默认arial
      x_axis_fontsize: "13", //X轴字体大小;默认12
      x_axis_rotate: "0", //X轴文字旋转角度;默认0
      y_axis_font: "serif", //Y轴字体;默认arial
      y_axis_fontsize: "13", //Y轴字体大小;默认12
      y_axis_transform: "raw", //Y轴数值转换;默认raw
      bpColor: [
        "Accent",
        "BrBG",
        "Dark2",
        "Paired",
        "Pastel1",
        "Pastel2",
        "PiYG",
        "PRGn",
        "PuOr",
        "RdBu",
        "RdGy",
        "RdYlBu",
        "RdYlGn",
        "Set1",
        "Set2",
        "Set3",
        "Spectral"
      ], //图表颜色;默认brgb
      bpType: [
        ["boxplot", "v"],
        ["dotboxplot", "v"],
        ["violinplot", "v"],
        ["boxplot", "h"],
        ["dotboxplot", "h"],
        ["violinplot", "h"]
      ], //图表类型;默认boxplot图表类型方向;默认v
      bpLegendPos: ["top", "bottom", "right", "left"], //图注位置;默认right;
      bp_maintitle: "Boxplot", //主标题
      bpMaintitleFont: ["serif", "sans", "mono"], //主标题字体;默认arial
      bpMaintitleFontsize: ["12", "13", "14", "15", "16"], //主标题字体大小;默认12
      bp_maintitle_color: "#666666", //支持hex、rgba
      bp_maintitle_colorrgb: "RGB(102, 102, 102)",
      x_axis_title: "Sample", //X轴标题
      xaxisFont: ["serif", "sans", "mono"], //X轴字体;默认arial
      xaxisRotate: ["0", "45", "90"], //X轴文字旋转角度;默认0
      x_axis_color: "#666666", //支持hex、rgba;X轴字体颜色
      x_axis_colorrgb: "RGB(102, 102, 102)",
      y_axis_title: "Value", //Yzhou标题
      y_axis_color: "#666666", //支持hex、rgba;Y轴字体颜色
      y_axis_colorrgb: "RGB(102, 102, 102)",
      zoomInState: false, //判断是不是默认图，默认图不放大
      downloadUrl: "",
      downloadArr: [
        //下载类型
        {
          suffix: ".pdf",
          name: "boxplot.pdf",
          type: "application/pdf"
        },
        {
          suffix: ".png",
          name: "boxplot.png",
          type: "image/png"
        },
        {
          suffix: ".svg",
          name: "boxplot.svg",
          type: "image/svg+xml"
        },
        {
          suffix: ".eps",
          name: "boxplot.eps",
          type: "application/postscript"
        }
      ],
      isFontweight: false
    };

    // 防止组件未挂载完就触发setState
    this.ready = true;
    this.documentReady = false;
  }

  componentDidMount() {
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    // 刷新是调用调用原来的数据
    if (storageFn("plot")) {
      var plot = JSON.parse(storageFn("plot"));
      this.props.args.zoomInFn(1, plot.other.project_path);
      this.setState(
        {
          ...plot.submit,
          ...plot.other,
          updateState: 2
        },
        () => {
          this.colorSelectWrap();
        }
      );
    } else {
      if (this.props.location.state) {
        storageFn("tab", 1);
        let d = new Date();
        this.props.args.zoomInFn(
          1,
          this.props.location.state.img + "?random=" + d.toUTCString()
        );
        let params = {};
        this.props.location.state.params.forEach(item => {
          params[item.en_name] = item.value;
        });
        this.setState(
          {
            ...params,
            project_path:
              this.props.location.state.img + "?random=" + d.toUTCString(),
            tab: 1,
            submitState: 2,
            updateState: 2,
            zoomInState: true,
            plot_file_path: this.props.location.state.path,
            isFontweight: true
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        this.sampleFn(false);
        this.colorSelectWrap();
      }
    }

    // 判断点击事件发生在区域外的两个条件：
    // 1.点击事件的对象不是目标区域本身
    // 2.事件对象不是目标区域的子元素
    $(document).mouseup(e => {
      var popSelect = $(".upload-item2"),
        popBtn = $(".upload-btn"),
        downloadBtn = $(".download-btn-child");
      if (
        !popSelect.is(e.target) &&
        popSelect.has(e.target).length === 0 &&
        !popBtn.is(e.target) &&
        popBtn.has(e.target).length === 0 &&
        !downloadBtn.is(e.target) &&
        downloadBtn.has(e.target).length === 0
      ) {
        if (this.documentReady) {
          this.setState({
            select: false,
            downloadState: false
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
          handleFetchPostJson(api.select_pdata, {
            select_path: this.props.args.path
          })
            .then(res => {
              if (res.data.code === 2000) {
                if (this.ready) {
                  var data = columnsData(res.data);
                  this.setState(
                    {
                      plot_file_path: res.data.data_path,
                      isFontweight: true,
                      columns: data.columns,
                      data: data.data,
                      error: "文件上传成功",
                      submitState: 0,
                      uploadState: true
                    },
                    () => {
                      timer = setTimeout(() => {
                        this.setState({
                          uploadState: false,
                          error: ""
                        });
                        clearTimeout(timer);
                      }, 3000);
                    }
                  );
                }
              }
            })
            .catch(err => {});
        }
      );
    }
  }

  componentWillUnmount() {
    storageDel("tab");
    storageDel("plot");
    this.ready = false;
    this.documentReady = false;
    clearTimeout(timer);
  }

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect(".theme-color", ".theme-color-colpick");
    // X轴颜色
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    // Y轴颜色
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
  };

  //每次选择后颜色固定
  fixColor = val => {
    if (val === ".theme-color") {
      return colorPrefix(this.state.bp_maintitle_color);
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
          this.setState({
            bp_maintitle_color: "#" + hex,
            bp_maintitle_colorrgb:
              "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          });
        } else if (val === ".xaxis-color") {
          this.setState({
            x_axis_color: "#" + hex,
            x_axis_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          });
        } else {
          this.setState({
            y_axis_color: "#" + hex,
            y_axis_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          });
        }
        $(el).colpickHide();
      }
    });
  };

  // 显示隐藏下载下拉
  downloadFn = () => {
    if (this.state.downloadState) {
      this.setState({
        downloadState: false
      });
    } else {
      this.setState({
        downloadState: true
      });
    }
  };

  // 选择下载文件类型
  downloadFile = index => {
    this.setState({
      fileIndex: index
    });
    if (index !== 4) {
      // 保存
      saveAs(
        urlPrefix(this.state.project_path) +
          this.state.downloadArr[index].suffix,
        this.state.downloadArr[index].name,
        this.state.downloadArr[index].type
      );
    } else {
      // 打印
      $(".plot-content-img-download").printArea();
    }
  };

  //示例文件
  sampleFn = isFontweight => {
    var param = {
      plot_type: "BoxPlot"
    };
    handleFetchGet(`${api.samplefile}?plot_type=BoxPlot`, param)
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            this.setState({
              plot_file_path: res.data.sample_file_path,
              isFontweight: isFontweight,
              columns: data.columns,
              data: data.data,
              error: "",
              downloadUrl: res.data.sample_file_path,
              submitState: 0,
              project_path: res.data.sample_png_path
            });
          }
        } else {
          this.setState({
            downloadUrl: "",
            error: "示例文件出错啦"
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
      this.sampleFn(true);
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
    if (!storageFn("token")) return;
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
      bp_color: value
    });
  };
  selectChartChange = (value, name) => {
    if (value === "gradient_color" || value === "disperse_color") return;
    this.setState({
      [name]: value
    });
  };

  // 切换图表类型
  chartTypeFn = index => {
    this.setState({
      chartState: index,
      bp_type: this.state.bpType[index][0],
      bp_fig_direction: this.state.bpType[index][1]
    });
  };

  //主题标题
  themeFn = e => {
    if (e.target.value.length <= 12) {
      this.setState({
        bp_maintitle: e.target.value
      });
    }
  };

  //选择主题字体family
  themeFontFn = value => {
    this.setState({
      bp_maintitle_font: value
    });
  };

  //选择主题字体大小
  themeFontsizeFn = value => {
    this.setState({
      bp_maintitle_fontsize: value
    });
  };

  // 显示异常值
  outlineFn = e => {
    this.setState({
      outline: e.target.value
    });
  };

  //X轴标题
  xaxisFn = e => {
    if (e.target.value.length <= 12) {
      this.setState({
        x_axis_title: e.target.value
      });
    }
  };

  //X轴字体family
  xaxisFontFn = value => {
    this.setState({
      x_axis_font: value
    });
  };

  //X轴字体大小
  xaxisFontsizeFn = value => {
    this.setState({
      x_axis_fontsize: value
    });
  };

  //X轴文字旋转角度
  xaxisRotateFn = value => {
    this.setState({
      x_axis_rotate: value
    });
  };

  //Y轴数值转换
  yaxisTransformFn = e => {
    this.setState({
      y_axis_transform: e.target.value
    });
  };

  //Y轴标题
  yaxisFn = e => {
    if (e.target.value.length <= 12) {
      this.setState({
        y_axis_title: e.target.value
      });
    }
  };

  //Y轴字体family
  yaxisFontFn = value => {
    this.setState({
      y_axis_font: value
    });
  };

  //Y轴字体大小
  yaxisFontsizeFn = value => {
    this.setState({
      y_axis_fontsize: value
    });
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
      handleFetchPostJson(api.uploadlocal, formData)
        .then(res => {
          if (res.data.code === 2000) {
            if (this.ready) {
              var data = columnsData(res.data);
              this.setState(
                {
                  plot_file_path: res.data.file_save_path,
                  isFontweight: true,
                  columns: data.columns,
                  data: data.data,
                  error: "文件上传成功",
                  submitState: 0,
                  uploadState: true
                },
                () => {
                  timer = setTimeout(() => {
                    this.setState({
                      uploadState: false,
                      error: ""
                    });
                  }, 3000);
                }
              );
            }
          } else {
            this.setState({
              error:
                (res &&
                  res.data &&
                  (res.data.message ||
                    (res.data.non_field_errors &&
                      res.data.non_field_errors[0]))) ||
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

  // 盒形图参数
  paramsFn = () => {
    var params = {
      plot_file_path: this.state.plot_file_path,
      bp_color: this.state.bp_color,
      bp_type: this.state.bp_type,
      outline: this.state.outline,
      bp_legend_pos: this.state.bp_legend_pos,
      bp_fig_direction: this.state.bp_fig_direction,
      bp_maintitle: this.state.bp_maintitle,
      bp_maintitle_font: this.state.bp_maintitle_font,
      bp_maintitle_fontsize: this.state.bp_maintitle_fontsize,
      bp_maintitle_color: this.state.bp_maintitle_color,
      x_axis_title: this.state.x_axis_title,
      x_axis_rotate: this.state.x_axis_rotate,
      x_axis_font: this.state.x_axis_font,
      x_axis_fontsize: this.state.x_axis_fontsize,
      x_axis_color: this.state.x_axis_color,
      y_axis_title: this.state.y_axis_title,
      y_axis_font: this.state.y_axis_font,
      y_axis_fontsize: this.state.y_axis_fontsize,
      y_axis_color: this.state.y_axis_color,
      y_axis_transform: this.state.y_axis_transform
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
        fileState: this.state.fileState,
        chartState: this.state.chartState,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        xaxisState: this.state.xaxisState,
        yaxisState: this.state.yaxisState,
        submitState: this.state.submitState,
        zoomInState: this.state.zoomInState,
        project_path: this.state.project_path,
        x_axis_colorrgb: this.state.x_axis_colorrgb,
        y_axis_colorrgb: this.state.y_axis_colorrgb,
        bp_maintitle_colorrgb: this.state.bp_maintitle_colorrgb
      }
    };
    storageFn("plot", JSON.stringify(plotparams));
  };

  //允许放大图片
  zoomInFn = () => {
    if (this.state.zoomInState) {
      this.props.args.zoomInFn();
    }
  };

  linkBtn = () => {
    history.push("/chart/HighBoxplot");
  };

  //提交绘图
  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    }
    if (this.state.submitState !== 0) return;
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.boxplot, {
      ...this.paramsFn(),
      bp_color: bpColor[this.state.bp_color]
    })
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 2,
            updateState: 0,
            submitTxt: "提交绘图"
          });
          this.props.args.notifyFn(1, res.data.message);
        } else {
          if (this.ready) {
            storageFn("tab", 1);
            var d = new Date();
            this.props.args.zoomInFn(
              1,
              res.data.output_filepath + "?random=" + d.toUTCString()
            );
            this.setState(
              {
                project_path:
                  res.data.output_filepath + "?random=" + d.toUTCString(),
                tab: 1,
                submitState: 2,
                updateState: 2,
                zoomInState: true,
                submitTxt: "提交绘图"
              },
              () => {
                this.saveArg();
              }
            );
          }
        }
      })
      .catch(err => {});
  };

  // 更新视图
  updateImg = () => {
    if (!this.state.updateState) return;
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    var params = Object.assign(
      { project_path: this.state.project_path },
      this.paramsFn(),
      {
        bp_color: bpColor[this.state.bp_color]
      }
    );
    handleFetchPostJson(api.updateboxplot, params)
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var d = new Date();
            this.setState(
              {
                updateState: 2,
                zoomInState: true,
                updateTxt: "更新绘图",
                project_path:
                  res.data.output_filepath + "?random=" + d.toUTCString()
              },
              () => {
                this.saveArg();
              }
            );
            this.props.args.zoomInFn(
              1,
              res.data.output_filepath + "?random=" + d.toUTCString()
            );
          }
        } else {
          this.setState({
            updateState: 2,
            updateTxt: "更新绘图"
          });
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
                handleFetchPostJson(api.uploadlocal, formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      if (this.ready) {
                        var data = columnsData(res.data);
                        this.setState(
                          {
                            plot_file_path: res.data.file_save_path,
                            isFontweight: true,
                            columns: data.columns,
                            data: data.data,
                            error: "文件上传成功",
                            submitState: 0,
                            uploadState: true
                          },
                          () => {
                            timer = setTimeout(() => {
                              this.setState({
                                uploadState: false,
                                error: ""
                              });
                            }, 3000);
                          }
                        );
                      }
                    } else {
                      this.setState({
                        error:
                          (res &&
                            res.data &&
                            (res.data.message ||
                              (res.data.non_field_errors &&
                                res.data.non_field_errors[0]))) ||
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
      <div className="plot box-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            {/* <div className="title">
              盒形图
            </div> */}
            <CloudTitleComponent
              title="盒形图"
              helpBool={true}
              helpTitle="查看帮助"
              linkStatus={true}
              linkBtn={this.linkBtn}
            />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                <img
                  src={this.state.project_path}
                  onClick={this.zoomInFn}
                  style={{
                    position: "absolute",
                    width: "60%",
                    left: "50%",
                    top: "50%",
                    transform: "translate(-50%, -50%)"
                  }}
                  className={`${this.state.updateState ? "cursor" : ""}`}
                  alt=""
                />
              </div>
              {/* 下载 */}
              <DownloadComponent
                submitState={this.state.submitState}
                downloadState={this.state.downloadState}
                fileIndex={this.state.fileIndex}
                downloadFn={this.downloadFn}
                downloadFile={this.downloadFile}
                isEPS={true}
              />
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tab} />

            {/* 文件上传 */}
            {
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
                isFontweight={this.state.isFontweight}
              />
            }

            {/*分界线*/}
            <AdjustmentContainer tab={this.state.tab}>
              <ul className="tab-right-ul">
                {/* 
                  图表设置与详情
                */}
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.graphState}>
                  {/* 图表颜色 */}
                  <SelectIconColumnStyle
                    value={this.state.bp_color}
                    labelName="图表颜色"
                    colorBool={true}
                    selectChartChange={value =>
                      this.selectChartChange(value, "bp_color")
                    }
                  />

                  {/* <div className="chart-color">
                    <div className="chart-color-item1">图表颜色</div>
                    <Select
                      value={this.state.bp_color}
                      onChange={this.chartColorFn}
                      className="chart-color-select"
                    >
                      {this.state.bpColor.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div> */}
                  {/* 图表类型 */}
                  <div className="chart-type">
                    <div className="chart-type-item1">图表类型</div>
                    <div className="chart-type-item2">
                      <div className="chart-top">
                        <div
                          onClick={() => this.chartTypeFn(0)}
                          className={`tooltip-wrap chart-type-one${
                            !this.state.chartState ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`boxplot-one-gray${
                              !this.state.chartState ? " boxplot-one" : ""
                            }`}
                          >
                            <div className="tooltip absolute-one">
                              <div className="tooltip-item1 absolute-one-item1">
                                垂直箱线图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2 absolute-one-item2"
                              />
                            </div>
                          </div>
                        </div>
                        <div
                          onClick={() => this.chartTypeFn(1)}
                          className={`tooltip-wrap chart-type-two${
                            this.state.chartState === 1 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`boxplot-two-gray${
                              this.state.chartState === 1 ? " boxplot-two" : ""
                            }`}
                          >
                            <div className="tooltip absolute-two">
                              <div className="tooltip-item1 absolute-two-item1">
                                垂直带点箱线图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2 absolute-two-item2"
                              />
                            </div>
                          </div>
                        </div>
                        <div
                          onClick={() => this.chartTypeFn(2)}
                          className={`tooltip-wrap chart-type-three${
                            this.state.chartState === 2 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={` boxplot-three-gray${
                              this.state.chartState === 2
                                ? " boxplot-three"
                                : ""
                            }`}
                          >
                            <div className="tooltip absolute-three">
                              <div className="tooltip-item1 absolute-three-item1">
                                垂直小提琴图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2 absolute-three-item2"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="chart-bottom">
                        <div
                          onClick={() => this.chartTypeFn(3)}
                          className={`tooltip-wrap chart-type-four${
                            this.state.chartState === 3 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`boxplot-four-gray${
                              this.state.chartState === 3 ? " boxplot-four" : ""
                            }`}
                          >
                            <div className="tooltip absolute-four">
                              <div className="tooltip-item1 absolute-four-item1">
                                水平箱线图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2 absolute-four-item2"
                              />
                            </div>
                          </div>
                        </div>
                        <div
                          onClick={() => this.chartTypeFn(4)}
                          className={`tooltip-wrap chart-type-five${
                            this.state.chartState === 4 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`boxplot-five-gray${
                              this.state.chartState === 4 ? " boxplot-five" : ""
                            }`}
                          >
                            <div className="tooltip absolute-five">
                              <div className="tooltip-item1 absolute-five-item1">
                                水平带点箱线图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2 absolute-five-item2"
                              />
                            </div>
                          </div>
                        </div>
                        <div
                          onClick={() => this.chartTypeFn(5)}
                          className={`tooltip-wrap chart-type-six${
                            this.state.chartState === 5 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`boxplot-six-gray${
                              this.state.chartState === 5 ? " boxplot-six" : ""
                            }`}
                          >
                            <div className="tooltip absolute-six">
                              <div className="tooltip-item1 absolute-six-item1">
                                水平小提琴图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2  absolute-six-item2"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* 显示异常值 */}
                  <div className="outlier">
                    <div className="outlier-item1">显示异常值</div>
                    <div className="outlier-item2">
                      <Radio.Group
                        onChange={this.outlineFn}
                        value={this.state.outline}
                      >
                        <Radio value={"TRUE"}>
                          <span className="outlier-span">是</span>
                        </Radio>
                        <Radio value={"FALSE"}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                  {/* 图注位置 */}
                  <div className="legend">
                    <div className="legend-item1">图注位置</div>
                    <div className="legend-item2">
                      <Radio.Group>
                        <Radio disabled={true} value={"top"}>
                          <span className="span-right">上</span>
                        </Radio>
                        <Radio disabled={true} value={"bottom"}>
                          <span className="span-right">下</span>
                        </Radio>
                        <Radio disabled={true} value={"left"}>
                          <span className="span-right">左</span>
                        </Radio>
                        <Radio value={"right"} checked={true}>
                          右
                        </Radio>
                      </Radio.Group>
                    </div>
                  </div>
                </ItemListContainer>

                {/* 
                  主题设置与详情
                */}
                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={this.state.bp_maintitle}
                      onChange={this.themeFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.bp_maintitle_font}
                      onChange={this.themeFontFn}
                      className="family-item2"
                    >
                      {this.state.bpMaintitleFont.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.bp_maintitle_fontsize}
                      onChange={this.themeFontsizeFn}
                      className="size-item2"
                    >
                      {this.state.bpMaintitleFontsize.map(val => (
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
                          style={{ background: this.state.bp_maintitle_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.bp_maintitle_colorrgb}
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

                {/* 
                  X轴设置与详情
                */}
                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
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
                      {this.state.xaxisFont.map(val => (
                        <Option key={val}>{val}</Option>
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
                      {this.state.bpMaintitleFontsize.map(val => (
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
                </ItemListContainer>

                {/* 
                  Y轴设置与详情
                */}
                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="number">
                    <div className="number-item1">数值转换</div>
                    <div className="number-item2">
                      <div className="number-top">
                        <Radio.Group
                          onChange={this.yaxisTransformFn}
                          value={this.state.y_axis_transform}
                        >
                          <Radio value={"raw"}>raw</Radio>
                          <Radio value={"log10"}>log10</Radio>
                          <Radio value={"log2"}>log2</Radio>
                        </Radio.Group>
                      </div>
                    </div>
                  </div>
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
                      {this.state.xaxisFont.map(val => (
                        <Option key={val}>{val}</Option>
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
                      {this.state.bpMaintitleFontsize.map(val => (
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
            {/* 更新视图 */}
            {this.state.tab === 1 && (
              <UpdateComponent
                updateImg={this.updateImg}
                updateState={this.state.updateState}
                updateTxt={this.state.updateTxt}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}
