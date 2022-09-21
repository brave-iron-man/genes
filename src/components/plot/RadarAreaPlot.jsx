import React, { Component } from "react";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import am4themes_animated from "@amcharts/amcharts4/themes/animated";
import { message } from "antd";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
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
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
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
      project_id: "",
      tab: 0,
      plot_file_path: "",
      submitState: 0,
      columns: [],
      data: [],
      chartData: [],
      activeKey: [],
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
    handleFetchGet(`${cloudApi.RadarAreaPlot}/${project_id}`).then(res => {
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
            chartData: chartData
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

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("RadarAreaPlot");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.RadarAreaPlot).then(res => {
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
            columns: dataSource.columns,
            data: dataSource.data,
            submitState: 0,
            chartData: res.data.json.plot_data || []
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      }
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.updateMethod(param, name);
    this.forceUpdate();
    this.updateFn();
  };

  updateMethod = (param_name, name) => {
    const { yaxisParam, xaxisParam, chartParam, legendParam, chartData } =
      this.state;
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
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.RadarAreaPlot, this.paramsFn(true)).then(
      res => {
        if (res.data.code === 2000) {
          this.setState(
            {
              submitState: 1,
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
            submitState: 0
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
    handleFetchPut(cloudApi.RadarAreaPlot, this.paramsFn(false)).then(res => {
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

  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        data: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path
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

  collapseChange = value => {
    this.setState(
      {
        activeKey: value
      },
      () => {
        this.colorSelectWrap();
      }
    );
  };

  render() {
    const {
      height,
      width,
      tab,
      plot_file_path,
      columns,
      data,
      submitState,
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartOpen,
      activeKey,
      category_color,
      modalVisible,
      resetColor,
      old_obj
    } = this.state;
    const panelState = getTokenFn() !== null && chartOpen ? false : true;

    return (
      <div className="plot">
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

            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={data}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />

            <AdjustmentContainer tab={tab}>
              <CollapseContainer
                {...{
                  collapseChange: this.collapseChange,
                  activeKey: activeKey
                }}
              >
                {PanelContainer(
                  "图表设置",
                  "chartParam",
                  panelState,
                  chartOpen,
                  <PanelList>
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
                  </PanelList>
                )}

                {PanelContainer(
                  "X轴设置",
                  "xaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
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
                  </PanelList>
                )}

                {PanelContainer(
                  "Y轴设置",
                  "yaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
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
                  </PanelList>
                )}

                {PanelContainer(
                  "图例设置",
                  "legendParam",
                  panelState,
                  chartOpen,
                  <PanelList>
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
                  </PanelList>
                )}
              </CollapseContainer>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default RadarAreaPlot;
