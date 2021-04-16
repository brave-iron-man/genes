import React, { Component } from "react";
import { saveAs } from "file-saver";
import { Input, Icon, Select, Checkbox, message } from "antd";
import {
  columnsData,
  storageFn,
  storageDel,
  urlPrefix,
  fontFamily,
  fontSize,
  plotColor,
  angle,
  width,
  border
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
  YaxisSet,
  ZaxisSet
} from "../common/plotCommon/SetComponent";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import api from "../../fetch/fetch";
import $ from "jquery";
import "../../style/pca3d";

const { Option } = Select;
let timer = null; //定时器
// 点的形状
const pointShape = ["符号", "直线加符号"];
const borderImg = [
  "plot_line",
  "plot_spacing",
  "plot_dot",
  "plot_dot_line",
  "plot_square"
];
//下载类型
const downloadArr = [
  {
    suffix: ".pdf",
    name: "threeDimensionpca.pdf",
    type: "application/pdf"
  },
  {
    suffix: ".png",
    name: "threeDimensionpca.png",
    type: "image/png"
  },
  {
    suffix: ".svg",
    name: "threeDimensionpca.svg",
    type: "image/svg+xml"
  }
];

export default class Pca3d extends Component {
  constructor(props) {
    super(props);
    this.state = {
      downloadUrl: "",
      cloudFile: false,
      fileIndex: -1, //下载文件类型
      downloadState: false, //隐藏下载下拉
      tab3d: -1, //图表切换0：图表数据，1：图表调整
      fileState: 0, //上传文件类型状态1：本地，2：云端，3：示例
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      updateState: 0, //更新视图0：禁止更新，1：更新中,2：更新
      select: false, //上传文件下拉true：显示，false：隐藏
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      zaxisState: false, //Z轴设置
      uploadState: false, //文件上传成功
      error: "", //文件上传错误
      columns: [], //表格头部
      data: [], //表格内容
      plot_file_path: "", //文件路径
      project_path: "", //图片路径
      submitTxt: "提交绘图",
      updateTxt: "更新绘图",
      color: "Accent", //图表默认brgb
      style: "1", //图表样式
      point_shape: "0", //点的形状
      shape_width: "1", //形状宽度
      shape_type: "5", //形状类型
      angle: "30", //旋转角度
      maintitle: "3D PCA plot", //主标题
      maintitle_font: "serif", //主标题字体;默认arial
      maintitle_fontsize: "14", //主标题字体大小;默认12
      maintitle_color: "#000000", //主标题颜色
      x_axis_title: "", //X轴标题
      x_axis_font: "serif", //X轴字体;默认arial
      x_axis_fontsize: "12", //X轴字体大小;默认12
      x_axis_color: "#000000", //支持hex、rgba;X轴字体颜色
      y_axis_title: "", //Yzhou标题
      y_axis_font: "serif", //Y轴字体;默认arial
      y_axis_fontsize: "12", //Y轴字体大小;默认12
      y_axis_color: "#000000", //Y轴字体颜色
      z_axis_title: "", //Z轴标题
      z_axis_font: "serif", //Z轴字体
      z_axis_fontsize: "12", //Z轴大小
      z_axis_color: "#000000", //Z轴颜色
      x_axis_colorrgb: "RGB(0, 0, 0)",
      y_axis_colorrgb: "RGB(0, 0, 0)",
      z_axis_colorrgb: "RGB(0, 0, 0)",
      maintitle_colorrgb: "RGB(0, 0, 0)",
      point_shape_cn: "符号", //点的形状中文
      styleLeft: true, //代表显示盒型
      styleRight: false, //代表网格线
      zoomInState: false, //判断是不是默认图，默认图不放大
      isFontweight: false
    };

    // 防止组件未挂载完就触发setState
    this.ready = true;
    this.documentReady = false;
  }

  componentDidMount() {
    this.setState({
      tab3d: storageFn("tab3d") ? Number(storageFn("tab3d")) : 0
    });
    // 刷新是调用调用原来的数据
    if (storageFn("plot3d")) {
      var plot = JSON.parse(storageFn("plot3d"));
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
        storageFn("tab3d", 1);
      } else {
        this.sampleFn(false);
        this.colorSelectWrap();
      }
    }

