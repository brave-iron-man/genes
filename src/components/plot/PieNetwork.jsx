import React, { Component } from "react";
import { saveAs } from "file-saver";
import {
  Input,
  Table,
  Icon,
  Select,
  Upload,
  Checkbox,
  Radio,
  Switch,
  message
} from "antd";
import {
  columnsData,
  storageFn,
  storageDel,
  urlPrefix,
  fontFamily,
  fontSize,
  plotColor,
  width,
  border
} from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import DownloadComponent from "../common/plotCommon/DownloadComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import { ChartSet, ThemeSet } from "../common/plotCommon/SetComponent";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import api from "../../fetch/fetch";
import $ from "jquery";
import "../../style/pca3d";

const { Option } = Select;
let timerData = null,
  timerGroup = null,
  timerNetwork = null; //定时器
const inputArr = ["data-top", "group-top", "network-top"];
// 示例文件类型
const sampleType = ["data", "group", "network"];
// 线条类型
const borderImg = [
  "plot_line",
  "plot_spacing",
  "plot_dot",
  "plot_dot_line",
  "plot_square"
];
// 图表类型
const typeArr = [
  {
    deactive: "pienetwork-random ",
    active: "pienetwork-random-active",
    txt: "随机分布"
  },
  {
    deactive: "pienetwork-tree ",
    active: "pienetwork-tree-active",
    txt: "树状分布"
  },
  {
    deactive: "pienetwork-ring ",
    active: "pienetwork-ring-active",
    txt: "环形分布"
  }
];
// 节点形状
const nodeArr = [
  {
    deactive: "circle ",
    active: "circle-active",
    txt: "圆形"
  },
  {
    deactive: "rectangle ",
    active: "rectangle-active",
    txt: "方形"
  },
  {
    deactive: "pie ",
    active: "pie-active",
    txt: "饼形"
  },
  {
    deactive: "ball ",
    active: "ball-active",
    txt: "球形"
  }
];

// 图注位置
const legendPos = [
  {
    deactive: "node-top  ",
    active: "node-top-active",
    txt: "左上"
  },
  {
    deactive: "node-left  ",
    active: "node-left-active",
    txt: "左下"
  },
  {
    deactive: "node-right   ",
    active: "node-right-active",
    txt: "右上"
  },
  {
    deactive: "node-bottom  ",
    active: "node-bottom-active",
    txt: "右下"
  }
];

//下载类型
const downloadArr = [
  {
    suffix: ".pdf",
    name: "PieNetWorkPlot.pdf",
    type: "application/pdf"
  },
  {
    suffix: ".png",
    name: "PieNetWorkPlot.png",
    type: "image/png"
  },
  {
    suffix: ".svg",
    name: "PieNetWorkPlot.svg",
    type: "image/svg+xml"
  }
];

export default class PieNetwork extends Component {
  constructor(props) {
    super(props);
    this.state = {
      downloadUrl_data: "",
      downloadUrl_group: "",
      downloadUrl_net: "",
      cloudFile: false,
      fileIndex: -1, //下载文件类型
      downloadState: false, //隐藏下载下拉
      downloadIcon: false, //下载icon
      selectIndex: -1, //选择上传文件的索引
      tabPN: -1, //图表切换0：图表数据，1：图表调整
      fileState: 0, //上传文件类型状态1：本地，2：云端，3：示例
      tableIndex: 0, //表格索引
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      updateState: 0, //更新视图0：禁止更新，1：更新中,2：更新
      select: false, //上传文件下拉true：显示，false：隐藏
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      uploadData: false, //数据文件上传成功
      uploadGroup: false, //分组文件上传成功
      uploadNetwork: false, //网络文件上传成功
      errorData: "", //文件上传错误
      errorGroup: "", //分组文件错误
      errorNetwork: "", //网络文件错误
      datumColumns: [], //数据文件头部
      datumData: [], //数据文件body
      groupColumns: [], //分组文件头部
      groupData: [], //分组文件body
      networkColumns: [], //网络文件头部
      networkData: [], //网络文件body
      network_file: "", //网络文件路径
      group_file: "", //分组文件路径
      data_file: "", //数据文件路径
      project_path: "", //项目路径
      imgUrl: "", //图片路径
      submitTxt: "提交绘图",
      updateTxt: "更新绘图",
      color: "Accent", //图表默认
      type: "0", //图表类型
      style: false, //图表样式
      node_shape: "0", //节点形状
      edge_width: "1", //线条宽度
      edge_type: "1", //线条类型
      show_legend: "TRUE", //显示图注
      legend_pos: "1", //图注位置
      maintitle: "Pie network", //主标题
      maintitle_font: "serif", //主标题字体;默认arial
      maintitle_fontsize: "14", //主标题字体大小;默认12
      maintitle_color: "#000000", //主标题颜色
      show_label: true, //显示标签
      label_font: "serif", ///标签字体
      label_fontsize: "10", ///标签字体大小
      label_color: "#000000", ///标签颜色
      label_pos: "1", //标签距离
      label_dist: "0", //标签距离
      label_colorrgb: "RGB(0, 0, 0)",
      maintitle_colorrgb: "RGB(0, 0, 0)",
      zoomInState: false, //判断是不是默认图，默认图不放大
      isFontweight1: false,
      isFontweight2: false,
      isFontweight3: false
    };

    // 防止组件未挂载完就触发setState
    this.ready = true;
    this.documentReady = false;
  }

