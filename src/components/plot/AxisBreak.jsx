import React, { Component } from "react";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import am4themes_animated from "@amcharts/amcharts4/themes/animated";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import { Input, Button, message } from "antd";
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
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  ChartRadioComponent,
  ChartSliderInputPlot,
  ChartSelectPlot,
  getTokenFn,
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

am4core.useTheme(am4themes_animated);

class AxisBreak extends Component {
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
        color_name: "first_color",
        sortType: "none",
        start_number: "",
        end_number: "",
        breakSizeSign: 0.05
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12,
        x_text_color: "#000000",
        rotate: "0"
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
    if (getItem("AxisBreak")) {
      this.setState(
        {
          ...getItem("AxisBreak")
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
    handleFetchGet(`${cloudApi.InteBreakBarplot}/${project_id}`).then(res => {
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
    const resize_node = document.getElementById("plot-content-img-box");
    const { chartData, category_color, chartParam, old_obj } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let color_arr = valueArr[chartParam.color_name];
          const category_color_arr = getCategoryMethod(
            chartData,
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
    removeItem("AxisBreak");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.InteBreakBarplot).then(res => {
      if (res.data.code === 2000) {
        const data = res.data.data;
        const dataSource = dataReorganization(
          data.show_data.length > 51
            ? data.show_data.slice(0, 51)
            : data.show_data
        );
        const chartParam = this.state.chartParam;
        chartParam.orderBy = "none";
        this.setState(
          {
            plot_file_path: data.data_path,
            columns: dataSource.columns,
            data: dataSource.data,
            submitState: 0,
            chartParam: chartParam,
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

  submitClick = () => {
    const chartParam = this.state.chartParam;
    if (Number(chartParam.start_number) > Number(chartParam.end_number)) {
      message.warning("开始值必须小于或等于结束值！");
      return false;
    }
    if (
      parseFloat(Number(chartParam.start_number)).toString() == "NaN" ||
      parseFloat(Number(chartParam.end_number)).toString() == "NaN"
    ) {
      message.warning("输入的值必须为数字");
      return false;
    }
    this.updateFn();
    this.createChart();
  };

  updateMethod = (param, name) => {
    const { xaxisParam, yaxisParam } = this.state;
    if (param == "xaxisParam") {
      this.labels_template_x.fill = xaxisParam.x_text_color;
      this.labels_template_x.fontSize = xaxisParam.x_text_size;
      this.labels_template_x.fontFamily = xaxisParam.x_text_font;
      this.labels_template_x.rotation = xaxisParam.rotate;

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
    } else {
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else if (name == "start_number" || name == "end_number") {
        return false;
      } else {
        this.createChart();
      }
    }
  };

  colorSelectWrap = () => {
    const { xaxisParam, yaxisParam } = this.state;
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
        this.updateMethod(param_name);
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  createChart = () => {
    const { chartData, chartParam, xaxisParam, yaxisParam, category_color } =
      this.state;
    let orderData = [],
      nameArr = [],
      allValue = [];
    chartData.forEach(item => {
      nameArr.push(item.name);
      allValue.push(item.value);
    });
    let maxValue = Math.max(...allValue);
    nameArr.sort();
    nameArr.forEach(item => {
      let obj = {};
      chartData.forEach(data => {
        if (item == data.name) {
          obj.name = item;
          obj.value = data.value;
        }
      });
      orderData.push(obj);
    });

    let backup_data = [];
    chartData.forEach(item => {
      let obj = {};
      obj.name = item.name;
      obj.value = item.value;
      backup_data.push(obj);
    });

    backup_data.sort((a, b) => {
      return a.value - b.value;
    });

    let plot_data =
      chartParam.sortType == "none"
        ? chartData
        : chartParam.sortType == "number"
        ? backup_data
        : orderData;

    let chart = am4core.create("chartdiv", am4charts.XYChart);
    chart.hiddenState.properties.opacity = 0;
    chart.data = plot_data;

    let categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.dataFields.category = "name";
    categoryAxis.renderer.minGridDistance = 40;
    categoryAxis.fontSize = 11;

    this.labels_template_x = categoryAxis.renderer.labels.template;
    this.labels_template_x.fill = xaxisParam.x_text_color;
    this.labels_template_x.fontSize = xaxisParam.x_text_size;
    this.labels_template_x.fontFamily = xaxisParam.x_text_font;
    this.labels_template_x.rotation = xaxisParam.rotate;

    this.xTitle = categoryAxis.title;
    this.xTitle.text = xaxisParam.x_title;
    this.xTitle.fill = xaxisParam.x_title_color;
    this.xTitle.fontSize = xaxisParam.x_title_size;
    this.xTitle.fontFamily = xaxisParam.x_title_font;

    let valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.min = 0;
    valueAxis.max = maxValue;
    valueAxis.renderer.minGridDistance = 30;

    this.labels_template_y = valueAxis.renderer.labels.template;
    this.labels_template_y.fill = yaxisParam.y_text_color;
    this.labels_template_y.fontSize = yaxisParam.y_text_size;
    this.labels_template_y.fontFamily = yaxisParam.y_text_font;

    this.yTitle = valueAxis.title;
    this.yTitle.text = yaxisParam.y_title;
    this.yTitle.fill = yaxisParam.y_title_color;
    this.yTitle.fontSize = yaxisParam.y_title_size;
    this.yTitle.fontFamily = yaxisParam.y_title_font;

    var axisBreak = valueAxis.axisBreaks.create();
    if (chartParam.start_number !== "" && chartParam.end_number !== "") {
      axisBreak.startValue = Number(
        chartParam.start_number == "" ? 0 : chartParam.start_number
      );
      axisBreak.endValue = Number(
        chartParam.end_number == "" ? 0 : chartParam.end_number
      );
    }
    var d =
      (axisBreak.endValue - axisBreak.startValue) /
      (valueAxis.max - valueAxis.min);
    axisBreak.breakSize = (chartParam.breakSizeSign * (1 - d)) / d;

    var hoverState = axisBreak.states.create("hover");
    hoverState.properties.breakSize = 1;
    hoverState.properties.opacity = 0.1;
    hoverState.transitionDuration = 1500;

    axisBreak.defaultState.transitionDuration = 1000;

    var series = chart.series.push(new am4charts.ColumnSeries());
    series.dataFields.categoryX = "name";
    series.dataFields.valueY = "value";
    series.columns.template.tooltipText = "{valueY.value}";
    series.columns.template.tooltipY = 0;
    series.columns.template.strokeOpacity = 0;

    series.columns.template.adapter.add("fill", function (fill, target) {
      return category_color[target.dataItem.index].color;
    });

    let eles = document.querySelectorAll("[aria-labelledby$=-title]");
    eles.forEach(ele => {
      ele.style.visibility = "hidden";
    });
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
    setItem("AxisBreak", plotparams);
  };

  paramsFn = submit => {
    const params = {};
    const { chartParam, xaxisParam, yaxisParam, plot_file_path, project_id } =
      this.state;
    params.plot_param = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    if (submit) {
      params.data_file = plot_file_path;
    } else {
      params.project_id = project_id;
    }
    return params;
  };

  submitImg = () => {
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.InteBreakBarplot, this.paramsFn(true)).then(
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
              this.resizeChange("color_name");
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

  updateFn = debounceOther(() => {
    handleFetchPut(cloudApi.InteBreakBarplot, this.paramsFn(false)).then(
      res => {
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
      }
    );
  });

  downloadButton = value => {
    const { width, height } = this.state;
    const svg = document.querySelector("#chartdiv").querySelector("svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "交互断轴柱状图",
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
      modalVisible,
      resetColor,
      category_color,
      chartOpen,
      activeKey,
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
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{ position: "relative" }}
            >
              <div className="plot-content-img-download">
                <div
                  id="chartdiv"
                  style={{ height: height, width: width, paddingTop: "50px" }}
                ></div>
              </div>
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
                    <ChartRadioComponent
                      {...{
                        name: "sortType",
                        param: chartParam,
                        param_name: "chartParam",
                        element_name: "排序方式",
                        radioArr: [
                          { name: "不排序", value: "none" },
                          { name: "按数值", value: "number" },
                          { name: "按名称", value: "name" }
                        ],
                        formValueChange: this.formValueChange
                      }}
                    />
                    <div
                      className="chart-color cancel-border-bottom"
                      style={{ marginTop: "30px", paddingBottom: 0 }}
                    >
                      <div className="chart-style-item1 new-chart-title">
                        间断值范围
                      </div>
                      <div className="chart-style-item2">
                        <Input
                          value={chartParam.start_number}
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "start_number",
                              "chartParam"
                            )
                          }
                          style={{ width: "60px", fontSize: "12px" }}
                          className="caption-item2"
                        />
                        <span
                          style={{ marginRight: "10px", marginLeft: "10px" }}
                        >
                          —
                        </span>
                        <Input
                          value={chartParam.end_number}
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "end_number",
                              "chartParam"
                            )
                          }
                          style={{ width: "60px", fontSize: "12px" }}
                          className="caption-item2"
                        />
                        <Button
                          style={{ marginLeft: "5px", height: "35px" }}
                          onClick={this.submitClick}
                        >
                          确定
                        </Button>
                      </div>
                    </div>
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "breakSizeSign",
                        element_name: "断轴间距",
                        formValueChange: this.formValueChange,
                        min: 0,
                        max: 0.1,
                        step: 0.01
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
                        name: "rotate",
                        element_name: "角度",
                        formValueChange: this.formValueChange,
                        style: { paddingTop: 0 },
                        selectArr: ["0", "30", "45", "60", "90"]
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

export default AxisBreak;
