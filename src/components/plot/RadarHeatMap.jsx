import React, { Component } from "react";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import {
  Input,
  Radio,
  Select,
  Menu,
  Dropdown,
  Icon,
  message,
  Slider
} from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import {
  colorRgb,
  removeColPickMethod,
  dataReorganization,
  debounceOther,
  font_list,
  fontsize_list
} from "../../utils/tableMethods";
import { IconFontSymbol } from "../common/IconFontComponent";
import SelectedIcon from "../common/analysisCommon/SelectedIconComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  XaxisSet,
  YaxisSet,
  LegendSet
} from "../common/plotCommon/SetComponent";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import $ from "jquery";
import "../../style/InteStripBarplot";

const { Option } = Select;
const heatMapColor = {
  first_color: ["#f44335", "#ffd668"],
  second_color: ["#f44335", "#FCCCCA"],
  third_color: ["#CE1256", "#E7E1EF"],
  fourth_color: ["#238443", "#D9F0A3"],
  fifth_color: ["#0868AC", "#E0F3DB"],
  sixth_color: ["#810F7C", "#BFD3E6"]
};
const heatMapcolorArr = [
  {
    name: "ReOr",
    value: "first_color",
    icon: "icon-ReOr"
  },
  {
    name: "Reds",
    value: "second_color",
    icon: "icon-Reds"
  },
  {
    name: "RdPu",
    value: "third_color",
    icon: "icon-RdPu"
  },
  {
    name: "Greens",
    value: "fourth_color",
    icon: "icon-Greens"
  },
  {
    name: "BuGr",
    value: "fifth_color",
    icon: "icon-BuGr"
  },
  {
    name: "PuBu",
    value: "sixth_color",
    icon: "icon-PuBu"
  }
];

