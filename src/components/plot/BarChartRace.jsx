import React, { Component } from "react";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import am4themes_animated from "@amcharts/amcharts4/themes/animated";
import {
  Input,
  Select,
  Menu,
  Slider,
  Dropdown,
  Checkbox,
  Radio,
  Icon,
  message
} from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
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
import { coloArr, valueArr } from "../common/analysisCommon/FormComponent";
import { IconFontSymbol, IconFont } from "../common/IconFontComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  XaxisSet,
  YaxisSet,
  TagSet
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
am4core.useTheme(am4themes_animated);

class BarChartRace extends Component {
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
      tagState: false,
      chartParam: {
        color_name: "first_color",
        opacity: 0.5,
        radius: 0,
        display: true,
        orderBy: "des",
        step: "4000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: "12",
        x_text_color: "#000000",
        rotate: "0"
      },
      tagParam: {
        tagDisabled: true,
        tagNumberDisabled: true,
        tag_number_text_color: "#000000",
        tag_number_text_font: "Arial",
        tag_number_text_size: "12",
        tag_text_color: "#000000",
        tag_text_font: "Arial",
        tag_text_size: "50"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: "12",
        y_text_color: "#000000"
      },
      width: 0,
      height: 0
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

    if (storageFn("BarChartRace")) {
      let plot = JSON.parse(storageFn("BarChartRace"));
      this.chartOpen = plot.noState.chartOpen;
      this.setState(
        {
          ...plot.submit,
          ...plot.other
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
    let { chartParam, tagParam, xaxisParam, yaxisParam } = this.state;
    let param = {
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      tagParam: tagParam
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
    storageDel("BarChartRace");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=RaceBarplot").then(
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
    const { graphState, xaxisState, yaxisState, tagState } = this.state;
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
      case "tag":
        this.setState({
          tagState: !tagState
        });
        break;
    }
  };

  formValueChange = (value, name, param) => {
    const { chartParam, xaxisParam, yaxisParam, tagParam } = this.state;
    if (param === "chartParam") {
      chartParam[name] = value;
      this.createChart();
    } else if (param === "xaxisParam") {
      xaxisParam[name] = value;
      this.updateMethod("xaxisParam");
    } else if (param === "tagParam") {
      tagParam[name] = value;
      this.updateMethod("tagParam");
    } else {
      yaxisParam[name] = value;
      this.updateMethod("yaxisParam");
    }
    this.setState({
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      tagParam: tagParam
    });
    this.updateFn();
  };

  transparencyChange = (value, name) => {
    const { chartParam } = this.state;
    chartParam[name] = value;
    this.setState({
      chartParam: chartParam
    });
    this.seriesOther.columns.template.fillOpacity = value;
    this.updateFn();
  };

  switchChange = (checked, name) => {
    const tagParam = this.state.tagParam;
    tagParam[name] = checked;
    if (name == "tagDisabled") {
      this.labelOther.fillOpacity = checked ? 1 : 0;
    } else {
    }
    this.setState({
      tagParam: tagParam
    });
  };

  radioChange = (e, name) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = name == "display" ? e.target.checked : e.target.value;
    this.setState(
      {
        chartParam: chartParam
      },
      () => {
        if (name == "orderBy") {
          this.createChart();
        } else {
          this.playButtonOther.y = am4core.percent(
            chartParam.display ? 95 : 130
          );
        }
        this.updateFn();
      }
    );
  };

  updateMethod = param => {
    const { xaxisParam, yaxisParam, tagParam } = this.state;
    if (param == "xaxisParam") {
      this.labels_template_x.fill = xaxisParam.x_text_color;
      this.labels_template_x.fontSize = xaxisParam.x_text_size;
      this.labels_template_x.fontFamily = xaxisParam.x_title_font;
      this.labels_template_x.rotation = xaxisParam.rotate;

      this.xTitle.text = xaxisParam.x_title;
      this.xTitle.fill = xaxisParam.x_title_color;
      this.xTitle.fontSize = xaxisParam.x_title_size;
      this.xTitle.fontFamily = xaxisParam.x_title_font;
    } else if (param == "tagParam") {
      this.labelOther.fontSize = tagParam.tag_text_size;
      this.labelOther.fontFamily = tagParam.tag_text_font;
      this.labelOther.fill = tagParam.tag_text_color;
      // this.labelBullet.label.fill = tagParam.tag_number_text_color;
      // this.labelBullet.label.fontSize = tagParam.tag_number_text_size;
      // this.labelBullet.label.fontFamily = tagParam.tag_number_text_font;
    } else {
      this.labels_template_y.fill = yaxisParam.y_text_color;
      this.labels_template_y.fontSize = yaxisParam.y_text_size;
      this.labels_template_y.fontFamily = yaxisParam.y_title_font;

      this.yTitle.text = yaxisParam.y_title;
      this.yTitle.fill = yaxisParam.y_title_color;
      this.yTitle.fontSize = yaxisParam.y_title_size;
      this.yTitle.fontFamily = yaxisParam.y_title_font;
    }
  };

  colorSelectWrap = () => {
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
    this.colorSelect(".tag-text-color", ".tag-text-color-colpick");
    this.colorSelect(
      ".tag-number-text-color",
      ".tag-number-text-color-colpick"
    );
  };

  fixColor = val => {
    const { xaxisParam, yaxisParam, tagParam } = this.state;
    if (val === ".xaxis-color") {
      return colorPrefix(xaxisParam.x_title_color);
    } else if (val === ".yaxis-color") {
      return colorPrefix(yaxisParam.y_title_color);
    } else if (val === ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
    } else if (val === ".tag-text-color") {
      return colorPrefix(tagParam.tag_text_color);
    } else if (val === ".tag-number-text-color") {
      return colorPrefix(tagParam.tag_number_text_color);
    } else {
      return colorPrefix(yaxisParam.y_text_color);
    }
  };

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        const { xaxisParam, yaxisParam, tagParam } = this.state;
        if (val === ".xaxis-color") {
          xaxisParam.x_title_color = "#" + hex;
          this.updateMethod("xaxisParam");
        } else if (val === ".yaxis-color") {
          yaxisParam.y_title_color = "#" + hex;
          this.updateMethod("yaxisParam");
        } else if (val === ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
          this.updateMethod("xaxisParam");
        } else if (val === ".tag-text-color") {
          tagParam.tag_text_color = "#" + hex;
          this.updateMethod("tagParam");
        } else if (val === ".tag-number-text-color") {
          tagParam.tag_number_text_color = "#" + hex;
          this.updateMethod("tagParam");
        } else {
          yaxisParam.y_text_color = "#" + hex;
          this.updateMethod("yaxisParam");
        }
        this.setState({
          xaxisParam: xaxisParam,
          yaxisParam: yaxisParam,
          tagParam: tagParam
        });
        this.updateFn();
        $(el).colpickHide();
      }
    });
  };

  createChart = () => {
    const {
      chartData,
      chartParam,
      xaxisParam,
      yaxisParam,
      tagParam
    } = this.state;
    let colorArr = valueArr[chartParam.color_name];
    let backup_color = [...valueArr[chartParam.color_name]];
    for (let i = 0; i < 10; i++) {
      colorArr = colorArr.concat(backup_color);
    }

    let allValue = [];
    chartData.forEach(item => {
      item.data.forEach(data => {
        allValue.push(data.value);
      });
    });

    let chart = am4core.create("chartdiv", am4charts.XYChart);
    let stepDuration = Number(chartParam.step);

    // chart.numberFormatter.bigNumberPrefixes = [
    //   { number: 1e4, suffix: "万" }
    //   // { number: 1e6, suffix: "M" },
    //   // { number: 1e9, suffix: "B" }
    // ];

    let label = chart.plotContainer.createChild(am4core.Label);
    this.labelOther = label;
    this.labelOther.x = am4core.percent(97);
    this.labelOther.y = am4core.percent(95);
    this.labelOther.horizontalCenter = "right";
    this.labelOther.verticalCenter = "middle";
    this.labelOther.dx = -15;
    this.labelOther.fontSize = tagParam.tag_text_size;
    this.labelOther.fontFamily = tagParam.tag_text_font;
    this.labelOther.fill = tagParam.tag_text_color;
    this.labelOther.fillOpacity = tagParam.tagDisabled ? 1 : 0;

    let playButton = chart.plotContainer.createChild(am4core.PlayButton);
    this.playButtonOther = playButton;
    this.playButtonOther.x = am4core.percent(97);
    this.playButtonOther.y = am4core.percent(chartParam.display ? 95 : 130);
    this.playButtonOther.dy = -2;
    this.playButtonOther.verticalCenter = "middle";
    this.playButtonOther.events.on("toggled", function (event) {
      if (event.target.isActive) {
        play();
      } else {
        stop();
      }
    });

    let categoryAxis = chart.yAxes.push(new am4charts.CategoryAxis());
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.dataFields.category = "name";
    categoryAxis.renderer.minGridDistance = 1;
    categoryAxis.renderer.inversed = chartParam.orderBy == "asc" ? false : true;
    categoryAxis.renderer.grid.template.disabled = true;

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

    let valueAxis = chart.xAxes.push(new am4charts.ValueAxis());
    valueAxis.min = 0;
    valueAxis.rangeChangeEasing = am4core.ease.linear;
    valueAxis.rangeChangeDuration = stepDuration;
    valueAxis.extraMax = 0.1;

    this.labels_template_y = valueAxis.renderer.labels.template;
    this.labels_template_y.fill = yaxisParam.y_text_color;
    this.labels_template_y.fontSize = yaxisParam.y_text_size;
    this.labels_template_y.fontFamily = yaxisParam.y_text_font;

    this.yTitle = valueAxis.title;
    this.yTitle.text = yaxisParam.y_title;
    this.yTitle.fill = yaxisParam.y_title_color;
    this.yTitle.fontSize = yaxisParam.y_title_size;
    this.yTitle.fontFamily = yaxisParam.y_title_font;

    let series = chart.series.push(new am4charts.ColumnSeries());
    this.seriesOther = series;
    this.seriesOther.dataFields.categoryY = "name";
    this.seriesOther.dataFields.valueX = "value";
    this.seriesOther.tooltipText = "{valueX.value}";
    this.seriesOther.columns.template.strokeOpacity = 0;
    this.seriesOther.columns.template.fillOpacity = chartParam.opacity;
    this.seriesOther.columns.template.column.cornerRadiusBottomRight = 5;
    this.seriesOther.columns.template.column.cornerRadiusTopRight = 5;
    this.seriesOther.interpolationDuration = stepDuration;
    this.seriesOther.interpolationEasing = am4core.ease.linear;

    this.labelBullet = series.bullets.push(new am4charts.LabelBullet());
    this.labelBullet.label.horizontalCenter = "left";
    this.labelBullet.label.text =
      "{values.valueX.workingValue.formatNumber('#.')}";
    // "{values.valueX.workingValue.formatNumber('#.0as')}";
    this.labelBullet.label.textAlign = "end";
    this.labelBullet.label.dx = 10;
    this.labelBullet.label.fill = tagParam.tag_number_text_color;
    this.labelBullet.label.fontSize = tagParam.tag_number_text_size;
    this.labelBullet.label.fontFamily = tagParam.tag_number_text_font;

    chart.zoomOutButton.disabled = true;

    this.seriesOther.columns.template.adapter.add(
      "fill",
      function (fill, target) {
        return colorArr[target.dataItem.index];
      }
    );

    let year = 0;
    label.text = chartData[0].category;
    let interval;

    function play() {
      interval = setInterval(function () {
        nextYear();
      }, stepDuration);
      nextYear();
    }

    function stop() {
      if (interval) {
        clearInterval(interval);
      }
    }

    function nextYear() {
      year++;
      if (year > chartData.length - 1) {
        year = 0;
      }

      let newData = chartData[year].data;
      let itemsWithNonZero = 0;
      for (let i = 0; i < chart.data.length; i++) {
        chart.data[i].value = newData[i].value;
        if (chart.data[i].value > 0) {
          itemsWithNonZero++;
        }
      }
      if (year == 0) {
        series.interpolationDuration = stepDuration / 4;
        valueAxis.rangeChangeDuration = stepDuration / 4;
      } else {
        series.interpolationDuration = stepDuration;
        valueAxis.rangeChangeDuration = stepDuration;
      }
      chart.invalidateRawData();
      label.text = chartData[year].category;
      categoryAxis.zoom({
        start: 0,
        end: itemsWithNonZero / categoryAxis.dataItems.length
      });
    }

    categoryAxis.sortBySeries = series;
    chart.data = JSON.parse(JSON.stringify(chartData[year].data));
    categoryAxis.zoom({ start: 0, end: 1 / chart.data.length });

    series.events.on("inited", function () {
      setTimeout(function () {
        playButton.isActive = true;
      }, 2000);
    });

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
    });
  };

  paramsFn = () => {
    const params = {};
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      tagParam,
      plot_file_path
    } = this.state;
    let plot_param = Object.assign(
      {},
      chartParam,
      xaxisParam,
      tagParam,
      yaxisParam
    );
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["plot_name"] = "RaceBarplot";
    return params;
  };

  saveArg = () => {
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      chartData,
      tagParam
    } = this.state;
    const stateValue = this.state;
    const plotparams = {
      submit: {
        chartParam: chartParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam,
        tagParam: tagParam
      },
      other: {
        data: stateValue.data,
        columns: stateValue.columns,
        fileState: stateValue.fileState,
        graphState: stateValue.graphState,
        xaxisState: stateValue.xaxisState,
        yaxisState: stateValue.yaxisState,
        tagState: stateValue.tagState,
        submitState: stateValue.submitState,
        project_id: stateValue.project_id,
        chartData: chartData,
        plot_file_path: stateValue.plot_file_path
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("BarChartRace", JSON.stringify(plotparams));
  };

  updateFn = debounceOther(() => {
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      tagParam,
      project_id
    } = this.state;
    let params = {};
    params["project_id"] = project_id;
    let plot_param = Object.assign(
      {},
      chartParam,
      xaxisParam,
      yaxisParam,
      tagParam
    );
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
      prefix: "赛跑条形图",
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
      tagParam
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
              title="赛跑条形图"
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
                      {coloArr.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            <span
                              style={{ position: "absolute", top: "-35px" }}
                            >
                              <IconFontSymbol
                                icon={item.icon}
                                style={{ fontSize: "100px" }}
                              />
                            </span>
                            <span style={{ marginRight: "110px" }}></span>
                            {item.name}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      透明度
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <IconFont
                        icon="icon-transparent"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                      <Slider
                        min={0}
                        max={1}
                        step={0.01}
                        value={chartParam.opacity}
                        onChange={value =>
                          this.transparencyChange(value, "opacity")
                        }
                        style={{
                          width: 144,
                          marginLeft: 20,
                          marginRight: 20,
                          position: "relative",
                          top: 2
                        }}
                      />
                      <IconFont
                        icon="icon-opaque"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      动画速率
                    </div>
                    <div className="chart-style-item2">
                      <Input
                        type="number"
                        value={chartParam.step}
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "step",
                            "chartParam"
                          )
                        }
                        style={{ width: "100px" }}
                        className="caption-item2"
                      />
                      <span style={{ marginLeft: "10px", fontSize: "16px" }}>
                        ms
                      </span>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      排序方式
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "orderBy")}
                        value={chartParam.orderBy}
                      >
                        <Radio value="asc">升序</Radio>
                        <Radio value="des">降序</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      播放按钮
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.display}
                        onChange={e => this.radioChange(e, "display")}
                      >
                        <span className="check-val">显示</span>
                      </Checkbox>
                    </div>
                  </div>

                  {/* <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingTop: 0 }}
                  >
                    <div className="chart-style-item1 new-chart-title">
                      圆弧弧度
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <IconFont
                        icon="icon-transparent"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                      <Slider
                        min={0}
                        max={50}
                        step={1}
                        value={chartParam.radius}
                        onChange={value =>
                          this.transparencyChange(value, "radius")
                        }
                        style={{
                          width: 144,
                          marginLeft: 20,
                          marginRight: 20,
                          position: "relative",
                          top: 2
                        }}
                      />
                      <IconFont
                        icon="icon-opaque"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                    </div>
                  </div> */}
                </ItemListContainer>

                <TagSet
                  tagState={this.state.tagState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.tagState}>
                  {/* <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      数值标签
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={tagParam.tagNumberDisabled}
                        onChange={e =>
                          this.switchChange(
                            e.target.checked,
                            "tagNumberDisabled"
                          )
                        }
                      >
                        <span className="check-val">显示</span>
                      </Checkbox>
                    </div>
                  </div>
                  <div
                    style={{
                      display: tagParam.tagNumberDisabled ? "block" : "none",
                      marginTop: "10px"
                    }}
                  >
                    <div className="family">
                      <div className="family-item1 new-chart-title">字体</div>
                      <Select
                        value={tagParam.tag_number_text_font}
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "tag_number_text_font",
                            "tagParam",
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
                        value={tagParam.tag_number_text_size}
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "tag_number_text_size",
                            "tagParam",
                            "tag"
                          )
                        }
                        className="size-item2 new-size-item2"
                      >
                        {[
                          "20",
                          "30",
                          "40",
                          "50",
                          "60",
                          "70",
                          "80",
                          "90",
                          "100"
                        ].map(val => (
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
                            style={{
                              background: tagParam.tag_number_text_color
                            }}
                            className="color-template-bg"
                          ></div>
                          <div className="color-template-val">
                            {colorRgb(tagParam.tag_number_text_color)}
                          </div>
                          <div className="tag-number-text-color color-template-icon">
                            <img
                              src={require("../../image/color_template.png")}
                              alt=""
                            />
                          </div>
                        </div>
                      </div>
                      <div className="colpick-move tag-number-text-color-colpick"></div>
                    </div>
                  </div> */}

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      分类标签
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={tagParam.tagDisabled}
                        onChange={e =>
                          this.switchChange(e.target.checked, "tagDisabled")
                        }
                      >
                        <span className="check-val">显示</span>
                      </Checkbox>
                    </div>
                  </div>
                  <div
                    style={{
                      display: tagParam.tagDisabled ? "block" : "none",
                      marginTop: "10px"
                    }}
                  >
                    <div className="family">
                      <div className="family-item1 new-chart-title">字体</div>
                      <Select
                        value={tagParam.tag_text_font}
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "tag_text_font",
                            "tagParam",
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
                        value={tagParam.tag_text_size}
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "tag_text_size",
                            "tagParam",
                            "tag"
                          )
                        }
                        className="size-item2 new-size-item2"
                      >
                        {[
                          "20",
                          "30",
                          "40",
                          "50",
                          "60",
                          "70",
                          "80",
                          "90",
                          "100"
                        ].map(val => (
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
                            style={{ background: tagParam.tag_text_color }}
                            className="color-template-bg"
                          ></div>
                          <div className="color-template-val">
                            {colorRgb(tagParam.tag_text_color)}
                          </div>
                          <div className="tag-text-color color-template-icon">
                            <img
                              src={require("../../image/color_template.png")}
                              alt=""
                            />
                          </div>
                        </div>
                      </div>
                      <div className="colpick-move tag-text-color-colpick"></div>
                    </div>
                  </div>
                </ItemListContainer>

                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={yaxisParam.y_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "y_title",
                          "yaxisParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={yaxisParam.y_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_font",
                          "yaxisParam"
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
                      value={yaxisParam.y_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_size",
                          "yaxisParam"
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
                          style={{ background: yaxisParam.y_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_title_color)}
                        </div>
                        <div className="yaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-color-colpick"></div>
                  </div>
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

                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={xaxisParam.x_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "x_title",
                          "xaxisParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={xaxisParam.x_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_font",
                          "xaxisParam"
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
                      value={xaxisParam.x_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_size",
                          "xaxisParam"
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
                          style={{ background: xaxisParam.x_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_title_color)}
                        </div>
                        <div className="xaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-color-colpick"></div>
                  </div>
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
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default BarChartRace;
