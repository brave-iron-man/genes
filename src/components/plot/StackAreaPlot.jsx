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
  valueArr,
  coloArr,
  ChartColorSelect,
  downloadArr,
  getTokenFn,
  ChartSelectPlotType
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
    icon: "icon-g_Smooth_area_chart",
    selectIcon: "icon-Smooth_area_chart",
    name: "平滑面积图",
    value: "smoothArea"
  },
  {
    icon: "icon-g_Line_area_chart1",
    selectIcon: "icon-Line_area_chart",
    name: "折线面积图",
    value: "lineArea"
  },
  {
    icon: "icon-g_Line_area_chart",
    selectIcon: "icon-Stacked_column_chart",
    name: "堆叠柱状图",
    value: "barArea"
  }
];

class StackAreaPlot extends Component {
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
      xaixsState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        color_name: "second_color",
        type: "smoothArea"
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 16,
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 12
      },
      legendParam: {
        legend_text_size: 12,
        legend_text_font: "Arial",
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      plot_data: [],
      chartOpen: false,
      category_color: [],
      modalVisible: false,
      old_obj: {},
      gradientColor: []
    };
    this.timeOut = null;
    this.myChart = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("StackAreaPlot")) {
      this.setState(
        {
          ...getItem("StackAreaPlot")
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
    let {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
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
          if (legendParam.hasOwnProperty(key)) {
            param.legendParam[key] = value;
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
            this.resizeChange("color_name");
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = name => {
    let { plot_data, chartParam, category_color, old_obj } = this.state;
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let color_arr = valueArr[chartParam.color_name];
          const category_color_arr = getCategoryMethod(
            plot_data.lineData,
            color_arr,
            false,
            "name"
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
            width: clientWidth,
            height: clientHeight
          },
          () => {
            const category_color = this.state.category_color;
            let colorArr = [];
            category_color.forEach(item => {
              colorArr.push(item.color);
            });
            handleFetchPostJson("plottool/linear_gradient/", {
              rgb_list: colorArr
            }).then(res => {
              this.setState(
                {
                  gradientColor: res.data
                },
                () => {
                  this.createChart();
                }
              );
            });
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
    removeItem("StackAreaPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=StackAreaPlot").then(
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
    this.state[param][name] = value;
    this.forceUpdate();
    this.updateMethod(param, name);
    this.updateFn();
  };

  updateMethod = (type, name) => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    if (type == "chartParam") {
      if (name == "color_name") {
        this.resizeChange("color_name");
      }
      if (name == "type") {
        this.createChart();
      }
    } else if (type == "themeParam") {
      this.myChart.setOption({
        title: {
          text: themeParam.main_title,
          textStyle: {
            fontSize: themeParam.main_title_size,
            fontFamily: themeParam.main_title_font,
            color: themeParam.main_title_color
          }
        }
      });
    } else if (type == "xaxisParam") {
      this.myChart.setOption({
        xAxis: [
          {
            name: xaxisParam.x_title,
            nameTextStyle: {
              color: xaxisParam.x_title_color,
              fontFamily: xaxisParam.x_title_font,
              fontSize: xaxisParam.x_title_size
            },
            axisLabel: {
              color: xaxisParam.x_text_color,
              fontFamily: xaxisParam.x_text_font,
              fontSize: xaxisParam.x_text_size
            }
          }
        ]
      });
    } else if (type == "yaxisParam") {
      this.myChart.setOption({
        yAxis: [
          {
            name: yaxisParam.y_title,
            nameTextStyle: {
              color: yaxisParam.y_title_color,
              fontFamily: yaxisParam.y_title_font,
              fontSize: yaxisParam.y_title_size
            },
            axisLabel: {
              color: yaxisParam.y_text_color,
              fontFamily: yaxisParam.y_text_font,
              fontSize: yaxisParam.y_text_size
            }
          }
        ]
      });
    } else {
      this.myChart.setOption({
        legend: {
          textStyle: {
            color: legendParam.legend_text_color,
            fontFamily: legendParam.legend_text_font,
            fontSize: legendParam.legend_text_size
          }
        }
      });
    }
  };

  colorSelectWrap = () => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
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
    this.colorSelect(
      legendParam,
      "legend_text_color",
      ".legend-text-color",
      "legendParam"
    );
  };

  colorSelect = (param, key, val, param_name) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.updateMethod(param_name);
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
      yaxisParam,
      legendParam,
      plot_file_path,
      project_id
    } = this.state;
    let params = {};
    params.plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    if (submit) {
      params.data_file = plot_file_path;
      params.plot_name = "StackAreaPlot";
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
      yaxisParam: stateValue.yaxisParam,
      legendParam: stateValue.legendParam,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      plot_data: stateValue.plot_data,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      old_obj: stateValue.old_obj
    };
    setItem("StackAreaPlot", plotparams);
  };

  createChart = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_data,
      category_color,
      gradientColor
    } = this.state;
    let colorArr = [],
      lineArr = [],
      seriesArr = [];
    category_color.forEach(item => {
      colorArr.push(item.color);
      lineArr.push(item.name);
    });
    plot_data.lineData.forEach((item, index) => {
      let obj = {
        name: item.name,
        type: chartParam.type == "barArea" ? "bar" : "line",
        stack: "Total",
        smooth: !(chartParam.type == "lineArea"),
        lineStyle: {
          width: 0
        },
        showSymbol: false,
        emphasis: {
          focus: "series"
        },
        data: item.data
      };
      let style = {
        opacity: 1,
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: gradientColor[index][1]
          },
          {
            offset: 1,
            color: gradientColor[index][0]
          }
        ])
      };
      if (chartParam.type == "barArea") {
        obj.itemStyle = style;
      } else {
        obj.areaStyle = style;
      }
      seriesArr.push(obj);
    });

    const chartDom = document.getElementById("StackAreaPlot");
    this.myChart = echarts.init(chartDom, null, { renderer: "svg" });
    let option = {
      color: colorArr,
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "cross",
          label: {
            backgroundColor: "#6a7985"
          }
        }
      },
      title: {
        text: themeParam.main_title,
        left: "center",
        top: "3%",
        textStyle: {
          color: themeParam.main_title_color,
          fontFamily: themeParam.main_title_font,
          fontSize: themeParam.main_title_size,
          fontWeight: 400
        }
      },
      legend: {
        data: lineArr,
        show: true,
        top: "middle",
        right: "10",
        orient: "vertical",
        itemGap: 15,
        selectedMode: true,
        icon: "circle",
        textStyle: {
          color: legendParam.legend_text_color,
          fontFamily: legendParam.legend_text_font,
          fontSize: legendParam.legend_text_size
        }
      },
      xAxis: [
        {
          type: "category",
          boundaryGap: chartParam.type == "barArea",
          data: plot_data.category,
          name: xaxisParam.x_title,
          nameLocation: "middle",
          nameGap: 30,
          nameTextStyle: {
            color: xaxisParam.x_title_color,
            fontFamily: xaxisParam.x_title_font,
            fontSize: xaxisParam.x_title_size
          },
          axisLabel: {
            color: xaxisParam.x_text_color,
            fontFamily: xaxisParam.x_text_font,
            fontSize: xaxisParam.x_text_size
          }
        }
      ],
      yAxis: [
        {
          type: "value",
          name: yaxisParam.y_title,
          nameLocation: "middle",
          nameRotate: 90,
          nameGap: 40,
          nameTextStyle: {
            color: yaxisParam.y_title_color,
            fontFamily: yaxisParam.y_title_font,
            fontSize: yaxisParam.y_title_size
          },
          axisLabel: {
            color: yaxisParam.y_text_color,
            fontFamily: yaxisParam.y_text_font,
            fontSize: yaxisParam.y_text_size
          }
        }
      ],
      series: seriesArr
    };

    this.myChart.setOption(option);
    this.myChart.resize();
  };

  downloadButton = value => {
    const svg = document.querySelector("#StackAreaPlot").querySelector("svg");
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
      prefix: "渐变堆叠面积图",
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
      yaxisParam,
      legendParam,
      chartOpen,
      chartState,
      themeState,
      xaxisState,
      yaxisState,
      legendState,
      downloadUrl,
      category_color,
      modalVisible,
      resetColor,
      old_obj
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
              title="渐变堆叠面积图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />

            <div className="plot-content-img-box" id="plot-content-img-box">
              <div
                className="StackAreaPlot"
                id="StackAreaPlot"
                style={{ width: width, height: height }}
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
                    name: "type",
                    param: chartParam,
                    param_name: "chartParam",
                    formValueChange: this.formValueChange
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

              <CommonSetList
                {...{
                  commonState: legendState,
                  diagramFn: () => {
                    this.diagramFn("legendState");
                  },
                  chartOpen: chartOpen,
                  name: "图例设置"
                }}
              >
                <TagStyleComponent
                  {...{
                    param: legendParam,
                    param_name: "legendParam",
                    text_font: "legend_text_font",
                    text_size: "legend_text_size",
                    formValueChange: this.formValueChange,
                    classType: "legend-text-color",
                    color_key: "legend_text_color"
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

export default StackAreaPlot;
