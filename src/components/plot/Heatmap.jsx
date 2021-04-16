import React, { Component } from "react";
import { saveAs } from "file-saver";
import { Input, Select, Radio, Checkbox, message } from "antd";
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
import { SelectIconStyleComponent } from "../common/analysisCommon/FormComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import api from "../../fetch/fetch";
import $ from "jquery";

const { Option } = Select;
const hpColor = {
  first_color: "BrBG",
  second_color: "PiYG",
  third_color: "RdBu",
  fourth_color: "bl2rd",
  fifth_color: "gnbu",
  sixth_color: "Gwr",
  seventh_color: "matlablike",
  eighth_color: "Bwr"
};
export default class Heatmap extends Component {
  constructor(props) {
    super(props);
    this.state = {
      downloadUrl: "",
      cloudFile: false,
      fileIndex: -1, //下载文件类型
      downloadState: false, //隐藏下载下拉
      tab: -1, //图表切换0：图表数据，1：图表调整
      fileState: 0, //上传文件类型状态1：本地，2：云端，3：示例
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      updateState: 0, //更新视图0：禁止更新，1：更新中,2：更新
      select: false, //上传文件下拉true：显示，false：隐藏
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      uploadState: false, //文件上传成功true，失败false
      error: "", //文件上传错误
      columns: [], //表格头部
      data: [], //表格内容
      project_path: "",
      plot_file_path: "", //文件路径
      submitTxt: "提交绘图",
      updateTxt: "更新绘图",
      hp_color: "first_color", //图表默认brgb
      hp_style: "0", //图表样式
      hp_styleleft: false, //显示数值
      hp_styleright: false, //添加网格线
      hp_scale: "none", //归一化
      hp_cluster: "both", //聚类方式
      hp_legend_pos: "right", //图注位置;默认right;
      hp_maintitle_font: "serif", //主标题字体;默认arial
      hp_maintitle_fontsize: "14", //主标题字体大小;默认12
      x_axis_font: "serif", //X轴字体;默认arial
      x_axis_fontsize: "13", //X轴字体大小;默认12
      x_axis_rotate: "0", //X轴文字旋转角度;默认0
      y_axis_font: "serif", //Y轴字体;默认arial
      y_axis_fontsize: "13", //Y轴字体大小;默认12
      y_axis_transform: "raw", //Y轴数值转换;默认raw
      hpColor: [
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
      hpScale: ["row", "column", "none"], //归一化列表，默认值row
      hpCluster: ["row", "column", "both", "none"], //聚类方式，默认值是both
      hp_maintitle: "heatmap", //主标题
      hpMaintitleFont: ["serif", "sans", "mono"], //主标题字体;默认arial
      hpMaintitleFontsize: ["12", "13", "14", "15", "16"], //主标题字体大小;默认12
      hp_maintitle_color: "#666666", //支持hex、rgba
      hp_maintitle_colorrgb: "RGB(102, 102, 102)",
      x_axis_title: "Sample", //X轴标题
      xaxisFont: ["serif", "sans", "mono"], //X轴字体;默认arial
      xaxisRotate: ["0", "45", "90"], //X轴文字旋转角度;默认0
      x_axis_color: "#666666", //支持hex、rgba;X轴字体颜色
      x_axis_colorrgb: "RGB(102, 102, 102)",
      y_axis_title: "Value", //Yzhou标题
      y_axis_color: "#666666", //支持hex、rgba;Y轴字体颜色
      y_axis_colorrgb: "RGB(102, 102, 102)",
      zoomInState: false, //判断是不是默认图，默认图不放大
      timer: null, //定时器
      downloadArr: [
        //下载类型
        {
          suffix: ".pdf",
          name: "heatmap.pdf",
          type: "application/pdf"
        },
        {
          suffix: ".png",
          name: "heatmap.png",
          type: "image/png"
        },
        {
          suffix: ".svg",
          name: "heatmap.svg",
          type: "image/svg+xml"
        },
        {
          suffix: ".eps",
          name: "heatmap.eps",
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
                      this.state.timer = setTimeout(() => {
                        this.setState({
                          uploadState: false,
                          error: ""
                        });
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
      return colorPrefix(this.state.hp_maintitle_color);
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
              hp_maintitle_color: "#" + hex,
              hp_maintitle_colorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {}
          );
        } else if (val === ".xaxis-color") {
          this.setState(
            {
              x_axis_color: "#" + hex,
              x_axis_colorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {}
          );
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
  downloadFn = e => {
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
      saveAs(
        urlPrefix(this.state.project_path) +
          this.state.downloadArr[index].suffix,
        this.state.downloadArr[index].name,
        this.state.downloadArr[index].type
      );
    } else {
      $(".plot-content-img-download").printArea();
    }
  };

  //示例文件
  sampleFn = isFontweight => {
    var param = {
      plot_type: "HeatMap"
    };
    handleFetchGet(`${api.samplefile}?plot_type=HeatMap`, param)
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            this.setState({
              downloadUrl: res.data.sample_file_path,
              plot_file_path: res.data.sample_file_path,
              isFontweight: isFontweight,
              columns: data.columns,
              data: data.data,
              error: "",
              submitState: 0,
              project_path: res.data.sample_png_path
            });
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
  showUpload = e => {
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
      hp_color: value
    });
  };
  selectChartChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  //图表样式转换
  hpStyleState = () => {
    if (this.state.hp_styleleft && this.state.hp_styleright) {
      this.setState({
        hp_style: "3"
      });
    } else if (!this.state.hp_styleleft && this.state.hp_styleright) {
      this.setState({
        hp_style: "2"
      });
    } else if (this.state.hp_styleleft && !this.state.hp_styleright) {
      this.setState({
        hp_style: "1"
      });
    } else {
      this.setState({
        hp_style: "0"
      });
    }
  };

  //图表样式
  hpStyle = (e, index) => {
    if (index === 1) {
      this.setState(
        {
          hp_styleleft: e.target.checked
        },
        () => {
          this.hpStyleState();
        }
      );
    } else {
      this.setState(
        {
          hp_styleright: e.target.checked
        },
        () => {
          this.hpStyleState();
        }
      );
    }
  };

  // 归一化
  hpScaleFn = value => {
    this.setState({
      hp_scale: value
    });
  };

  //聚类方式
  hpClusterFn = value => {
    this.setState({
      hp_cluster: value
    });
  };

  // 图注位置
  hpLegendPos = e => {
    this.setState({
      hp_legend_pos: e.target.value
    });
  };

  //主题标题
  themeFn = e => {
    if (e.target.value.length <= 12) {
      this.setState({
        hp_maintitle: e.target.value
      });
    }
  };

  //选择主题字体family
  themeFontFn = value => {
    this.setState({
      hp_maintitle_font: value
    });
  };

  //选择主题字体大小
  themeFontsizeFn = value => {
    this.setState({
      hp_maintitle_fontsize: value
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

  //判断文件类型及大小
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
          // this.columnsData(res.data)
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
                  this.state.timer = setTimeout(() => {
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

  // 盒型图参数
  paramsFn = () => {
    var params = {
      plot_file_path: this.state.plot_file_path,
      hp_color: this.state.hp_color,
      hp_style: this.state.hp_style,
      hp_scale: this.state.hp_scale,
      hp_cluster: this.state.hp_cluster,
      hp_legend_pos: this.state.hp_legend_pos,
      hp_maintitle: this.state.hp_maintitle,
      hp_maintitle_font: this.state.hp_maintitle_font,
      hp_maintitle_fontsize: this.state.hp_maintitle_fontsize,
      hp_maintitle_color: this.state.hp_maintitle_color,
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
        hp_styleleft: this.state.hp_styleleft,
        hp_styleright: this.state.hp_styleright,
        x_axis_colorrgb: this.state.x_axis_colorrgb,
        y_axis_colorrgb: this.state.y_axis_colorrgb,
        hp_maintitle_colorrgb: this.state.hp_maintitle_colorrgb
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
    handleFetchPostJson(api.heatmap, {
      ...this.paramsFn(),
      hp_color: hpColor[this.state.hp_color]
    })
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 2,
            updateState: 0,
            submitTxt: "提交绘图"
          });
          if (res.data.code === 4011) {
            message.warning(res.data.message);
          } else {
            message.error(res.data.message);
          }
          // this.props.args.notifyFn(1, res.data.message);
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
                project_path: res.data.output_filepath,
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
      .catch(err => {
        this.setState({
          // heatmapurl: '',
          submitState: 0,
          submitTxt: "提交绘图"
        });
      });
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
        hp_color: hpColor[this.state.hp_color]
      }
    );

    handleFetchPostJson(api.updateheatmap, params)
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var d = new Date();
            this.props.args.zoomInFn(
              1,
              res.data.output_filepath + "?random=" + d.toUTCString()
            );
            this.setState(
              {
                updateState: 2,
                updateTxt: "更新绘图",
                project_path:
                  res.data.output_filepath + "?random=" + d.toUTCString()
              },
              () => {
                this.saveArg();
              }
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
                            this.state.timer = setTimeout(() => {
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
      <div className="plot">
        <div className="plot-content">
          {/* 左侧内容 */}
          <div className="plot-content-item1">
            {/* <div className="title">
              热图
            </div> */}
            <CloudTitleComponent
              title="热图"
              helpBool={true}
              helpTitle="查看帮助"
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
              isFontweight={this.state.isFontweight}
            />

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
                  <SelectIconStyleComponent
                    value={this.state.hp_color}
                    labelName="图表颜色"
                    selectChartChange={value =>
                      this.selectChartChange(value, "hp_color")
                    }
                  />
                  {/* <div className="chart-color">
                    <div className="chart-color-item1">图表颜色</div>
                    <Select
                      value={this.state.hp_color}
                      onChange={this.chartColorFn}
                      className="chart-color-select"
                    >
                      {this.state.hpColor.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div> */}
                  {/* 图表样式 */}
                  <div className="chart-style">
                    <div className="chart-style-item1">图表样式</div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={this.state.hp_styleleft}
                        onChange={e => this.hpStyle(e, 1)}
                      >
                        <span className="check-val">显示数值</span>
                      </Checkbox>
                      <Checkbox
                        checked={this.state.hp_styleright}
                        onChange={e => this.hpStyle(e, 2)}
                      >
                        <span className="check-val">添加网格线</span>
                      </Checkbox>
                    </div>
                  </div>
                  {/* 归一化 */}
                  <div className="normalize">
                    <div className="normalize-item1">标准化</div>
                    <Select
                      value={this.state.hp_scale}
                      onChange={this.hpScaleFn}
                      className="family-item2"
                    >
                      {this.state.hpScale.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 聚类方式 */}
                  <div className="cluster">
                    <div className="cluster-item1">聚类方式</div>
                    <Select
                      value={this.state.hp_cluster}
                      onChange={this.hpClusterFn}
                      className="family-item2"
                    >
                      {this.state.hpCluster.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 图注位置 */}
                  <div className="legend">
                    <div className="legend-item1">图注位置</div>
                    <div className="legend-item2">
                      <Radio.Group>
                        {/* <Radio.Group onChange={this.hpLegendPos} defaultValue={this.state.hp_legend_pos}> */}
                        <Radio disabled={true} value={"top"}>
                          <span className="span-right">上</span>
                        </Radio>
                        <Radio disabled={true} value={"bottom"}>
                          <span className="span-right">下</span>
                        </Radio>
                        <Radio disabled={true} value={"left"}>
                          <span className="span-right">左</span>
                        </Radio>
                        <Radio checked={true} value={"right"}>
                          <span>右</span>
                        </Radio>
                      </Radio.Group>
                    </div>
                  </div>
                </ItemListContainer>

                {/* 主标题设置 */}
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
                      value={this.state.hp_maintitle}
                      onChange={this.themeFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.hp_maintitle_font}
                      onChange={this.themeFontFn}
                      className="family-item2"
                    >
                      {this.state.hpMaintitleFont.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.hp_maintitle_fontsize}
                      onChange={this.themeFontsizeFn}
                      className="size-item2"
                    >
                      {this.state.hpMaintitleFontsize.map(val => (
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
                          style={{ background: this.state.hp_maintitle_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.hp_maintitle_colorrgb}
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
                      {this.state.hpMaintitleFontsize.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="angle">
                    {/* 文字旋转角度 */}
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

                {/* Y轴设置 */}
                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  {/* 数值转换 */}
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
                      {this.state.hpMaintitleFontsize.map(val => (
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
                    <div className="colpick-move colpick-move-resize yaxis-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
            {/* </div> */}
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
