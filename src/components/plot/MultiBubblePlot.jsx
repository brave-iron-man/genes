import React, { Component } from "react";
import * as echarts from "echarts";
import { message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import {
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  getCategoryMethod
} from "../../utils/tableMethods";
import {
  TextStyleComponent,
  TagStyleComponent,
  ChartSelectPlot,
  ChartSelectPlotType,
  valueArr,
  coloArr,
  ChartColorSelect,
  downloadArr,
  ChartSliderInputPlot,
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

const fontsize_list = [
  15,
  16,
  17,
  18,
  19,
  20,
  21,
  22,
  23,
  24,
  25,
  26,
  27,
  28,
  29,
  30
];

class MultiBubblePlot extends Component {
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
        color_name: "third_color",
        opacity: 0.6,
        effect: true,
        padding: 100,
        size: 10
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 14,
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_text_size: 12,
        x_text_font: "Arial",
        x_text_color: "#000000",
        x_text_rotate: 0
      },
      tagParam: {
        tag_font: "Arial",
        tag_color: "#000000",
        tag_size: 20
      },
      width: 0,
      height: 0,
      plot_data: [],
      chartOpen: false,
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
    this.timeOut = null;
    this.myChart = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("MultiBubblePlot")) {
      this.setState(
        {
          ...getItem("MultiBubblePlot")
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
    let { chartParam, themeParam, xaxisParam, tagParam } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      tagParam: tagParam
    };
    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          plot_data = res.data.plot_data.plot_data,
          param_data = res.data.param_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param["chartParam"][key] = value;
          }
          if (themeParam.hasOwnProperty(key)) {
            param["themeParam"][key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param["xaxisParam"][key] = value;
          }
          if (tagParam.hasOwnProperty(key)) {
            param["tagParam"][key] = value;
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

  resizeChange = name => {
    const resize_node = document.getElementById("plot-content-img-box");
    const { category_color, chartParam, old_obj, plot_data } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let category = [];
          plot_data.forEach(item => {
            category.push(item.category);
          });
          let new_category = [...new Set(category)];
          let color_arr = valueArr[chartParam.color_name];
          const category_color_arr = getCategoryMethod(
            new_category,
            color_arr,
            false
          );
          const old_data = getOldMethod(
            category_color_arr,
            old_obj,
            color_arr,
            chartParam.color_name
          );
          this.setState(
            {
              category_color: category_color_arr,
              resetColor: true,
              old_obj: old_data
            },
            () => {
              this.setState({
                resetColor: false
              });
            }
          );
        }

        this.setState(
          {
            width: clientWidth * 0.95,
            height: clientHeight * 0.95
          },
          () => {
            this.createChart();
            this.myChart.resize();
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
    removeItem("MultiBubblePlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=MultiBubblePlot").then(
      res => {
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
      }
    );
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
    const { chartParam, themeParam, xaxisParam, tagParam } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
    } else if (param == "themeParam") {
      themeParam[name] = value;
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
    } else {
      tagParam[name] = value;
    }
    this.setState(
      {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        tagParam: tagParam
      },
      () => {
        if (name == "color_name") {
          this.resizeChange("color_name");
        } else {
          this.createChart();
        }
        this.updateFn();
      }
    );
  };

  colorSelectWrap = () => {
    const { themeParam, tagParam, xaxisParam } = this.state;
    this.colorSelect(themeParam, "main_title_color", ".theme-color");
    this.colorSelect(xaxisParam, "x_text_color", ".xaxis-text-color");
    this.colorSelect(tagParam, "tag_color", ".tag-text-color");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.createChart();
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  paramsFn = submit => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      tagParam,
      plot_file_path,
      project_id
    } = this.state;
    let params = {};
    params.plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      tagParam
    );
    if (submit) {
      params.data_file = plot_file_path;
      params.plot_name = "MultiBubblePlot";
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
    handleFetchPostJson("/plottool/common_plot/", this.paramsFn(true)).then(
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
    handleFetchPut("/plottool/common_plot/", this.paramsFn(false)).then(res => {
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
      tagParam: stateValue.tagParam,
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
    setItem("MultiBubblePlot", plotparams);
  };

  createChart = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      tagParam,
      category_color,
      plot_data
    } = this.state;

    let colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });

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
      arr[1] = item.value;
      all_value.push(item.value);
      data_value.push(arr);
    });
    let total = all_value.reduce((prev, next) => {
      return prev + next;
    }, 0);
    let average = total / data_value.length;

    const chartDom = document.getElementById("MultiBubblePlot");
    this.myChart = echarts.init(chartDom, null, { renderer: "svg" });
    let option = {
      color: colors,
      title: [],
      tooltip: {
        show: true
      },
      singleAxis: [],
      series: []
    };
    new_category.forEach((day, idx) => {
      option.title.push({
        textBaseline: "middle",
        top: ((idx + 0.7) * 100) / 7 + 2 + "%",
        text: day,
        textStyle: {
          fontSize: tagParam.tag_size,
          fontFamily: tagParam.tag_font,
          color: tagParam.tag_color
        }
      });
      option.singleAxis.push({
        left: chartParam.padding,
        type: "category",
        boundaryGap: false,
        data: new_xAxis_arr,
        top: (idx * 100) / 7 + 9 + "%",
        height: 100 / 7 - 10 + "%",
        splitLine: {
          show: false
        },
        axisLabel: {
          fontSize: xaxisParam.x_text_size,
          fontFamily: xaxisParam.x_text_font,
          color: xaxisParam.x_text_color,
          rotate: -xaxisParam.x_text_rotate
        }
      });
      option.series.push({
        singleAxisIndex: idx,
        coordinateSystem: "singleAxis",
        type: chartParam.effect ? "effectScatter" : "scatter",
        data: [],
        itemStyle: {
          opacity: chartParam.opacity
        },
        symbolSize: dataItem => {
          return (dataItem * size) / average;
        }
      });
    });
    option.title.push({
      text: themeParam.main_title,
      left: "center",
      top: "3%",
      textStyle: {
        fontSize: themeParam.main_title_size,
        fontFamily: themeParam.main_title_font,
        color: themeParam.main_title_color
      }
    });
    data_value.forEach(dataItem => {
      option.series[dataItem[0]].data.push(dataItem[1]);
    });
    this.myChart.setOption(option);
  };

  downloadButton = value => {
    const svg = document.querySelector("#MultiBubblePlot").querySelector("svg");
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
      prefix: "多轴气泡图",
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

  modalContent = value => {
    this.setState({
      modalVisible: value
    });
  };

  handleOk = old_obj => {
    const chartParam = this.state.chartParam;
    chartParam.color_name = old_obj.color_name;
    this.setState(
      {
        chartParam: chartParam,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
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
      tagParam,
      chartOpen,
      chartState,
      themeState,
      xaxisState,
      tagState,
      downloadUrl,
      resetColor,
      category_color,
      old_obj,
      modalVisible
    } = this.state;

    return (
      <div className="plot bar-plot">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.modalContent,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="多轴气泡图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />

            <div className="plot-content-img-box" id="plot-content-img-box">
              <div className="plot-content-img-download">
                <div
                  className="MultiBubblePlot"
                  id="MultiBubblePlot"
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
                <ChartColorSelect
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "color_name",
                    selectList: coloArr,
                    formValueChange: this.formValueChange,
                    modalContent: this.modalContent,
                    isModal: true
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
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "opacity",
                    element_name: "透明度",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 1,
                    step: 0.01,
                    style: { marginTop: 5 }
                  }}
                />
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
                  commonState: tagState,
                  diagramFn: () => {
                    this.diagramFn("tagState");
                  },
                  chartOpen: chartOpen,
                  name: "Y轴设置"
                }}
              >
                <TagStyleComponent
                  {...{
                    param: tagParam,
                    param_name: "tagParam",
                    text_font: "tag_font",
                    text_size: "tag_size",
                    formValueChange: this.formValueChange,
                    classType: "tag-text-color",
                    color_key: "tag_color",
                    fontsize_list: fontsize_list
                  }}
                />
                <div>
                  <div className="third-title tag-common-plot">间距设置</div>
                  <ChartSliderInputPlot
                    {...{
                      param: chartParam,
                      param_name: "chartParam",
                      name: "padding",
                      element_name: "图间距",
                      formValueChange: this.formValueChange,
                      min: 0,
                      max: 200,
                      step: 1
                    }}
                  />
                </div>
              </CommonSetList>
            </AdjustmentListContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default MultiBubblePlot;