class RadarHeatMap extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      project_id: "",
      tab: -1,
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
      graphState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        color_name: "first_color",
        plot_type: "rect"
      },
      xaxisParam: {
        x_text_font: "Arial",
        x_text_size: "12",
        x_text_color: "#000000",
        rotate: "30"
      },
      yaxisParam: {
        y_text_font: "Arial",
        y_text_size: "12",
        y_text_color: "#000000"
      },
      legendParam: {
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000",
        legend_position: "right",
        legend_width: "60"
      },
      width: 0,
      height: 0,
      iconSelectedArr: [
        {
          icon: "icon-g_heat_map_with_legend",
          iconActive: "icon-heat_map_with_legend",
          name: "矩形图"
        },
        {
          icon: "icon-g_radar_heat_map",
          iconActive: "icon-radar_heat_map",
          name: "圆形图",
          disabled: false
        }
      ],
      selected: [true, false],
      category_color: [],
      modalVisible: false
    };
    this.chartOpen = false;
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });

    if (storageFn("RadarHeatMap")) {
      let plot = JSON.parse(storageFn("RadarHeatMap"));
      const selected = this.state.selected;
      const typeArr = ["rect", "radar"];
      typeArr.forEach((item, index) => {
        if (item == plot.submit.chartParam.plot_type) {
          selected[index] = true;
        } else {
          selected[index] = false;
        }
      });
      this.chartOpen = plot.noState.chartOpen;
      this.setState(
        {
          ...plot.submit,
          ...plot.other,
          selected: selected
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
    this.chartOpen = true;
    let {
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      selected
    } = this.state;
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
            param["chartParam"][key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param["xaxisParam"][key] = value;
          }
          if (yaxisParam.hasOwnProperty(key)) {
            param["yaxisParam"][key] = value;
          }
          if (legendParam.hasOwnProperty(key)) {
            param["legendParam"][key] = value;
          }
        }
        const typeArr = ["rect", "radar"];
        typeArr.forEach((item, index) => {
          if (item == param_data.plot_type) {
            selected[index] = true;
          } else {
            selected[index] = false;
          }
        });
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
            chartData: chartData,
            isFontweight: true,
            selected: selected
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
    const { chartParam, category_color } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let category_color1 = [
            { name: "high", color: "", selected: true },
            { name: "lower", color: "", selected: false }
          ];
          const backup_data = [...heatMapColor[chartParam.color_name]];
          category_color1.forEach((item, index) => {
            item.color = backup_data[index];
          });
          this.setState(
            {
              category_color: category_color1,
              resetColor: true
            },
            () => {
              this.state.resetColor = false;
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
    storageDel("tab");
    storageDel("RadarHeatMap");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=InteOriHeatmap").then(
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
    if (!storageFn("token") && index !== 3) {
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
    storageFn("tab", index.toString());
  };

  diagramFn = name => {
    if (!storageFn("token") || !this.chartOpen) return;
    const { graphState, xaxisState, yaxisState, legendState } = this.state;
    switch (name) {
      case "graph":
        this.setState({
          graphState: !graphState
        });
        break;
      case "xaxis":
        this.setState({
          xaxisState: !xaxisState
        });
        break;
      case "yaxis":
        this.setState({
          yaxisState: !yaxisState
        });
        break;
      case "legend":
        this.setState({
          legendState: !legendState
        });
        break;
    }
  };

  formValueChange = (value, name, param) => {
    const { chartParam, xaxisParam, yaxisParam, legendParam } = this.state;
    if (param === "chartParam") {
      chartParam[name] = value;
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else {
        this.createChart();
      }
    } else if (param === "xaxisParam") {
      xaxisParam[name] = value;
      this.updateMethod("xaxisParam");
    } else if (param === "yaxisParam") {
      yaxisParam[name] = value;
      this.updateMethod("yaxisParam");
    } else {
      legendParam[name] = value;
      this.updateMethod("legendParam");
    }
    this.setState({
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    });
    this.updateFn();
  };

  transparencyChange = (value, name) => {
    const { legendParam } = this.state;
    legendParam[name] = value;
    this.setState({
      legendParam: legendParam
    });
    this.createChart();
    this.updateFn();
  };

  radioChange = (e, name) => {
    const legendParam = this.state.legendParam;
    legendParam[name] = e.target.value;
    this.setState(
      {
        legendParam: legendParam
      },
      () => {
        this.createChart();
        this.updateFn();
      }
    );
  };

  updateMethod = param => {
    const { xaxisParam, yaxisParam, legendParam, chartParam } = this.state;
    if (param == "xaxisParam") {
      this.labels_template_x.fill = xaxisParam.x_text_color;
      this.labels_template_x.fontSize = xaxisParam.x_text_size;
      this.labels_template_x.fontFamily = xaxisParam.x_title_font;
      this.labels_template_x.rotation = xaxisParam.rotate;
      if (chartParam.plot_type !== "radar") {
        if (xaxisParam.rotate == 90) {
          this.labels_template_x.dx = 15;
        } else if (xaxisParam.rotate == 0) {
          this.labels_template_x.dx = 0;
        } else if (xaxisParam.rotate == 30) {
          this.labels_template_x.dx = 15;
        } else if (xaxisParam.rotate == 45) {
          this.labels_template_x.dx = 20;
        } else {
          this.labels_template_x.dx = 20;
        }
      }
    } else if (param == "yaxisParam") {
      this.labels_template_y.fill = yaxisParam.y_text_color;
      this.labels_template_y.fontSize = yaxisParam.y_text_size;
      this.labels_template_y.fontFamily = yaxisParam.y_title_font;
    } else {
      this.legend_label_template.fontSize = legendParam.legend_text_size;
      this.legend_label_template.fill = legendParam.legend_text_color;
      this.legend_label_template.fontFamily = legendParam.legend_text_font;
    }
  };

  colorSelectWrap = () => {
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
    this.colorSelect(".legend-text-color", ".legend-text-color-colpick");
  };

  fixColor = val => {
    const { xaxisParam, yaxisParam, legendParam } = this.state;
    if (val === ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
    } else if (val === ".yaxis-text-color") {
      return colorPrefix(yaxisParam.y_text_color);
    } else {
      return colorPrefix(legendParam.legend_text_color);
    }
  };

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        const { xaxisParam, yaxisParam, legendParam } = this.state;
        if (val === ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
          this.updateMethod("xaxisParam");
        } else if (val === ".yaxis-text-color") {
          yaxisParam.y_text_color = "#" + hex;
          this.updateMethod("yaxisParam");
        } else {
          legendParam.legend_text_color = "#" + hex;
          this.updateMethod("legendParam");
        }
        this.setState({
          xaxisParam: xaxisParam,
          yaxisParam: yaxisParam,
          legendParam: legendParam
        });
        this.updateFn();
        $(el).colpickHide();
      }
    });
  };

  selectClick = index => {
    let { selected, chartParam } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    if (index == 0) {
      chartParam["plot_type"] = "rect";
    } else {
      chartParam["plot_type"] = "radar";
    }
    this.setState(
      {
        selected,
        chartParam: chartParam
      },
      () => {
        this.createChart();
        this.updateFn();
      }
    );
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

    var chart;
    if (chartParam.plot_type == "radar") {
      chart = am4core.create("chartdiv", am4charts.RadarChart);
      chart.innerRadius = am4core.percent(30);
      if (legendParam.legend_position == "right") {
        chart.padding(30, 100, 30, 30);
      } else {
        chart.padding(30, 30, 30, 30);
      }

      var xAxis = chart.xAxes.push(new am4charts.CategoryAxis());
      var yAxis = chart.yAxes.push(new am4charts.CategoryAxis());

      xAxis.dataFields.category = "x";
      yAxis.dataFields.category = "y";
      xAxis.renderer.grid.template.disabled = true;
      xAxis.renderer.minGridDistance = 10;

      yAxis.renderer.minGridDistance = 5;
      yAxis.renderer.grid.template.disabled = true;
      yAxis.renderer.inversed = true;

      var yAxisLabel = new am4charts.AxisLabelCircular();
      yAxisLabel.bent = true;
      yAxisLabel.events.on("validated", function (event) {
        event.target.fixPosition(
          -90,
          am4core.math.getDistance({
            x: event.target.pixelX,
            y: event.target.pixelY
          }) - 5
        );
        event.target.dx = -event.target.pixelX;
        event.target.dy = -event.target.pixelY;
      });

      var series = chart.series.push(new am4charts.RadarColumnSeries());
      series.dataFields.categoryX = "x";
      series.dataFields.categoryY = "y";
      series.dataFields.value = "value";
      series.sequencedInterpolation = true;

      var columnTemplate = series.columns.template;
      columnTemplate.strokeWidth = 2;
      columnTemplate.strokeOpacity = 1;
      columnTemplate.stroke = am4core.color("#ffffff");
      columnTemplate.tooltipText =
        "{y}, {x}: {value.workingValue.formatNumber('#.')}";
      columnTemplate.width = am4core.percent(100);
      columnTemplate.height = am4core.percent(100);

      chart.seriesContainer.zIndex = -5;
      columnTemplate.hiddenState.properties.opacity = 0;
    } else {
      var chart = am4core.create("chartdiv", am4charts.XYChart);
      chart.maskBullets = false;

      if (legendParam.legend_position == "right") {
        chart.padding(30, 100, 30, 30);
      } else {
        chart.padding(30, 30, 30, 30);
      }

      var xAxis = chart.xAxes.push(new am4charts.CategoryAxis());
      var yAxis = chart.yAxes.push(new am4charts.CategoryAxis());

      xAxis.dataFields.category = "x";
      yAxis.dataFields.category = "y";

      xAxis.renderer.grid.template.disabled = true;
      xAxis.renderer.minGridDistance = 10;

      yAxis.renderer.grid.template.disabled = true;
      yAxis.renderer.inversed = true;
      yAxis.renderer.minGridDistance = 30;

      var series = chart.series.push(new am4charts.ColumnSeries());
      series.dataFields.categoryX = "x";
      series.dataFields.categoryY = "y";
      series.dataFields.value = "value";
      series.sequencedInterpolation = true;
      series.defaultState.transitionDuration = 3000;

      var bgColor = new am4core.InterfaceColorSet().getFor("background");

      var columnTemplate = series.columns.template;
      columnTemplate.strokeWidth = 1;
      columnTemplate.strokeOpacity = 0.2;
      columnTemplate.stroke = bgColor;
      columnTemplate.tooltipText =
        "{x}, {y}: {value.workingValue.formatNumber('#.')}";
      columnTemplate.width = am4core.percent(100);
      columnTemplate.height = am4core.percent(100);
    }

    this.labels_template_x = xAxis.renderer.labels.template;
    this.labels_template_x.location = 0.5;
    this.labels_template_x.bent = true;
    this.labels_template_x.radius = 5;
    this.labels_template_x.fill = xaxisParam.x_text_color;
    this.labels_template_x.fontSize = xaxisParam.x_text_size;
    this.labels_template_x.fontFamily = xaxisParam.x_text_font;
    this.labels_template_x.rotation = xaxisParam.rotate;
    if (chartParam.plot_type !== "radar") {
      if (xaxisParam.rotate == 90) {
        this.labels_template_x.dx = 15;
      } else if (xaxisParam.rotate == 0) {
        this.labels_template_x.dx = 0;
      } else if (xaxisParam.rotate == 30) {
        this.labels_template_x.dx = 15;
      } else if (xaxisParam.rotate == 45) {
        this.labels_template_x.dx = 20;
      } else {
        this.labels_template_x.dx = 20;
      }
    }
    this.labels_template_y = yAxis.renderer.labels.template;
    this.labels_template_y.fill = yaxisParam.y_text_color;
    this.labels_template_y.fontSize = yaxisParam.y_text_size;
    this.labels_template_y.fontFamily = yaxisParam.y_text_font;

    series.heatRules.push({
      target: columnTemplate,
      property: "fill",
      min: am4core.color(category_color[1].color),
      max: am4core.color(category_color[0].color)
    });

    let heatLegend = null;
    if (legendParam.legend_position == "bottom") {
      heatLegend = chart.bottomAxesContainer.createChild(am4charts.HeatLegend);
      heatLegend.width = am4core.percent(Number(legendParam.legend_width));
      heatLegend.orientation = "horizontal";
    } else {
      heatLegend = chart.rightAxesContainer.createChild(am4charts.HeatLegend);
      heatLegend.height = am4core.percent(Number(legendParam.legend_width));
      heatLegend.orientation = "vertical";
      heatLegend.dy = 60;
      if (chartParam.plot_type !== "radar") {
        heatLegend.dx = 30;
      }
    }
    heatLegend.series = series;
    this.legend_label_template = heatLegend.valueAxis.renderer.labels.template;
    this.legend_label_template.fontSize = legendParam.legend_text_size;
    this.legend_label_template.fill = legendParam.legend_text_color;
    this.legend_label_template.fontFamily = legendParam.legend_text_font;
    heatLegend.valueAxis.renderer.minGridDistance = 30;

    series.columns.template.events.on("over", function (event) {
      handleHover(event.target);
    });
    series.columns.template.events.on("hit", function (event) {
      handleHover(event.target);
    });

    function handleHover(column) {
      if (!isNaN(column.dataItem.value)) {
        heatLegend.valueAxis.showTooltipAt(column.dataItem.value);
      } else {
        heatLegend.valueAxis.hideTooltip();
      }
    }

    series.columns.template.events.on("out", function (event) {
      heatLegend.valueAxis.hideTooltip();
    });

    chart.data = chartData;

    let eles = document.querySelectorAll("[aria-labelledby$=-title]");
    eles.forEach(ele => {
      ele.style.visibility = "hidden";
    });
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    }
    if (this.state.submitState !== 0) {
      return false;
    }
    let params = this.paramsFn();
    this.setState({
      submitState: 2,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson("/plottool/common_plot/", params).then(res => {
      if (res.data.code === 2000) {
        this.chartOpen = true;
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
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
    });
  };

  paramsFn = () => {
    const params = {};
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_file_path
    } = this.state;
    let plot_param = Object.assign(
      {},
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["plot_name"] = "InteOriHeatmap";
    return params;
  };

  saveArg = () => {
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartData
    } = this.state;
    const stateValue = this.state;
    const plotparams = {
      submit: {
        chartParam: chartParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam,
        legendParam: legendParam
      },
      other: {
        data: stateValue.data,
        columns: stateValue.columns,
        fileState: stateValue.fileState,
        graphState: stateValue.graphState,
        xaxisState: stateValue.xaxisState,
        yaxisState: stateValue.yaxisState,
        legendState: stateValue.legendState,
        submitState: stateValue.submitState,
        project_id: stateValue.project_id,
        chartData: chartData,
        plot_file_path: stateValue.plot_file_path
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("RadarHeatMap", JSON.stringify(plotparams));
  };

  updateFn = debounceOther(() => {
    const { chartParam, xaxisParam, yaxisParam, project_id } = this.state;
    let params = {};
    params["project_id"] = project_id;
    let plot_param = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    params["plot_param"] = plot_param;
    handleFetchPut("/plottool/common_plot/", params).then(res => {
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
    const svg_container = document.querySelector("#chartdiv");
    const svg = svg_container.querySelector("svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "交互原值热图",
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

  modalContent = () => {
    this.setState({
      modalVisible: true
    });
  };

  handleCancel = category_color => {
    this.setState({
      modalVisible: false,
      category_color: category_color
    });
  };

  handleOk = category_color => {
    this.setState(
      {
        modalVisible: false,
        category_color: category_color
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
      category_color,
      modalVisible
    } = this.state;

    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
        <Menu.Item key="jpg">
          <a onClick={() => this.downloadButton("jpg")}>下载 JPEG 图片</a>
        </Menu.Item>
        <Menu.Item key="pdf">
          <a onClick={() => this.downloadButton("pdf")}>下载 PDF 文件</a>
        </Menu.Item>
        <Menu.Item key="svg">
          <a onClick={() => this.downloadButton("svg")}>下载 SVG 文件</a>
        </Menu.Item>
      </Menu>
    );

    return (
      <div className="plot bar-plot">
        <ColorMpdalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: heatMapcolorArr,
            valueArr: heatMapColor,
            color_name: chartParam.color_name,
            formValueChange: this.formValueChange,
            reset: this.state.resetColor
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1" style={{ position: "relative" }}>
            <div
              className="menu-down-container"
              style={{ right: "30px", top: "100px" }}
            >
              <Dropdown overlay={downMenu} placement="bottomCenter">
                <Icon
                  type="menu"
                  style={{
                    fontSize: "20px",
                    cursor: "pointer"
                  }}
                />
              </Dropdown>
            </div>
            <CloudTitleComponent
              helpBool={true}
              title="交互原值热图"
              helpTitle="查看帮助"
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

            <UploadfileComponentOther
              tab={tab}
              downloadUrl={this.state.downloadUrl}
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

            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      图表颜色
                    </div>
                    <Select
                      value={chartParam.color_name}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "color_name", "chartParam")
                      }
                    >
                      {heatMapcolorArr.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            <div className="select-icon-column">
                              <IconFontSymbol icon={item.icon} />
                              <span>{item.name}</span>
                            </div>
                          </Option>
                        );
                      })}
                    </Select>

                    <IconFontSymbol
                      icon={"icon-add_group"}
                      style={{
                        marginLeft: "10px",
                        fontSize: "20px",
                        cursor: "pointer"
                      }}
                      onClick={this.modalContent}
                    />
                  </div>

                  <div
                    className="chart-type"
                    style={{ paddingBottom: "0", borderBottom: "none" }}
                  >
                    <div className="chart-type-item1 new-chart-title">
                      图表类型
                    </div>
                    <div className="chart-type-item2">
                      <div className="chart-top form-element">
                        <SelectedIcon
                          selectClick={this.selectClick}
                          selected={this.state.selected}
                          iconSelectedArr={this.state.iconSelectedArr}
                        />
                      </div>
                    </div>
                  </div>
                </ItemListContainer>

                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={xaxisParam.x_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_font",
                          "xaxisParam",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={xaxisParam.x_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_size",
                          "xaxisParam",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: xaxisParam.x_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_text_color)}
                        </div>
                        <div className="xaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-text-color-colpick"></div>
                  </div>

                  <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingTop: 0 }}
                  >
                    <div className="chart-color-item1 new-chart-title">
                      角度
                    </div>
                    <Select
                      value={xaxisParam.rotate}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "rotate", "xaxisParam")
                      }
                    >
                      {["0", "30", "45", "60", "90"].map((item, index) => {
                        return (
                          <Option key={index} value={item}>
                            {item}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>
                </ItemListContainer>

                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={yaxisParam.y_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_font",
                          "yaxisParam",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={yaxisParam.y_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_size",
                          "yaxisParam",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: yaxisParam.y_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_text_color)}
                        </div>
                        <div className="yaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-text-color-colpick"></div>
                  </div>
                </ItemListContainer>

                <LegendSet
                  legendState={this.state.legendState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.legendState}>
                  <div className="family" style={{ marginTop: "20px" }}>
                    <div className="family-item1 new-chart-title">位置</div>
                    <Radio.Group
                      onChange={e => this.radioChange(e, "legend_position")}
                      value={legendParam.legend_position}
                      // disabled={chartParam.plot_type == "radar"}
                    >
                      <Radio value="bottom">水平</Radio>
                      <Radio value="right">垂直</Radio>
                    </Radio.Group>
                  </div>

                  <div
                    className="chart-style"
                    style={{
                      borderBottom: "none",
                      paddingBottom: 0,
                      paddingTop: "0px"
                    }}
                  >
                    <div className="chart-style-item1 new-chart-title">
                      宽度
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        paddingLeft: "10px"
                      }}
                    >
                      <Slider
                        min={10}
                        max={100}
                        step={10}
                        value={Number(legendParam.legend_width)}
                        onChange={value =>
                          this.transparencyChange(value, "legend_width")
                        }
                        style={{
                          width: 220,
                          marginLeft: 0,
                          marginRight: 0,
                          position: "relative",
                          top: 0
                        }}
                      />
                    </div>
                  </div>

                  <div
                    className="chart-style"
                    style={{
                      borderBottom: "none",
                      paddingTop: 0,
                      marginBottom: "10px"
                    }}
                  >
                    <div className="chart-style-item1 new-chart-title"></div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        paddingLeft: "8px"
                      }}
                    >
                      <span>1</span>
                      <Input
                        style={{
                          width: "52px",
                          marginLeft: "80px",
                          marginRight: "70px"
                        }}
                        disabled={true}
                        value={legendParam.legend_width}
                      />
                      <span>20</span>
                    </div>
                  </div>

                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={legendParam.legend_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_font",
                          "legendParam",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={legendParam.legend_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_size",
                          "legendParam",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: legendParam.legend_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_text_color)}
                        </div>
                        <div className="legend-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-text-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default RadarHeatMap;