  componentDidMount() {
    this.setState(() => ({
      tabPN: storageFn("tabPN") ? Number(storageFn("tabPN")) : 0
    }));
    // 刷新是调用调用原来的数据
    if (storageFn("plotPN")) {
      var plot = JSON.parse(storageFn("plotPN"));
      this.props.args.zoomInFn(1, plot.other.project_path);
      this.setState(
        () => ({
          ...plot.submit,
          ...plot.other,
          updateState: 2,
          style: plot.submit.style === "0" ? false : true,
          show_label: plot.submit.show_label === "TRUE" ? true : false
        }),
        () => {
          this.colorSelectWrap();
        }
      );
    } else {
      if (this.props.location.state) {
        storageFn("tabPN", 1);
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
            tabPN: 1,
            submitState: 2,
            updateState: 2,
            zoomInState: true,
            downloadIcon: true,
            project_path: this.props.location.state.img,
            imgUrl: this.props.location.state.img + "?random=" + d.toUTCString()
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        this.sampleFn("data", true);
        this.sampleFn("group", true);
        this.sampleFn("network", true);
        this.colorSelectWrap();
      }
    }

    // 判断点击事件发生在区域外的两个条件：
    // 1.点击事件的对象不是目标区域本身
    // 2.事件对象不是目标区域的子元素
    $(document).mouseup(e => {
      var popBtn = $(".upload-btn"),
        popSelect = $(".upload-item2"),
        fileInput = $(".upload-input"),
        downloadBtn = $(".download-btn-child");
      if (
        !popSelect.is(e.target) &&
        popSelect.has(e.target).length === 0 &&
        !popBtn.is(e.target) &&
        popBtn.has(e.target).length === 0 &&
        !fileInput.is(e.target) &&
        fileInput.has(e.target).length === 0 &&
        !downloadBtn.is(e.target) &&
        downloadBtn.has(e.target).length === 0
      ) {
        if (this.documentReady) {
          this.setState(() => ({
            select: false,
            downloadState: false
          }));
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
                var data = columnsData(res.data);
                if (this.ready) {
                  if (!this.state.selectIndex) {
                    this.setState(
                      () => ({
                        errorData: "文件上传成功",
                        submitState: 0,
                        uploadData: true,
                        datumData: data.data,
                        datumColumns: data.columns,
                        data_file: res.data.data_path
                      }),
                      () => {
                        timerData = setTimeout(() => {
                          this.setState(
                            () => ({
                              uploadData: false,
                              errorData: ""
                            }),
                            () => {
                              clearTimeout(timerData);
                            }
                          );
                        }, 3000);
                      }
                    );
                  } else if (this.state.selectIndex === 1) {
                    this.setState(
                      () => ({
                        errorGroup: "文件上传成功",
                        submitState: 0,
                        uploadGroup: true,
                        groupData: data.data,
                        groupColumns: data.columns,
                        group_file: res.data.data_path
                      }),
                      () => {
                        timerGroup = setTimeout(() => {
                          this.setState(
                            () => ({
                              uploadGroup: false,
                              errorGroup: ""
                            }),
                            () => {
                              clearTimeout(timerGroup);
                            }
                          );
                        }, 3000);
                      }
                    );
                  } else {
                    this.setState(
                      () => ({
                        errorNetwork: "文件上传成功",
                        submitState: 0,
                        uploadNetwork: true,
                        networkData: data.data,
                        networkColumns: data.columns,
                        network_file: res.data.data_path
                      }),
                      () => {
                        timerNetwork = setTimeout(() => {
                          this.setState(
                            () => ({
                              uploadNetwork: false,
                              errorNetwork: ""
                            }),
                            () => {
                              clearTimeout(timerNetwork);
                            }
                          );
                        }, 3000);
                      }
                    );
                  }
                }
              }
            })
            .catch(err => {});
        }
      );
    }
  }

  componentWillUnmount() {
    storageDel("tabPN");
    storageDel("plotPN");
    this.ready = false;
    clearTimeout(timerData);
    clearTimeout(timerGroup);
    clearTimeout(timerNetwork);
    this.documentReady = false;
  }

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect(
      ".theme-color",
      ".theme-color-colpick",
      this.state.maintitle_color
    );
    // 标签颜色
    this.colorSelect(
      ".label-color",
      ".label-color-colpick",
      this.state.label_color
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
          this.setState(() => ({
            maintitle_color: "#" + hex,
            maintitle_colorrgb:
              "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          }));
        } else if (val === ".label-color") {
          this.setState(() => ({
            label_color: "#" + hex,
            label_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          }));
        }
        $(el).colpickHide();
      }
    });
  };
  // 显示隐藏下载下拉
  downloadFn = () => {
    this.setState(() => ({
      downloadState: this.state.downloadState ? false : true
    }));
  };

  // 选择下载文件类型
  downloadFile = index => {
    this.setState(() => ({
      fileIndex: index
    }));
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
  sampleFn = (type, allow) => {
    var param = {
      plot_type: type
    };

    handleFetchGet(`${api.pienetwork_sample}?plot_type=${type}`, param)
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            if (allow) {
              this.setState(() => ({
                imgUrl: res.data.sample_png_path
              }));
            }
            this.setState(() => ({
              submitState: 0,
              project_path: res.data.sample_png_path
            }));
            var data = columnsData(res.data);
            if (type === "data") {
              this.setState(() => ({
                errorData: "",
                downloadUrl_data: res.data.sample_file_path,
                datumData: data.data,
                datumColumns: data.columns,
                data_file: res.data.sample_file_path,
                isFontweight1: !allow
              }));
            } else if (type === "group") {
              this.setState(() => ({
                errorGroup: "",
                downloadUrl_group: res.data.sample_file_path,
                groupData: data.data,
                groupColumns: data.columns,
                group_file: res.data.sample_file_path,
                isFontweight2: !allow
              }));
            } else {
              this.setState(() => ({
                errorNetwork: "",
                downloadUrl_net: res.data.sample_file_path,
                networkData: data.data,
                networkColumns: data.columns,
                network_file: res.data.sample_file_path,
                isFontweight3: !allow
              }));
            }
          }
        } else {
          if (type === "data") {
            this.setState(() => ({
              errorData:
                (res && res.data && res.data.message) || "示例文件出错啦"
            }));
          } else if (type === "group") {
            this.setState(() => ({
              errorGroup:
                (res && res.data && res.data.message) || "示例文件出错啦"
            }));
          } else {
            this.setState(() => ({
              errorNetwork:
                (res && res.data && res.data.message) || "示例文件出错啦"
            }));
          }
        }
      })
      .catch(err => {});
  };

  // 图标数据
  tabFn = index => {
    this.setState({
      tabPN: index
    });
    storageFn("tabPN", index.toString());
  };

  // 选择不同的文件
  dataFile = index => {
    this.setState(() => ({
      select: true,
      selectIndex: index
    }));
  };

  //选择上传方式
  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return;
    } else if (index === 3) {
      this.sampleFn(sampleType[this.state.selectIndex], false);
    } else if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile: true
      });
    } else if (index === 1) {
      this.sampleFn(sampleType[this.state.selectIndex], false);
    }

    this.setState(() => ({
      select: false,
      fileState: index
    }));
  };

  //切换数据表格
  tabBable = index => {
    this.setState(() => ({
      tableIndex: index
    }));
  };

  // 显示上传文件下拉
  showUpload = () => {
    if (this.state.select) {
      this.setState(() => ({
        select: false,
        errorData: "",
        errorGroup: "",
        errorNetwork: ""
      }));
    } else {
      this.setState(() => ({
        select: true,
        errorData: "",
        errorGroup: "",
        errorNetwork: ""
      }));
    }
  };

  // 图表调整切换
  diagramFn = name => {
    if (!storageFn("token")) return;
    switch (name) {
      case "graph":
        this.setState(() => ({
          graphState: this.state.graphState ? false : true
        }));
        break;
      case "theme":
        this.setState(() => ({
          themeState: this.state.themeState ? false : true
        }));
        break;
      case "label":
        this.setState(() => ({
          labelState: this.state.labelState ? false : true
        }));
    }
  };

  //选择图表颜色
  chartColorFn = value => {
    this.setState(() => ({
      color: value
    }));
  };

  //图表类型
  typeFn = index => {
    this.setState(() => ({
      type: JSON.stringify(index)
    }));
  };
  //图表样式
  plotStyleFn = e => {
    this.setState(() => ({
      style: e.target.checked
    }));
  };
  //节点形状
  nodeShapeFn = index => {
    this.setState(() => ({
      node_shape: JSON.stringify(index)
    }));
  };

  //形状宽度
  shapeWidthFn = val => {
    this.setState(() => ({
      edge_width: val
    }));
  };

  //形状类型
  shapeTypeFn = val => {
    this.setState(() => ({
      edge_type: val
    }));
  };

  //显示图注
  showLegendFn = e => {
    this.setState(() => ({
      show_legend: e.target.value
    }));
  };

  //图注位置
  legendPosFn = index => {
    if (this.state.show_legend === "FALSE") return;
    this.setState(() => ({
      legend_pos: JSON.stringify(index)
    }));
  };
  //主题标题
  themeFn = e => {
    if (e.target.value.length <= 12) {
      this.setState(() => ({
        maintitle: e.target.value
      }));
    }
  };

  //选择主题字体family
  themeFontFn = value => {
    this.setState(() => ({
      maintitle_font: value
    }));
  };

  //选择主题字体大小
  themeFontsizeFn = value => {
    this.setState(() => ({
      maintitle_fontsize: value
    }));
  };

  // 显示标签
  switchFn = val => {
    this.setState(() => ({
      show_label: val
    }));
  };

  //标签字体
  labelFontFn = val => {
    this.setState(() => ({
      label_font: val
    }));
  };

  //标签字号
  labelFontsizeFn = val => {
    this.setState(() => ({
      label_fontsize: val
    }));
  };

  //标签位置
  labelPosFn = e => {
    this.setState(() => ({
      label_pos: e.target.value
    }));
  };

  //标签距离
  labelDistFn = val => {
    this.setState(() => ({
      label_dist: val
    }));
  };

  uploadErr = txt => {
    if (!this.state.selectIndex) {
      this.setState(() => ({
        errorData: txt
      }));
    } else if (this.state.selectIndex === 1) {
      this.setState(() => ({
        errorGroup: txt
      }));
    } else {
      this.setState(() => ({
        errorNetwork: txt
      }));
    }
  };
  //文件上传前判断文件类型及大小
  beforeUpload = file => {
    var arr = [".txt", ".tsv", ".csv"];
    var name = file.name.substr(file.name.length - 4);
    if (arr.indexOf(name) === -1) {
      this.uploadErr("文件格式不正确！");
      return false;
    } else if (file.size / 1024 / 1024 > 2) {
      this.uploadErr("文件最大不超过2M！");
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
              if (!this.state.selectIndex) {
                this.setState(
                  () => ({
                    errorData: "文件上传成功",
                    submitState: 0,
                    uploadData: true,
                    datumData: data.data,
                    datumColumns: data.columns,
                    data_file: res.data.file_save_path,
                    isFontweight1: true
                  }),
                  () => {
                    timerData = setTimeout(() => {
                      this.setState(
                        () => ({
                          uploadData: false,
                          errorData: ""
                        }),
                        () => {
                          clearTimeout(timerData);
                        }
                      );
                    }, 3000);
                  }
                );
              } else if (this.state.selectIndex === 1) {
                this.setState(
                  () => ({
                    errorGroup: "文件上传成功",
                    submitState: 0,
                    uploadGroup: true,
                    groupData: data.data,
                    groupColumns: data.columns,
                    group_file: res.data.file_save_path,
                    isFontweight2: true
                  }),
                  () => {
                    timerGroup = setTimeout(() => {
                      this.setState(
                        () => ({
                          uploadGroup: false,
                          errorGroup: ""
                        }),
                        () => {
                          clearTimeout(timerGroup);
                        }
                      );
                    }, 3000);
                  }
                );
              } else {
                this.setState(
                  () => ({
                    errorNetwork: "文件上传成功",
                    submitState: 0,
                    uploadNetwork: true,
                    networkData: data.data,
                    networkColumns: data.columns,
                    network_file: res.data.file_save_path,
                    isFontweight3: true
                  }),
                  () => {
                    timerNetwork = setTimeout(() => {
                      this.setState(
                        () => ({
                          uploadNetwork: false,
                          errorNetwork: ""
                        }),
                        () => {
                          clearTimeout(timerNetwork);
                        }
                      );
                    }, 3000);
                  }
                );
              }
            }
          } else {
            if (!this.state.selectIndex) {
              this.setState(() => ({
                errorData:
                  (res &&
                    res.data &&
                    (res.data.message ||
                      (res.data.non_field_errors &&
                        res.data.non_field_errors[0]))) ||
                  "文件格式有问题，请重新上传！"
              }));
            } else if (this.state.selectIndex === 1) {
              this.setState(() => ({
                errorGroup:
                  (res &&
                    res.data &&
                    (res.data.message ||
                      (res.data.non_field_errors &&
                        res.data.non_field_errors[0]))) ||
                  "文件格式有问题，请重新上传！"
              }));
            } else {
              this.setState(() => ({
                errorNetwork:
                  (res &&
                    res.data &&
                    (res.data.message ||
                      (res.data.non_field_errors &&
                        res.data.non_field_errors[0]))) ||
                  "文件格式有问题，请重新上传！"
              }));
            }
          }
        })
        .catch(err => {});
    } else if (file.file.status === "error") {
      this.uploadErr("文件上传失败");
    }
  };

  // 盒型图参数
  paramsFn = () => {
    var params = {
      data_file: this.state.data_file,
      group_file: this.state.group_file,
      network_file: this.state.network_file,
      color: this.state.color,
      type: this.state.type,
      style: this.state.style ? "1" : "0",
      node_shape: this.state.node_shape,
      edge_width: this.state.edge_width,
      edge_type: this.state.edge_type,
      show_legend: this.state.show_legend,
      legend_pos: this.state.legend_pos,
      maintitle: this.state.maintitle,
      maintitle_font: this.state.maintitle_font,
      maintitle_fontsize: this.state.maintitle_fontsize,
      maintitle_color: this.state.maintitle_color,
      show_label: this.state.show_label ? "TRUE" : "FALSE",
      label_font: this.state.label_font,
      label_fontsize: this.state.label_fontsize,
      label_color: this.state.label_color,
      label_pos: this.state.label_pos,
      label_dist: this.state.label_dist
    };
    return params;
  };

  //保存参数
  saveArg = () => {
    var plotparams = {
      submit: this.paramsFn(),
      other: {
        datumData: this.state.datumData,
        datumColumns: this.state.datumColumns,
        groupData: this.state.groupData,
        groupColumns: this.state.groupColumns,
        networkData: this.state.networkData,
        networkColumns: this.state.networkColumns,
        fileState: this.state.fileState,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        labelState: this.state.labelState,
        submitState: this.state.submitState,
        zoomInState: this.state.zoomInState,
        project_path: this.state.project_path,
        imgUrl: this.state.imgUrl,
        downloadIcon: this.state.downloadIcon,
        label_colorrgb: this.state.label_colorrgb,
        maintitle_colorrgb: this.state.maintitle_colorrgb
      }
    };
    storageFn("plotPN", JSON.stringify(plotparams));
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
    this.setState(() => ({
      submitState: 1,
      submitTxt: "绘图中..."
    }));
    handleFetchPostJson(api.pienetwork, this.paramsFn())
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState(() => ({
            submitState: 2,
            updateState: 0,
            submitTxt: "提交绘图"
          }));
          if (res.data.code === 4011) {
            message.warning(res.data.message);
          } else {
            message.error(res.data.message);
          }
          // this.props.args.notifyFn(1, res.data.message);
        } else {
          if (this.ready) {
            storageFn("tabPN", 1);
            var d = new Date();
            this.props.args.zoomInFn(
              1,
              res.data.output_filepath + "?random=" + d.toUTCString()
            );
            this.setState(
              () => ({
                project_path: res.data.output_filepath,
                imgUrl: res.data.output_filepath + "?random=" + d.toUTCString(),
                tabPN: 1,
                submitState: 2,
                updateState: 2,
                downloadIcon: true,
                zoomInState: true,
                submitTxt: "提交绘图"
              }),
              () => {
                this.saveArg();
              }
            );
          }
        }
      })
      .catch(err => {
        this.setState(() => ({
          submitState: 0,
          submitTxt: "提交绘图"
        }));
      });
  };

  // 更新视图
  updateImg = () => {
    if (!this.state.updateState) return;
    this.setState(() => ({
      updateState: 1,
      updateTxt: "更新中..."
    }));
    var params = Object.assign(
      { project_path: this.state.project_path },
      this.paramsFn()
    );
    handleFetchPostJson(api.update_pienetwork, params)
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var d = new Date();
            this.setState(
              () => ({
                updateState: 2,
                zoomInState: true,
                updateTxt: "更新绘图",
                imgUrl: res.data.output_filepath + "?random=" + d.toUTCString(),
                project_path: res.data.output_filepath
              }),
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

  sampleDownload = () => {
    const {
      selectIndex,
      downloadUrl_data,
      downloadUrl_group,
      downloadUrl_net
    } = this.state;
    this.setState({
      select: false
    });
    if (!selectIndex && downloadUrl_data) {
      this.sampleDownloadApi(downloadUrl_data);
    } else if (selectIndex === 1 && downloadUrl_group) {
      this.sampleDownloadApi(downloadUrl_group);
    } else if (selectIndex === 2 && downloadUrl_net) {
      this.sampleDownloadApi(downloadUrl_net);
    } else {
      message.error("示例文件不存在！");
      return;
    }
  };
  sampleDownloadApi = url => {
    handleFetchPostJson(api.down_sample, {
      sample_file: url
    })
      .then(res => {
        if (res.data.code === 2000) {
          location.href = res.data.sample_url;
        } else {
          message.error(
            `${
              data.message
                ? data.message
                : localStorage.getItem("token")
                ? "示例文件不存在！"
                : "请先登入，然后点击下载！"
            }`
          );
        }
      })
      .catch(err => {});
  };

  render() {
    const {
      selectIndex,
      downloadUrl_data,
      downloadUrl_group,
      downloadUrl_net
    } = this.state;
    this.documentReady = true;
    // 本地文件上传
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.uploadErr("文件格式不正确！");
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.uploadErr("文件最大不超过2M！");
          return false;
        }
      },
      onError(err) {
        this.uploadErr("文件上传失败");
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
                        if (!this.state.selectIndex) {
                          this.setState(
                            () => ({
                              errorData: "文件上传成功",
                              submitState: 0,
                              uploadData: true,
                              datumData: data.data,
                              datumColumns: data.columns,
                              data_file: res.data.file_save_path,
                              isFontweight1: true
                            }),
                            () => {
                              timerData = setTimeout(() => {
                                this.setState(
                                  () => ({
                                    uploadData: false,
                                    errorData: ""
                                  }),
                                  () => {
                                    clearTimeout(timerData);
                                  }
                                );
                              }, 3000);
                            }
                          );
                        } else if (this.state.selectIndex === 1) {
                          this.setState(
                            () => ({
                              errorGroup: "文件上传成功",
                              submitState: 0,
                              uploadGroup: true,
                              groupData: data.data,
                              groupColumns: data.columns,
                              group_file: res.data.file_save_path,
                              isFontweight2: true
                            }),
                            () => {
                              timerGroup = setTimeout(() => {
                                this.setState(
                                  () => ({
                                    uploadGroup: false,
                                    errorGroup: ""
                                  }),
                                  () => {
                                    clearTimeout(timerGroup);
                                  }
                                );
                              }, 3000);
                            }
                          );
                        } else {
                          this.setState(
                            () => ({
                              errorNetwork: "文件上传成功",
                              submitState: 0,
                              uploadNetwork: true,
                              networkData: data.data,
                              networkColumns: data.columns,
                              network_file: res.data.file_save_path,
                              isFontweight3: true
                            }),
                            () => {
                              timerNetwork = setTimeout(() => {
                                this.setState(
                                  () => ({
                                    uploadNetwork: false,
                                    errorNetwork: ""
                                  }),
                                  () => {
                                    clearTimeout(timerNetwork);
                                  }
                                );
                              }, 3000);
                            }
                          );
                        }
                      }
                    } else {
                      if (!this.state.selectIndex) {
                        this.setState(() => ({
                          errorData:
                            (res &&
                              res.data &&
                              (res.data.message ||
                                (res.data.non_field_errors &&
                                  res.data.non_field_errors[0]))) ||
                            "文件格式有问题，请重新上传！"
                        }));
                      } else if (this.state.selectIndex === 1) {
                        this.setState(() => ({
                          errorGroup:
                            (res &&
                              res.data &&
                              (res.data.message ||
                                (res.data.non_field_errors &&
                                  res.data.non_field_errors[0]))) ||
                            "文件格式有问题，请重新上传！"
                        }));
                      } else {
                        this.setState(() => ({
                          errorNetwork:
                            (res &&
                              res.data &&
                              (res.data.message ||
                                (res.data.non_field_errors &&
                                  res.data.non_field_errors[0]))) ||
                            "文件格式有问题，请重新上传！"
                        }));
                      }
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
              饼状网络图
            </div> */}
            <CloudTitleComponent
              helpBool={true}
              title="饼状网络图"
              helpTitle="查看帮助"
            />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                <img
                  src={this.state.imgUrl}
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
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tabPN} />

            {/* 文件上传 */}
            <div
              className={`chart-data chart-tab-left ${
                !this.state.tabPN ? " show" : " hide"
              }`}
            >
              <div className="subtitle">上传文件</div>
              <div className="upload">
                <div className="data-file">
                  <div className="upload-title">数据文件</div>
                  <Input
                    value={
                      this.state.data_file.split("/")[
                        this.state.data_file.split("/").length - 1
                      ]
                    }
                    placeholder="请上传数据文件"
                    onFocus={() => this.dataFile(0)}
                    className="upload-input"
                    readOnly
                    style={this.state.isFontweight1 ? { color: "black" } : null}
                  />
                  <div
                    className={`file-err${
                      this.state.uploadData ? " success-color" : ""
                    }`}
                  >
                    {this.state.errorData}
                  </div>
                </div>
                <div className="group-file">
                  <div className="upload-title">分组文件</div>
                  <Input
                    value={
                      this.state.group_file.split("/")[
                        this.state.group_file.split("/").length - 1
                      ]
                    }
                    onFocus={() => this.dataFile(1)}
                    placeholder="请上传分组文件"
                    className="upload-input"
                    readOnly
                    style={this.state.isFontweight2 ? { color: "black" } : null}
                  />
                  <div
                    className={`file-err${
                      this.state.uploadGroup ? " success-color" : ""
                    }`}
                  >
                    {this.state.errorGroup}
                  </div>
                </div>
                <div className="network-file">
                  <div className="upload-title">网络文件</div>
                  <Input
                    value={
                      this.state.network_file.split("/")[
                        this.state.network_file.split("/").length - 1
                      ]
                    }
                    onFocus={() => this.dataFile(2)}
                    placeholder="请上传网络文件"
                    className="upload-input"
                    readOnly
                    style={this.state.isFontweight3 ? { color: "black" } : null}
                  />
                  <div
                    className={`file-err${
                      this.state.uploadNetwork ? " success-color" : ""
                    }`}
                  >
                    {this.state.errorNetwork}
                  </div>
                </div>
                {/* 上传方式 */}
                <div
                  className={`upload-item2 ${
                    this.state.select
                      ? inputArr[this.state.selectIndex] + " show"
                      : " hide"
                  }`}
                >
                  <div className="top">
                    {/* 本地上传 */}
                    <div
                      onClick={() => this.fileTab(1)}
                      className={`local-box${
                        storageFn("token") ? " local-hover" : " not-allowed"
                      }`}
                    >
                      <Upload
                        disabled={storageFn("token") ? false : true}
                        {...uploadProps}
                        // beforeUpload={this.beforeUpload}
                        // onChange={this.fileChange}
                        // showUploadList={false}
                        // action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
                        // accept=".txt, .csv, .tsv"
                      >
                        <div
                          className={`local${
                            this.state.fileState === 1 ? " s-local" : ""
                          }`}
                        ></div>
                        <div
                          className={`local-txt${
                            this.state.fileState === 1 ? " file-active" : ""
                          }`}
                        >
                          本地文件
                        </div>
                      </Upload>
                    </div>
                    {/* 云端文件 */}
                    <div
                      onClick={() => this.fileTab(2)}
                      className={`cloud-box${
                        storageFn("token") ? " cloud-hover" : " not-allowed"
                      }`}
                    >
                      <div
                        className={`cloud${
                          this.state.fileState === 2 ? " s-cloud" : ""
                        }`}
                      ></div>
                      <div
                        className={`cloud-txt${
                          this.state.fileState === 2 ? " file-active" : ""
                        }`}
                      >
                        云端文件
                      </div>
                    </div>
                    {/* 示例文件 */}
                    <div
                      onClick={() => this.fileTab(3)}
                      className="example-box"
                    >
                      <div
                        className={`example${
                          this.state.fileState === 3 ? " s-example" : ""
                        }`}
                      ></div>
                      <div
                        className={`example-txt${
                          this.state.fileState === 3 ? " file-active" : ""
                        }`}
                      >
                        示例文件
                      </div>
                    </div>
                  </div>
                  <div className="bottom">
                    <div className="bottom-item1">支持文件类型：</div>
                    <div className="bottom-item2">txt、tsv、csv</div>
                    <a
                      style={{ marginLeft: 5 }}
                      onClick={this.sampleDownload}
                      className={
                        !selectIndex && downloadUrl_data
                          ? ""
                          : selectIndex === 1 && downloadUrl_group
                          ? ""
                          : selectIndex === 2 && downloadUrl_net
                          ? ""
                          : "hide"
                      }
                    >
                      (下载示例文件)
                    </a>
                  </div>
                </div>
              </div>
              {/* 粘贴数据 */}
              {/* <div className="subtitle">粘贴数据</div>
                            <div className="textarea-box">
                                <TextArea value={this.state.textarea} disabled={true} className="textarea" />
                            </div> */}
              {/* 查看数据 */}
              <div className="subtitle">查看数据</div>
              <ul className="table-ul">
                <li
                  onClick={() => this.tabBable(0)}
                  className={`${!this.state.tableIndex ? "table-active" : ""}`}
                >
                  数据文件
                </li>
                <li
                  onClick={() => this.tabBable(1)}
                  className={`${
                    this.state.tableIndex === 1 ? "table-active" : ""
                  }`}
                >
                  分组文件
                </li>
                <li
                  onClick={() => this.tabBable(2)}
                  className={`${
                    this.state.tableIndex === 2 ? "table-active" : ""
                  }`}
                >
                  网络文件
                </li>
              </ul>
              <div
                className={`table${!this.state.tableIndex ? " show" : " hide"}`}
              >
                <Table
                  className={`${
                    this.state.datumColumns.length === 1
                      ? "table-one"
                      : this.state.datumColumns.length === 2
                      ? "table-two"
                      : this.state.datumColumns.length === 3
                      ? "table-three"
                      : ""
                  }`}
                  pagination={false}
                  scroll={{ x: 384, y: 197 }}
                  bordered={true}
                  columns={this.state.datumColumns}
                  dataSource={this.state.datumData}
                  align="center"
                />
              </div>
              <div
                className={`table${
                  this.state.tableIndex === 1 ? " show" : " hide"
                }`}
              >
                <Table
                  className={`${
                    this.state.groupColumns.length === 1
                      ? "table-one"
                      : this.state.groupColumns.length === 2
                      ? "table-two"
                      : this.state.groupColumns.length === 3
                      ? "table-three"
                      : ""
                  }`}
                  pagination={false}
                  scroll={{ x: 384, y: 197 }}
                  bordered={true}
                  columns={this.state.groupColumns}
                  dataSource={this.state.groupData}
                  align="center"
                />
              </div>
              <div
                className={`table${
                  this.state.tableIndex === 2 ? " show" : " hide"
                }`}
              >
                <Table
                  className={`${
                    this.state.networkColumns.length === 1
                      ? "table-one"
                      : this.state.networkColumns.length === 2
                      ? "table-two"
                      : this.state.networkColumns.length === 3
                      ? "table-three"
                      : ""
                  }`}
                  pagination={false}
                  scroll={{ x: 384, y: 197 }}
                  bordered={true}
                  columns={this.state.networkColumns}
                  dataSource={this.state.networkData}
                  align="center"
                />
              </div>
              {/* 提交绘图 */}
              <div className="submit-box">
                <div
                  onClick={this.submitImg}
                  className={`submit${
                    this.state.submitState === 2
                      ? " submit-disable"
                      : this.state.submitState === 1
                      ? " linear-gradient-btn"
                      : " linear-gradient-btn-hover"
                  }`}
                >
                  {this.state.submitTxt}
                </div>
              </div>
            </div>

            <AdjustmentContainer tab={this.state.tabPN}>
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

                  {/* 图表类型 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">图表类型</div>
                    <ul className="node-shape">
                      {typeArr.map((val, index) => (
                        <li
                          onClick={() => this.typeFn(index)}
                          className="node-shape-li"
                          key={val.deactive}
                        >
                          <div
                            className={`node-shape-border default-border${
                              this.state.type == index ? " shape-active" : ""
                            }`}
                          >
                            <div
                              className={`${
                                this.state.type == index
                                  ? val.deactive + val.active
                                  : val.deactive
                              }`}
                            ></div>
                            <div className="node-title">
                              <Icon type="caret-up" className="node-icon" />
                              <div className="node-txt type-width">
                                {val.txt}
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 图表样式 */}
                  <div className="chart-style">
                    <div className="chart-style-item1">图表样式</div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={this.state.style}
                        onChange={this.plotStyleFn}
                      >
                        <span className="check-val">显示箭头</span>
                      </Checkbox>
                    </div>
                  </div>

                  {/* 节点形状 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">节点形状</div>
                    <ul className="node-shape">
                      {nodeArr.map((val, index) => (
                        <li
                          onClick={() => this.nodeShapeFn(index)}
                          className="node-shape-li"
                          key={val.deactive}
                        >
                          <div
                            className={`node-shape-border${
                              this.state.node_shape == index
                                ? " shape-active"
                                : ""
                            }`}
                          >
                            <div
                              className={`${
                                this.state.node_shape == index
                                  ? val.deactive + val.active
                                  : val.deactive
                              }`}
                            ></div>
                            <div className="node-title">
                              <Icon type="caret-up" className="node-icon" />
                              <div className="node-txt">{val.txt}</div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 形状宽度 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">线条宽度</div>
                    <Select
                      value={this.state.edge_width}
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
                    <div className="chart-color-item1">线条类型</div>
                    <Select
                      value={this.state.edge_type}
                      onChange={this.shapeTypeFn}
                      className="chart-color-select"
                    >
                      {border.map((val, i) => (
                        <Option value={val} key={val}>
                          <img
                            alt=""
                            src={require("../../image/" +
                              borderImg[i] +
                              ".png")}
                          />
                        </Option>
                      ))}
                    </Select>
                  </div>

                  {/* 显示图注 */}
                  <div className="legend showlegend">
                    <div className="legend-item1">显示图注</div>
                    <div className="legend-item2">
                      <Radio.Group
                        onChange={this.showLegendFn}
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
                  </div>

                  {/* 图注位置 */}
                  <div className="legend">
                    <div className="legend-item1">图注位置</div>
                    <ul className="node-shape">
                      {legendPos.map((val, index) => (
                        <li
                          onClick={() => this.legendPosFn(index + 1)}
                          className="node-shape-li"
                          key={val.deactive}
                        >
                          <div
                            className={`node-shape-border${
                              this.state.legend_pos == index + 1
                                ? " shape-active"
                                : ""
                            }${
                              this.state.show_legend === "FALSE"
                                ? " not-allowed"
                                : ""
                            }`}
                          >
                            <div
                              className={`${
                                this.state.legend_pos == index + 1
                                  ? val.deactive + val.active
                                  : val.deactive
                              }`}
                            ></div>
                            <div className="node-title">
                              <Icon type="caret-up" className="node-icon" />
                              <div className="node-txt">{val.txt}</div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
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

                {/* 标签设置 */}
                <li onClick={() => this.diagramFn("label")} className="tagSet">
                  <div
                    title={storageFn("token") ? "" : "您还未登录"}
                    className="tagSet-item1"
                  >
                    <Icon
                      type="caret-right"
                      className={`tagSet-icon${
                        this.state.labelState ? " icon-active" : ""
                      }`}
                    />
                    <div className="tagSet-txt">标签设置</div>
                  </div>
                </li>

                <li
                  className={`tagSet-content${
                    this.state.labelState ? " show" : " hide"
                  }`}
                >
                  {/* 显示标签 */}
                  <div className="third-title">
                    <span>显示标签</span>
                    <Switch
                      checked={this.state.show_label}
                      onChange={this.switchFn}
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.label_font}
                      disabled={this.state.show_label ? false : true}
                      onChange={this.labelFontFn}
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
                      value={this.state.label_fontsize}
                      disabled={this.state.show_label ? false : true}
                      onChange={this.labelFontsizeFn}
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
                          style={{ background: this.state.label_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.label_colorrgb}
                        </div>
                        <div
                          className={`label-color color-template-icon${
                            this.state.show_label ? " show" : " hide"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                        <div
                          className={`color-template-icon${
                            this.state.show_label ? " hide" : " not-allowed"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize label-color-colpick"></div>
                  </div>
                  {/* 位置 */}
                  <div className="size">
                    <div className="size-item1">位置</div>
                    <Radio.Group
                      value={this.state.label_pos}
                      onChange={this.labelPosFn}
                    >
                      <Radio value={"1"}>上</Radio>
                      <Radio value={"2"}>下</Radio>
                      <Radio value={"3"}>左</Radio>
                      <Radio value={"4"}>右</Radio>
                    </Radio.Group>
                  </div>
                  {/* 距离 */}
                  <div className="size">
                    <div className="size-item1">距离</div>
                    <Select
                      value={this.state.label_dist}
                      onChange={this.labelDistFn}
                      className="size-item2"
                    >
                      {width.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                </li>
              </ul>
            </AdjustmentContainer>
            {/* 更新视图 */}
            {this.state.tabPN === 1 && (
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
