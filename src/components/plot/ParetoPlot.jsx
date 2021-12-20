import React, { Component } from "react";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import am4themes_animated from "@amcharts/amcharts4/themes/animated";
import { message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import {
  removeColPickMethod,
  dataReorganization,
  debounceOther,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  getCategoryMethod
} from "../../utils/tableMethods";
import {
  coloArr,
  valueArr,
  TagStyleComponent,
  TextStyleComponent,
  ChartColorSelect,
  ChartSliderInputPlot,
  getTokenFn,
  downloadArr,
  ColorColpickComponent,
  ChartSelectPlot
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

const imageArr = [
  { img: "straigh_line", value: "0" },
  { img: "short_straight_line", value: "10 10" },
  { img: "point", value: "2 2" },
  { img: "dash_dot", value: "10 10 2 2" },
  { img: "long_dash", value: "2 10 2 2" }
];
const lineShapeArr = [];
imageArr.forEach(item => {
  let obj = {};
  obj.name = (
    <img src={require(`../../image/${item.img}.png`)} style={{ width: 180 }} />
  );
  obj.value = item.value;
  lineShapeArr.push(obj);
});

class ParetoPlot extends Component {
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
      chartParam: {
        color_name: "first_color",
        line_color: "#000000",
        point_color: "#1890ff",
        line_style: "0",
        border_width: 3,
        opacity: 0.5,
        size: 6
      },
      xaxisParam: {
        x_text_font: "Arial",
        x_text_size: 14,
        x_text_color: "#000000",
        x_title: "",
        x_title_color: "#000000",
        x_title_font: "Arial",
        x_title_size: 14,
        x_text_rotate: 0
      },
      yaxisParam: {
        y_text_font: "Arial",
        y_text_size: 14,
        y_text_color: "#000000",
        y_title: "",
        y_title_color: "#000000",
        y_title_font: "Arial",
        y_title_size: 14
      },
      width: 0,
      height: 0,
      category_color: [],
      modalVisible: false,
      chartOpen: false,
      old_obj: {}
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("ParetoPlot")) {
      this.setState(
        {
          ...getItem("ParetoPlot")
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
    let { chartParam, xaxisParam, yaxisParam } = this.state;
    let param = {
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam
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
            this.resizeChange("color_name");
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const resize_node = document.getElementById("plot-content-img-box");
    const { chartData, category_color, chartParam, old_obj } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let color_arr = valueArr[chartParam.color_name];
          let seriesArr = [];
          chartData.forEach(item => {
            seriesArr.push(item.name);
          });
          const category_color_arr = getCategoryMethod(
            seriesArr,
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
    removeItem("ParetoPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=ParetoPlot").then(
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
    this.updateMethod(param, name);
    this.forceUpdate();
    this.updateFn();
  };

  updateMethod = (param, name) => {
    const { xaxisParam, yaxisParam } = this.state;
    if (param == "xaxisParam") {
      this.labels_template_x.fill = xaxisParam.x_text_color;
      this.labels_template_x.fontSize = xaxisParam.x_text_size;
      this.labels_template_x.fontFamily = xaxisParam.x_text_font;
      this.labels_template_x.rotation = -xaxisParam.x_text_rotate;

      this.title_template_x.text = xaxisParam.x_title;
      this.title_template_x.fill = xaxisParam.x_title_color;
      this.title_template_x.fontSize = xaxisParam.x_title_size;
      this.title_template_x.fontFamily = xaxisParam.x_title_font;
    } else if (param == "yaxisParam") {
      this.labels_template_y.fill = yaxisParam.y_text_color;
      this.labels_template_y.fontSize = yaxisParam.y_text_size;
      this.labels_template_y.fontFamily = yaxisParam.y_text_font;

      this.title_template_y.text = yaxisParam.y_title;
      this.title_template_y.fill = yaxisParam.y_title_color;
      this.title_template_y.fontSize = yaxisParam.y_title_size;
      this.title_template_y.fontFamily = yaxisParam.y_title_font;
    } else {
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else {
        this.updateChart();
      }
    }
  };

  updateChart = debounceOther(() => {
    this.createChart();
  }, 100);

  colorSelectWrap = () => {
    const { chartParam, xaxisParam, yaxisParam } = this.state;
    this.colorSelect(
      chartParam,
      "line_color",
      ".chartParam-chart-line-color",
      "chartParam"
    );
    this.colorSelect(
      chartParam,
      "point_color",
      ".chartParam-chart-point-color",
      "chartParam"
    );
    this.colorSelect(xaxisParam, "x_title_color", ".xaxis-color", "xaxisParam");
    this.colorSelect(
      xaxisParam,
      "x_text_color",
      ".xaxis-text-color",
      "xaxisParam"
    );
    this.colorSelect(yaxisParam, "y_title_color", ".yaxis-color", "yaxisParam");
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
      chartData,
      category_color
    } = this.state;
    let colorArr = [];
    category_color.forEach(item => {
      colorArr.push(item.color);
    });
    let chart = am4core.create("chartdiv", am4charts.XYChart);
    chart.data = chartData;
    prepareParetoData();

    function prepareParetoData() {
      var total = 0;
      for (var i = 0; i < chart.data.length; i++) {
        var value = chart.data[i].count;
        total += value;
      }
      var sum = 0;
      for (var i = 0; i < chart.data.length; i++) {
        var value = chart.data[i].count;
        sum += value;
        chart.data[i].pareto = (sum / total) * 100;
      }
    }

    let categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = "name";
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 60;
    categoryAxis.tooltip.disabled = true;

    this.labels_template_x = categoryAxis.renderer.labels.template;
    this.labels_template_x.fill = xaxisParam.x_text_color;
    this.labels_template_x.fontSize = xaxisParam.x_text_size;
    this.labels_template_x.fontFamily = xaxisParam.x_text_font;
    this.labels_template_x.rotation = -xaxisParam.x_text_rotate;

    this.title_template_x = categoryAxis.title;
    this.title_template_x.text = xaxisParam.x_title;
    this.title_template_x.fill = xaxisParam.x_title_color;
    this.title_template_x.fontSize = xaxisParam.x_title_size;
    this.title_template_x.fontFamily = xaxisParam.x_title_font;

    let valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.renderer.minWidth = 50;
    valueAxis.min = 0;
    valueAxis.cursorTooltipEnabled = false;

    this.labels_template_y = valueAxis.renderer.labels.template;
    this.labels_template_y.fill = yaxisParam.y_text_color;
    this.labels_template_y.fontSize = yaxisParam.y_text_size;
    this.labels_template_y.fontFamily = yaxisParam.y_text_font;

    this.title_template_y = valueAxis.title;
    this.title_template_y.text = yaxisParam.y_title;
    this.title_template_y.fill = yaxisParam.y_title_color;
    this.title_template_y.fontSize = yaxisParam.y_title_size;
    this.title_template_y.fontFamily = yaxisParam.y_title_font;

    let series = chart.series.push(new am4charts.ColumnSeries());
    series.sequencedInterpolation = true;
    series.dataFields.valueY = "count";
    series.dataFields.categoryX = "name";
    series.tooltipText = "[{categoryX}: bold]{valueY}[/]";
    series.columns.template.strokeWidth = 0;
    series.tooltip.pointerOrientation = "vertical";
    this.column = series.columns.template.column;
    this.column.cornerRadiusTopLeft = 10;
    this.column.cornerRadiusTopRight = 10;
    this.column.fillOpacity = chartParam.opacity;

    let hoverState = series.columns.template.column.states.create("hover");
    hoverState.properties.cornerRadiusTopLeft = 0;
    hoverState.properties.cornerRadiusTopRight = 0;
    hoverState.properties.fillOpacity = 1;

    series.columns.template.adapter.add("fill", function (...args) {
      return colorArr[args[1].dataItem.index];
    });

    let paretoValueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    paretoValueAxis.renderer.opposite = true;
    paretoValueAxis.min = 0;
    paretoValueAxis.max = 100;
    paretoValueAxis.strictMinMax = true;
    paretoValueAxis.renderer.grid.template.disabled = true;
    paretoValueAxis.numberFormatter = new am4core.NumberFormatter();
    paretoValueAxis.numberFormatter.numberFormat = "#'%'";
    paretoValueAxis.cursorTooltipEnabled = false;

    this.labels_template_other = paretoValueAxis.renderer.labels.template;
    this.labels_template_other.fill = yaxisParam.y_text_color;
    this.labels_template_other.fontSize = yaxisParam.y_text_size;
    this.labels_template_other.fontFamily = yaxisParam.y_text_font;

    let paretoSeries = chart.series.push(new am4charts.LineSeries());
    this.paretoSeriesLine = paretoSeries;
    paretoSeries.dataFields.valueY = "pareto";
    paretoSeries.dataFields.categoryX = "name";
    paretoSeries.yAxis = paretoValueAxis;
    paretoSeries.tooltipText = "累积占比: {valueY.formatNumber('#.0')}%[/]";
    paretoSeries.strokeWidth = 2;
    paretoSeries.strokeOpacity = 0.5;
    this.paretoSeriesLineBullet = paretoSeries.bullets.push(
      new am4charts.CircleBullet()
    );
    this.paretoSeriesLineBullet.circle.radius = chartParam.size;
    this.paretoSeriesLine.stroke = chartParam.line_color;
    this.paretoSeriesLine.strokeDasharray = chartParam.line_style;
    this.paretoSeriesLine.strokeWidth = chartParam.border_width;
    this.paretoSeriesLineBullet.fill = chartParam.point_color;
    this.paretoSeriesLineBullet.strokeOpacity = 0;

    chart.cursor = new am4charts.XYCursor();
    chart.cursor.behavior = "panX";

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

  paramsFn = submit => {
    const params = {};
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      plot_file_path,
      project_id
    } = this.state;
    params.plot_param = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    if (submit) {
      params.data_file = plot_file_path;
      params.plot_name = "ParetoPlot";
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
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      chartData: stateValue.chartData,
      plot_file_path: stateValue.plot_file_path,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen,
      old_obj: stateValue.old_obj
    };
    setItem("ParetoPlot", plotparams);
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
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "排列图",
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
      chartOpen,
      chartState,
      xaxisState,
      yaxisState,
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
              title="排列图"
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
                <ChartColorSelect
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "color_name",
                    formValueChange: this.formValueChange,
                    selectList: coloArr,
                    modalContent: this.modalContent,
                    isModal: true
                  }}
                />
                <ColorColpickComponent
                  {...{
                    classType: "chartParam-chart-line-color",
                    colpick_color: chartParam.line_color,
                    title: "线条颜色"
                  }}
                />
                <ColorColpickComponent
                  {...{
                    classType: "chartParam-chart-point-color",
                    colpick_color: chartParam.point_color,
                    title: "圆点颜色"
                  }}
                />
                <ChartSelectPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "line_style",
                    element_name: "线条样式",
                    selectArr: lineShapeArr,
                    formValueChange: this.formValueChange
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "border_width",
                    element_name: "线条粗细",
                    formValueChange: this.formValueChange,
                    min: 1,
                    max: 10,
                    step: 1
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
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "size",
                    element_name: "点大小",
                    formValueChange: this.formValueChange,
                    min: 1,
                    max: 10,
                    step: 1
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

export default ParetoPlot;
