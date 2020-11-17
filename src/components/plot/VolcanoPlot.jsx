import React, { Component } from "react";
import * as d3 from "d3";
import {
  Input,
  Select,
  Checkbox,
  Menu,
  Dropdown,
  Icon,
  message,
  Tabs
} from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import {
  columnsData,
  storageFn,
  storageDel,
  colorPrefix
} from "../../utils/utils";
import {
  colorRgb,
  dataConversion,
  debounceOther,
  removeColPickMethod,
  stripscript,
  dataReorganization
} from "../../utils/tableMethods";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet,
  LegendSet,
  ParameterSet
} from "../common/plotCommon/SetComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import $ from "jquery";
import api from "../../fetch/fetch";
import "../../style/barplot";
import "../../style/InteStripBarplot";

const { Option } = Select;
const { TabPane } = Tabs;
const maintitleFont = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "微软雅黑", value: "Microsoft Yahei" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];
const maintitleFontsize = [
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20"
];
const circle_size_arr = [
  "0.4",
  "0.8",
  "1.2",
  "1.6",
  "2.0",
  "2.4",
  "2.8",
  "3.2"
];

class VolcanoPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      project_id: "",
      plotTitle: "交互火山图示例",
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
      submitTxt: "提交绘图",
      isFontweight: false,
      graphState: false, //图表设置
      parameterState: false,
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      legendState: false,
      chartParam: {
        color_name: "first_color",
        add_border: true,
        circle_size: "2.0",
        down_color: "#0000FF",
        nodiff_color: "#c0c0c0",
        up_color: "#FF0000"
      },
      parameterParam: {
        FC: "2",
        sigLevel: "0.05",
        ylimit: ""
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_text_size: "12",
        x_text_font: "Arial",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_text_size: "12",
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      legendParam: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },

      container_width: 0,
      width: 0,
      height: 0,
      margin: {
        top: 40,
        right: 80,
        bottom: 50,
        left: 80
      },

      chartData: [],
      A_max: 0,
      A_min: 0,
      Y_max: 0,
      Y_min: 0,
      X_max: 0,
      X_min: 0,
      regulationArr: [],
      hline: 0,
      vline: 0,

      selectValue: "first-image"
    };
    this.chartOpen = false; //默认是false
    this.timer = null; //定时器
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);

    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });

    if (storageFn("VolcanoPlot")) {
      var plot = JSON.parse(storageFn("VolcanoPlot"));
      this.chartOpen = plot.noState.chartOpen;
      plot.submit.parameterParam["ylimit"] =
        plot.submit.parameterParam["ylimit"] == "None"
          ? ""
          : plot.submit.parameterParam["ylimit"];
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
    let {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      parameterParam,
      legendParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam,
      parameterParam: parameterParam
    };

    handleFetchPostJson("/plottool/volc_preview/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          resource = res.data.plot_data,
          param_data = res.data.param_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (
            key == "color_name" ||
            key == "circle_size" ||
            key == "add_border" ||
            key == "down_color" ||
            key == "nodiff_color" ||
            key == "up_color"
          ) {
            param["chartParam"][key] = value;
          }
          if (key.split("_")[0] == "main") {
            param["themeParam"][key] = value;
          }
          if (key.split("_")[0] == "x") {
            param["xaxisParam"][key] = value;
          }
          if (key.split("_")[0] == "y") {
            param["yaxisParam"][key] = value;
          }
          if (key.split("_")[0] == "legend") {
            param["legendParam"][key] = value;
          }
          if (key == "FC" || key == "sigLevel" || key == "ylimit") {
            param["parameterParam"][key] =
              key == "ylimit" ? (value == "None" ? "" : value) : value;
          }
        }
        const plot_data = resource.plot_data;
        let chartData = [],
          regulationArr = [];
        for (let key in plot_data) {
          let obj = {};
          obj["name"] = key;
          obj["A"] = plot_data[key]["A"];
          obj["X"] = plot_data[key]["x"];
          obj["Y"] = plot_data[key]["y"];
          obj["Regu"] = plot_data[key]["Regu"];
          regulationArr.push(plot_data[key]["Regu"]);
          chartData.push(obj);
        }
        const A_max = d3.max(chartData, d => {
            return d.A;
          }),
          A_min = d3.min(chartData, d => {
            return d.A;
          }),
          X_max = d3.max(chartData, d => {
            return d.X;
          }),
          X_min = d3.min(chartData, d => {
            return d.X;
          }),
          Y_max = d3.max(chartData, d => {
            return d.Y;
          }),
          Y_min = d3.min(chartData, d => {
            return d.Y;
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
            A_max: A_max,
            A_min: A_min,
            Y_max: Y_max,
            Y_min: Y_min,
            X_max: X_max,
            X_min: X_min,
            regulationArr: [...new Set(regulationArr)],
            vline: resource.vline,
            hline: resource.hline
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
            width: clientWidth * 0.95,
            height: clientHeight * 0.85,
            container_width: clientWidth * 0.95
          },
          () => {
            this.createVolcanoChart();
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
          this.getShowTable(this.props.args.path, "data_file");
        }
      );
    }
  }

  getShowTable = path => {
    handleFetchPostJson("plot/show_file/", { path: path }).then(res => {
      if (res.data.code === 2000) {
        let data = dataReorganization(
          res.data.show_data.length > 51
            ? res.data.show_data.slice(0, 51)
            : res.data.show_data
        );
        this.setState(
          {
            data: data.data,
            columns: data.columns,
            error: "文件上传成功",
            uploadState: true,
            isFontweight: true
          },
          () => {
            this.timer = setTimeout(() => {
              this.setState({
                uploadState: false,
                error: ""
              });
            }, 3000);
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    storageDel("tab");
    storageDel("VolcanoPlot");
    clearTimeout(this.timer);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/volc_sample/").then(res => {
      if (res.data.code === 2000) {
        const data = res.data.data;
        const dataSource = dataReorganization(
          data.show_data.length > 51
            ? data.show_data.slice(0, 51)
            : data.show_data
        );
        const resource = res.data.json;
        const plot_data = resource.plot_data;
        let chartData = [],
          regulationArr = [];
        for (let key in plot_data) {
          let obj = {};
          obj["name"] = key;
          obj["A"] = plot_data[key]["A"];
          obj["X"] = plot_data[key]["x"];
          obj["Y"] = plot_data[key]["y"];
          obj["Regu"] = plot_data[key]["Regu"];
          regulationArr.push(plot_data[key]["Regu"]);
          chartData.push(obj);
        }
        const A_max = d3.max(chartData, d => {
            return d.A;
          }),
          A_min = d3.min(chartData, d => {
            return d.A;
          }),
          X_max = d3.max(chartData, d => {
            return d.X;
          }),
          X_min = d3.min(chartData, d => {
            return d.X;
          }),
          Y_max = d3.max(chartData, d => {
            return d.Y;
          }),
          Y_min = d3.min(chartData, d => {
            return d.Y;
          });
        this.setState(
          {
            plot_file_path: data.data_path,
            downloadUrl: data.data_path,
            isFontweight: isFontweight,
            columns: dataSource.columns,
            data: dataSource.data,
            error: "",
            submitState: 0,

            chartData: chartData,
            A_max: A_max,
            A_min: A_min,
            Y_max: Y_max,
            Y_min: Y_min,
            X_max: X_max,
            X_min: X_min,
            regulationArr: [...new Set(regulationArr)],
            vline: resource.vline,
            hline: resource.hline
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
    });
  };

  showUpload = () => {
    const select = this.state.select;
    this.setState({
      select: select ? false : true,
      error: ""
    });
  };

  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(index);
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

  tabChange = value => {
    this.setState(
      {
        selectValue: value
      },
      () => {
        this.resizeChange();
      }
    );
  };

  diagramFn = name => {
    if (!storageFn("token") || !this.chartOpen) return;
    const {
      graphState,
      themeState,
      xaxisState,
      yaxisState,
      legendState,
      parameterState
    } = this.state;
    switch (name) {
      case "graph":
        this.setState(() => ({
          graphState: !graphState
        }));
        break;
      case "theme":
        this.setState(() => ({
          themeState: !themeState
        }));
        break;
      case "xaxis":
        this.setState(() => ({
          xaxisState: !xaxisState
        }));
        break;
      case "yaxis":
        this.setState(() => ({
          yaxisState: !yaxisState
        }));
        break;
      case "legend":
        this.setState(() => ({
          legendState: !legendState
        }));
        break;
      case "parameter":
        this.setState(() => ({
          parameterState: !parameterState
        }));
        break;
    }
  };

  formValueChange = (value, name, param, types) => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      parameterParam
    } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      this.createVolcanoChart();
    } else if (param == "parameterParam") {
      parameterParam[name] = value;
    } else if (param == "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param);
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
      this.updateMethod(param);
      if (types == "tag") {
        this.updateMethodTag(param);
      }
    } else if (param == "legendParam") {
      legendParam[name] = value;
      this.updateMethod(param);
    } else {
      yaxisParam[name] = value;
      this.updateMethod(param);
      if (types == "tag") {
        this.updateMethodTag(param);
      }
    }
    this.setState(
      {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam,
        legendParam: legendParam,
        parameterParam: parameterParam,
        isParameter: param == "parameterParam" ? true : false
      },
      () => {
        this.updateFn();
      }
    );
  };

  updateMethodTag = type => {
    const { xaxisParam, yaxisParam, selectValue, legendParam } = this.state;
    const charts =
      selectValue == "first-image"
        ? d3.select(".charts1")
        : d3.select(".charts2");
    if (type == "xaxisParam") {
      charts
        .selectAll(".xAxis-container")
        .selectAll("text")
        .attr("fill", xaxisParam.x_text_color)
        .attr("font-size", xaxisParam.x_text_size)
        .attr("font-family", xaxisParam.x_text_font);
    } else if (type == "legendParam") {
      charts
        .selectAll(".legend-container")
        .selectAll("text")
        .attr("fill", legendParam.legend_text_color)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-family", legendParam.legend_text_font);
    } else {
      charts
        .selectAll(".yAxis-container")
        .selectAll("text")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-size", yaxisParam.y_text_size)
        .attr("font-family", yaxisParam.y_text_font);
    }
  };

  updateMethod = type => {
    const {
      themeParam,
      xaxisParam,
      yaxisParam,
      selectValue,
      legendParam
    } = this.state;
    const charts =
      selectValue == "first-image"
        ? d3.select(".charts1")
        : d3.select(".charts2");
    if (type == "themeParam") {
      charts
        .selectAll(".main-title-container")
        .selectAll("text")
        .text(themeParam.main_title)
        .attr("fill", themeParam.main_title_color)
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font);
    } else if (type == "xaxisParam") {
      charts
        .selectAll(".xAxis-title-container")
        .selectAll("text")
        .text(xaxisParam.x_title)
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-size", xaxisParam.x_title_size)
        .attr("font-family", xaxisParam.x_title_font);
    } else if (type == "legendParam") {
      charts
        .selectAll(".legend-container")
        .selectAll("text")
        .attr("fill", legendParam.legend_text_color)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-family", legendParam.legend_text_font);
    } else {
      charts
        .selectAll(".yAxis-title-container")
        .selectAll("text")
        .text(yaxisParam.y_title)
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    }
  };

  plotStyleFn = e => {
    const chartParam = this.state.chartParam;
    chartParam["add_border"] = e.target.checked;
    this.setState(
      {
        chartParam: chartParam,
        isParameter: false
      },
      () => {
        this.createVolcanoChart();
        this.updateFn();
      }
    );
  };

  colorSelectWrap = () => {
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
    this.colorSelect(".legend-text-color", ".legend-text-color-colpick");
    this.colorSelect(".legend-text-color", ".legend-text-color-colpick");
    this.colorSelect(".chartparamcolor-up", ".chartparamcolor-up-colpick");
    this.colorSelect(
      ".chartparamcolor-nodiff",
      ".chartparamcolor-nodiff-colpick"
    );
    this.colorSelect(".chartparamcolor-down", ".chartparamcolor-down-colpick");
  };

  fixColor = val => {
    const {
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartParam
    } = this.state;
    if (val == ".chartparamcolor-up") {
      return colorPrefix(chartParam.up_color);
    } else if (val == ".chartparamcolor-down") {
      return colorPrefix(chartParam.down_color);
    } else if (val == ".chartparamcolor-nodiff") {
      return colorPrefix(chartParam.nodiff_color);
    } else if (val == ".theme-color") {
      return colorPrefix(themeParam.maintitle_color);
    } else if (val == ".xaxis-color") {
      return colorPrefix(xaxisParam.x_title_color);
    } else if (val == ".yaxis-color") {
      return colorPrefix(yaxisParam.y_title_color);
    } else if (val == ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
    } else if (val == ".legend-text-color") {
      return colorPrefix(legendParam.legend_text_color);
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
        const {
          themeParam,
          xaxisParam,
          yaxisParam,
          legendParam,
          chartParam
        } = this.state;
        if (val == ".theme-color") {
          themeParam.main_title_color = "#" + hex;
          this.updateMethod("themeParam");
        } else if (val == ".xaxis-color") {
          xaxisParam.x_title_color = "#" + hex;
          this.updateMethod("xaxisParam");
        } else if (val == ".yaxis-color") {
          yaxisParam.y_title_color = "#" + hex;
          this.updateMethod("yaxisParam");
        } else if (val == ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
          this.updateMethodTag("xaxisParam");
        } else if (val == ".legend-text-color") {
          legendParam.legend_text_color = "#" + hex;
          this.updateMethodTag("legendParam");
        } else if (val == ".yaxis-text-color") {
          yaxisParam.y_text_color = "#" + hex;
          this.updateMethodTag("yaxisParam");
        } else if (val == ".chartparamcolor-up") {
          chartParam.up_color = "#" + hex;
          this.createVolcanoChart();
        } else if (val == ".chartparamcolor-down") {
          chartParam.down_color = "#" + hex;
          this.createVolcanoChart();
        } else {
          chartParam.nodiff_color = "#" + hex;
          this.createVolcanoChart();
        }

        this.setState(
          {
            themeParam: themeParam,
            xaxisParam: xaxisParam,
            yaxisParam: yaxisParam,
            legendParam: legendParam,
            chartParam: chartParam,
            isParameter: false
          },
          () => {
            this.updateFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  updateFn = debounceOther(() => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      project_id,
      parameterParam,
      isParameter
    } = this.state;
    let params = {};
    params["project_id"] = project_id;
    let plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      parameterParam
    );
    plot_param["ylimit"] =
      parameterParam.ylimit.trim() === "" ? "None" : parameterParam.ylimit;
    params["plot_param"] = plot_param;
    handleFetchPut("/plottool/volcano/", params).then(res => {
      if (res.data.code === 2000) {
        this.chartOpen = true;
        const resource = res.data.plot_data;
        const plot_data = resource.plot_data;
        let chartData = [],
          regulationArr = [];
        for (let key in plot_data) {
          let obj = {};
          obj["name"] = key;
          obj["A"] = plot_data[key]["A"];
          obj["X"] = plot_data[key]["x"];
          obj["Y"] = plot_data[key]["y"];
          obj["Regu"] = plot_data[key]["Regu"];
          regulationArr.push(plot_data[key]["Regu"]);
          chartData.push(obj);
        }
        const A_max = d3.max(chartData, d => {
            return d.A;
          }),
          A_min = d3.min(chartData, d => {
            return d.A;
          }),
          X_max = d3.max(chartData, d => {
            return d.X;
          }),
          X_min = d3.min(chartData, d => {
            return d.X;
          }),
          Y_max = d3.max(chartData, d => {
            return d.Y;
          }),
          Y_min = d3.min(chartData, d => {
            return d.Y;
          });
        this.setState(
          {
            plotTitle: "火山图",
            submitState: 1
          },
          () => {
            this.saveArg();
            this.resizeChange();
          }
        );

        this.setState(
          {
            plotTitle: "火山图",
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            project_id: res.data.project_id,
            chartData: chartData,
            A_max: A_max,
            A_min: A_min,
            Y_max: Y_max,
            Y_min: Y_min,
            X_max: X_max,
            X_min: X_min,
            regulationArr: [...new Set(regulationArr)],
            vline: resource.vline,
            hline: resource.hline
          },
          () => {
            this.saveArg();
            if (isParameter) {
              this.resizeChange();
            }
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  });

  paramsFn = () => {
    const {
      chartParam,
      parameterParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_file_path
    } = this.state;
    let params = {};
    const plot_param = Object.assign(
      {},
      chartParam,
      parameterParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    plot_param["ylimit"] =
      parameterParam.ylimit.trim() === "" ? "None" : parameterParam.ylimit;
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    return params;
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
    handleFetchPostJson("/plottool/volcano/", params).then(res => {
      if (res.data.code === 2000) {
        this.chartOpen = true;
        const resource = res.data.plot_data;
        const plot_data = resource.plot_data;
        let chartData = [],
          regulationArr = [];
        for (let key in plot_data) {
          let obj = {};
          obj["name"] = key;
          obj["A"] = plot_data[key]["A"];
          obj["X"] = plot_data[key]["x"];
          obj["Y"] = plot_data[key]["y"];
          obj["Regu"] = plot_data[key]["Regu"];
          regulationArr.push(plot_data[key]["Regu"]);
          chartData.push(obj);
        }
        const A_max = d3.max(chartData, d => {
            return d.A;
          }),
          A_min = d3.min(chartData, d => {
            return d.A;
          }),
          X_max = d3.max(chartData, d => {
            return d.X;
          }),
          X_min = d3.min(chartData, d => {
            return d.X;
          }),
          Y_max = d3.max(chartData, d => {
            return d.Y;
          }),
          Y_min = d3.min(chartData, d => {
            return d.Y;
          });
        this.setState(
          {
            plotTitle: "火山图",
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            project_id: res.data.project_id,
            chartData: chartData,
            A_max: A_max,
            A_min: A_min,
            Y_max: Y_max,
            Y_min: Y_min,
            X_max: X_max,
            X_min: X_min,
            regulationArr: [...new Set(regulationArr)],
            vline: resource.vline,
            hline: resource.hline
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

  saveArg = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      parameterParam
    } = this.state;
    const stateValue = this.state;
    const plotparams = {
      submit: {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam,
        legendParam: legendParam,
        parameterParam: parameterParam
      },
      other: {
        data: stateValue.data,
        columns: stateValue.columns,
        plotTitle: stateValue.plotTitle,
        fileState: stateValue.fileState,
        graphState: stateValue.graphState,
        themeState: stateValue.themeState,
        xaxisState: stateValue.xaxisState,
        yaxisState: stateValue.yaxisState,
        parameterState: stateValue.parameterState,
        legendState: stateValue.legendState,
        submitState: stateValue.submitState,
        project_id: stateValue.project_id,

        chartData: stateValue.chartData,
        A_max: stateValue.A_max,
        A_min: stateValue.A_min,
        Y_max: stateValue.Y_max,
        Y_min: stateValue.Y_min,
        X_max: stateValue.X_max,
        X_min: stateValue.X_min,
        regulationArr: [...new Set(stateValue.regulationArr)],
        vline: stateValue.vline,
        hline: stateValue.hline
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("VolcanoPlot", JSON.stringify(plotparams));
  };

  createVolcanoChart = () => {
    const {
      A_max,
      A_min,
      Y_max,
      Y_min,
      X_max,
      X_min,
      chartData,
      width,
      height,
      margin,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      regulationArr,
      selectValue,
      vline,
      hline
    } = this.state;

    let arr = [...new Set(regulationArr)];
    let chartColor = [];
    arr.forEach((item, index) => {
      chartColor[index] =
        item === "Down"
          ? chartParam.down_color
          : item === "Up"
          ? chartParam.up_color
          : chartParam.nodiff_color;
    });

    let svg, offsetX;
    if (selectValue == "first-image") {
      d3.selectAll(".charts1").select("svg").remove();
      svg = d3
        .select(".charts1")
        .append("svg")
        .attr("id", "volcano-chart-first")
        .attr("width", width)
        .attr("height", height);
      offsetX =
        $("#volcano-chart-first").offset().left - $(".charts1").offset().left;
    } else {
      d3.selectAll(".charts2").select("svg").remove();
      svg = d3
        .select(".charts2")
        .append("svg")
        .attr("id", "volcano-chart-second")
        .attr("width", width)
        .attr("height", height);
      offsetX =
        $("#volcano-chart-second").offset().left - $(".charts2").offset().left;
    }
    let xScale = d3.scaleLinear().range([margin.left, width - margin.right]),
      yScale = d3.scaleLinear().range([height - margin.bottom, margin.top]);

    if (selectValue == "first-image") {
      xScale.domain([
        X_min > 0 ? X_min - X_min * 0.1 : X_min + X_min * 0.1,
        X_max + X_max * 0.1
      ]);
      yScale.domain([
        Y_min == 0
          ? -Y_max * 0.03
          : Y_min < 0
          ? Y_min + Y_min * 0.1
          : Y_min - Y_min * 0.1,
        Y_max + Y_max * 0.1
      ]);
    } else {
      xScale.domain([A_min > 0 ? 0 : A_min + A_min * 0.2, A_max + A_max * 0.1]);
      yScale.domain([
        X_min == 0
          ? -X_max * 0.03
          : X_min < 0
          ? X_min + X_min * 0.1
          : X_min - X_min * 0.1,
        X_max + X_max * 0.1
      ]);
    }

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(
        chartParam.add_border ? -(height - margin.top - margin.bottom) : 0
      );
    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(
        chartParam.add_border ? -(width - margin.left - margin.right) : 0
      );

    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .attr("class", "xAxis-container")
      .call(xAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "xAxis-text")
          .attr("fill", xaxisParam.x_text_color)
          .attr("font-size", xaxisParam.x_text_size)
          .attr("font-family", xaxisParam.x_title_font);
      });
    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .attr("class", "yAxis-container")
      .call(yAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "yAxis-text")
          .attr("fill", yaxisParam.y_text_color)
          .attr("font-size", yaxisParam.y_text_size)
          .attr("font-family", yaxisParam.y_text_font);
      });

    svg
      .append("g")
      .attr("class", "main-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.left - margin.right) / 2 + margin.left},${
          margin.top / 2
        })`
      )
      .append("text")
      .text(themeParam.main_title)
      .attr("class", "main-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeParam.main_title_color)
      .attr("font-size", themeParam.main_title_size)
      .attr("font-family", themeParam.main_title_font);

    svg
      .append("g")
      .attr("class", "xAxis-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.left - margin.right) / 2 + margin.left},${
          height - margin.bottom / 2 + 20
        })`
      )
      .append("text")
      .text(xaxisParam.x_title)
      .attr("class", "xAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", xaxisParam.x_title_color)
      .attr("font-size", xaxisParam.x_title_size)
      .attr("font-family", xaxisParam.x_title_font);

    svg
      .append("g")
      .attr("class", "yAxis-title-container")
      .attr(
        "transform",
        `translate(${margin.left / 2},${
          (height - margin.top - margin.bottom) / 2 + margin.top
        }) rotate(-90)`
      )
      .append("text")
      .text(yaxisParam.y_title)
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", yaxisParam.y_title_color)
      .attr("font-size", yaxisParam.y_title_size)
      .attr("font-family", yaxisParam.y_title_font);

    if (selectValue == "first-image") {
      const lineArr = [
        {
          x1: margin.left,
          y1: yScale(hline),
          x2: width - margin.right,
          y2: yScale(hline)
        },
        {
          x1: xScale(vline),
          y1: height - margin.bottom,
          x2: xScale(vline),
          y2: margin.top
        },
        {
          x1: xScale(-vline),
          y1: height - margin.bottom,
          x2: xScale(-vline),
          y2: margin.top
        }
      ];
      svg
        .append("g")
        .attr("class", "line-container")
        .selectAll(".line-details")
        .data(lineArr)
        .enter()
        .append("line")
        .attr("class", "line-details")
        .attr("x1", d => {
          return d.x1;
        })
        .attr("y1", d => {
          return d.y1;
        })
        .attr("x2", d => {
          return d.x2;
        })
        .attr("y2", d => {
          return d.y2;
        })
        .attr("stroke", "#000000")
        .style("stroke-dasharray", "5,5")
        .attr("stroke-width", "1");
    }

    svg
      .append("g")
      .attr("class", "circle-container")
      .selectAll(".circle-details")
      .data(chartData)
      .enter()
      .append("circle")
      .attr("class", d => {
        return `circle-details-${stripscript(d.Regu)}`;
      })
      .attr("cx", d => {
        if (selectValue == "first-image") {
          return xScale(d.X);
        } else {
          return xScale(d.A);
        }
      })
      .attr("cy", d => {
        if (selectValue == "first-image") {
          return yScale(d.Y);
        } else {
          return yScale(d.X);
        }
      })
      .attr("r", chartParam.circle_size)
      .attr("fill", d => {
        return chartColor[regulationArr.indexOf(d.Regu)];
      })
      .attr("cursor", "pointer")
      .on("mouseover", function (e) {
        const tip_content =
          selectValue === "first-image"
            ? d3.select(".tips-content1")
            : d3.select(".tips-content2");
        const data_tips =
          selectValue === "first-image"
            ? d3.select(".data-tips1")
            : d3.select(".data-tips2");
        const value_tips =
          selectValue === "first-image"
            ? d3.select(".value-tips1")
            : d3.select(".value-tips2");
        const group_tips =
          selectValue === "first-image"
            ? d3.select(".group-tips1")
            : d3.select(".group-tips2");
        tip_content
          .style("display", "block")
          .style(
            "left",
            xScale(selectValue == "first-image" ? e.X : e.A) +
              15 +
              offsetX +
              "px"
          )
          .style(
            "top",
            yScale(selectValue == "first-image" ? e.Y : e.X) + "px"
          );
        data_tips.text(selectValue == "first-image" ? e.X : e.A);
        value_tips.text(selectValue == "first-image" ? e.Y : e.X);
        group_tips.text(e.name);
      })
      .on("mouseout", function () {
        const tip_content =
          selectValue === "first-image"
            ? d3.select(".tips-content1")
            : d3.select(".tips-content2");
        tip_content.style("display", "none");
      });

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr("transform", `translate(${width - margin.right}, ${margin.top})`);

    legend_container
      .append("g")
      .selectAll(".legend-circle-detail")
      .data(regulationArr)
      .enter()
      .append("circle")
      .attr("cx", 20)
      .attr("cy", (d, i) => {
        return 40 + 20 * i;
      })
      .attr("r", "3")
      .attr("fill", (d, i) => {
        return chartColor[i];
      });

    legend_container
      .append("g")
      .selectAll(".legend-text")
      .data(regulationArr)
      .enter()
      .append("text")
      .attr("class", "legend-text")
      .text(d => {
        return d;
      })
      .attr("x", 30)
      .attr("y", (d, i) => {
        return 40 + 20 * i + 4;
      })
      .on("mouseover", e => {
        regulationArr.forEach(item => {
          const chart =
            selectValue == "first-image"
              ? d3.select(".charts1")
              : d3.select(".charts2");
          if (e === item) {
            chart
              .selectAll(`.circle-details-${stripscript(e)}`)
              .attr("opacity", "1");
          } else {
            chart
              .selectAll(`.circle-details-${stripscript(item)}`)
              .attr("opacity", "0");
          }
        });
      })
      .on("mouseout", () => {
        const chart =
          selectValue == "first-image"
            ? d3.select(".charts1")
            : d3.select(".charts2");
        chart
          .select(".circle-container")
          .selectAll("circle")
          .attr("opacity", "1");
      })
      .attr("text-anchor", "start")
      .attr("cursor", "pointer")
      .attr("fill", legendParam.legend_text_color)
      .attr("font-size", legendParam.legend_text_size)
      .attr("font-family", legendParam.legend_text_font);
  };

  downloadButton = value => {
    const { selectValue, width, height } = this.state;
    const svg = document.querySelector(
      selectValue == "first-image"
        ? "#volcano-chart-first"
        : "#volcano-chart-second"
    );
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: selectValue == "first-image" ? "volcano" : "MA",
      type: value,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };

  render() {
    const {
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
      graphState,
      plotTitle,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      parameterParam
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
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.setState({
            error: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.setState({
            error: "文件最大不超过2M！"
          });
          return false;
        }
      },
      onError() {
        this.setState({
          error: "文件上传失败"
        });
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage)
          .then(res => {
            if (res.data.code === 2000) {
              let storage =
                res.data.storage.indexOf("M") !== -1
                  ? res.data.storage.replace(/M/, "") / 1024
                  : Number(res.data.storage.replace(/G/, ""));
              let storageAll = Number(res.data.total_storage.replace(/G/, ""));
              if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson("plot/strip_local/", formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      var data = columnsData(res.data);
                      let dataSource = [...res.data.plot_data.dataSource];
                      dataSource = dataConversion(dataSource);
                      this.setState(
                        {
                          submitState: 0,
                          data: data.data,
                          uploadState: true,
                          columns: data.columns,
                          plot_file_path: res.data.local_filepath,
                          isFontweight: true,
                          error: "文件上传成功"
                        },
                        () => {
                          this.timer = setTimeout(() => {
                            this.setState({
                              error: "",
                              uploadState: false
                            });
                          }, 3000);
                        }
                      );
                    } else {
                      this.setState({
                        error:
                          (res && res.data && res.data.message) ||
                          "文件格式有问题，请重新上传！"
                      });
                    }
                  })
                  .catch(onError);
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch(err => {
            message.error(err);
          });
      }
    };

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <div className="title">{plotTitle}</div>
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{ position: "relative" }}
            >
              <div className="menu-down-container">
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
              <div
                className="tabs-container"
                id="tabs-container"
                style={{
                  width: this.state.container_width,
                  paddingTop: "40px",
                  textAlign: "center"
                }}
              >
                {/* <Tabs defaultActiveKey="first-image" onChange={this.tabChange}>
                  <TabPane tab="火山图" key="first-image"> */}
                <div className="charts1" key="chart1">
                  <div className="tips-content1 tips-content">
                    <div>
                      <span>X: </span>
                      <span className="data-tips1"></span>
                    </div>
                    <div>
                      <span>Y: </span>
                      <span className="value-tips1"></span>
                    </div>
                    <div>
                      <span>name: </span>
                      <span className="group-tips1"></span>
                    </div>
                  </div>
                </div>
                {/* </TabPane> */}
                {/* <TabPane tab="MA图" key="second-image">
                    <div className="charts2" key="chart2">
                      <div className="tips-content2 tips-content">
                        <div>
                          <span>X: </span>
                          <span className="data-tips2"></span>
                        </div>
                        <div>
                          <span>Y: </span>
                          <span className="value-tips2"></span>
                        </div>
                        <div>
                          <span>name: </span>
                          <span className="group-tips2"></span>
                        </div>
                      </div>
                    </div>
                  </TabPane> */}
                {/* </Tabs> */}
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
              uploadProps={uploadProps}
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
                  graphState={graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      Down
                    </div>
                    <div
                      className="color-template-item2"
                      style={{ width: "225px" }}
                    >
                      <div
                        style={{ background: chartParam.down_color }}
                        className="color-template-bg"
                      ></div>
                      <div className="color-template-val">
                        {colorRgb(chartParam.down_color)}
                      </div>
                      <div className="chartparamcolor-down color-template-icon">
                        <img
                          src={require("../../image/color_template.png")}
                          alt=""
                        />
                      </div>
                    </div>
                    <div className="colpick-move chartparamcolor-down-colpick"></div>
                  </div>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      Nodiff
                    </div>
                    <div
                      className="color-template-item2"
                      style={{ width: "225px" }}
                    >
                      <div
                        style={{ background: chartParam.nodiff_color }}
                        className="color-template-bg"
                      ></div>
                      <div className="color-template-val">
                        {colorRgb(chartParam.nodiff_color)}
                      </div>
                      <div className="chartparamcolor-nodiff color-template-icon">
                        <img
                          src={require("../../image/color_template.png")}
                          alt=""
                        />
                      </div>
                    </div>
                    <div className="colpick-move chartparamcolor-nodiff-colpick"></div>
                  </div>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      Up
                    </div>
                    <div
                      className="color-template-item2"
                      style={{ width: "225px" }}
                    >
                      <div
                        style={{ background: chartParam.up_color }}
                        className="color-template-bg"
                      ></div>
                      <div className="color-template-val">
                        {colorRgb(chartParam.up_color)}
                      </div>
                      <div className="chartparamcolor-up color-template-icon">
                        <img
                          src={require("../../image/color_template.png")}
                          alt=""
                        />
                      </div>
                    </div>
                    <div className="colpick-move chartparamcolor-up-colpick"></div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      图表样式
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.add_border}
                        onChange={this.plotStyleFn}
                      >
                        <span className="check-val">添加边框</span>
                      </Checkbox>
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      点大小
                    </div>
                    <Select
                      value={chartParam.circle_size}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(value, "circle_size", "chartParam")
                      }
                    >
                      {circle_size_arr.map(item => (
                        <Option key={item} value={item}>
                          {item}
                        </Option>
                      ))}
                    </Select>
                  </div>
                </ItemListContainer>

                {/*参数调整 */}
                <ParameterSet
                  parameterState={this.state.parameterState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.parameterState}>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      差异倍数
                    </div>
                    <Input
                      value={parameterParam.FC}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "FC",
                          "parameterParam"
                        )
                      }
                      placeholder="处理组/对照组的表达差异倍数[1,100]"
                      className="caption-item2"
                    />
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      显著性水平
                    </div>
                    <Input
                      value={parameterParam.sigLevel}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "sigLevel",
                          "parameterParam"
                        )
                      }
                      placeholder="[0,1] 最多三位小数"
                      className="caption-item2"
                    />
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      y轴限度
                    </div>
                    <Input
                      value={parameterParam.ylimit}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "ylimit",
                          "parameterParam"
                        )
                      }
                      placeholder="整数值或不填"
                      className="caption-item2"
                      type="number"
                    />
                  </div>
                </ItemListContainer>

                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={themeParam.main_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "main_title",
                          "themeParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={themeParam.main_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "main_title_font",
                          "themeParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={themeParam.main_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "main_title_size",
                          "themeParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: themeParam.main_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(themeParam.main_title_color)}
                        </div>
                        <div className="theme-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move theme-color-colpick"></div>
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
                    <div className="caption-item1">标题</div>
                    <Input
                      value={xaxisParam.x_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "x_title",
                          "xaxisParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={xaxisParam.x_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_font",
                          "xaxisParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={xaxisParam.x_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_size",
                          "xaxisParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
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
                    <div className="family-item1">字体</div>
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
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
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
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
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
                </ItemListContainer>

                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={yaxisParam.y_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "y_title",
                          "yaxisParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={yaxisParam.y_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_font",
                          "yaxisParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={yaxisParam.y_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_size",
                          "yaxisParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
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
                    <div className="family-item1">字体</div>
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
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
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
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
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

                {/* 图例设置 */}
                <LegendSet
                  legendState={this.state.legendState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.legendState}>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1">字体</div>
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
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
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
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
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

export default VolcanoPlot;
