import React, { Component } from "react";
import Highcharts from "highcharts";
import Oldie from "highcharts/modules/oldie";
import Networkgraph from "highcharts/modules/networkgraph";
import Exporting from "highcharts/modules/exporting";
import { Input, Icon, Select, Switch, message } from "antd";
import {
  columnsData,
  storageFn,
  storageDel,
  colorPrefix,
  fontSizeArr
} from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponent from "../common/plotCommon/UploadfileComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import { TagSet, ThemeSet } from "../common/plotCommon/SetComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import api from "../../fetch/fetch";
import $ from "jquery";
import "../../style/networkplot";

const { Option } = Select;
Exporting(Highcharts);
Oldie(Highcharts);
Networkgraph(Highcharts);

export default class Networkplot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      downloadUrl: "",
      previewBool: false,
      cloudFile: false,
      plotTitle: "网络图", //图形title
      tab: -1, //图表切换0：图表数据，1：图表调整
      fileState: 0, //上传文件类型状态1：本地，2：云端，3：示例
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      select: false, //上传文件下拉true：显示，false：隐藏
      themeState: false, //主标题设置
      tagState: false, //X轴设置
      uploadState: false, //文件上传成功true，失败false
      error: "", //文件上传错误
      max_key: "", //最大值
      columns: [], //表格头部
      data: [], //表格内容
      series: [], //
      otherSeries: [], //
      plot_file_path: "", //文件路径
      submitTxt: "提交绘图",
      maintitle: "", //主标题
      maintitle_font: "Arial", //主标题字体;默认arial
      maintitle_fontsize: "14", //主标题字体大小;默认12
      maintitle_color: "#666666", //主标题颜色支持hex、rgba
      maintitle_colorrgb: "RGB(102, 102, 102)",
      show_class_set: false, //显示类别标签
      class_font: "Arial", //类别字体;默认
      class_fontsize: "12", //类别字号;默认12
      class_fontcolor: "#666666", //类别字体颜色
      class_fontcolorrgb: "RGB(102, 102, 102)",
      project_id: "", //项目ID
      // maintitleFont: [
      //   "Arial",
      //   "Arial Black",
      //   "Courier",
      //   "Cursive",
      //   "Fantasy",
      //   "Monospace",
      //   "Sans-serif",
      //   "Serif",
      //   "SimSun",
      //   "SimHei",
      //   "Times New Roman",
      //   "Verdana"
      // ], //主标题字体;默认arial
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
      ],
      maintitleFontsize: ["12", "13", "14", "15", "16"], //主标题字体大小;默认14
      isFontweight: false
    };

    // 防止组件未挂载完就触发setState
    this.ready = true;
    this.documentReady = false;
    this.timer = null; //定时器
    this.chartInstance = null; //绘图实例
    this.project_state = "successed"; //绘图成功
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
          ...plot.other,
          show_class_set: JSON.parse(plot.submit.show_class_set)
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
    clearTimeout(this.timer);
  }

  // 绘图方法
  highchartsFn = () => {
    Highcharts.error = function(code) {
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
    var dafaultMenuItem = Highcharts.getOptions().exporting.buttons
      .contextButton.menuItems;
    Highcharts.addEvent(
      Highcharts.seriesTypes.networkgraph,
      "afterSetOptions",
      e => {
        var colors = Highcharts.getOptions().colors,
          i = 0,
          nodes = {};
        e.options.data.forEach(link => {
          if (link[0] === this.state.max_key) {
            nodes[this.state.max_key] = {
              id: this.state.max_key,
              marker: {
                radius: 20
              }
            };
            nodes[link[1]] = {
              id: link[1],
              marker: {
                radius: 10
              },
              color: colors[i++]
            };
          } else if (nodes[link[0]] && nodes[link[0]].color) {
            nodes[link[1]] = {
              id: link[1],
              color: nodes[link[0]].color
            };
          }
        });
        e.options.nodes = Object.keys(nodes).map(function(id) {
          return nodes[id];
        });
      }
    );

    this.chartInstance = Highcharts.chart("highcharts-network", {
      chart: {
        type: "networkgraph",
        height: "100%"
      },
      credits: {
        enabled: false
      },
      title: {
        text: this.state.maintitle,
        style: {
          color: this.state.maintitle_color,
          fontFamily: this.state.maintitle_font,
          fontSize: this.state.maintitle_fontsize + "px"
        }
      },
      exporting: {
        filename: "network",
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
      plotOptions: {
        networkgraph: {
          keys: ["from", "to"],
          layoutAlgorithm: {
            enableSimulation: true
          },
          dataLabels: {
            enabled: this.state.show_class_set,
            color: this.state.class_fontcolor,
            style: {
              fontFamily: this.state.class_font,
              fontSize: this.state.class_fontsize + "px"
            }
          }
        }
      },
      series: [
        {
          data: this.state.series
        }
      ],
      noData: {
        style: {
          fontWeight: "bold",
          fontSize: "15px",
          color: "#303030"
        }
      }
    });
  };

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect(".theme-color", ".theme-color-colpick");
    // 显示类别设置
    this.colorSelect(".tag-class-color", ".tag-class-color-colpick");
  };
  //每次选择后颜色固定
  fixColor = val => {
    if (val === ".theme-color") {
      return colorPrefix(this.state.maintitle_color);
    } else if (val === ".tag-class-color") {
      return colorPrefix(this.state.class_fontcolor);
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
        } else if (val === ".tag-class-color" && this.state.show_class_set) {
          this.setState(
            {
              class_fontcolor: "#" + hex,
              class_fontcolorgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.chartInstance.update({
                plotOptions: {
                  networkgraph: {
                    dataLabels: {
                      color: this.state.class_fontcolor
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
    handleFetchPostJson(api.network_yun, { yun_data_path: path })
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            let params = type
              ? {
                  tab: 1,
                  project_id: "",
                  submitState: 1,
                  plotTitle: "网络图",
                  series: res.data.plot_data.serials,
                  categories: res.data.plot_data.category
                }
              : {
                  submitState: 0
                };
            type &&
              this.props.location.state &&
              this.props.location.state.params.forEach(item => {
                params[item.en_name] =
                  item.en_name === "show_class_set"
                    ? JSON.parse(item.value)
                    : item.value;
              });
            this.setState(
              {
                ...params,
                data: data.data,
                uploadState: true,
                columns: data.columns,
                max_key: res.data.plot_data.max_key,
                series: res.data.plot_data.out_list,
                otherSeries: res.data.plot_data.out_list,
                plot_file_path: res.data.sample_filepath,
                isFontweight: true,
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
                  this.highchartsFn();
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
    handleFetchGet(api.networkSample)
      .then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            this.setState(
              {
                submitState: 0,
                columns: data.columns,
                data: data.data,
                downloadUrl: res.data.sample_filepath,
                max_key: res.data.plot_data.max_key,
                series: res.data.plot_data.out_list,
                otherSeries: res.data.plot_data.out_list,
                plot_file_path: res.data.sample_filepath,
                isFontweight: index === 3 ? true : false,
                error: ""
              },
              () => {
                if (index !== 3) {
                  this.highchartsFn();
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
    if (!storageFn("token") || !this.chartOpen) return;
    switch (name) {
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
      case "tag":
        if (this.state.tagState) {
          this.setState({
            tagState: false
          });
        } else {
          this.setState({
            tagState: true
          });
        }
        break;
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

  // 显示类别设置
  switchFn = val => {
    this.setState(
      {
        show_class_set: val
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            networkgraph: {
              dataLabels: {
                enabled: val
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  //类别字体
  classFontFn = value => {
    this.setState(
      {
        class_font: value
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            networkgraph: {
              dataLabels: {
                style: {
                  fontFamily: value
                }
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  //类别字号
  classFontsizeFn = value => {
    this.setState(
      {
        class_fontsize: value
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            networkgraph: {
              dataLabels: {
                style: {
                  fontSize: value + "px"
                }
              }
            }
          }
        });
        this.updateFn();
      }
    );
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
      handleFetchPostJson(api.networkLocal, formData)
        .then(res => {
          if (res.data.code === 2000) {
            if (this.ready) {
              var data = columnsData(res.data);
              this.setState(
                {
                  submitState: 0,
                  uploadState: true,
                  data: data.data,
                  error: "文件上传成功",
                  columns: data.columns,
                  max_key: res.data.plot_data.max_key,
                  otherSeries: res.data.plot_data.out_list,
                  plot_file_path: res.data.local_filepath,
                  isFontweight: true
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

  // 花瓣图参数
  paramsFn = () => {
    var params = {
      plot_filepath: this.state.plot_file_path,
      maintitle: this.state.maintitle,
      project_state: this.project_state,
      maintitle_font: this.state.maintitle_font,
      maintitle_fontsize: this.state.maintitle_fontsize,
      maintitle_color: this.state.maintitle_color,
      show_class_set: JSON.stringify(this.state.show_class_set),
      class_font: this.state.class_font,
      class_fontsize: this.state.class_fontsize,
      class_fontcolor: this.state.class_fontcolor
    };
    return params;
  };

  //保存参数
  saveArg = () => {
    var plotparams = {
      submit: this.paramsFn(),
      other: {
        data: this.state.data,
        series: this.state.series,
        columns: this.state.columns,
        max_key: this.state.max_key,
        plotTitle: this.state.plotTitle,
        fileState: this.state.fileState,
        themeState: this.state.themeState,
        tagState: this.state.tagState,
        project_id: this.state.project_id,
        otherSeries: this.state.otherSeries,
        submitState: this.state.submitState,
        maintitle_colorrgb: this.state.maintitle_colorrgb,
        class_fontcolorrgb: this.state.class_fontcolorrgb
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
        series: this.state.otherSeries,
        plotTitle: "网络图",
        submitState: 1,
        project_id: "",
        previewBool: true,
        tab: 1
      },
      () => {
        this.highchartsFn();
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
    handleFetchPostJson(api.network, params)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            project_id: res.data.project_id
          });
          this.saveArg();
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
                handleFetchPostJson(api.networkLocal, formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      if (this.ready) {
                        var data = columnsData(res.data);
                        this.setState(
                          {
                            submitState: 0,
                            uploadState: true,
                            data: data.data,
                            error: "文件上传成功",
                            columns: data.columns,
                            max_key: res.data.plot_data.max_key,
                            otherSeries: res.data.plot_data.out_list,
                            plot_file_path: res.data.local_filepath,
                            isFontweight: true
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
      <div className="plot network-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            {/* <div className="title">{this.state.plotTitle}</div> */}
            <CloudTitleComponent
              title="网络图"
              helpBool={true}
              helpTitle="查看帮助"
            />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                <div id="highcharts-network" className="plot-area"></div>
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
              isElse={true}
              isFontweight={this.state.isFontweight}
            />
            {/*分界线*/}

            <AdjustmentContainer tab={this.state.tab}>
              <ul className="tab-right-ul">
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

                {/* 标签设置 */}
                <TagSet
                  tagState={this.state.tagState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.tagState}>
                  {/* 显示类别设置 */}
                  <div className="third-title">
                    <span>显示类别设置</span>
                    <Switch
                      checked={this.state.show_class_set}
                      onChange={this.switchFn}
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.class_font}
                      disabled={this.state.show_class_set ? false : true}
                      onChange={this.classFontFn}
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
                      value={this.state.class_fontsize}
                      disabled={this.state.show_class_set ? false : true}
                      onChange={this.classFontsizeFn}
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
                          style={{ background: this.state.class_fontcolor }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.class_fontcolorrgb}
                        </div>
                        <div
                          className={`tag-class-color color-template-icon${
                            this.state.show_class_set ? " show" : " hide"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                        <div
                          className={`color-template-icon${
                            this.state.show_class_set ? " hide" : " not-allowed"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize tag-class-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
          </div>
          ``
        </div>
      </div>
    );
  }
}
