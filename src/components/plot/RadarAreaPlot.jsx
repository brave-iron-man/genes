import React, { Component } from "react";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import am4themes_animated from "@amcharts/amcharts4/themes/animated";
import { message } from "antd";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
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
  ChartSelectPlot,
  getTokenFn,
  ChartSliderInputPlot,
  ChartColorSelect,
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

const imageArr = [
  { img: "straigh_line", value: "0" },
  { img: "short_straight_line", value: "10,10" },
  { img: "point", value: "2,2" },
  { img: "dash_dot", value: "10,10,2,2" },
  { img: "long_dash", value: "2,10,2,2" }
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

am4core.useTheme(am4themes_animated);

class RadarAreaPlot extends Component {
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
        grid_style: "2,2",
        opacity_scale: 0.6,
        color_name: "second_color",
        inner_size: 40,
        out_size: 80
      },
      xaxisParam: {
        inner_size: 40,
        x_text_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12
      },
      yaxisParam: {
        y_text_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 12
      },
      legendParam: {
        legend_text_color: "#000000",
        legend_text_size: 12,
        legend_text_font: "Arial"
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
    if (getItem("RadarAreaPlot")) {
      this.setState(
        {
          ...getItem("RadarAreaPlot")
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

  resizeChange = name => {
    const { chartData, chartParam, category_color, old_obj } = this.state;
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let color_arr = valueArr[chartParam.color_name];
          let category_arr = [];
          for (let key in chartData[0]) {
            if (key != "name") {
              category_arr.push(key);
            }
          }
          const category_color_arr = getCategoryMethod(
            category_arr,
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
    removeItem("RadarAreaPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=RadarAreaPlot").then(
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

  updateMethod = (param_name, name) => {
    const {
      yaxisParam,
      xaxisParam,
      chartParam,
      legendParam,
      chartData
    } = this.state;
    if (param_name == "xaxisParam") {
      this.categoryAxisRenderer.labels.template.fontSize =
        xaxisParam.x_text_size;
      this.categoryAxisRenderer.labels.template.fontFamily =
        xaxisParam.x_text_font;
      this.categoryAxisRenderer.labels.template.fill = xaxisParam.x_text_color;
    } else if (param_name == "yaxisParam") {
      this.valueAxisRenderer.labels.template.fontSize = yaxisParam.y_text_size;
      this.valueAxisRenderer.labels.template.fontFamily =
        yaxisParam.y_text_font;
      this.valueAxisRenderer.labels.template.fill = yaxisParam.y_text_color;
    } else if (param_name == "legendParam") {
      this.legend_element.labels.template.fill = legendParam.legend_text_color;
      this.legend_element.labels.template.fontSize =
        legendParam.legend_text_size;
      this.legend_element.labels.template.fontFamily =
        legendParam.legend_text_font;
    } else {
      if (name == "grid_style") {
        this.categoryAxisRenderer.grid.template.strokeDasharray =
          chartParam.grid_style;
        this.valueAxisRenderer.grid.template.strokeDasharray =
          chartParam.grid_style;
      } else if (name == "opacity_scale") {
        let series_arr = [];
        for (let key in chartData[0]) {
          if (key !== "name") {
            series_arr.push(key);
          }
        }
        series_arr.forEach((...args) => {
          this.series_obj[`series${args[1]}`].fillOpacity =
            chartParam.opacity_scale;
        });
      } else if (name == "inner_size" || name == "out_size") {
        this.createChart();
      } else {
        this.resizeChange("color_name");
      }
    }
  };

  colorSelectWrap = () => {
    const { xaxisParam, yaxisParam, legendParam } = this.state;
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
      chartData,
      category_color
    } = this.state;
    let series_arr = [];
    for (let key in chartData[0]) {
      if (key !== "name") {
        series_arr.push(key);
      }
    }
    let colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });

    let chart = am4core.create("chartdiv", am4charts.RadarChart);

    chart.data = chartData;
    chart.innerRadius = am4core.percent(chartParam.inner_size);
    chart.radius = am4core.percent(chartParam.out_size);

    let categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = "name";

    this.categoryAxisRenderer = categoryAxis.renderer;
    this.categoryAxisRenderer.grid.template.disabled = false;
    this.categoryAxisRenderer.grid.template.strokeDasharray =
      chartParam.grid_style;
    this.categoryAxisRenderer.labels.template.fontSize = xaxisParam.x_text_size;
    this.categoryAxisRenderer.labels.template.fontFamily =
      xaxisParam.x_text_font;
    this.categoryAxisRenderer.labels.template.fill = xaxisParam.x_text_color;
    this.categoryAxisRenderer.tooltip.disabled = true;

    let valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    this.valueAxisRenderer = valueAxis.renderer;
    this.valueAxisRenderer.grid.template.disabled = false;
    this.valueAxisRenderer.grid.template.strokeDasharray =
      chartParam.grid_style;
    this.valueAxisRenderer.labels.template.fontSize = yaxisParam.y_text_size;
    this.valueAxisRenderer.labels.template.fontFamily = yaxisParam.y_text_font;
    this.valueAxisRenderer.labels.template.fill = yaxisParam.y_text_color;

    this.series_obj = {};
    let tips = "";
    series_arr.forEach((item, index) => {
      this.series_obj[`series${index}`] = chart.series.push(
        new am4charts.RadarSeries()
      );
      this.series_obj[`series${index}`].name = item;
      this.series_obj[`series${index}`].dataFields.categoryX = "name";
      this.series_obj[`series${index}`].dataFields.valueY = item;
      this.series_obj[`series${index}`].stacked = true;
      this.series_obj[`series${index}`].fillOpacity = chartParam.opacity_scale;
      this.series_obj[`series${index}`].fill = colors[index];
      this.series_obj[`series${index}`].strokeOpacity = 0;
      this.series_obj[`series${index}`].sequencedInterpolation = true;
      this.series_obj[`series${index}`].sequencedInterpolationDelay = 20;
      this.series_obj[`series${index}`].legendSettings.labelText = item;
      tips += `\n${item}: {${item}}`;
    });

    this.series_obj[`series${series_arr.length - 1}`].tooltipText =
      "[bold]{categoryX}[/]" + tips;

    chart.cursor = new am4charts.RadarCursor();
    chart.cursor.lineX.strokeOpacity = 1;
    chart.cursor.lineY.strokeOpacity = 0;

    chart.legend = new am4charts.Legend();
    this.legend_element = chart.legend;
    this.legend_element.position = "right";
    this.legend_element.labels.template.fill = legendParam.legend_text_color;
    this.legend_element.labels.template.fontSize = legendParam.legend_text_size;
    this.legend_element.labels.template.fontFamily =
      legendParam.legend_text_font;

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
      params.plot_name = "RadarAreaPlot";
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
      chartOpen: stateValue.chartOpen,
      old_obj: stateValue.old_obj
    };
    setItem("RadarAreaPlot", plotparams);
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
      prefix: "雷达面积图",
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
      legendState,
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
              title="雷达面积图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <div className="plot-content-img-box" id="plot-content-img-box">
              <div
                id="chartdiv"
                style={{ height: height, width: width, paddingTop: "20px" }}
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
                    formValueChange: this.formValueChange,
                    modalContent: this.modalContent,
                    isModal: true,
                    selectList: coloArr
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "opacity_scale",
                    element_name: "透明度",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 1,
                    step: 0.1
                  }}
                />
                <ChartSelectPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "grid_style",
                    element_name: "网格线样式",
                    selectArr: lineShapeArr,
                    formValueChange: this.formValueChange
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "inner_size",
                    element_name: "内径大小",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 100,
                    step: 10
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "out_size",
                    element_name: "外径大小",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 100,
                    step: 10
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

export default RadarAreaPlot;