    // 判断点击事件发生在区域外的两个条件：
    // 1.点击事件的对象不是目标区域本身
    // 2.事件对象不是目标区域的子元素
    $(document).mouseup(e => {
      var popBtn = $(".upload-btn"),
        popSelect = $(".upload-item2"),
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
    storageDel("tab3d");
    storageDel("plot3d");
    this.ready = false;
    clearTimeout(timer);
    this.documentReady = false;
  }

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect(
      ".theme-color",
      ".theme-color-colpick",
      this.state.maintitle_color
    );
    // X轴颜色
    this.colorSelect(
      ".xaxis-color",
      ".xaxis-color-colpick",
      this.state.x_axis_color
    );
    // Y轴颜色
    this.colorSelect(
      ".yaxis-color",
      ".yaxis-color-colpick",
      this.state.y_axis_color
    );
    // Z轴颜色
    this.colorSelect(
      ".zaxis-color",
      ".zaxis-color-colpick",
      this.state.z_axis_color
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
        if (val === ".theme-color") {
          this.setState({
            maintitle_color: "#" + hex,
            maintitle_colorrgb:
              "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          });
        } else if (val === ".xaxis-color") {
          this.setState({
            x_axis_color: "#" + hex,
            x_axis_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          });
        } else if (val === ".yaxis-color") {
          this.setState({
            y_axis_color: "#" + hex,
            y_axis_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          });
        } else {
          this.setState({
            z_axis_color: "#" + hex,
            z_axis_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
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
        urlPrefix(this.state.project_path) + downloadArr[index].suffix,
        downloadArr[index].name,
        downloadArr[index].type
      );
    } else {
      // 打印
      $(".plot-content-img-download").printArea();
    }
  };

  //示例文件
  sampleFn = isFontweight => {
    var param = {
      plot_type: "PCA3DPlot"
    };
    handleFetchGet(`${api.samplefile}?plot_type=PCA3DPlot`, param)
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            this.setState({
              error: "",
              submitState: 0,
              data: data.data,
              columns: data.columns,
              downloadUrl: res.data.sample_file_path,
              project_path: res.data.sample_png_path,
              plot_file_path: res.data.sample_file_path,
              isFontweight: isFontweight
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
      tab3d: index
    });
    storageFn("tab3d", index.toString());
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
      case "zaxis":
        if (this.state.zaxisState) {
          this.setState({
            zaxisState: false
          });
        } else {
          this.setState({
            zaxisState: true
          });
        }
    }
  };

  //选择图表颜色
  chartColorFn = value => {
    this.setState({
      color: value
    });
  };

  //图表样式转换
  plotStyleConvert = () => {
    if (this.state.styleLeft && this.state.styleRight) {
      this.setState({
        style: "3"
      });
    } else if (!this.state.styleLeft && this.state.styleRight) {
      this.setState({
        style: "2"
      });
    } else if (this.state.styleLeft && !this.state.styleRight) {
      this.setState({
        style: "1"
      });
    } else {
      this.setState({
        style: "0"
      });
    }
  };

  //图表样式
  plotStyleFn = (e, index) => {
    if (index === 1) {
      this.setState(
        {
          styleLeft: e.target.checked
        },
        () => {
          this.plotStyleConvert();
        }
      );
    } else {
      this.setState(
        {
          styleRight: e.target.checked
        },
        () => {
          this.plotStyleConvert();
        }
      );
    }
  };

  //点的形状
  pointShapeFn = index => {
    this.setState({
      point_shape: JSON.stringify(index),
      point_shape_cn: pointShape[index]
    });
  };

  //形状宽度
  shapeWidthFn = val => {
    this.setState({
      shape_width: val
    });
  };

  //形状类型
  shapeTypeFn = val => {
    this.setState({
      shape_type: val
    });
  };

  //旋转角度
  angleFn = val => {
    this.setState({
      angle: val
    });
  };

  //主题标题
  themeFn = e => {
    if (e.target.value.length <= 12) {
      this.setState({
        maintitle: e.target.value
      });
    }
  };

  //选择主题字体family
  themeFontFn = value => {
    this.setState({
      maintitle_font: value
    });
  };

  //选择主题字体大小
  themeFontsizeFn = value => {
    this.setState({
      maintitle_fontsize: value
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

  //Z轴标题
  zaxisFn = e => {
    if (e.target.value.length <= 12) {
      this.setState({
        z_axis_title: e.target.value
      });
    }
  };

  //Z轴字体family
  zaxisFontFn = value => {
    this.setState({
      z_axis_font: value
    });
  };

  //Z轴字体大小
  zaxisFontsizeFn = value => {
    this.setState({
      z_axis_fontsize: value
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

  // 盒型图参数
  paramsFn = () => {
    var params = {
      plot_file_path: this.state.plot_file_path,
      color: this.state.color,
      style: this.state.style,
      point_shape: this.state.point_shape,
      shape_width: this.state.shape_width,
      shape_type: this.state.shape_type,
      angle: this.state.angle,
      maintitle: this.state.maintitle,
      maintitle_font: this.state.maintitle_font,
      maintitle_fontsize: this.state.maintitle_fontsize,
      maintitle_color: this.state.maintitle_color,
      x_axis_title: this.state.x_axis_title,
      x_axis_font: this.state.x_axis_font,
      x_axis_fontsize: this.state.x_axis_fontsize,
      x_axis_color: this.state.x_axis_color,
      y_axis_title: this.state.y_axis_title,
      y_axis_font: this.state.y_axis_font,
      y_axis_fontsize: this.state.y_axis_fontsize,
      y_axis_color: this.state.y_axis_color,
      z_axis_title: this.state.z_axis_title,
      z_axis_font: this.state.z_axis_font,
      z_axis_fontsize: this.state.z_axis_fontsize,
      z_axis_color: this.state.z_axis_color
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
        styleLeft: this.state.styleLeft,
        styleRight: this.state.styleRight,
        point_shape_cn: this.state.point_shape_cn,
        fileState: this.state.fileState,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        xaxisState: this.state.xaxisState,
        yaxisState: this.state.yaxisState,
        zaxisState: this.state.zaxisState,
        submitState: this.state.submitState,
        zoomInState: this.state.zoomInState,
        project_path: this.state.project_path,
        x_axis_colorrgb: this.state.x_axis_colorrgb,
        y_axis_colorrgb: this.state.y_axis_colorrgb,
        z_axis_colorrgb: this.state.z_axis_colorrgb,
        maintitle_colorrgb: this.state.maintitle_colorrgb
      }
    };
    storageFn("plot3d", JSON.stringify(plotparams));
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
    handleFetchPostJson(api.pcaplot3d, this.paramsFn())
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
            storageFn("tab3d", 1);
            var d = new Date();
            this.props.args.zoomInFn(
              1,
              res.data.output_filepath + "?random=" + d.toUTCString()
            );
            this.setState(
              {
                project_path:
                  res.data.output_filepath + "?random=" + d.toUTCString(),
                tab3d: 1,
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
      this.paramsFn()
    );
    handleFetchPostJson(api.update3dpca, params)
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
      <div className="plot three-dimensionpac">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            {/* <div className="title">
              3D主成分图
            </div> */}
            <CloudTitleComponent
              helpBool={true}
              title="3D主成分图"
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
                isEPS={false}
              />
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tab3d} />
            {/* 文件上传 */}
            {/* 文件上传 */}
            <UploadfileComponent
              downloadUrl={this.state.downloadUrl}
              tab={this.state.tab3d}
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
            />

            {/*分界线*/}
            <AdjustmentContainer tab={this.state.tab3d}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.graphState}>
                  {/* 图表颜色 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">图表颜色</div>
                    <Select
                      value={this.state.color}
                      onChange={this.chartColorFn}
                      className="chart-color-select"
                    >
                      {plotColor.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 图表样式 */}
                  <div className="chart-style">
                    <div className="chart-style-item1">图表样式</div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={this.state.styleLeft}
                        onChange={e => this.plotStyleFn(e, 1)}
                      >
                        <span className="check-val">显示盒型</span>
                      </Checkbox>
                      <Checkbox
                        checked={this.state.styleRight}
                        onChange={e => this.plotStyleFn(e, 2)}
                      >
                        <span className="check-val">添加网格线</span>
                      </Checkbox>
                    </div>
                  </div>
                  {/* 点的形状 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">点的形状</div>
                    <Select
                      value={this.state.point_shape_cn}
                      onChange={this.pointShapeFn}
                      className="chart-color-select"
                    >
                      {pointShape.map((val, index) => (
                        <Option value={index} key={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  {/* 形状宽度 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">形状宽度</div>
                    <Select
                      value={this.state.shape_width}
                      onChange={this.shapeWidthFn}
                      className="chart-color-select"
                    >
                      {width.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 形状类型 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">形状类型</div>
                    <Select
                      value={this.state.shape_type}
                      onChange={this.shapeTypeFn}
                      className="chart-color-select"
                    >
                      {border.map((val, i) => (
                        <Option value={val} key={val}>
                          <img
                            src={require("../../image/" +
                              borderImg[i] +
                              ".png")}
                            alt=""
                          />
                        </Option>
                      ))}
                    </Select>
                  </div>
                  {/* 旋转角度 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">旋转角度</div>
                    <Select
                      value={this.state.angle}
                      onChange={this.angleFn}
                      className="chart-color-select"
                    >
                      {angle.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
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
                      {fontFamily.map(val => (
                        <Option key={val}>{val}</Option>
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
                      {fontSize.map(val => (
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
                      {fontFamily.map(val => (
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
                      {fontSize.map(val => (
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
                      {fontFamily.map(val => (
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
                      {fontSize.map(val => (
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

                {/* Z轴设置 */}
                <ZaxisSet
                  zaxisState={this.state.zaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.zaxisState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={this.state.z_axis_title}
                      onChange={this.zaxisFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  {/* 字体 */}
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.z_axis_font}
                      onChange={this.zaxisFontFn}
                      className="family-item2"
                    >
                      {fontFamily.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 字号 */}
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.z_axis_fontsize}
                      onChange={this.zaxisFontsizeFn}
                      className="size-item2"
                    >
                      {fontSize.map(val => (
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
                          style={{ background: this.state.z_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.z_axis_colorrgb}
                        </div>
                        <div className="zaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  zaxis-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
            {/* 更新视图 */}
            {this.state.tab3d === 1 && (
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
