import React, { Component } from "react";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import am4themes_animated from "@amcharts/amcharts4/themes/animated";
import { message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import {
  removeColPickMethod,
  dataReorganization,
  debounceOther,
  setItem,
  getItem,
  removeItem
} from "../../utils/tableMethods";
import {
  TextStyleComponent,
  TagStyleComponent,
  ChartSliderInputPlot,
  ColorColpickComponent,
  getTokenFn,
  downloadArr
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
am4core.useTheme(am4themes_animated);

class NestBarPlot extends Component {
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
      chartData: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      chartState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        topColor: "#40EEC3",
        bottomColor: "#2D87E3",
        opacity: 0.9
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12,
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 12,
        y_text_color: "#000000"
      },
      legendParam: {
        legend_text_font: "Arial",
        legend_text_size: 12,
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      chartOpen: false
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("NestBarPlot")) {
      this.setState(
        {
          ...getItem("NestBarPlot")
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
    let { chartParam, xaxisParam, yaxisParam, legendParam } = this.state;
    let param = {
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    };
    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          param_data = res.data.param_data,
          chartData = res.data.plot_data.plot_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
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
            chartData: chartData,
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
    removeItem("NestBarPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=NestBarPlot").then(
      res => {
        if (res.data.code === 2000) {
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
              chartData: res.data.json.plot_data || []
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
    this.updateMethod(param, name);
    this.forceUpdate();
    this.updateFn();
  };

  updateMethod = (param, name) => {
    const { xaxisParam, yaxisParam, chartParam, legendParam } = this.state;
    if (param == "xaxisParam") {
      this.labels_template_x.fill = xaxisParam.x_text_color;
      this.labels_template_x.fontSize = xaxisParam.x_text_size;
      this.labels_template_x.fontFamily = xaxisParam.x_text_font;

      this.xTitle.text = xaxisParam.x_title;
      this.xTitle.fill = xaxisParam.x_title_color;
      this.xTitle.fontSize = xaxisParam.x_title_size;
      this.xTitle.fontFamily = xaxisParam.x_title_font;
    } else if (param == "yaxisParam") {
      this.labels_template_y.fill = yaxisParam.y_text_color;
      this.labels_template_y.fontSize = yaxisParam.y_text_size;
      this.labels_template_y.fontFamily = yaxisParam.y_text_font;

      this.yTitle.text = yaxisParam.y_title;
      this.yTitle.fill = yaxisParam.y_title_color;
      this.yTitle.fontSize = yaxisParam.y_title_size;
      this.yTitle.fontFamily = yaxisParam.y_title_font;
    } else if (param == "legendParam") {
      this.labels_template_legend.fill = legendParam.legend_text_color;
      this.labels_template_legend.fontSize = legendParam.legend_text_size;
      this.labels_template_legend.fontFamily = legendParam.legend_text_font;
    } else {
      if (name == "opacity") {
        this.series_template0.fillOpacity = chartParam.opacity;
        this.series_template1.fillOpacity = chartParam.opacity;
      } else {
        this.createChart();
      }
    }
  };

  colorSelectWrap = () => {
    const { chartParam, xaxisParam, yaxisParam, legendParam } = this.state;
    this.colorSelect(
      chartParam,
      "topColor",
      ".chartParam-chart-top-color",
      "chartParam"
    );
    this.colorSelect(
      chartParam,
      "bottomColor",
      ".chartParam-chart-bottom-color",
      "chartParam"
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

  createChart = () => {
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartData
    } = this.state;
    let chart = am4core.create("chartdiv", am4charts.XYChart);
    chart.data = chartData;

    let categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = "name";
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 30;
    this.labels_template_x = categoryAxis.renderer.labels.template;
    this.labels_template_x.fill = xaxisParam.x_text_color;
    this.labels_template_x.fontSize = xaxisParam.x_text_size;
    this.labels_template_x.fontFamily = xaxisParam.x_text_font;

    this.xTitle = categoryAxis.title;
    this.xTitle.text = xaxisParam.x_title;
    this.xTitle.fill = xaxisParam.x_title_color;
    this.xTitle.fontSize = xaxisParam.x_title_size;
    this.xTitle.fontFamily = xaxisParam.x_title_font;

    let yAxis = chart.yAxes.push(new am4charts.ValueAxis());
    this.labels_template_y = yAxis.renderer.labels.template;
    this.labels_template_y.fill = yaxisParam.y_text_color;
    this.labels_template_y.fontSize = yaxisParam.y_text_size;
    this.labels_template_y.fontFamily = yaxisParam.y_text_font;

    this.yTitle = yAxis.title;
    this.yTitle.text = yaxisParam.y_title;
    this.yTitle.fill = yaxisParam.y_title_color;
    this.yTitle.fontSize = yaxisParam.y_title_size;
    this.yTitle.fontFamily = yaxisParam.y_title_font;

    let key_arr = [];
    for (let key in chartData[0]) {
      if (key !== "name") {
        key_arr.push(key);
      }
    }

    this.series_obj = {};
    key_arr.forEach((item, index) => {
      this.series_obj[`series${index}`] = chart.series.push(
        new am4charts.ColumnSeries()
      );
      this.series_obj[`series${index}`].dataFields.valueY = item;
      this.series_obj[`series${index}`].dataFields.categoryX = "name";
      this.series_obj[`series${index}`].clustered = false;
      this[`series_template${index}`] = this.series_obj[
        `series${index}`
      ].columns.template;
      this[`series_template${index}`].stroke =
        index == 0
          ? am4core.color(chartParam.bottomColor)
          : am4core.color(chartParam.topColor);
      this[`series_template${index}`].fill =
        index == 0
          ? am4core.color(chartParam.bottomColor)
          : am4core.color(chartParam.topColor);
      this[`series_template${index}`].fillOpacity = chartParam.opacity;
      this[`series_template${index}`].strokeOpacity = 0;

      this.series_obj[
        `series${index}`
      ].tooltipText = `${item}: [bold]{valueY}[/]`;
      this.series_obj[`series${index}`].legendSettings.labelText = item;

      if (index == 1) {
        this[`series_template${index}`].width = am4core.percent(50);
      }
    });

    chart.cursor = new am4charts.XYCursor();
    chart.cursor.lineX.disabled = false;
    chart.cursor.lineY.disabled = false;

    // chart.scrollbarX = new am4core.Scrollbar();

    chart.legend = new am4charts.Legend();
    chart.legend.position = "right";
    this.labels_template_legend = chart.legend.labels.template;
    this.labels_template_legend.fill = legendParam.legend_text_color;
    this.labels_template_legend.fontSize = legendParam.legend_text_size;
    this.labels_template_legend.fontFamily = legendParam.legend_text_font;

    let eles = document.querySelectorAll("[aria-labelledby$=-title]");
    eles.forEach(ele => {
      ele.style.visibility = "hidden";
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
              chartData: res.data.plot_data.plot_data || []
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

  paramsFn = submit => {
    const params = {};
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_file_path,
      project_id
    } = this.state;
    params.plot_param = Object.assign(
      {},
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    if (submit) {
      params.data_file = plot_file_path;
      params.plot_name = "NestBarPlot";
    } else {
      params.project_id = project_id;
    }
    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      legendParam: stateValue.legendParam,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      chartData: stateValue.chartData,
      plot_file_path: stateValue.plot_file_path,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen
    };
    setItem("NestBarPlot", plotparams);
  };

  updateFn = debounceOther(() => {
    handleFetchPut("/plottool/common_plot/", this.paramsFn(false)).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            project_id: res.data.project_id,
            submitState: 1,
            tab: 1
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

  downloadButton = value => {
    const { width, height } = this.state;
    const svg = document.querySelector("#chartdiv").querySelector("svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "嵌套柱状图",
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
      height,
      width,
      tab,
      plot_file_path,
      select,
      error,
      downloadUrl,
      fileState,
      uploadState,
      columns,
      data,
      submitState,
      submitTxt,
      isFontweight,
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartOpen,
      chartState,
      xaxisState,
      yaxisState,
      legendState
    } = this.state;

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="嵌套柱状图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <div className="plot-content-img-box" id="plot-content-img-box">
              <div id="chartdiv" style={{ height: height, width: width }}></div>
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
                    classType: "chartParam-chart-top-color",
                    colpick_color: chartParam.topColor,
                    title: "上柱颜色"
                  }}
                />
                <ColorColpickComponent
                  {...{
                    classType: "chartParam-chart-bottom-color",
                    colpick_color: chartParam.bottomColor,
                    title: "底柱颜色"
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
                    color_key: "legend_text_color",
                    style: { display: "none" },
                    styleOther: { marginTop: "20px" }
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

export default NestBarPlot;
