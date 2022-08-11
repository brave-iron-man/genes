import React, { Component } from "react";
import Highcharts from "highcharts";
import { message, Checkbox } from "antd";
import UploadfileThreeDiff from "../common/plotCommon/UploadfileThreeDiff";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import {
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem
} from "../../utils/tableMethods";
import {
  TagStyleComponent,
  TextStyleComponent,
  ColorColpickComponent,
  getTokenFn,
  downloadArr,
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
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import { cloudPlotMsgSuccess } from "../../utils/utils";

const imageTypeArr = [
  {
    icon: "icon-g_histogram",
    selectIcon: "icon-histogram",
    name: "垂直柱状图",
    value: "v"
  },
  {
    icon: "icon-g_cluster",
    selectIcon: "icon-cluster",
    name: "水平柱状图",
    value: "h"
  },
  {
    icon: "icon-g_accumulation",
    selectIcon: "icon-accumulation",
    name: "垂直堆积柱状图",
    value: "v1"
  },
  {
    icon: "icon-g_percentage_accumulation",
    selectIcon: "icon-percentage_accumulation",
    name: "水平堆积柱状图",
    value: "h1"
  }
];

class DiffExp extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      submitState: 0,
      downloadUrl: "",
      project_id: "",
      tab: 0,
      cloudFile: false,
      error: "",
      columns: [],
      data: [],
      uploadState: false,
      plot_file_path: "",
      isFontweight: false,
      downloadUrl: "",
      fileState: 0,
      select: false,
      cloudFile2: false,
      error2: "",
      columns2: [],
      data2: [],
      uploadState2: false,
      plot_file_path2: "",
      isFontweight2: false,
      downloadUrl2: "",
      fileState2: 0,
      select2: false,
      cloudFile3: false,
      error3: "",
      columns3: [],
      data3: [],
      uploadState3: false,
      plot_file_path3: "",
      isFontweight3: false,
      downloadUrl3: "",
      fileState3: 0,
      select3: false,
      submitTxt: "提交绘图",
      isFontweight: false,
      chartState: false,
      themeState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        down_color: "#0000FF",
        up_color: "#FF0000",
        type: "v",
        add_grid: true,
        number: true
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 14,
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 14,
        x_title_color: "#000000",
        x_text_size: 14,
        x_text_font: "Arial",
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 14,
        y_title_color: "#000000",
        y_text_size: 14,
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      legendParam: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: 12,
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: 14,
        legend_text_color: "#000000"
      },
      paramterParam: {
        method: "DESeq",
        FC: 2,
        sigMethod: "pvalue",
        sigLevel: 0.05
      },
      width: 0,
      height: 0,
      plot_data: {},
      chartOpen: false
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("DiffExp")) {
      this.setState(
        {
          ...getItem("DiffExp")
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
      legendParam,
      paramterParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam,
      paramterParam: paramterParam
    };
    handleFetchGet(`${cloudApi.DiffExp}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let input_file = res.data.input_file,
          map_file = res.data.map_file,
          contrast_file = res.data.contrast_file,
          plot_data = res.data.res.json_data.plot_data,
          param_data = res.data.param_data;

        let input_file_show = dataReorganization(input_file.show_data),
          map_file_show = dataReorganization(map_file.show_data),
          contrast_file_show = dataReorganization(contrast_file.show_data);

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
          if (paramterParam.hasOwnProperty(key)) {
            param.paramterParam[key] = value;
          }
        }
        this.setState(
          {
            tab: 1,
            chartOpen: true,
            ...param,
            submitState: 1,
            project_id: project_id,
            plot_file_path: input_file.data_path,
            plot_file_path2: map_file.data_path,
            plot_file_path3: contrast_file.data_path,
            data: input_file_show.data,
            columns: input_file_show.columns,
            data2: map_file_show.data,
            columns2: map_file_show.columns,
            data3: contrast_file_show.data,
            columns3: contrast_file_show.columns,
            isFontweight: true,
            isFontweight2: true,
            isFontweight3: true,
            plot_data: plot_data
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
            height: clientHeight * 0.85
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
          this.getCloudData(this.props.args.path, "data_file");
        }
      );
    }

    if (this.state.cloudFile2 && this.props.args.path) {
      this.setState(
        {
          cloudFile2: false,
          submitState: 0,
          plot_file_path2: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path, "factor_file");
        }
      );
    }

    if (this.state.cloudFile3 && this.props.args.path) {
      this.setState(
        {
          cloudFile3: false,
          submitState: 0,
          plot_file_path3: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path, "group_file");
        }
      );
    }
  }

  getCloudData = path => {
    getShowTableResponse(path).then(res => {
      let obj = getShowTable(res);
      if (tips == "data_file") {
        this.setState(
          {
            data: obj.data,
            columns: obj.columns,
            error: "文件上传成功",
            uploadState: true,
            isFontweight: true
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
      } else if (tips == "factor_file") {
        this.setState(
          {
            data2: obj.data,
            columns2: obj.columns,
            error2: "文件上传成功",
            uploadState2: true,
            isFontweight2: true
          },
          () => {
            this.timeOut = setTimeout(() => {
              this.setState({
                uploadState2: false,
                error2: ""
              });
            }, 3000);
          }
        );
      } else {
        this.setState(
          {
            data3: obj.data,
            columns3: obj.columns,
            error3: "文件上传成功",
            uploadState3: true,
            isFontweight3: true
          },
          () => {
            this.timeOut = setTimeout(() => {
              this.setState({
                uploadState3: false,
                error3: ""
              });
            }, 3000);
          }
        );
      }
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("DiffExp");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet(cloudApi.DiffExp).then(res => {
      if (res.data.code === 2000) {
        const input_file = res.data.input_file,
          map_file = res.data.map_file,
          contrast_file = res.data.contrast_file,
          plot_data = res.data.res.json_data.plot_data;

        const input_file_show = dataReorganization(input_file.show_data),
          map_file_show = dataReorganization(map_file.show_data),
          contrast_file_show = dataReorganization(contrast_file.show_data);

        this.setState(
          {
            plot_file_path: input_file.data_path,
            plot_file_path2: map_file.data_path,
            plot_file_path3: contrast_file.data_path,
            downloadUrl: input_file.data_path,
            downloadUrl2: map_file.data_path,
            downloadUrl3: contrast_file.data_path,
            isFontweight: isFontweight,
            isFontweight2: isFontweight,
            isFontweight3: isFontweight,
            columns: input_file_show.columns,
            data: input_file_show.data,
            error: "",
            columns2: map_file_show.columns,
            data2: map_file_show.data,
            error2: "",
            columns3: contrast_file_show.columns,
            data3: contrast_file_show.data,
            error3: "",
            submitState: 0,
            plot_data: plot_data
          },
          () => {
            this.resizeChange();
          }
        );
      } else {
        this.setState({
          downloadUrl: "",
          downloadUrl2: "",
          downloadUrl3: "",
          error: (res && res.data && res.data.message) || "示例文件出错啦",
          error2: (res && res.data && res.data.message) || "示例文件出错啦",
          error3: (res && res.data && res.data.message) || "示例文件出错啦"
        });
      }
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

  fileTab2 = index => {
    if (!getTokenFn() && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile2: true
      });
    }
    this.setState({
      fileState2: index,
      select2: false
    });
  };

  fileTab3 = index => {
    if (!getTokenFn() && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile3: true
      });
    }
    this.setState({
      fileState3: index,
      select3: false
    });
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  showUpload2 = () => {
    this.setState({
      select2: !this.state.select2,
      error2: ""
    });
  };

  showUpload3 = () => {
    this.setState({
      select3: !this.state.select3,
      error3: ""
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
    this.state[param][name] =
      name == "FC" || name == "sigLevel" ? Number(value) : value;
    this.forceUpdate();
    if (param !== "paramterParam") {
      this.updateMethod(param, name);
      this.updateFn();
    }
  };

  updateMethod = type => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    if (type != "chartParam") {
      this.diffStatsCharts.update({
        title: {
          text: themeParam.main_title,
          style: {
            fontSize: themeParam.main_title_size,
            fontFamily: themeParam.main_title_font,
            color: themeParam.main_title_color
          }
        },
        xAxis: {
          title: {
            text: xaxisParam.x_title,
            style: {
              fontSize: xaxisParam.x_title_size,
              fontFamily: xaxisParam.x_title_font,
              color: xaxisParam.x_title_color
            }
          },
          labels: {
            style: {
              fontSize: xaxisParam.x_text_size,
              fontFamily: xaxisParam.x_text_font,
              color: xaxisParam.x_text_color
            }
          }
        },
        yAxis: {
          title: {
            text: yaxisParam.y_title,
            style: {
              fontSize: yaxisParam.y_title_size,
              fontFamily: yaxisParam.y_title_font,
              color: yaxisParam.y_title_color
            }
          },
          labels: {
            style: {
              fontSize: yaxisParam.y_text_size,
              fontFamily: yaxisParam.y_text_font,
              color: yaxisParam.y_text_color
            }
          }
        },
        legend: {
          title: {
            text: legendParam.legend_title,
            style: {
              fontSize: legendParam.legend_title_size,
              fontFamily: legendParam.legend_title_font,
              color: legendParam.legend_title_color
            }
          },
          itemStyle: {
            fontSize: legendParam.legend_text_size,
            fontFamily: legendParam.legend_text_font,
            color: legendParam.legend_text_color
          }
        }
      });
    } else {
      this.createChart();
    }
  };

  colorSelectWrap = () => {
    const { chartParam, themeParam, xaxisParam, yaxisParam, legendParam } =
      this.state;

    this.colorSelect(chartParam, "up_color", ".up-color", "chartParam");
    this.colorSelect(chartParam, "down_color", ".down-color", "chartParam");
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
      "legend_title_color",
      ".legend-title-color",
      "legendParam"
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
        this.updateMethod(param_name, key);
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  updateFn = debounceOther(() => {
    handleFetchPut(cloudApi.DiffExp, this.paramsFn(false)).then(res => {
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

  paramsFn = submit => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      paramterParam,
      plot_file_path,
      plot_file_path2,
      plot_file_path3,
      project_id
    } = this.state;
    let params = {};
    params.plot_param = Object.assign(
      {},
      paramterParam,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    if (submit) {
      params.input_file = plot_file_path;
      params.map_file = plot_file_path2;
      params.contrast_file = plot_file_path3;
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
    let params = this.paramsFn(true);

    if (
      Number(params.plot_param.FC % 1) !== 0 ||
      Number(params.plot_param.FC) < 1 ||
      Number(params.plot_param.FC) > 100
    ) {
      message.warning("差异倍数必须为整数且[1,100]");
      return;
    }
    if (
      Number(params.plot_param.sigLevel < 0) ||
      Number(params.plot_param.sigLevel > 1)
    ) {
      message.warning("显著性水平必须为[0,1]");
      return;
    }
    this.setState({
      submitState: 2,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(cloudApi.DiffExp, this.paramsFn(true)).then(res => {
      if (res.data.code === 2000) {
        cloudPlotMsgSuccess(res.data.project_id);
        this.setState({
          submitState: 0,
          submitTxt: "提交绘图"
          // project_id: res.data.project_id
        });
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
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      themeParam: stateValue.themeParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      legendParam: stateValue.legendParam,
      project_id: stateValue.project_id,
      plot_data: stateValue.plot_data,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      plot_file_path: stateValue.plot_file_path,
      plot_file_path2: stateValue.plot_file_path2,
      plot_file_path3: stateValue.plot_file_path3,
      data: stateValue.data,
      columns: stateValue.columns,
      data2: stateValue.data2,
      columns2: stateValue.columns2,
      data3: stateValue.data3,
      columns3: stateValue.columns3,
      fileState: stateValue.fileState,
      fileState2: stateValue.fileState2,
      fileState3: stateValue.fileState3
    };
    setItem("DiffExp", plotparams);
  };

  createChart = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_data
    } = this.state;
    const chart_type =
      chartParam.type == "v" || chartParam.type == "h" ? true : false;
    let categories = [],
      series = [];
    categories = Object.keys(plot_data);
    let first_key = categories[0];
    for (let key in plot_data[first_key]) {
      let obj = {};
      obj.name = key;
      obj.data = [];
      for (let keys in plot_data) {
        obj.data.push(Number(plot_data[keys][key]));
      }
      series.push(obj);
    }

    let colors = [chartParam.up_color, chartParam.down_color];
    this.diffStatsCharts = Highcharts.chart("DiffExp", {
      chart: {
        type: "column",
        inverted:
          chartParam.type === "v" || chartParam.type === "v1" ? false : true
      },
      colors: colors,
      credits: { enabled: false },
      exporting: {
        enabled: false
      },
      title: {
        text: themeParam.main_title,
        style: {
          color: themeParam.main_title_color,
          fontSize: themeParam.main_title_size,
          fontFamily: themeParam.main_title_font
        }
      },
      xAxis: {
        categories: categories,
        title: {
          text: xaxisParam.x_title,
          style: {
            color: xaxisParam.x_title_color,
            fontSize: xaxisParam.x_title_size,
            fontFamily: xaxisParam.x_title_font
          }
        },
        labels: {
          rotation: Number(xaxisParam.x_text_rotate),
          style: {
            color: xaxisParam.x_text_color,
            fontSize: xaxisParam.x_text_size,
            fontFamily: xaxisParam.x_text_font
          }
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: chartParam.add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      yAxis: {
        min: 0,
        title: {
          text: yaxisParam.y_title,
          style: {
            color: yaxisParam.y_title_color,
            fontSize: yaxisParam.y_title_size,
            fontFamily: yaxisParam.y_text_font
          }
        },
        labels: {
          style: {
            color: yaxisParam.y_text_color,
            fontSize: yaxisParam.y_text_size,
            fontFamily: yaxisParam.y_text_font
          }
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: chartParam.add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      plotOptions: {
        column: {
          dataLabels: {
            enabled: chartParam.number,
            style: {
              fontWeight: 0,
              fontSize: "12px",
              color: "#000000"
            }
          },
          pointPadding: 0
        },
        series: {
          stacking: chart_type ? null : "normal"
        }
      },
      legend: {
        layout: "vertical",
        align: "right",
        verticalAlign: "top",
        x: -40,
        y: 50,
        symbolHeight: 10,
        symbolRadius: 0,
        itemMarginBottom: 3,
        floating: false,
        title: {
          text: legendParam.legend_title,
          style: {
            color: legendParam.legend_title_color,
            fontSize: legendParam.legend_title_size,
            fontFamily: legendParam.legend_title_font
          }
        },
        itemStyle: {
          color: legendParam.legend_text_color,
          fontSize: legendParam.legend_text_size,
          fontFamily: legendParam.legend_text_font
        }
      },
      series: series
    });
  };

  downloadButton = value => {
    const svg = document.querySelector(".highcharts-root");
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "差异表达分析",
      type: value,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };

  callBackFile = (obj, success, type) => {
    if (success) {
      const dataSource = dataReorganization(obj.show_data);
      if (type == "first_props") {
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
      } else if (type == "second_props") {
        this.setState(
          {
            submitState: 0,
            data2: dataSource.data,
            uploadState2: true,
            columns2: dataSource.columns,
            plot_file_path2: obj.file_save_path,
            isFontweight2: true,
            error2: "文件上传成功"
          },
          () => {
            this.timeOut = setTimeout(() => {
              this.setState({
                error2: "",
                uploadState2: false
              });
            }, 3000);
          }
        );
      } else {
        this.setState(
          {
            submitState: 0,
            data3: dataSource.data,
            uploadState3: true,
            columns3: dataSource.columns,
            plot_file_path3: obj.file_save_path,
            isFontweight3: true,
            error3: "文件上传成功"
          },
          () => {
            this.timeOut = setTimeout(() => {
              this.setState({
                error3: "",
                uploadState3: false
              });
            }, 3000);
          }
        );
      }
    } else {
      if (type == "first_props") {
        this.setState({
          error: obj.error
        });
      } else if (type == "second_props") {
        this.setState({
          error2: obj.error
        });
      } else {
        this.setState({
          error3: obj.error
        });
      }
    }
  };

  setStateMethod = () => {
    this.setState({
      chartOpen: false,
      chartState: false,
      themeState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false
    });
  };

  projectCallBack = (value, type) => {
    if (type == "change") {
      this.setState({
        project_id: value
      });
      if (value == "") {
        this.sampleFn();
        this.setStateMethod();
      } else {
        this.previewData(value);
      }
    } else {
      if (value) {
        this.setState({
          project_id: ""
        });
        this.sampleFn();
        this.setStateMethod();
      }
    }
  };

  render() {
    const {
      project_id,
      width,
      height,
      tab,
      submitState,
      submitTxt,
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
      error,
      columns,
      data,
      uploadState,
      plot_file_path,
      isFontweight,
      downloadUrl,
      fileState,
      select,
      error2,
      columns2,
      data2,
      uploadState2,
      plot_file_path2,
      isFontweight2,
      downloadUrl2,
      fileState2,
      select2,
      error3,
      columns3,
      data3,
      uploadState3,
      plot_file_path3,
      isFontweight3,
      downloadUrl3,
      fileState3,
      select3,
      paramterParam
    } = this.state;

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="差异表达分析"
              resultTitle="查看结果"
              helpTitle="查看帮助"
              resultBool={true}
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <ProjectSelectComponent
              {...{
                project_id: project_id,
                projectCallBack: this.projectCallBack
              }}
            />
            <div className="plot-content-img-box" id="plot-content-img-box">
              <div
                className="DiffExp"
                id="DiffExp"
                style={{ width: width, height: height, marginTop: "20px" }}
              ></div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileThreeDiff
              tab={tab}
              submitState={submitState}
              submitTxt={submitTxt}
              showUpload={this.showUpload}
              fileTab={this.fileTab}
              showUpload2={this.showUpload2}
              fileTab2={this.fileTab2}
              showUpload3={this.showUpload3}
              fileTab3={this.fileTab3}
              submitImg={this.submitImg}
              plot_file_path={plot_file_path}
              downloadUrl={downloadUrl}
              select={select}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={data}
              isFontweight={isFontweight}
              plot_file_path2={plot_file_path2}
              downloadUrl2={downloadUrl2}
              select2={select2}
              fileState2={fileState2}
              uploadState2={uploadState2}
              error2={error2}
              columns2={columns2}
              data2={data2}
              isFontweight2={isFontweight2}
              plot_file_path3={plot_file_path3}
              downloadUrl3={downloadUrl3}
              select3={select3}
              fileState3={fileState3}
              uploadState3={uploadState3}
              error3={error3}
              columns3={columns3}
              data3={data3}
              isFontweight3={isFontweight3}
              callBackFile={this.callBackFile}
              paramterParam={paramterParam}
              valueChange={(value, name) =>
                this.formValueChange(value, name, "paramterParam")
              }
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
                    classType: "up-color",
                    colpick_color: chartParam.up_color,
                    title: "Up"
                  }}
                />
                <ColorColpickComponent
                  {...{
                    classType: "down-color",
                    colpick_color: chartParam.down_color,
                    title: "Down"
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

                <div className="chart-style cancel-border-bottom ">
                  <div className="chart-style-item1 new-chart-title">
                    图表样式
                  </div>
                  <div className="chart-style-item2">
                    <Checkbox
                      checked={chartParam.add_grid}
                      onChange={e =>
                        this.formValueChange(
                          e.target.checked,
                          "add_grid",
                          "chartParam"
                        )
                      }
                    >
                      <span className="check-val">添加网格线</span>
                    </Checkbox>

                    <Checkbox
                      checked={chartParam.number}
                      onChange={e =>
                        this.formValueChange(
                          e.target.checked,
                          "number",
                          "chartParam"
                        )
                      }
                    >
                      <span className="check-val">显示数值</span>
                    </Checkbox>
                  </div>
                </div>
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
                    color_key: "x_text_color",
                    isTag: true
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
                    color_key: "y_text_color",
                    isTag: true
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
                <TextStyleComponent
                  {...{
                    param: legendParam,
                    param_name: "legendParam",
                    title: "legend_title",
                    title_font: "legend_title_font",
                    title_size: "legend_title_size",
                    formValueChange: this.formValueChange,
                    classType: "legend-title-color",
                    color_key: "legend_title_color"
                  }}
                />
                <TagStyleComponent
                  {...{
                    param: legendParam,
                    param_name: "legendParam",
                    text_font: "legend_text_font",
                    text_size: "legend_text_size",
                    formValueChange: this.formValueChange,
                    classType: "legend-text-color",
                    color_key: "legend_text_color",
                    isTag: true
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

export default DiffExp;
