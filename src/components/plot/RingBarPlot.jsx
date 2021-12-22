import React, { Component } from "react";
import * as am5 from "@amcharts/amcharts5";
import * as am5radar from "@amcharts/amcharts5/radar";
import * as am5xy from "@amcharts/amcharts5/xy";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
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
  ChartSelectPlotType,
  ChartRadioComponent,
  ChartSelectPlot,
  ChartSliderInputPlot,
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

const dataSource = require("./RadarTimelineData.json");

class RingBarPlot extends Component {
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
      chartParam: {},
      xaxisParam: {},
      yaxisParam: {},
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
    if (getItem("RingBarPlot")) {
      this.setState(
        {
          ...getItem("RingBarPlot")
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
    removeItem("RingBarPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=RingBarPlot").then(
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
              // chartParam: chartParam,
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
    const { xaxisParam, yaxisParam, chartParam } = this.state;
    if (param == "xaxisParam") {
    } else if (param == "yaxisParam") {
    } else {
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else {
        if (name == "opacity") {
        } else {
          this.createChart();
        }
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
    const { chartParam, xaxisParam, yaxisParam, category_color } = this.state;

    am5.disposeAllRootElements();
    let root = am5.Root.new("chartdiv");

    let startYear = 1973,
      endYear = 2016,
      currentYear = 1973;

    let colorSet = am5.ColorSet.new(root, {});

    let chart = root.container.children.push(
      am5radar.RadarChart.new(root, {
        panX: false,
        panY: false,
        wheelX: "panX",
        wheelY: "zoomX",
        innerRadius: am5.percent(40),
        radius: am5.percent(65),
        startAngle: 270 - 170,
        endAngle: 270 + 170
      })
    );

    let xRenderer = am5radar.AxisRendererCircular.new(root, {
      minGridDistance: 10
    });

    xRenderer.labels.template.setAll({
      radius: 10,
      textType: "radial",
      centerY: am5.p50
    });

    xRenderer.grid.template.setAll({
      location: 0.5,
      strokeDasharray: [2, 2]
    });

    let yRenderer = am5radar.AxisRendererRadial.new(root, {
      axisAngle: 90
    });

    yRenderer.labels.template.setAll({
      centerX: am5.p50
    });

    yRenderer.grid.template.setAll({
      strokeDasharray: [2, 2]
    });

    let categoryAxis = chart.xAxes.push(
      am5xy.CategoryAxis.new(root, {
        maxDeviation: 0,
        categoryField: "country",
        renderer: xRenderer
      })
    );

    let valueAxis = chart.yAxes.push(
      am5xy.ValueAxis.new(root, {
        min: -3,
        max: 6,
        // extraMax: 0.1,
        renderer: yRenderer
      })
    );

    let series = chart.series.push(
      am5radar.RadarColumnSeries.new(root, {
        calculateAggregates: true,
        name: "Series",
        xAxis: categoryAxis,
        yAxis: valueAxis,
        valueYField: "value" + currentYear,
        categoryXField: "country"
      })
    );

    series.columns.template.set("strokeOpacity", 0);

    series.set("heatRules", [
      {
        target: series.columns.template,
        key: "fill",
        min: am5.color(0x673ab7),
        max: am5.color(0xf44336),
        dataField: "valueY"
      }
    ]);

    let yearLabel = chart.radarContainer.children.push(
      am5.Label.new(root, {
        fontSize: "2em",
        text: currentYear.toString(),
        centerX: am5.p50,
        centerY: am5.p50,
        fill: am5.color(0x673ab7)
      })
    );
    let data = generateRadarData();
    series.data.setAll(data);
    categoryAxis.data.setAll(data);

    series.appear(1000);
    chart.appear(1000, 100);

    function generateRadarData() {
      let data = [];
      let i = 0;
      for (let continent in dataSource.plot_data.data) {
        let continentData = dataSource.plot_data.data[continent];
        continentData.forEach(country => {
          let rawDataItem = { country: country[0] };
          for (let y = 1; y < country.length; y++) {
            rawDataItem["value" + (startYear + y - 1)] = country[y];
          }
          data.push(rawDataItem);
        });
        createRange(continent, continentData, i);
        i++;
      }
      return data;
    }

    function createRange(name, continentData, index) {
      let axisRange = categoryAxis.createAxisRange(
        categoryAxis.makeDataItem({ above: true })
      );
      axisRange.get("label").setAll({ text: name });
      axisRange.set("category", continentData[0][0]);
      axisRange.set("endCategory", continentData[continentData.length - 1][0]);
      let fill = axisRange.get("axisFill");
      fill.setAll({
        toggleKey: "active",
        cursorOverStyle: "pointer",
        fill: colorSet.getIndex(index * 3),
        visible: true,
        innerRadius: -25
      });
      axisRange.get("grid").set("visible", false);

      let label = axisRange.get("label");
      label.setAll({
        fill: am5.color(0xffffff),
        textType: "circular",
        radius: -16
      });

      fill.events.on("click", event => {
        let dataItem = event.target.dataItem;
        if (event.target.get("active")) {
          categoryAxis.zoom(0, 1);
        } else {
          categoryAxis.zoomToCategories(
            dataItem.get("category"),
            dataItem.get("endCategory")
          );
        }
      });
    }

    // Create controls
    let container = chart.children.push(
      am5.Container.new(root, {
        y: am5.percent(1),
        centerX: am5.p50,
        x: am5.p50,
        width: am5.percent(80),
        layout: root.horizontalLayout
      })
    );

    let playButton = container.children.push(
      am5.Button.new(root, {
        themeTags: ["play"],
        centerY: am5.p50,
        marginRight: 15,
        icon: am5.Graphics.new(root, {
          themeTags: ["icon"]
        })
      })
    );

    playButton.events.on("click", () => {
      if (playButton.get("active")) {
        slider.set("start", slider.get("start") + 0.0001);
      } else {
        slider.animate({
          key: "start",
          to: 1,
          duration: 15000 * (1 - slider.get("start"))
        });
      }
    });

    let slider = container.children.push(
      am5.Slider.new(root, {
        orientation: "horizontal",
        start: 0,
        centerY: am5.p50
      })
    );

    slider.on("start", start => {
      if (start === 1) {
        playButton.set("active", false);
      }
    });

    slider.events.on("rangechanged", () => {
      updateRadarData(
        startYear + Math.round(slider.get("start", 0) * (endYear - startYear))
      );
    });

    const updateRadarData = year => {
      if (currentYear != year) {
        currentYear = year;
        yearLabel.set("text", currentYear.toString());
        am5.array.each(series.dataItems, dataItem => {
          let newValue = dataItem.dataContext["value" + year];
          dataItem.set("valueY", newValue);
          dataItem.animate({
            key: "valueYWorking",
            to: newValue,
            duration: 500
          });
        });
      }
    };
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
      params.plot_name = "RingBarPlot";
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
    setItem("RingBarPlot", plotparams);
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
    // const { width, height } = this.state;
    // const svg = document.querySelector("#chartdiv").querySelector("svg");
    // const xml = new XMLSerializer().serializeToString(svg);
    // handleFetchPostJson("transformer/svg", {
    //   source: xml,
    //   prefix: "交互面积图",
    //   type: value,
    //   size: [width, height]
    // }).then(res => {
    //   window.location.href = res.data.file_url;
    // });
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
      category_color,
      modalVisible,
      resetColor,
      chartOpen,
      chartState,
      xaxisState,
      yaxisState,
      old_obj
    } = this.state;

    return (
      <div className="plot bar-plot">
        {/* <ColorModalComponent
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
        /> */}
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="环形分组柱状图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <div
              className="plot-content-img-box pci-img-am5"
              id="plot-content-img-box"
            >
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
                {/* <ChartColorSelect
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
                <ChartSelectPlotType
                  {...{
                    imageTypeArr: imageTypeArr,
                    name: "type",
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
                    step: 0.1,
                    style: { marginTop: 0 }
                  }}
                />
                <ChartRadioComponent
                  {...{
                    name: "orderBy",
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
                /> */}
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
                {/* <TextStyleComponent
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
                /> */}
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
                {/* <TextStyleComponent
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
                /> */}
              </CommonSetList>
            </AdjustmentListContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default RingBarPlot;
