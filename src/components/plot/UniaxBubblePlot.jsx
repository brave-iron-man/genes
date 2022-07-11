import React, { Component } from "react";
import * as echarts from "echarts";
import { message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import {
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem
} from "../../utils/tableMethods";
import {
  ColorColpickComponent,
  TextStyleComponent,
  TagStyleComponent,
  ChartSelectPlot,
  ChartSelectPlotType,
  downloadArr,
  ChartSliderInputPlot,
  ChartCheckComponent,
  getTokenFn
} from "../common/analysisCommon/FormComponent";
import {
  AdjustmentListContainer,
  CommonSetList
} from "../common/plotCommon/AdjustmentContainer";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";

const imageTypeArr = [
  {
    icon: "icon-g_ripple",
    selectIcon: "icon-ripple",
    name: "波纹散点",
    value: true
  },
  {
    icon: "icon-g_little_bit",
    selectIcon: "icon-little_bit",
    name: "普通散点",
    value: false
  }
];

class UniaxBubblePlot extends Component {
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
      tagState: false,
      chartParam: {
        color: "#e63212",
        opacity: 0.6,
        effect: true,
        size: 10,
        grid: false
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
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_size: 12,
        x_text_font: "Arial",
        x_text_color: "#000000",
        x_text_rotate: 0
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_size: 12,
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      width: 0,
      height: 0,
      plot_data: [],
      chartOpen: false
    };
    this.timeOut = null;
    this.myChart = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("UniaxBubblePlot")) {
      this.setState(
        {
          ...getItem("UniaxBubblePlot")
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
    handleFetchGet(`${cloudApi.UniaxBubblePlot}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          plot_data = res.data.plot_data.plot_data,
          param_data = res.data.param_data;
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
            isFontweight: true,
            plot_data: plot_data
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
            height: clientHeight * 0.95
          },
          () => {
            this.createChart();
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
    removeItem("UniaxBubblePlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet(cloudApi.UniaxBubblePlot).then(res => {
      if (res.data.code === 2000) {
        const data = res.data.data;
        const dataSource = dataReorganization(
          data.show_data.length > 51
            ? data.show_data.slice(0, 51)
            : data.show_data
        );
        const plot_data = res.data.json.plot_data;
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
            this.resizeChange("color_name");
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
    this.forceUpdate();
    this.updateMethod(param);
    this.updateFn();
  };

  updateMethod = param => {
    const { themeParam, xaxisParam, yaxisParam } = this.state;
    if (param == "chartParam") {
      this.resizeChange();
    } else if (param == "themeParam") {
      this.myChart.setOption({
        title: {
          text: themeParam.main_title,
          textStyle: {
            color: themeParam.main_title_color,
            fontFamily: themeParam.main_title_font,
            fontSize: themeParam.main_title_size
          }
        }
      });
    } else if (param == "xaxisParam") {
      this.myChart.setOption({
        xAxis: {
          axisLabel: {
            color: xaxisParam.x_text_color,
            fontFamily: xaxisParam.x_text_font,
            fontSize: xaxisParam.x_text_size,
            rotate: -xaxisParam.x_text_rotate
          },
          name: xaxisParam.x_title,
          nameTextStyle: {
            color: xaxisParam.x_title_color,
            fontFamily: xaxisParam.x_title_font,
            fontSize: xaxisParam.x_title_size
          }
        }
      });
    } else {
      this.myChart.setOption({
        yAxis: {
          axisLabel: {
            color: yaxisParam.y_text_color,
            fontFamily: yaxisParam.y_text_font,
            fontSize: yaxisParam.y_text_size
          },
          name: yaxisParam.y_title,
          nameTextStyle: {
            color: yaxisParam.y_title_color,
            fontFamily: yaxisParam.y_title_font,
            fontSize: yaxisParam.y_title_size
          }
        }
      });
    }
  };

  colorSelectWrap = () => {
    const { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
    this.colorSelect(
      chartParam,
      "color",
      ".chartParam-chart-color",
      "chartParam"
    );
    this.colorSelect(
      themeParam,
      "main_title_color",
      ".theme-color",
      "themeParam"
    );
    this.colorSelect(xaxisParam, "x_title_color", ".xaxis-color", "xaxisParam");
    this.colorSelect(yaxisParam, "y_title_color", ".yaxis-color", "yaxisParam");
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
  };

  colorSelect = (param, key, val, param_name) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.forceUpdate();
        this.updateFn();
        this.updateMethod(param_name);
        $(val).colpickHide();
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
    let params = {};
    params.plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam
    );
    if (submit) {
      params.data_file = plot_file_path;
    } else {
      params.project_id = project_id;
    }
    return params;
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
    handleFetchPostJson(cloudApi.UniaxBubblePlot, this.paramsFn(true)).then(
      res => {
        if (res.data.code === 2000) {
          const plot_data = res.data.plot_data.plot_data;
          this.setState(
            {
              submitState: 1,
              submitTxt: "提交绘图",
              tab: 1,
              chartOpen: true,
              project_id: res.data.project_id,
              plot_data: plot_data
            },
            () => {
              this.saveArg();
              this.resizeChange("color_name");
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
    handleFetchPut(cloudApi.UniaxBubblePlot, this.paramsFn(false)).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            project_id: res.data.project_id
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  });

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
      plot_file_path: stateValue.plot_file_path,
      plot_data: stateValue.plot_data,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab
    };
    setItem("UniaxBubblePlot", plotparams);
  };

  createChart = () => {
    const { chartParam, themeParam, xaxisParam, yaxisParam, plot_data } =
      this.state;
    let category = [],
      xAxis_arr = [],
      data_value = [],
      size = chartParam.size;
    plot_data.forEach(item => {
      category.push(item.category);
      xAxis_arr.push(item.x);
    });
    let new_category = [...new Set(category)],
      new_xAxis_arr = [...new Set(xAxis_arr)],
      all_value = [];
    plot_data.forEach(item => {
      let arr = [];
      arr[0] = new_category.indexOf(item.category);
      arr[1] = xAxis_arr.indexOf(item.x);
      arr[2] = item.value;
      all_value.push(item.value);
      data_value.push(arr);
    });
    let total = all_value.reduce((prev, next) => {
      return prev + next;
    }, 0);
    let average = total / data_value.length;
    data_value = data_value.map(item => {
      return [item[1], item[0], item[2]];
    });

    const chartDom = document.getElementById("UniaxBubblePlot");
    this.myChart = echarts.init(chartDom, null, { renderer: "svg" });

    let option = {
      title: {
        text: themeParam.main_title,
        left: "center",
        top: "3%",
        textStyle: {
          color: themeParam.main_title_color,
          fontFamily: themeParam.main_title_font,
          fontSize: themeParam.main_title_size
        }
      },
      tooltip: {
        position: "top",
        formatter: params => {
          return `value: ${params.value[2]}`;
        }
      },
      grid: {
        left: 50,
        bottom: 40,
        right: 50,
        containLabel: true
      },
      color: chartParam.color,
      // visualMap: {
      //   min: 50,
      //   max: 510,
      //   inRange: {
      //     color: ["rgba(0, 0, 255, 0)", "rgba(0, 0, 255, 1)"]
      //   }
      // },
      xAxis: {
        type: "category",
        data: new_xAxis_arr,
        splitLine: {
          show: chartParam.grid,
          lineStyle: {
            color: "#999",
            type: "dashed"
          }
        },
        axisTick: {
          alignWithLabel: true
        },
        axisLine: {
          show: true
        },
        axisLabel: {
          color: xaxisParam.x_text_color,
          fontFamily: xaxisParam.x_text_font,
          fontSize: xaxisParam.x_text_size,
          rotate: -xaxisParam.x_text_rotate
        },
        name: xaxisParam.x_title,
        nameGap: 40,
        nameLocation: "middle",
        nameTextStyle: {
          color: xaxisParam.x_title_color,
          fontFamily: xaxisParam.x_title_font,
          fontSize: xaxisParam.x_title_size
        }
      },
      yAxis: {
        type: "category",
        data: new_category,
        axisLabel: {
          color: yaxisParam.y_text_color,
          fontFamily: yaxisParam.y_text_font,
          fontSize: yaxisParam.y_text_size
        },
        name: yaxisParam.y_title,
        nameGap: 50,
        nameLocation: "middle",
        nameTextStyle: {
          color: yaxisParam.y_title_color,
          fontFamily: yaxisParam.y_title_font,
          fontSize: yaxisParam.y_title_size
        },
        axisLine: {
          show: true
        },
        axisTick: {
          alignWithLabel: true
        },
        splitLine: {
          show: chartParam.grid,
          lineStyle: {
            color: "#999",
            type: "dashed"
          }
        }
      },
      series: [
        {
          name: "",
          type: chartParam.effect ? "effectScatter" : "scatter",
          symbolSize: val => {
            return (val[2] * size) / average;
          },
          data: data_value,
          animationDelay: idx => {
            return idx * 5;
          },
          itemStyle: {
            opacity: chartParam.opacity
          }
        }
      ]
    };
    this.myChart.setOption(option);
    this.myChart.resize();
  };

  downloadButton = value => {
    const svg = document.querySelector("#UniaxBubblePlot").querySelector("svg");
    svg.removeAttribute("style");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "单轴气泡图",
      type: value,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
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
      width,
      height,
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
      downloadUrl
    } = this.state;

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="单轴气泡图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />

            <div className="plot-content-img-box" id="plot-content-img-box">
              <div className="plot-content-img-download">
                <div
                  className="UniaxBubblePlot"
                  id="UniaxBubblePlot"
                  style={{ width: width, height: height, marginTop: "20px" }}
                ></div>
              </div>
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
                    classType: "chartParam-chart-color",
                    colpick_color: chartParam.color,
                    title: "图表颜色"
                  }}
                />
                <ChartSelectPlotType
                  {...{
                    imageTypeArr: imageTypeArr,
                    name: "effect",
                    param: chartParam,
                    param_name: "chartParam",
                    formValueChange: this.formValueChange
                  }}
                />
                <ChartCheckComponent
                  {...{
                    param_name: "chartParam",
                    name: "grid",
                    param: chartParam,
                    element_name: "图表样式",
                    check_name: "网格线",
                    formValueChange: this.formValueChange,
                    style: { marginTop: 15 }
                  }}
                />
                {!chartParam.effect && (
                  <ChartSliderInputPlot
                    {...{
                      param: chartParam,
                      param_name: "chartParam",
                      name: "opacity",
                      element_name: "透明度",
                      formValueChange: this.formValueChange,
                      min: 0,
                      max: 1,
                      step: 0.01
                    }}
                  />
                )}

                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "size",
                    element_name: "气泡大小",
                    formValueChange: this.formValueChange,
                    prevIcon: "icon-small_bubbles",
                    nextIcon: "icon-big_bubbles",
                    min: 1,
                    max: 50,
                    step: 1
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
                    classType: "theme-color",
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
                    classType: "xaxis-color",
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
                    color_key: "x_text_color"
                  }}
                />
                <ChartSelectPlot
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    name: "x_text_rotate",
                    element_name: "角度",
                    selectArr: [0, 45, 60, 90],
                    formValueChange: this.formValueChange,
                    style: { paddingTop: 0 }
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
                    classType: "yaxis-color",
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
                    color_key: "y_text_color"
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

export default UniaxBubblePlot;
