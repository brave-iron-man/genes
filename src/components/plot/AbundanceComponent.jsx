import React, { Component } from "react";
import { Input, Select, Checkbox, message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponent from "../common/plotCommon/UploadfileComponent";
import {
  columnsData,
  storageFn,
  storageDel,
  colorPrefix
} from "../../utils/utils";
import {
  colorRgb,
  debounce,
  removeColPickMethod
} from "../../utils/tableMethods";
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
  handleFetchPostJson,
  GETSERIALIZE,
  handleFetchGet
} from "../../request/request";
import api from "../../fetch/fetch";
import $ from "jquery";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import "../../style/barplot";

Exporting(Highcharts);

const { Option } = Select;
const maintitleFont = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "微软雅黑", value: "Microsoft Yahei" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];
const maintitleFontsize = ["12", "13", "14", "15", "16"];
let timer = null; //定时器

class AbundanceComponent extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      previewBool: false,
      project_id: "",
      plotTitle: "丰度等级曲线示例",
      tab: -1,
      plot_file_path: "",
      select: false,
      error: "",
      cloudFile: false,
      fileState: 0,
      submitState: 0,
      uploadState: false,
      columns: [],
      dataSource: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      abundanceData: [],
      chartParam: {
        color: "Accent",
        style: "1"
      },
      themeParam: {
        maintitle: "",
        maintitle_font: "Arial",
        maintitle_fontsize: "14",
        maintitle_color: "#000000"
      },
      xaxisParam: {
        x_axis_title: "",
        x_axis_font: "Arial",
        x_axis_fontsize: "12",
        x_axis_color: "#000000"
      },
      yaxisParam: {
        y_axis_title: "",
        y_axis_font: "Arial",
        y_axis_fontsize: "12",
        y_axis_color: "#000000"
      }
    };
    this.Highcharts = null;
    this.documentReady = false;
    this.chartOpen = false;
    this.ready = true;
  }

  componentDidMount() {
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });

    if (storageFn("AbundancePlot")) {
      var plot = JSON.parse(storageFn("AbundancePlot"));
      this.chartOpen = plot.noState.chartOpen;
      this.setState(
        {
          ...plot.submit,
          ...plot.other
        },
        () => {
          this.drawChartMethod();
        }
      );
    } else {
      if (this.props.location.state) {
        this.barPlotYun(this.props.location.state.path, true);
      } else {
        this.sampleFn();
      }
    }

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
    removeColPickMethod();
    storageDel("tab");
    storageDel("AbundancePlot");
    clearTimeout(timer);
    this.documentReady = false;
  }

  sampleFn = index => {
    GETSERIALIZE("plot/iabun_sample/").then(res => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        this.setState({
          dataSource: data.data,
          columns: data.columns,
          plot_file_path: res.data.sample_filepath,
          submitState: 0,
          error: "",
          downloadUrl: res.data.sample_filepath,
          abundanceData: res.data.plot_data
        });
        if (index === 3) {
          this.setState({
            isFontweight: true
          });
        } else {
          this.setState({
            isFontweight: false
          });
          this.drawChartMethod();
        }
      } else {
        this.setState({
          downloadUrl: "",
          error: (res && res.data && res.data.message) || "示例文件出错啦"
        });
      }
    });
  };

  showUpload = () => {
    const select = this.state.select;
    this.setState({
      select: select ? false : true,
      error: ""
    });
  };

  fileChange = file => {
    if (file.file.status === "done") {
      const formData = new FormData();
      formData.append("localfile", file.file.originFileObj);
      handleFetchPostJson("plot/iabun_local/", formData).then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            this.setState(
              {
                submitState: 0,
                dataSource: data.data,
                uploadState: true,
                columns: data.columns,
                plot_file_path: res.data.local_filepath,
                isFontweight: true,
                abundanceData: res.data.plot_data,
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
      });
    } else if (file.file.status === "error") {
      this.setState({
        error: "文件上传失败"
      });
    }
  };

  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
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

  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  diagramFn = name => {
    if (!storageFn("token") || !this.chartOpen) return;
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
      case "xaxis":
        this.setState(() => ({
          xaxisState: this.state.xaxisState ? false : true
        }));
        break;
      case "yaxis":
        this.setState(() => ({
          yaxisState: this.state.yaxisState ? false : true
        }));
        break;
    }
  };

  formValueChange = (value, name, param) => {
    const chartParam = this.state.chartParam,
      themeParam = this.state.themeParam,
      xaxisParam = this.state.xaxisParam,
      yaxisParam = this.state.yaxisParam;

    if (param === "chartParam") {
      chartParam[name] = value;
    } else if (param === "themeParam") {
      themeParam[name] = value;
      this.updateThemeMethod(themeParam);
    } else if (param === "xaxisParam") {
      xaxisParam[name] = value;
      this.updateXaxisMethod(xaxisParam);
    } else {
      yaxisParam[name] = value;
      this.updateYaxisMethod(yaxisParam);
    }
    this.setState(
      {
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam
      },
      () => {
        this.updateFn(false);
      }
    );
  };

  updateThemeMethod = themeParam => {
    this.Highcharts.title.update({
      text: themeParam.maintitle,
      style: {
        color: themeParam.maintitle_color,
        fontSize: themeParam.maintitle_fontsize,
        fontFamily: themeParam.maintitle_font
      }
    });
  };

  updateXaxisMethod = xaxisParam => {
    this.Highcharts.xAxis[0].setTitle({
      text: xaxisParam.x_axis_title,
      style: {
        color: xaxisParam.x_axis_color,
        fontSize: xaxisParam.x_axis_fontsize,
        fontFamily: xaxisParam.x_axis_font
      }
    });
  };

  updateYaxisMethod = yaxisParam => {
    this.Highcharts.yAxis[0].setTitle({
      text: yaxisParam.y_axis_title,
      style: {
        color: yaxisParam.y_axis_color,
        fontSize: yaxisParam.y_axis_fontsize,
        fontFamily: yaxisParam.y_axis_font
      }
    });
  };

  plotStyleFn = e => {
    const chartParam = this.state.chartParam;
    chartParam["style"] = e.target.checked ? "1" : "0";
    this.setState({
      chartParam: chartParam
    });
    const obj = {
      gridLineWidth: e.target.checked ? 2 : 0
    };
    this.Highcharts.yAxis[0].update(obj);
    this.Highcharts.xAxis[0].update(obj);
    this.updateFn(false);
  };

  colorSelectWrap = () => {
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
  };

  fixColor = val => {
    if (val === ".theme-color") {
      return colorPrefix(this.state.themeParam.maintitle_color);
    } else if (val === ".xaxis-color") {
      return colorPrefix(this.state.xaxisParam.x_axis_color);
    } else {
      return colorPrefix(this.state.yaxisParam.y_axis_color);
    }
  };

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        if (val === ".theme-color") {
          const themeParam = this.state.themeParam;
          themeParam.maintitle_color = "#" + hex;
          this.setState({
            themeParam: themeParam
          });
          this.updateThemeMethod(themeParam);
        } else if (val === ".xaxis-color") {
          const xaxisParam = this.state.xaxisParam;
          xaxisParam.x_axis_color = "#" + hex;
          this.setState({
            xaxisParam: xaxisParam
          });
          this.updateXaxisMethod(xaxisParam);
        } else {
          const yaxisParam = this.state.yaxisParam;
          yaxisParam.y_axis_color = "#" + hex;
          this.setState({
            yaxisParam: yaxisParam
          });
          this.updateYaxisMethod(yaxisParam);
        }
        this.updateFn(false);
        $(el).colpickHide();
      }
    });
  };

  drawChartMethod = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      abundanceData
    } = this.state;
    Highcharts.setOptions({
      lang: {
        viewFullscreen: "全屏显示",
        downloadJPEG: "下载 JPEG 图片",
        downloadPDF: "下载 PDF 文件",
        downloadPNG: "下载 PNG 图片",
        downloadSVG: "下载 SVG 文件",
        printChart: "打印图表"
      }
    });

    const dafaultMenuItem = Highcharts.getOptions().exporting.buttons
      .contextButton.menuItems;

    this.Highcharts = Highcharts.chart("highcharts-box", {
      chart: {
        plotBorderColor: "#828282",
        plotBorderWidth: 1
      },
      title: {
        text: themeParam.maintitle,
        style: {
          color: themeParam.maintitle_color,
          fontSize: themeParam.maintitle_fontsize,
          fontFamily: themeParam.maintitle_font
        }
      },
      xAxis: {
        lineColor: "#828282",
        lineWidth: 1,
        title: {
          text: xaxisParam.x_axis_title,
          style: {
            color: xaxisParam.x_axis_color,
            fontSize: xaxisParam.x_axis_fontsize,
            fontFamily: xaxisParam.x_axis_font
          }
        },
        max: abundanceData[0].data.length + abundanceData[0].data.length / 10,
        min: -10,
        gridLineWidth: chartParam.style === "1" ? 2 : 0
      },
      yAxis: {
        title: {
          text: yaxisParam.y_axis_title,
          style: {
            color: yaxisParam.y_axis_color,
            fontSize: yaxisParam.y_axis_fontsize,
            fontFamily: yaxisParam.y_axis_font
          }
        },
        gridLineWidth: chartParam.style === "1" ? 2 : 0,
        tickAmount: 5,
        max: 15,
        min: 0
      },
      legend: {
        layout: "vertical",
        align: "right",
        verticalAlign: "middle"
      },
      plotOptions: {
        series: {
          marker: {
            enabled: false,
            states: {
              hover: {
                enabled: false
              }
            }
          }
        }
      },
      series: abundanceData,
      tooltip: {
        enabled: false
      },
      credits: {
        enabled: false
      },
      exporting: {
        filename: "abundancePlot",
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
      }
    });
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    } else if (this.state.submitState) {
      return false;
    }
    this.setState(
      {
        previewBool: true
      },
      () => {
        this.updateFn(true);
      }
    );
  };

  updateFn = debounce(isRender => {
    let params;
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
        project_id: this.props.location.state.project_id
        // plot_filepath: this.props.location.state.path
      });
    } else {
      params = this.paramsFn();
    }
    handleFetchPostJson("plot/iabun/", params).then(res => {
      if (res.data.code === 2000) {
        this.state.project_id = res.data.project_id;
        this.chartOpen = true;
        this.setState(
          {
            plotTitle: "丰度等级曲线",
            submitState: 1,
            tab: 1
          },
          () => {
            this.saveArg();
            if (isRender) {
              this.drawChartMethod();
            }
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  }, 800);

  paramsFn = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      plot_file_path
    } = this.state;
    const params = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam
    );
    params["style"] = params.style;
    params["plot_filepath"] = plot_file_path;
    params["project_state"] = "successed";
    return params;
  };

  saveArg = () => {
    var plotparams = {
      submit: {
        chartParam: this.state.chartParam,
        themeParam: this.state.themeParam,
        xaxisParam: this.state.xaxisParam,
        yaxisParam: this.state.yaxisParam
      },
      other: {
        dataSource: this.state.dataSource,
        columns: this.state.columns,
        abundanceData: this.state.abundanceData,
        plotTitle: this.state.plotTitle,
        fileState: this.state.fileState,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        xaxisState: this.state.xaxisState,
        yaxisState: this.state.yaxisState,
        submitState: this.state.submitState,
        project_id: this.state.project_id
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("AbundancePlot", JSON.stringify(plotparams));
  };

  barPlotYun = (path, type) => {
    handleFetchPostJson("plot/iabun_yun/", { yun_data_path: path }).then(
      res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            let params = type
              ? {
                  tab: 1,
                  project_id: "",
                  submitState: 1,
                  plotTitle: "丰度等级曲线",
                  abundanceData: res.data.plot_data
                }
              : {
                  submitState: 0
                };
            let param = {
              chartParam: this.state.chartParam,
              themeParam: this.state.themeParam,
              xaxisParam: this.state.xaxisParam,
              yaxisParam: this.state.yaxisParam
            };
            type &&
              this.props.location.state &&
              this.props.location.state.params.forEach(item => {
                if (item.en_name == "color" || item.en_name == "style") {
                  param["chartParam"][item.en_name] = item.value;
                }
                if (
                  item.en_name == "maintitle" ||
                  item.en_name.split("_")[0] == "maintitle"
                ) {
                  param["themeParam"][item.en_name] = item.value;
                }
                if (item.en_name.split("_")[0] == "x") {
                  param["xaxisParam"][item.en_name] = item.value;
                }
                if (item.en_name.split("_")[0] == "y") {
                  param["yaxisParam"][item.en_name] = item.value;
                }
              });
            this.setState(
              {
                ...param,
                ...params,
                dataSource: data.data,
                uploadState: true,
                columns: data.columns,
                plot_file_path: res.data.yun_data_path,
                isFontweight: true,
                abundanceData: res.data.plot_data,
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
                  this.drawChartMethod();
                  this.updateFn(true);
                }
              }
            );
          }
        } else {
          this.setState({
            error: res.data.message
          });
        }
      }
    );
  };

  render() {
    this.documentReady = true;
    const {
      tab,
      plot_file_path,
      select,
      error,
      fileState,
      uploadState,
      columns,
      dataSource,
      submitState,
      submitTxt,
      isFontweight,
      graphState,
      plotTitle,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam
    } = this.state;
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
                handleFetchPostJson("plot/iabun_local/", formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      if (this.ready) {
                        var data = columnsData(res.data);
                        this.setState(
                          {
                            submitState: 0,
                            dataSource: data.data,
                            uploadState: true,
                            columns: data.columns,
                            plot_file_path: res.data.local_filepath,
                            isFontweight: true,
                            abundanceData: res.data.plot_data,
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
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <div className="title">{plotTitle}</div>
            <div className="plot-content-img-box">
              <div className="plot-content-img-download">
                <div id="highcharts-box" className="plot-area"></div>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponent
              tab={tab}
              downloadUrl={this.state.downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              uploadProps={uploadProps}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isElse={true}
              isFontweight={isFontweight}
            />

            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1">图表颜色</div>
                    <Select
                      defaultValue={"暂无颜色"}
                      className="chart-color-select"
                    >
                      <Option key="0" value="0">
                        暂无颜色
                      </Option>
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1">图表样式</div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.style === "1" ? true : false}
                        onChange={this.plotStyleFn}
                      >
                        <span className="check-val">添加网格线</span>
                      </Checkbox>
                    </div>
                  </div>
                </ItemListContainer>

                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={themeParam.maintitle}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "maintitle",
                          "themeParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={themeParam.maintitle_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "maintitle_font",
                          "themeParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={themeParam.maintitle_fontsize}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "maintitle_fontsize",
                          "themeParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: themeParam.maintitle_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(themeParam.maintitle_color)}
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

                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={xaxisParam.x_axis_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "x_axis_title",
                          "xaxisParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={xaxisParam.x_axis_font}
                      onChange={value =>
                        this.formValueChange(value, "x_axis_font", "xaxisParam")
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={xaxisParam.x_axis_fontsize}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_axis_fontsize",
                          "xaxisParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: xaxisParam.x_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_axis_color)}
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

                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={yaxisParam.y_axis_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "y_axis_title",
                          "yaxisParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={yaxisParam.y_axis_font}
                      onChange={value =>
                        this.formValueChange(value, "y_axis_font", "yaxisParam")
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={yaxisParam.y_axis_fontsize}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_axis_fontsize",
                          "yaxisParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: yaxisParam.y_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_axis_color)}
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

export default AbundanceComponent;
