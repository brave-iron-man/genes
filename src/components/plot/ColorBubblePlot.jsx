import React, { Component } from "react";
import Highcharts from "highcharts";
import highchartsMore from "highcharts/highcharts-more";
import * as Heatmap from "highcharts/modules/heatmap";
import { message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import {
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  getItem,
  setItem,
  removeItem
} from "../../utils/tableMethods";
import {
  TextStyleComponent,
  TagStyleComponent,
  ChartSliderInputPlot,
  ColorColpickComponent,
  ChartCheckComponent,
  getTokenFn,
  downloadArr
} from "../common/analysisCommon/FormComponent";
import {
  AdjustmentListContainer,
  CommonSetList
} from "../common/plotCommon/AdjustmentContainer";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import $ from "jquery";
highchartsMore(Highcharts);
Heatmap(Highcharts);

(function (H) {
  var bubbleProto = H.seriesTypes.bubble.prototype;
  bubbleProto.axisTypes = ["xAxis", "yAxis", "colorAxis"];
  bubbleProto.optionalAxis = "colorAxis";
  bubbleProto.colorKey = "colorValue";
  bubbleProto.pointArrayMap = ["y", "z", "colorValue"];
  bubbleProto.parallelArrays = ["x", "y", "z", "colorValue"];
  H.wrap(bubbleProto, "translate", function (proceed) {
    proceed.apply(this, Array.prototype.slice.call(arguments, 1));
    H.seriesTypes.heatmap.prototype.translateColors.call(this);
  });
})(Highcharts);

class ColorBubblePlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      project_id: "",
      tab: 0,
      plot_file_path: "",
      select: false,
      error: "",
      cloudFile: false,
      fileState: 0,
      submitState: 0,
      uploadState: false,
      columns: [],
      data: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      chartState: false,
      themeState: false,
      xaxisState: false,
      yaxisState: false,
      chartParam: {
        maxColor: "#196127",
        minColor: "#c6e48b",
        grid: true,
        opacity: 1
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 14,
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 14,
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 14,
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 14,
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 14,
        y_text_color: "#000000"
      },
      width: 0,
      height: 0,
      plot_data: {},
      chartOpen: true
    };
    this.timeOut = null;
    this.Highcharts = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("ColorBubblePlot")) {
      this.setState(
        {
          ...getItem("ColorBubblePlot")
        },
        () => {
          this.resizeChange();
        }
      );
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
  }

  previewData = project_id => {
    let { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam
    };

    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          param_data = res.data.param_data,
          plot_data = res.data.plot_data.plot_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
          }
          if (themeParam.hasOwnProperty(key)) {
            param.themeParam[key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param.xaxisParam[key] = value;
          }
          if (yaxisParam.hasOwnProperty(key)) {
            param.yaxisParam[key] = value;
          }
        }
        let data = dataReorganization(data_file.show_data);
        this.setState(
          {
            ...param,
            submitState: 1,
            project_id: project_id,
            plot_file_path: data_file.path,
            data: data.data,
            columns: data.columns,
            tab: 1,
            chartOpen: true,
            plot_data: plot_data,
            isFontweight: true
          },
          () => {
            this.resizeChange();
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = () => {
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth,
            height: clientHeight
          },
          () => {
            this.createColorBubblePlot();
          }
        );
      }
    }
  };

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false,
          submitState: 0,
          plot_file_path: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path);
        }
      );
    }
  }

  getCloudData = path => {
    getShowTableResponse(path).then(res => {
      let obj = getShowTable(res);
      this.setState(
        {
          ...obj
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              uploadState: false,
              error: ""
            });
          }, 3000);
        }
      );
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("ColorBubblePlot");
    clearTimeout(this.timeOut);
  }

  createColorBubblePlot = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      plot_data
    } = this.state;
    this.Highcharts = Highcharts.chart("container", {
      chart: {
        type: "bubble",
        plotBorderWidth: 1,
        zoomType: "xy"
      },
      title: {
        text: themeParam.main_title,
        style: {
          color: themeParam.main_title_color,
          fontSize: themeParam.main_title_size,
          fontFamily: themeParam.main_title_font
        }
      },
      credits: {
        enabled: false
      },
      exporting: {
        enabled: false
      },
      colorAxis: {
        minColor: chartParam.minColor,
        maxColor: chartParam.maxColor,
        min: 0,
        max: 10
      },
      plotOptions: {
        bubble: {
          opacity: chartParam.opacity
        }
      },
      xAxis: {
        gridLineWidth: chartParam.grid ? 1 : 0,
        gridLineDashStyle: "longdash",
        title: {
          text: xaxisParam.x_title,
          style: {
            color: xaxisParam.x_title_color,
            fontSize: xaxisParam.x_title_size,
            fontFamily: xaxisParam.x_title_font
          }
        },
        labels: {
          style: {
            color: xaxisParam.x_text_color,
            fontSize: xaxisParam.x_text_size,
            fontFamily: xaxisParam.x_text_font
          }
        }
      },
      yAxis: {
        gridLineWidth: chartParam.grid ? 1 : 0,
        gridLineDashStyle: "longdash",
        startOnTick: false,
        endOnTick: false,
        title: {
          text: yaxisParam.y_title,
          style: {
            color: yaxisParam.y_title_color,
            fontSize: yaxisParam.y_title_size,
            fontFamily: yaxisParam.y_title_font
          }
        },
        labels: {
          style: {
            color: yaxisParam.y_text_color,
            fontSize: yaxisParam.y_text_size,
            fontFamily: yaxisParam.y_text_font
          }
        }
      },
      legend: {
        align: "right",
        verticalAlign: "top",
        y: 100,
        layout: "vertical"
      },
      series: [
        {
          name: "group1",
          data: [
            [9, 81, 63, 3],
            [98, 5, 89, 4],
            [51, 50, 73, 2],
            [41, 22, 14, 1],
            [58, 24, 20, 5],
            [78, 137, 4, 1],
            [55, 56, 53, 1],
            [18, 45, 70, 3],
            [42, 44, 28, 5],
            [3, 52, 59, 6],
            [31, 18, 97, 1],
            [79, 91, 63, 3],
            [93, 23, 23, 2],
            [44, 83, 22, 2]
          ]
        },
        {
          marker: {
            symbol: "triangle"
          },
          name: "group2",
          data: [
            [42, 38, 20, 1],
            [6, 18, 1, 6],
            [1, 93, 55, 2],
            [57, 2, 90, 3],
            [80, 76, 22, 2],
            [11, 74, 96, 1],
            [88, 56, 10, 5],
            [30, 47, 49, 7],
            [57, 62, 98, 2],
            [4, 16, 16, 9],
            [46, 10, 11, 3],
            [22, 87, 89, 2],
            [57, 91, 82, 1],
            [45, 15, 98, 5]
          ]
        }
      ]
    });
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  fileTab = index => {
    if (!getTokenFn() && index !== 3) {
      return false;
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

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  diagramFn = name => {
    if (!getTokenFn() || !this.state.chartOpen) return;
    this.colorSelectWrap();
    this.setState({
      [name]: !this.state[name]
    });
  };

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.updateMethod(param, name);
    this.forceUpdate();
    this.updateFn();
  };

  updateMethod = (param, name) => {
    const { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
    if (param == "chartParam") {
      if (name == "grid") {
        this.Highcharts.update({
          xAxis: {
            gridLineWidth: chartParam.grid ? 1 : 0
          },
          yAxis: {
            gridLineWidth: chartParam.grid ? 1 : 0
          }
        });
      } else if (name == "opacity") {
        this.Highcharts.update({
          plotOptions: {
            bubble: {
              opacity: chartParam.opacity
            }
          }
        });
      } else {
        this.Highcharts.update({
          colorAxis: {
            minColor: chartParam.minColor,
            maxColor: chartParam.maxColor
          }
        });
      }
    } else if (param == "xaxisParam") {
      this.Highcharts.update({
        xAxis: {
          title: {
            text: xaxisParam.x_title,
            style: {
              color: xaxisParam.x_title_color,
              fontSize: xaxisParam.x_title_size,
              fontFamily: xaxisParam.x_title_font
            }
          },
          labels: {
            style: {
              color: xaxisParam.x_text_color,
              fontSize: xaxisParam.x_text_size,
              fontFamily: xaxisParam.x_text_font
            }
          }
        }
      });
    } else if (param == "yaxisParam") {
      this.Highcharts.update({
        yAxis: {
          title: {
            text: yaxisParam.y_title,
            style: {
              color: yaxisParam.y_title_color,
              fontSize: yaxisParam.y_title_size,
              fontFamily: yaxisParam.y_title_font
            }
          },
          labels: {
            style: {
              color: yaxisParam.y_text_color,
              fontSize: yaxisParam.y_text_size,
              fontFamily: yaxisParam.y_text_font
            }
          }
        }
      });
    } else {
      this.Highcharts.update({
        title: {
          text: themeParam.main_title,
          style: {
            color: themeParam.main_title_color,
            fontSize: themeParam.main_title_size,
            fontFamily: themeParam.main_title_font
          }
        }
      });
    }
  };

  colorSelectWrap = () => {
    const { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
    this.colorSelect(
      chartParam,
      "minColor",
      ".chartParam-chart-min-color",
      "chartParam"
    );
    this.colorSelect(
      chartParam,
      "maxColor",
      ".chartParam-chart-max-color",
      "chartParam"
    );
    this.colorSelect(
      themeParam,
      "main_title_color",
      ".main-title-color",
      "themeParam"
    );
    this.colorSelect(
      xaxisParam,
      "x_title_color",
      ".xaxis-title-color",
      "xaxisParam"
    );
    this.colorSelect(
      xaxisParam,
      "x_text_color",
      ".xaxis-text-color",
      "xaxisParam"
    );
    this.colorSelect(
      yaxisParam,
      "y_text_color",
      ".yaxis-text-color",
      "yaxisParam"
    );
    this.colorSelect(
      yaxisParam,
      "y_title_color",
      ".yaxis-title-color",
      "yaxisParam"
    );
  };

  colorSelect = (param, key, val, param_name) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.updateMethod(param_name, key);
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  submitImg = () => {
    if (!getTokenFn()) {
      this.props.args.showPopup(1);
      return false;
    }
    if (this.state.submitState !== 0) {
      return false;
    }
    this.setState({
      submitState: 2,
      submitTxt: "绘图中..."
    });

    handleFetchPostJson("/plottool/common_plot/", this.paramsFn(true)).then(
      res => {
        if (res.data.code === 2000) {
          this.setState(
            {
              submitState: 1,
              submitTxt: "提交绘图",
              tab: 1,
              chartOpen: true,
              project_id: res.data.project_id,
              plot_data: res.data.plot_data.plot_data
            },
            () => {
              this.saveArg();
              this.resizeChange();
            }
          );
        } else {
          this.setState({
            submitState: 0,
            submitTxt: "提交绘图"
          });
          message.error(res.data.message);
        }
      }
    );
  };

  updateFn = debounceOther(() => {
    // handleFetchPut("/plottool/common_plot/", this.paramsFn(false)).then(res => {
    //   if (res.data.code === 2000) {
    //     this.setState(
    //       {
    //         project_id: res.data.project_id,
    //         submitState: 1,
    //         tab: 1
    //       },
    //       () => {
    //         this.saveArg();
    //       }
    //     );
    //   } else {
    //     message.error(res.data.message);
    //   }
    // });
  });

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=InteRadar").then(res => {
      if (res.data.code === 2000) {
        const plot_data = res.data.json.plot_data;
        const data = res.data.data;
        const dataSource = dataReorganization(
          data.show_data.length > 51
            ? data.show_data.slice(0, 51)
            : data.show_data
        );
        this.setState(
          {
            plot_file_path: data.data_path,
            downloadUrl: data.data_path,
            isFontweight: isFontweight,
            columns: dataSource.columns,
            data: dataSource.data,
            error: "",
            submitState: 0,
            plot_data: plot_data
          },
          () => {
            this.resizeChange();
          }
        );
      } else {
        this.setState({
          downloadUrl: "",
          error: (res && res.data && res.data.message) || "示例文件出错啦"
        });
      }
    });
  };

  paramsFn = submit => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      plot_file_path,
      project_id
    } = this.state;
    const params = {};
    params.plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam
    );
    if (submit) {
      params.data_file = plot_file_path;
      params.plot_name = "ColorBubblePlot";
    } else {
      params.project_id = project_id;
    }
    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      themeParam: stateValue.themeParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_data: stateValue.plot_data,
      plot_file_path: stateValue.plot_file_path,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab
    };
    setItem("ColorBubblePlot", plotparams);
  };

  downloadButton = value => {
    const svg = document.querySelector(".highcharts-root");
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "色轴气泡图",
      type: value,
      size: [width, height]
    })
      .then(res => {
        if (res.data.errMsg === "ok") {
          window.location.href = res.data.file_url;
        } else {
          message.error("下载失败！");
        }
      })
      .catch(() => {
        message.error("下载失败！");
      });
  };

  callBackFile = (obj, success) => {
    if (success) {
      const dataSource = dataReorganization(
        obj.show_data.length > 51 ? obj.show_data.slice(0, 51) : obj.show_data
      );
      this.setState(
        {
          submitState: 0,
          data: dataSource.data,
          uploadState: true,
          columns: dataSource.columns,
          plot_file_path: obj.file_save_path,
          isFontweight: true,
          error: "文件上传成功"
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              error: "",
              uploadState: false
            });
          }, 3000);
        }
      );
    } else {
      this.setState({
        error: obj.error
      });
    }
  };

  render() {
    const {
      tab,
      plot_file_path,
      select,
      error,
      fileState,
      uploadState,
      columns,
      data,
      submitState,
      submitTxt,
      isFontweight,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      chartOpen,
      chartState,
      themeState,
      xaxisState,
      yaxisState,
      downloadUrl,
      width,
      height
    } = this.state;

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="色轴气泡图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <div className="plot-content-img-box" id="plot-content-img-box">
              <div
                id="container"
                style={{
                  width: width,
                  height: height,
                  paddingTop: "20px"
                }}
              ></div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponentOther
              tab={tab}
              downloadUrl={downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              callBackFile={this.callBackFile}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={data}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
            />

            <AdjustmentListContainer tab={tab}>
              <CommonSetList
                {...{
                  commonState: chartState,
                  diagramFn: () => {
                    this.diagramFn("chartState");
                  },
                  chartOpen: chartOpen,
                  name: "图表设置"
                }}
              >
                <ColorColpickComponent
                  {...{
                    classType: "chartParam-chart-min-color",
                    colpick_color: chartParam.minColor,
                    title: "最小值"
                  }}
                />
                <ColorColpickComponent
                  {...{
                    classType: "chartParam-chart-max-color",
                    colpick_color: chartParam.maxColor,
                    title: "最大值"
                  }}
                />
                <ChartCheckComponent
                  {...{
                    param_name: "chartParam",
                    name: "grid",
                    param: chartParam,
                    element_name: "图表样式",
                    check_name: "网格线",
                    formValueChange: this.formValueChange
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "opacity",
                    element_name: "透明度",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 1,
                    step: 0.1
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: themeState,
                  diagramFn: () => {
                    this.diagramFn("themeState");
                  },
                  chartOpen: chartOpen,
                  name: "主标题设置"
                }}
              >
                <TextStyleComponent
                  {...{
                    param: themeParam,
                    param_name: "themeParam",
                    title: "main_title",
                    title_font: "main_title_font",
                    title_size: "main_title_size",
                    formValueChange: this.formValueChange,
                    classType: "main-title-color",
                    color_key: "main_title_color"
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: xaxisState,
                  diagramFn: () => {
                    this.diagramFn("xaxisState");
                  },
                  chartOpen: chartOpen,
                  name: "X轴设置"
                }}
              >
                <TextStyleComponent
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    title: "x_title",
                    title_font: "x_title_font",
                    title_size: "x_title_size",
                    formValueChange: this.formValueChange,
                    classType: "xaxis-title-color",
                    color_key: "x_title_color"
                  }}
                />
                <TagStyleComponent
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    text_font: "x_text_font",
                    text_size: "x_text_size",
                    formValueChange: this.formValueChange,
                    classType: "xaxis-text-color",
                    color_key: "x_text_color",
                    isTag: true
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: yaxisState,
                  diagramFn: () => {
                    this.diagramFn("yaxisState");
                  },
                  chartOpen: chartOpen,
                  name: "Y轴设置"
                }}
              >
                <TextStyleComponent
                  {...{
                    param: yaxisParam,
                    param_name: "yaxisParam",
                    title: "y_title",
                    title_font: "y_title_font",
                    title_size: "y_title_size",
                    formValueChange: this.formValueChange,
                    classType: "yaxis-title-color",
                    color_key: "y_title_color"
                  }}
                />
                <TagStyleComponent
                  {...{
                    param: yaxisParam,
                    param_name: "yaxisParam",
                    text_font: "y_text_font",
                    text_size: "y_text_size",
                    formValueChange: this.formValueChange,
                    classType: "yaxis-text-color",
                    color_key: "y_text_color",
                    isTag: true
                  }}
                />
              </CommonSetList>
            </AdjustmentListContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default ColorBubblePlot;
