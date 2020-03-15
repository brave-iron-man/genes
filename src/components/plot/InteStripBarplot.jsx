import React, { Component } from "react";
import * as d3 from "d3";
import {
  Input,
  Select,
  Radio,
  Checkbox,
  Menu,
  Dropdown,
  Icon,
  message
} from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponent from "../common/plotCommon/UploadfileComponent";
import {
  columnsData,
  storageFn,
  storageDel,
  colorPrefix
} from "../../utils/utils";
import { colorRgb, dataConversion } from "../../utils/tableMethods";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet
} from "../common/plotCommon/SetComponent";
import axios from "axios";
import { handleFetchPostJson, GETSERIALIZE } from "../../request/request";
import $ from "jquery";
import "../../style/barplot";
import "../../style/InteStripBarplot";

const color = d3.scaleOrdinal(d3.schemeCategory10);

const { Option } = Select;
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
const maintitleFontsize = ["10", "12", "13", "14", "15", "16"];
let timer = null; //定时器

class InteStripBarplot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      plotTitle: "交互带状条形图示例",
      tab: -1,
      plot_file_path: "",
      select: false,
      error: "",
      cloudFile: false,
      fileState: 0,
      submitState: 0,
      uploadState: false,
      columns: [],
      dataSource: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      chartParam: {
        color: "Accent",
        style: "1",
        legend_pos: "right",
        type: "1"
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "14",
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: "10",
        x_text_color: "#000000",
        x_text_rotate: "0"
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
      height: 0,
      margin: {
        top: 50,
        right: 90,
        bottom: 50,
        left: 70
      },
      columns_chart: [],
      samples: [],
      dataSource_chart: [],
      eventsArr: []
    };
    this.documentReady = false;
    this.chartOpen = false;
    this.ready = true;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);

    const resize_node = document.getElementById("plot-content-img-box");
    const { clientWidth, clientHeight } = resize_node;
    this.setState({
      width: clientWidth * 0.98,
      height: clientHeight * 0.9
    });

    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });

    if (storageFn("InteStripBarplot")) {
      var plot = JSON.parse(storageFn("InteStripBarplot"));
      this.chartOpen = plot.noState.chartOpen;
      this.setState(
        {
          ...plot.submit,
          ...plot.other
        },
        () => {
          if (plot.submit.xaxisParam.x_title != "") {
            if (plot.submit.chartParam.legend_pos === "right") {
              this.state.margin.bottom = 50;
            } else {
              this.state.margin.bottom = 110;
            }
          }
          this.drawChart();
        }
      );
    } else {
      if (this.props.location.state) {
        this.barPlotYun(this.props.location.state.path, true);
      } else {
        this.sampleFn();
      }
    }

    $(document).mouseup(e => {
      var popSelect = $(".upload-item2"),
        popBtn = $(".upload-btn");
      if (
        !popSelect.is(e.target) &&
        popSelect.has(e.target).length === 0 &&
        !popBtn.is(e.target) &&
        popBtn.has(e.target).length === 0
      ) {
        if (this.documentReady) {
          this.setState({
            select: false
          });
        }
      }
    });
  }

  resizeChange = () => {
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      const isTransition = true;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth * 0.98,
            height: clientHeight * 0.9,
            eventsArr: [...this.state.samples]
          },
          () => {
            this.drawChart(isTransition);
          }
        );
      }
    }
  };

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false
        },
        () => {
          this.barPlotYun(this.props.args.path);
        }
      );
    }
  }

  componentWillUnmount() {
    storageDel("tab");
    storageDel("InteStripBarplot");
    clearTimeout(timer);
    this.documentReady = false;
  }

  sampleFn = index => {
    GETSERIALIZE("plot/strip_sample/").then(res => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        let originData = [...res.data.show_data];
        let dataSource = [...res.data.plot_data.dataSource];
        dataSource = dataConversion(originData, dataSource);

        this.setState({
          dataSource: data.data,
          columns: data.columns,
          plot_file_path: res.data.sample_filepath,
          submitState: 0,
          error: "",
          dataSource_chart: dataSource,
          columns_chart: res.data.plot_data.samples,
          samples: [...res.data.plot_data.columns],
          eventsArr: [...res.data.plot_data.columns]
        });
        if (index === 3) {
          this.setState({
            isFontweight: true
          });
        } else {
          this.setState({
            isFontweight: false
          });
          this.drawChart();
        }
      } else {
        this.setState({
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

  fileChange = file => {
    if (file.file.status === "done") {
      const formData = new FormData();
      formData.append("localfile", file.file.originFileObj);
      handleFetchPostJson("plot/strip_local/", formData).then(res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            let originData = [...res.data.show_data];
            let dataSource = [...res.data.plot_data.dataSource];
            dataSource = dataConversion(originData, dataSource);

            this.setState(
              {
                submitState: 0,
                dataSource: data.data,
                uploadState: true,
                columns: data.columns,
                plot_file_path: res.data.local_filepath,
                isFontweight: true,
                error: "文件上传成功",
                dataSource_chart: dataSource,
                columns_chart: res.data.plot_data.samples,
                samples: [...res.data.plot_data.columns],
                eventsArr: [...res.data.plot_data.columns]
              },
              () => {
                timer = setTimeout(() => {
                  this.setState({
                    error: "",
                    uploadState: false
                  });
                }, 3000);
              }
            );
          }
        } else {
          this.setState({
            error:
              (res && res.data && res.data.message) ||
              "文件格式有问题，请重新上传！"
          });
        }
      });
    } else if (file.file.status === "error") {
      this.setState({
        error: "文件上传失败"
      });
    }
  };

  beforeUpload = file => {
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

  diagramFn = name => {
    if (!storageFn("token") || !this.chartOpen) return;
    switch (name) {
      case "graph":
        this.setState(() => ({
          graphState: this.state.graphState ? false : true
        }));
        break;
      case "theme":
        this.setState(() => ({
          themeState: this.state.themeState ? false : true
        }));
        break;
      case "xaxis":
        this.setState(() => ({
          xaxisState: this.state.xaxisState ? false : true
        }));
        break;
      case "yaxis":
        this.setState(() => ({
          yaxisState: this.state.yaxisState ? false : true
        }));
        break;
    }
  };

  formValueChange = (value, name, param, types) => {
    const chartParam = this.state.chartParam,
      themeParam = this.state.themeParam,
      xaxisParam = this.state.xaxisParam,
      yaxisParam = this.state.yaxisParam;
    if (param === "chartParam") {
      chartParam[name] = value;
    } else if (param === "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param);
    } else if (param === "xaxisParam") {
      xaxisParam[name] = value;
      this.updateMethod(param);
      if (name === "x_title") {
        if (value !== "") {
          if (this.state.chartParam.legend_pos === "right") {
            this.state.margin.bottom = 50;
          } else {
            this.state.margin.bottom = 110;
          }

          this.state.eventsArr = [...this.state.samples];
          this.drawChart(true);
        } else if (value === "") {
          if (this.state.chartParam.legend_pos === "right") {
            this.state.margin.bottom === 50;
          } else {
            this.state.margin.bottom = 110;
          }

          this.state.eventsArr = [...this.state.samples];
          this.drawChart(true);
        }
      }
      if (types === "tag") {
        this.updateMethodTag(param);
      }
    } else {
      yaxisParam[name] = value;
      this.updateMethod(param);
      if (types === "tag") {
        this.updateMethodTag(param);
      }
    }
    this.setState({
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam
    });
    this.updateFn(false);
  };

  updateMethodTag = type => {
    const xaxisParam = this.state.xaxisParam,
      yaxisParam = this.state.yaxisParam;
    if (type === "xaxisParam") {
      d3.selectAll(".xaxis-container")
        .selectAll("text")
        .attr("fill", xaxisParam.x_text_color)
        .attr("font-size", xaxisParam.x_text_size)
        .attr("font-family", xaxisParam.x_text_font);
    } else {
      d3.selectAll(".yaxis-container")
        .selectAll("text")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-size", yaxisParam.y_text_size)
        .attr("font-family", yaxisParam.y_text_font);
    }
  };

  updateMethod = type => {
    const themeParam = this.state.themeParam,
      xaxisParam = this.state.xaxisParam,
      yaxisParam = this.state.yaxisParam;

    if (type === "themeParam") {
      d3.selectAll(".main-title-container")
        .selectAll("text")
        .text(themeParam.main_title)
        .attr("fill", themeParam.main_title_color)
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font);
    } else if (type === "xaxisParam") {
      d3.selectAll(".x-title-container")
        .selectAll("text")
        .text(xaxisParam.x_title)
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-size", xaxisParam.x_title_size)
        .attr("font-family", xaxisParam.x_title_font);
    } else {
      d3.selectAll(".y-title-container")
        .selectAll("text")
        .text(yaxisParam.y_title)
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    }
  };

  xaxisRotateFn = value => {
    const xaxisParam = this.state.xaxisParam;
    xaxisParam["x_text_rotate"] = value;
    this.setState({
      xaxisParam: xaxisParam
    });
    this.rotateMethods(this.state.params_other, value);
    this.updateFn(false);
  };

  plotStyleFn = e => {
    const chartParam = this.state.chartParam;
    chartParam["type"] = e.target.checked ? "1" : "0";
    this.setState({
      chartParam: chartParam
    });
    if (e.target.checked) {
      this.addTrendline(this.state.params_obj, true);
    } else {
      this.addTrendline({}, false);
    }
    this.updateFn(false);
  };

  radioPosition = e => {
    const chartParam = this.state.chartParam;
    chartParam["legend_pos"] = e.target.value;
    if (e.target.value === "bottom") {
      this.state.margin.bottom = 110;
    } else {
      this.state.margin.bottom = 50;
    }
    this.setState(
      {
        chartParam: chartParam,
        eventsArr: [...this.state.samples]
      },
      () => {
        this.updateFn(false);
        this.drawChart(true);
      }
    );
  };

  colorSelectWrap = () => {
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
  };

  fixColor = val => {
    if (val === ".theme-color") {
      return colorPrefix(this.state.themeParam.main_title_color);
    } else if (val === ".xaxis-color") {
      return colorPrefix(this.state.xaxisParam.x_title_color);
    } else if (val === ".yaxis-color") {
      return colorPrefix(this.state.yaxisParam.y_title_color);
    } else if (val === ".xaxis-text-color") {
      return colorPrefix(this.state.xaxisParam.x_text_color);
    } else {
      return colorPrefix(this.state.yaxisParam.y_text_color);
    }
  };

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        if (val === ".theme-color") {
          const themeParam = this.state.themeParam;
          themeParam.main_title_color = "#" + hex;
          this.setState({
            themeParam: themeParam
          });
          this.updateMethod("themeParam");
        } else if (val === ".xaxis-color") {
          const xaxisParam = this.state.xaxisParam;
          xaxisParam.x_title_color = "#" + hex;
          this.setState({
            xaxisParam: xaxisParam
          });
          this.updateMethod("xaxisParam");
        } else if (val === ".yaxis-color") {
          const yaxisParam = this.state.yaxisParam;
          yaxisParam.y_title_color = "#" + hex;
          this.setState({
            yaxisParam: yaxisParam
          });
          this.updateMethod("yaxisParam");
        } else if (val === ".xaxis-text-color") {
          const xaxisParam = this.state.xaxisParam;
          xaxisParam.x_text_color = "#" + hex;
          this.setState({
            xaxisParam: xaxisParam
          });
          this.updateMethodTag("xaxisParam");
        } else {
          const yaxisParam = this.state.yaxisParam;
          yaxisParam.y_text_color = "#" + hex;
          this.setState({
            yaxisParam: yaxisParam
          });
          this.updateMethodTag("yaxisParam");
        }
        this.updateFn(false);
        $(el).colpickHide();
      }
    });
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    } else if (this.state.submitState) {
      return false;
    }
    this.updateFn(true);
  };

  updateFn = isRender => {
    let params;
    if (this.state.project_id) {
      params = Object.assign(this.paramsFn(), {
        project_id: this.state.project_id
      });
    } else {
      params = this.paramsFn();
    }
    handleFetchPostJson("plot/strip/", params).then(res => {
      if (res.data.code === 2000) {
        this.state.project_id = res.data.project_id;
        this.chartOpen = true;
        this.setState(
          {
            plotTitle: "交互带状条形图",
            submitState: 1,
            tab: 1,
            eventsArr: [...this.state.samples]
          },
          () => {
            this.saveArg();
            if (isRender) {
              this.drawChart();
            }
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  paramsFn = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      plot_file_path
    } = this.state;
    const params = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam
    );
    // params["style"] = params.style;
    params["plot_filepath"] = plot_file_path;
    params["project_state"] = "successed";
    return params;
  };

  saveArg = () => {
    var plotparams = {
      submit: {
        chartParam: this.state.chartParam,
        themeParam: this.state.themeParam,
        xaxisParam: this.state.xaxisParam,
        yaxisParam: this.state.yaxisParam
      },
      other: {
        dataSource: this.state.dataSource,
        columns: this.state.columns,
        dataSource_chart: this.state.dataSource_chart,
        columns_chart: this.state.columns_chart,
        samples: [...this.state.samples],
        eventsArr: [...this.state.samples],
        plotTitle: this.state.plotTitle,
        fileState: this.state.fileState,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        xaxisState: this.state.xaxisState,
        yaxisState: this.state.yaxisState,
        submitState: this.state.submitState,
        project_id: this.state.project_id
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("InteStripBarplot", JSON.stringify(plotparams));
  };

  barPlotYun = (path, type) => {
    handleFetchPostJson("plot/strip_yun/", { yun_data_path: path }).then(
      res => {
        if (res.data.code === 2000) {
          if (this.ready) {
            var data = columnsData(res.data);
            let originData = [...res.data.show_data];
            let dataSource = [...res.data.plot_data.dataSource];
            dataSource = dataConversion(originData, dataSource);

            let params = type
              ? {
                  tab: 1,
                  project_id: "",
                  submitState: 1,
                  plotTitle: "交互带状条形图",
                  dataSource_chart: dataSource,
                  columns_chart: res.data.plot_data.samples,
                  samples: [...res.data.plot_data.columns],
                  eventsArr: [...res.data.plot_data.columns]
                }
              : {
                  submitState: 0
                };
            type &&
              this.props.location.state &&
              this.props.location.state.params.forEach(item => {
                params[item.en_name] = item.value;
              });
            this.setState(
              {
                ...params,
                dataSource: data.data,
                uploadState: true,
                columns: data.columns,
                plot_file_path: res.data.plot_file_path,
                isFontweight: true,
                dataSource_chart: dataSource,
                columns_chart: res.data.plot_data.columns,
                samples: [...res.data.plot_data.samples],
                eventsArr: [...res.data.plot_data.samples],
                error: "文件上传成功"
              },
              () => {
                timer = setTimeout(() => {
                  this.setState({
                    error: "",
                    uploadState: false
                  });
                }, 3000);
                if (type) {
                  this.chartOpen = true;
                  this.colorSelectWrap();
                  this.drawChart();
                  this.updateFn(true);
                }
              }
            );
          }
        }
      }
    );
  };

  group = (array, subGroupLength) => {
    let index = 0;
    let newArray = [];
    while (index < array.length) {
      newArray.push(array.slice(index, (index += subGroupLength)));
    }
    return newArray;
  };

  drawChart = isTransition => {
    const {
      height,
      width,
      margin,
      columns_chart,
      dataSource_chart,
      samples,
      eventsArr
    } = this.state;

    const eventsArrReverse = eventsArr.reverse();

    d3.select(".bar-container")
      .select("svg")
      .remove();

    const svg = d3
      .select(".bar-container")
      .append("svg")
      .attr("id", "svg")
      .attr("height", this.state.height)
      .attr("width", this.state.width);

    const x = d3
      .scaleBand()
      .domain(columns_chart)
      .rangeRound([margin.left, width - margin.right])
      .padding(0.5);

    const y = d3
      .scaleLinear()
      .domain([0, 100])
      .rangeRound([height - margin.bottom, margin.top]);

    svg
      .append("g")
      .attr("class", "main-title-container")
      .append("text")
      .attr("transform", `translate(${width / 2} 25)`)
      .attr("text-anchor", "middle")
      .text(this.state.themeParam.main_title)
      .attr("font-size", this.state.themeParam.main_title_size)
      .attr("font-family", this.state.themeParam.main_title_font)
      .attr("fill", this.state.themeParam.main_title_color);

    svg
      .append("g")
      .attr("class", "y-title-container")
      .append("text")
      .attr(
        "transform",
        `translate(${margin.left / 2 - 10}, ${height / 2}) rotate(-90)`
      )
      .attr("text-anchor", "middle")
      .text(this.state.yaxisParam.y_title)
      .attr("font-size", this.state.yaxisParam.y_title_size)
      .attr("font-family", this.state.yaxisParam.y_title_font)
      .attr("fill", this.state.yaxisParam.y_title_color);

    svg
      .append("g")
      .attr("class", "x-title-container")
      .append("text")
      .attr(
        "transform",
        `translate(${width / 2} ${height - margin.bottom / 2 + 20})`
      )
      .attr("text-anchor", "middle")
      .text(this.state.xaxisParam.x_title)
      .attr("font-size", this.state.xaxisParam.x_title_size)
      .attr("font-family", this.state.xaxisParam.x_title_font)
      .attr("fill", this.state.xaxisParam.x_title_color);

    const xLines_path = svg
      .append("g")
      .attr("class", "xaxis-container")
      .attr("transform", `translate(0, ${y(0)}  )`)
      .call(d3.axisBottom(x).tickSize(3));

    d3.select(".xaxis-container")
      .select("path")
      .attr("stroke", "#999999");

    d3.select(".xaxis-container")
      .selectAll("line")
      .attr("stroke-width", "0");

    const params_other = {
      xLines_path: xLines_path
    };

    this.setState({
      params_other: params_other
    });

    this.rotateMethods(params_other, this.state.xaxisParam.x_text_rotate);

    const yLines_path = svg
      .append("g")
      .attr("class", "yaxis-container")
      .attr("transform", "translate(" + margin.left + ",0)")
      .call(
        d3
          .axisLeft(y)
          .tickFormat(d => d + "%")
          .tickSize(3)
      );
    yLines_path
      .selectAll("text")
      .attr("fill", this.state.yaxisParam.y_text_color)
      .attr("font-size", this.state.yaxisParam.y_text_size)
      .attr("font-family", this.state.yaxisParam.y_text_font);
    yLines_path.select("path").attr("stroke", "#999999");
    yLines_path.select("line").attr("stroke", "#999999");

    const YSpotArr = [];
    const colorArr = [];
    const react_g = svg.append("g");

    for (let i = 0; i < columns_chart.length; i++) {
      let sum_backup = 0;
      let sum = 0;
      let sum2 = 0;
      let index = i;
      let sample = columns_chart[i];

      let react_g_other = react_g
        .selectAll(".rect")
        .data(dataSource_chart[i])
        .enter()
        .append("rect")
        .attr("x", () => {
          return x(sample);
        })
        .attr("width", x.bandwidth())
        .attr("y", () => {
          return y(0);
        })
        .attr("fill", (d, i) => {
          return color(i);
        })
        .attr("class", (d, i) => {
          return `rect_${samples[i].replace(/[\s*|.]/g, "")}`;
        })
        .on("mouseover", (d, i) => {
          d3.select(".tool-tips")
            .style("visibility", "visible")
            .style("border-color", color(i))
            .select(".tips-title")
            .text(columns_chart[index]);
          d3.select(".color-circle").style("background", color(i));
          d3.select(".tips-name").text(samples[i] + ":");
          d3.select(".tips-value").text(d + "%");
        })
        .on("mousemove", function() {
          const id = d3.select(this).attr("id");
          let left_num = id.split("@@")[0],
            top_num = id.split("@@")[1];
          d3.select(".tool-tips")
            .style("top", top_num + "px")
            .style("left", `${parseFloat(left_num) + x.bandwidth()}px`);
        })
        .on("mouseout", () => {
          d3.select(".tool-tips").style("visibility", "hidden");
        });

      if (isTransition) {
        react_g_other
          .attr("y", d => {
            sum = sum + d;
            YSpotArr.push(y(sum));
            return y(sum);
          })
          .attr("height", (d, i) => {
            sum2 = sum2 + d;
            if (i === 0) {
              return y(0) - y(d);
            } else {
              return y(sum2 - d) - y(sum2);
            }
          })
          .attr("id", d => {
            sum_backup = sum_backup + d;
            return `${x(sample)}@@${y(sum_backup)}`;
          });
      } else {
        react_g_other
          .transition()
          .duration(800)
          .attr("y", d => {
            sum = sum + d;
            YSpotArr.push(y(sum));
            return y(sum);
          })
          .attr("height", (d, i) => {
            sum2 = sum2 + d;
            if (i === 0) {
              return y(0) - y(d);
            } else {
              return y(sum2 - d) - y(sum2);
            }
          })
          .attr("id", d => {
            sum_backup = sum_backup + d;
            return `${x(sample)}@@${y(sum_backup)}`;
          });
      }
    }

    let params_obj = {
      YSpotArr: YSpotArr,
      samples: samples,
      colorArr: colorArr,
      columns_chart: columns_chart,
      x: x,
      y: y,
      svg: svg,
      eventsArrReverse: eventsArrReverse
    };

    this.setState({
      params_obj: params_obj
    });

    //添加趋势线
    if (this.state.chartParam.type === "1") {
      this.addTrendline(params_obj, true, isTransition);
    } else {
      this.addTrendline(params_obj, false, isTransition);
    }

    //以下是图例的生成
    svg.append("g").attr("class", "legend-container");
    this.legendMethods(this.state.chartParam.legend_pos);
  };

  legendMethods = legend_pos => {
    const { height, width, margin, samples, eventsArr } = this.state;

    let legend = d3.select(".legend-container");
    d3.select(".legend-container")
      .selectAll("g")
      .remove();

    if (legend_pos === "bottom") {
      // d3.select(".legend-container").attr(
      //   "transform",
      //   `translate(${(width -
      //     margin.left -
      //     margin.right -
      //     60 * (samples.length - 2)) /
      //     2},${height - margin.bottom / 2 + 40})`
      // );
      // for (let i = 0; i < samples.length; i++) {
      //   let legend_items = legend
      //     .append("g")
      //     .attr("class", "legend-times")
      //     .attr("id", samples[i])
      //     .style("cursor", "pointer")
      //     .on("mouseover", function() {
      //       const arr = [...samples];
      //       const arr_backup = [...samples];
      //       const id = d3.select(this).attr("id");
      //       arr.splice(arr.indexOf(id), 1);
      //       for (let item of arr) {
      //         d3.selectAll(`.rect_${item}`)
      //           .transition()
      //           .duration(1000)
      //           .style("opacity", 0);
      //       }
      //       for (let item of arr_backup) {
      //         d3.selectAll(`.path_${item}`)
      //           .transition()
      //           .duration(1000)
      //           .attr("fill-opacity", 0);
      //       }
      //     })
      //     .on("mouseout", function() {
      //       const arr = [...samples];
      //       for (let item of arr) {
      //         d3.selectAll(`.rect_${item}`)
      //           .transition()
      //           .duration(1000)
      //           .style("opacity", 1);
      //         d3.selectAll(`.path_${item}`)
      //           .transition()
      //           .duration(1000)
      //           .attr("fill-opacity", 0.2);
      //       }
      //     });
      //   legend_items
      //     .append("rect")
      //     .attr("y", 0)
      //     .attr("x", 12 * i + 60 * i)
      //     .attr("width", 12)
      //     .attr("height", 12)
      //     .attr("fill", color(i));
      //   legend_items
      //     .append("text")
      //     .text("test")
      //     .attr("y", 10)
      //     .attr("x", 12 * i + 60 * i + 15)
      //     .text(samples[i])
      //     .attr("fill", "#000000");
      //}
    } else {
      d3.select(".legend-container").attr(
        "transform",
        `translate(${width - margin.right / 2 - 40},${(height -
          margin.bottom -
          (samples.length - 2) * 12) /
          2})`
      );
      for (let i = 0; i < eventsArr.length; i++) {
        let legend_items = legend
          .append("g")
          .attr("class", "legend-items")
          .attr("id", eventsArr[i])
          .style("cursor", "pointer")
          .on("mouseover", function() {
            const arr = [...samples];
            const arr_backup = [...samples];
            const id = d3.select(this).attr("id");
            arr.splice(arr.indexOf(id), 1);
            for (let item of arr) {
              d3.selectAll(`.rect_${item.replace(/[\s*|.]/g, "")}`)
                .transition()
                .duration(1000)
                .style("opacity", 0);
            }
            for (let item of arr_backup) {
              d3.selectAll(`.path_${item.replace(/[\s*|.]/g, "")}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0);
            }
          })
          .on("mouseout", function() {
            const arr = [...samples];
            for (let item of arr) {
              d3.selectAll(`.rect_${item.replace(/[\s*|.]/g, "")}`)
                .transition()
                .duration(1000)
                .style("opacity", 1);
              d3.selectAll(`.path_${item.replace(/[\s*|.]/g, "")}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0.2);
            }
          });
        legend_items
          .append("rect")
          .attr("x", 0)
          .attr("y", 12 * i + 10 * i)
          .attr("width", 12)
          .attr("height", 12)
          .attr("fill", color(eventsArr.length - 1 - i));
        legend_items
          .append("text")
          .text("test")
          .attr("x", 20)
          .attr("y", 12 * i + 10 * i + 10)
          .text(eventsArr[i])
          .attr("fill", "#000000");
      }
    }
  };

  addTrendline = (params, isAdd, isTransition) => {
    if (isAdd) {
      const leftXArr = [];
      const rightXArr = [];
      const newYSpotArr = this.group(params.YSpotArr, params.samples.length);
      const newYSpotArrBackUp = this.group(
        params.YSpotArr,
        params.samples.length
      );
      const newColorArr = [...new Set(params.colorArr)].reverse();
      const trendLine_g = params.svg
        .append("g")
        .attr("class", "trend-line-container");

      for (let item of params.columns_chart) {
        leftXArr.push(params.x(item) + params.x.bandwidth());
        rightXArr.push(params.x(item));
      }

      leftXArr.pop();
      rightXArr.shift();
      newYSpotArrBackUp.pop();
      newYSpotArrBackUp.shift();

      newYSpotArrBackUp.forEach(item => {
        item.forEach(items => {
          item.push(items);
        });
      });

      const backupArr_beforeflat = newYSpotArrBackUp.flat("Infinity");
      const newYSpotOtherArr = this.group(
        backupArr_beforeflat,
        params.samples.length
      );
      const group_obj = {};

      newYSpotOtherArr.unshift(newYSpotArr[0]);
      newYSpotOtherArr.push(newYSpotArr[newYSpotArr.length - 1]);

      leftXArr.forEach((item, index) => {
        let group_detail = `group${index + 1}`;
        let backup1 = [...newYSpotOtherArr[index * 2]].reverse();
        let backup2 = [...newYSpotOtherArr[index * 2 + 1]].reverse();
        let y3_detail = [...backup2];
        let y4_detail = [...backup1];

        group_obj[group_detail] = {};
        group_obj[group_detail]["x1"] = item;
        group_obj[group_detail]["y1"] = backup1;
        group_obj[group_detail]["x2"] = rightXArr[index];
        group_obj[group_detail]["y2"] = backup2;
        group_obj[group_detail]["x3"] = rightXArr[index];
        group_obj[group_detail]["y3"] = y3_detail;
        group_obj[group_detail]["x4"] = item;
        group_obj[group_detail]["y4"] = y4_detail;
      });

      leftXArr.forEach((item, index) => {
        let group_detail = group_obj[`group${index + 1}`];
        group_detail["y3"].shift();
        group_detail["y4"].shift();
        group_detail["y3"].push(params.y(0));
        group_detail["y4"].push(params.y(0));
      });

      leftXArr.forEach((item, index) => {
        let group_detail = group_obj[`group${index + 1}`];
        let y1_arr = group_detail["y1"],
          y2_arr = group_detail["y2"],
          y3_arr = group_detail["y3"],
          y4_arr = group_detail["y4"],
          x1 = group_detail["x1"],
          x2 = group_detail["x2"],
          x3 = group_detail["x3"],
          x4 = group_detail["x4"];
        y1_arr.forEach((items, i) => {
          let y1 = items,
            y2 = y2_arr[i],
            y3 = y3_arr[i],
            y4 = y4_arr[i];
          let trendLine_g_other = trendLine_g.append("path");
          if (isTransition) {
            trendLine_g_other
              .attr("d", `M${x1},${y1}L${x2},${y2}L${x3},${y3}L${x4},${y4}`)
              .attr("fill", newColorArr[i])
              .attr(
                "class",
                `path_${params.eventsArrReverse[i].replace(/[\s*|.]/g, "")}`
              )
              .attr("fill-opacity", 0.2);
          } else {
            trendLine_g_other
              .transition()
              .duration(1000)
              .attr("d", `M${x1},${y1}L${x2},${y2}L${x3},${y3}L${x4},${y4}`)
              .attr("fill", newColorArr[i])
              .attr(
                "class",
                `path_${params.eventsArrReverse[i].replace(/[\s*|.]/g, "")}`
              )
              .attr("fill-opacity", 0.2);
          }
        });
      });
    } else {
      d3.select(".trend-line-container").remove();
    }
  };

  rotateMethods = (params, rotate) => {
    let { xLines_path } = params;
    let translate_v = 0;
    let translate_h = 10;
    xLines_path
      .selectAll("text")
      .attr("fill", this.state.xaxisParam.x_text_color)
      .attr("font-size", this.state.xaxisParam.x_text_size)
      .attr("font-family", this.state.xaxisParam.x_text_font);
    if (rotate === "45") {
      xLines_path
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${rotate} ${0} ${0})`);
    } else if (rotate === "0") {
      xLines_path
        .selectAll("text")
        .attr("text-anchor", "middle")
        .attr("transform", `rotate(${rotate} ${0} ${0})`);
    } else {
      xLines_path
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${rotate} ${translate_v} ${translate_h})`);
    }
  };

  downloadButton = value => {
    const svg = document.querySelector("#svg");
    const xml = new XMLSerializer().serializeToString(svg);

    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "interStripBarplot",
      type: value,
      size: [this.state.width, this.state.height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };

  render() {
    this.documentReady = true;
    const {
      tab,
      plot_file_path,
      select,
      error,
      fileState,
      uploadState,
      columns,
      dataSource,
      submitState,
      submitTxt,
      isFontweight,
      graphState,
      plotTitle,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam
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
      onError(err) {
        this.setState({
          error: "文件上传失败"
        });
      },
      customRequest: ({
        action,
        data,
        file,
        filename,
        headers,
        onError,
        onProgress,
        onSuccess,
        withCredentials
      }) => {
        const formData = new FormData();
        formData.append("localfile", file);
        handleFetchPostJson("plot/strip_local/", formData)
          .then(res => {
            if (res.data.code === 2000) {
              if (this.ready) {
                var data = columnsData(res.data);
                let originData = [...res.data.show_data];
                let dataSource = [...res.data.plot_data.dataSource];
                dataSource = dataConversion(originData, dataSource);

                this.setState(
                  {
                    submitState: 0,
                    dataSource: data.data,
                    uploadState: true,
                    columns: data.columns,
                    plot_file_path: res.data.local_filepath,
                    isFontweight: true,
                    error: "文件上传成功",
                    dataSource_chart: dataSource,
                    columns_chart: res.data.plot_data.samples,
                    samples: [...res.data.plot_data.columns],
                    eventsArr: [...res.data.plot_data.columns]
                  },
                  () => {
                    timer = setTimeout(() => {
                      this.setState({
                        error: "",
                        uploadState: false
                      });
                    }, 3000);
                  }
                );
              }
            } else {
              this.setState({
                error:
                  (res && res.data && res.data.message) ||
                  "文件格式有问题，请重新上传！"
              });
            }
          })
          .catch(onError);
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
              <div className="plot-content-img-download">
                {/* <div id="highcharts-box" className="plot-area"></div> */}
                <div className="chart-container">
                  <div className="bar-container"></div>
                  <div className="tool-tips">
                    <div>
                      <div className="tips-title"></div>
                      <div className="tips-detail">
                        <span className="color-circle"></span>
                        <span className="tips-name"></span>
                        <span className="tips-value"></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponent
              tab={tab}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              uploadProps={uploadProps}
              // beforeUpload={this.beforeUpload}
              // fileChange={this.fileChange}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isElse={true}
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
                    <div className="chart-color-item1">图表颜色</div>
                    <Select
                      defaultValue={"暂无颜色"}
                      className="chart-color-select"
                    >
                      <Option key="0" value="0">
                        暂无颜色
                      </Option>
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1">图表样式</div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.type === "1" ? true : false}
                        onChange={this.plotStyleFn}
                      >
                        <span className="check-val">添加趋势线</span>
                      </Checkbox>
                    </div>
                  </div>

                  <div className="legend">
                    <div className="legend-item1">图注位置</div>
                    <div className="legend-item2">
                      <Radio.Group
                        onChange={this.radioPosition}
                        value={chartParam.legend_pos}
                      >
                        <Radio value={"right"}>右</Radio>
                        <Radio value={"bottom"}>下</Radio>
                      </Radio.Group>
                    </div>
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

                  <div className="angle">
                    <div className="angle-item1">文字旋转角度</div>
                    <Select
                      value={xaxisParam.x_text_rotate}
                      onChange={this.xaxisRotateFn}
                      className="size-item2"
                    >
                      <Option value="0" key="0">
                        0
                      </Option>
                      <Option value="45" key="45">
                        45
                      </Option>
                      <Option value="90" key="90">
                        90
                      </Option>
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
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default InteStripBarplot;
