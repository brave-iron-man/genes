import React, { Component } from "react";
import * as d3 from "d3";
import { Input, Select, Radio, Checkbox } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponent from "../common/plotCommon/UploadfileComponent";
import {
  columnsData,
  storageFn,
  storageDel,
  colorPrefix
} from "../../utils/utils";
import { colorRgb, debounce } from "../../utils/tableMethods";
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
import { handleFetchPostJson, GETSERIALIZE } from "../../request/request";
import $ from "jquery";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import "../../style/barplot";
import "../../style/InteStripBarplot";

const color = d3.scaleOrdinal(d3.schemeCategory10);

Exporting(Highcharts);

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
const maintitleFontsize = ["12", "13", "14", "15", "16"];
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
      abundanceData: [],
      chartParam: {
        color: "Accent",
        style: "1",
        legend_pos: "right",
        type: "1"
      },
      themeParam: {
        maintitle: "",
        maintitle_font: "Arial",
        maintitle_fontsize: "14",
        maintitle_color: "#000000"
      },
      xaxisParam: {
        x_axis_title: "",
        x_axis_font: "Arial",
        x_axis_fontsize: "12",
        x_axis_color: "#000000"
      },
      yaxisParam: {
        y_axis_title: "",
        y_axis_font: "Arial",
        y_axis_fontsize: "12",
        y_axis_color: "#000000"
      },

      /*


















      */

      width: 850,
      height: 500,
      margin: {
        top: 50,
        right: 90,
        bottom: 80,
        left: 80
      },
      columns_chart: [
        // "group1",
        // "group2",
        // "group3",
        // "group4",
        // "group5",
        // "group6",
        // "group7",
        // "group8",
        // "group9",
        // "group10",
        // "group11",
        // "group12",
        // "group13",
        // "group14"
      ],
      samples: [],
      // samples: ["first", "second", "third", "fourth", "fifth", "sixth"],
      dataSource_chart: [
        // [20, 10, 15, 10, 6, 20, 25, 30, 20, 22, 10, 10, 6, 10],
        // [14, 21, 23, 20, 30, 30, 20, 14, 10, 19, 15, 20, 3, 10],
        // [15, 20, 21, 30, 20, 10, 20, 10, 20, 10, 20, 15, 30, 20],
        // [10, 20, 10, 20, 10, 5, 10, 20, 10, 20, 10, 10, 20, 20],
        // [15, 15, 15, 10, 7, 7, 3, 8, 20, 10, 10, 20, 20, 20],
        // [5, 3, 2, 6, 4, 3, 2, 8, 10, 10, 20, 10, 10, 7]
      ],
      // eventsArr: ["first", "second", "third", "fourth", "fifth", "sixth"]
      eventsArr: []
      /*























      */
    };
    this.Highcharts = null;
    this.documentReady = false;
    this.chartOpen = false;
    this.ready = true;
  }

  componentDidMount() {
    // this.drawChart();

    /*








    */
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
          this.drawChartMethod();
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
        console.log(res.data);
        var data = columnsData(res.data);
        this.setState(
          {
            dataSource: data.data,
            columns: data.columns,
            plot_file_path: res.data.sample_filepath,
            submitState: 0,
            error: "",
            abundanceData: res.data.plot_data,
            dataSource_chart: res.data.plot_data.dataSource,
            columns_chart: res.data.plot_data.columns,
            samples: res.data.plot_data.samples,
            eventsArr: res.data.plot_data.samples
          },
          () => {
            this.drawChart();
          }
        );
        if (index === 3) {
          this.setState({
            isFontweight: true
          });
        } else {
          this.setState({
            isFontweight: false
          });
          this.drawChartMethod();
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
            this.setState(
              {
                submitState: 0,
                dataSource: data.data,
                uploadState: true,
                columns: data.columns,
                plot_file_path: res.data.local_filepath,
                isFontweight: true,
                abundanceData: res.data.plot_data,
                error: "文件上传成功"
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

  formValueChange = (value, name, param) => {
    const chartParam = this.state.chartParam,
      themeParam = this.state.themeParam,
      xaxisParam = this.state.xaxisParam,
      yaxisParam = this.state.yaxisParam;

    if (param === "chartParam") {
      chartParam[name] = value;
    } else if (param === "themeParam") {
      themeParam[name] = value;
      this.updateThemeMethod(themeParam);
    } else if (param === "xaxisParam") {
      xaxisParam[name] = value;
      this.updateXaxisMethod(xaxisParam);
    } else {
      yaxisParam[name] = value;
      this.updateYaxisMethod(yaxisParam);
    }
    this.updateFn(false);
  };

  updateThemeMethod = themeParam => {
    this.Highcharts.title.update({
      text: themeParam.maintitle,
      style: {
        color: themeParam.maintitle_color,
        fontSize: themeParam.maintitle_fontsize,
        fontFamily: themeParam.maintitle_font
      }
    });
  };

  updateXaxisMethod = xaxisParam => {
    this.Highcharts.xAxis[0].setTitle({
      text: xaxisParam.x_axis_title,
      style: {
        color: xaxisParam.x_axis_color,
        fontSize: xaxisParam.x_axis_fontsize,
        fontFamily: xaxisParam.x_axis_font
      }
    });
  };

  updateYaxisMethod = yaxisParam => {
    this.Highcharts.yAxis[0].setTitle({
      text: yaxisParam.y_axis_title,
      style: {
        color: yaxisParam.y_axis_color,
        fontSize: yaxisParam.y_axis_fontsize,
        fontFamily: yaxisParam.y_axis_font
      }
    });
  };

  plotStyleFn = e => {
    const chartParam = this.state.chartParam;
    chartParam["type"] = e.target.checked ? "1" : "0";
    this.setState({
      chartParam: chartParam
    });
  };

  radioPosition = e => {
    const chartParam = this.state.chartParam;
    chartParam["legend_pos"] = e.target.value;
    this.setState({
      chartParam: chartParam
    });
  };

  colorSelectWrap = () => {
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
  };

  fixColor = val => {
    if (val === ".theme-color") {
      return colorPrefix(this.state.maintitle_color);
    } else if (val === ".xaxis-color") {
      return colorPrefix(this.state.x_axis_color);
    } else {
      return colorPrefix(this.state.y_axis_color);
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
          themeParam.maintitle_color = "#" + hex;
          this.setState({
            themeParam: themeParam
          });
          this.updateThemeMethod(themeParam);
        } else if (val === ".xaxis-color") {
          const xaxisParam = this.state.xaxisParam;
          xaxisParam.x_axis_color = "#" + hex;
          this.setState({
            xaxisParam: xaxisParam
          });
          this.updateXaxisMethod(xaxisParam);
        } else {
          const yaxisParam = this.state.yaxisParam;
          yaxisParam.y_axis_color = "#" + hex;
          this.setState({
            yaxisParam: yaxisParam
          });
          this.updateYaxisMethod(yaxisParam);
        }
        this.updateFn(false);
        $(el).colpickHide();
      }
    });
  };

  drawChartMethod = () => {
    // const {
    //   chartParam,
    //   themeParam,
    //   xaxisParam,
    //   yaxisParam,
    //   abundanceData
    // } = this.state;
    // Highcharts.setOptions({
    //   lang: {
    //     downloadJPEG: "下载 JPEG 图片",
    //     downloadPDF: "下载 PDF 文件",
    //     downloadPNG: "下载 PNG 图片",
    //     downloadSVG: "下载 SVG 文件",
    //     printChart: "打印图表"
    //   }
    // });
    // const dafaultMenuItem = Highcharts.getOptions().exporting.buttons
    //   .contextButton.menuItems;
    // this.Highcharts = Highcharts.chart("highcharts-box", {
    //   chart: {
    //     plotBorderColor: "#828282",
    //     plotBorderWidth: 1
    //   },
    //   title: {
    //     text: themeParam.maintitle,
    //     style: {
    //       color: themeParam.maintitle_color,
    //       fontSize: themeParam.maintitle_fontsize,
    //       fontFamily: themeParam.maintitle_font
    //     }
    //   },
    //   xAxis: {
    //     lineColor: "#828282",
    //     lineWidth: 1,
    //     title: {
    //       text: xaxisParam.x_axis_title,
    //       style: {
    //         color: xaxisParam.x_axis_color,
    //         fontSize: xaxisParam.x_axis_fontsize,
    //         fontFamily: xaxisParam.x_axis_font
    //       }
    //     },
    //     max: abundanceData[0].data.length + abundanceData[0].data.length / 10,
    //     min: -10,
    //     gridLineWidth: chartParam.style === "1" ? 2 : 0
    //   },
    //   yAxis: {
    //     title: {
    //       text: yaxisParam.y_axis_title,
    //       style: {
    //         color: yaxisParam.y_axis_color,
    //         fontSize: yaxisParam.y_axis_fontsize,
    //         fontFamily: yaxisParam.y_axis_font
    //       }
    //     },
    //     gridLineWidth: chartParam.style === "1" ? 2 : 0,
    //     tickAmount: 5,
    //     max: 15,
    //     min: 0
    //   },
    //   legend: {
    //     layout: "vertical",
    //     align: "right",
    //     verticalAlign: "middle"
    //   },
    //   plotOptions: {
    //     series: {
    //       marker: {
    //         enabled: false,
    //         states: {
    //           hover: {
    //             enabled: false
    //           }
    //         }
    //       }
    //     }
    //   },
    //   series: abundanceData,
    //   tooltip: {
    //     enabled: false
    //   },
    //   credits: {
    //     enabled: false
    //   },
    //   exporting: {
    //     filename: "InteStripBarplot",
    //     buttons: {
    //       contextButton: {
    //         menuItems: [
    //           dafaultMenuItem[3],
    //           dafaultMenuItem[4],
    //           dafaultMenuItem[5],
    //           dafaultMenuItem[6],
    //           dafaultMenuItem[1]
    //         ]
    //       }
    //     }
    //   }
    // });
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
            tab: 1
          },
          () => {
            this.saveArg();
            if (isRender) {
              this.drawChartMethod();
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
    params["style"] = params.style;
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
        abundanceData: this.state.abundanceData,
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
            let params = type
              ? {
                  tab: 1,
                  project_id: "",
                  submitState: 1,
                  plotTitle: "交互带状条形图",
                  abundanceData: res.data.plot_data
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
                plot_file_path: res.data.sample_filepath,
                isFontweight: true,
                abundanceData: res.data.plot_data,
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
                  this.drawChartMethod();
                  this.updateFn(true);
                }
              }
            );
          }
        }
      }
    );
  };

  /*






























  */

  group = (array, subGroupLength) => {
    let index = 0;
    let newArray = [];
    while (index < array.length) {
      newArray.push(array.slice(index, (index += subGroupLength)));
    }
    return newArray;
  };

  drawChart = () => {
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
    const textWidth_arr = [];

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
      .attr(
        "transform",
        `translate(${(width - margin.right) / 2}, ${margin.top / 2}  )`
      )
      .attr("class", "main-title-container")
      .append("text")
      .text(this.state.chartParam.maintitle);

    svg
      .append("g")
      .attr(
        "transform",
        `translate(${margin.left / 2}, ${height / 2} ) rotate(-90)`
      )
      .attr("class", "y-title-container")
      .append("text")
      .text(this.state.chartParam.y_axis_title);

    svg
      .append("g")
      .attr(
        "transform",
        `translate(${(width - margin.right) / 2}, ${height -
          margin.bottom / 2 -
          10} )`
      )
      .attr("class", "x-title-container")
      .append("text")
      .text(this.state.chartParam.x_axis_title);

    const xLines_path = svg
      .append("g")
      .attr("transform", `translate(0, ${y(0)}  )`)
      .call(d3.axisBottom(x).tickSize(0));

    xLines_path
      .selectAll("text")
      .attr("transform", "translate(0,5)")
      .style("opacity", "0");
    xLines_path.selectAll("line").attr("stroke", "#666666");

    xLines_path.selectAll("text").each(function() {
      textWidth_arr.push(this.getComputedTextLength());
    });

    const xLines_path_backup = xLines_path
      .append("g")
      .attr("class", "xaxis-container");
    for (let i = 0; i < columns_chart.length; i++) {
      xLines_path_backup
        .append("text")
        .attr(
          "x",
          x(columns_chart[i]) + x.bandwidth() / 2 - textWidth_arr[i] / 2
        )
        .attr("y", "15")
        .text(columns_chart[i])
        .style("text-anchor", "start")
        .attr(
          "transform",
          `translate(0,0) rotate(0 ${x(columns_chart[i]) +
            x.bandwidth() / 2 -
            textWidth_arr[i] / 2} 15)`
        )
        .attr("fill", "#666666");
    }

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
    yLines_path.selectAll("text").style("color", "#666666");
    yLines_path.selectAll("line").attr("stroke", "#666666");
    yLines_path.select("path").attr("stroke", "#666666");

    const YSpotArr = [];
    const colorArr = [];
    const react_g = svg.append("g");

    for (let i = 0; i < columns_chart.length; i++) {
      let sum_backup = 0;
      let sum = 0;
      let sum2 = 0;
      let index = i;
      let sample = columns_chart[i];

      react_g
        .selectAll(".rect")
        .data(dataSource_chart)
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
          colorArr.push(color(i));
          return color(i);
        })
        .attr("class", (d, i) => {
          return `rect_${samples[i]}`;
        })
        .on("mouseover", (d, i) => {
          d3.select(".tool-tips")
            .style("visibility", "visible")
            .style("border-color", color(i))
            .select(".tips-title")
            .text(columns_chart[index]);
          d3.select(".color-circle").style("background", color(i));
          d3.select(".tips-name").text(samples[i] + ":");
          d3.select(".tips-value").text(d[index] + "%");
          d3.select(".left-arrow1").style("border-right-color", color(i));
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
        })
        .transition()
        .duration(2000)
        .attr("y", d => {
          sum = sum + d[index];
          YSpotArr.push(y(sum));
          return y(sum);
        })
        .attr("height", (d, i) => {
          sum2 = sum2 + d[index];
          if (i === 0) {
            return y(0) - y(d[index]);
          } else {
            return y(sum2 - d[index]) - y(sum2);
          }
        })
        .attr("id", d => {
          sum_backup = sum_backup + d[index];
          return `${x(sample)}@@${y(sum_backup)}`;
        });
    }

    const leftXArr = [];
    const rightXArr = [];
    const newYSpotArr = this.group(YSpotArr, samples.length);
    const newYSpotArrBackUp = this.group(YSpotArr, samples.length);
    const newColorArr = [...new Set(colorArr)].reverse();
    const trendLine_g = svg.append("g");

    for (let item of columns_chart) {
      leftXArr.push(x(item) + x.bandwidth());
      rightXArr.push(x(item));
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
    const newYSpotOtherArr = this.group(backupArr_beforeflat, samples.length);
    const group_obj = {};

    newYSpotOtherArr.unshift(newYSpotArr[0]);
    newYSpotOtherArr.push(newYSpotArr[newYSpotArr.length - 1]);

    leftXArr.forEach((item, index) => {
      let group_detail = `group${index + 1}`;
      group_obj[group_detail] = {};
      group_obj[group_detail]["x1"] = item;
      group_obj[group_detail]["y1"] = newYSpotOtherArr[index * 2];
      group_obj[group_detail]["x2"] = rightXArr[index];
      group_obj[group_detail]["y2"] = newYSpotOtherArr[index * 2 + 1];
      group_obj[group_detail]["x3"] = rightXArr[index];
      group_obj[group_detail]["y3"] = y(0);
      group_obj[group_detail]["x4"] = item;
      group_obj[group_detail]["y4"] = y(0);
    });

    leftXArr.forEach((item, index) => {
      let group_detail = group_obj[`group${index + 1}`];
      let y2_arr = group_detail["y2"].reverse();
      let y1_arr = group_detail["y1"].reverse();

      y1_arr.forEach((items, i) => {
        let x1 = group_detail["x1"],
          x2 = group_detail["x2"],
          x3 = group_detail["x3"],
          x4 = group_detail["x4"];
        let y1 = items,
          y2 = y2_arr[i],
          y3 = group_detail["y3"],
          y4 = group_detail["y4"];

        trendLine_g
          .append("path")
          .transition()
          .duration(5000)
          .attr("d", `M${x1},${y1}L${x2},${y2}L${x3},${y3}L${x4},${y4}`)
          .attr("fill", newColorArr[i])
          .attr("class", `path_${eventsArrReverse[i]}`)
          .attr("fill-opacity", 0.2);
      });
    });

    ////以下是图例的生成
    let legend = svg.append("g").attr("class", "legend-container");
    this.legendMethods(this.state.chartParam.legend_pos);
  };

  legendMethods = legend_pos => {
    const { height, width, margin, samples, eventsArr } = this.state;

    let legend = d3.select(".legend-container");
    d3.select(".legend-container")
      .selectAll("g")
      .remove();

    if (legend_pos === "bottom") {
      d3.select(".legend-container").attr(
        "transform",
        `translate(${(width -
          margin.left -
          margin.right -
          60 * (samples.length - 2)) /
          2},${height - margin.bottom / 2 + 10})`
      );

      for (let i = 0; i < samples.length; i++) {
        let legend_items = legend
          .append("g")
          .attr("class", "legend-times")
          .attr("id", samples[i])
          .style("cursor", "pointer")
          .on("mouseover", function() {
            const arr = [...samples];
            const arr_backup = [...samples];
            const id = d3.select(this).attr("id");
            arr.splice(arr.indexOf(id), 1);
            for (let item of arr) {
              d3.selectAll(`.rect_${item}`)
                .transition()
                .duration(1000)
                .style("opacity", 0);
            }
            for (let item of arr_backup) {
              d3.selectAll(`.path_${item}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0);
            }
          })
          .on("mouseout", function() {
            const arr = [...samples];
            for (let item of arr) {
              d3.selectAll(`.rect_${item}`)
                .transition()
                .duration(1000)
                .style("opacity", 1);
              d3.selectAll(`.path_${item}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0.2);
            }
          });

        legend_items
          .append("rect")
          .attr("y", 0)
          .attr("x", 12 * i + 60 * i)
          .attr("width", 12)
          .attr("height", 12)
          .attr("fill", color(i));

        legend_items
          .append("text")
          .text("test")
          .attr("y", 10)
          .attr("x", 12 * i + 60 * i + 15)
          .text(samples[i])
          .attr("fill", "#000000");
      }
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
              d3.selectAll(`.rect_${item}`)
                .transition()
                .duration(1000)
                .style("opacity", 0);
            }
            for (let item of arr_backup) {
              d3.selectAll(`.path_${item}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0);
            }
          })
          .on("mouseout", function() {
            const arr = [...samples];
            for (let item of arr) {
              d3.selectAll(`.rect_${item}`)
                .transition()
                .duration(1000)
                .style("opacity", 1);
              d3.selectAll(`.path_${item}`)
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

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <div className="title">{plotTitle}</div>
            <div className="plot-content-img-box">
              <div className="plot-content-img-download">
                {/* <div id="highcharts-box" className="plot-area"></div> */}
                <div className="chart-container">
                  <div className="bar-container"></div>
                  <div className="tool-tips">
                    <div className="arrow-left arrow-box">
                      <b className="left">
                        <i className="left-arrow1"></i>
                        <i className="left-arrow2"></i>
                      </b>
                    </div>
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
              beforeUpload={this.beforeUpload}
              fileChange={this.fileChange}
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
                      value={themeParam.maintitle}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "maintitle",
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
                      value={themeParam.maintitle_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "maintitle_font",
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
                      value={themeParam.maintitle_fontsize}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "maintitle_fontsize",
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
                          style={{ background: themeParam.maintitle_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(themeParam.maintitle_color)}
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
                      value={xaxisParam.x_axis_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "x_axis_title",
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
                      value={xaxisParam.x_axis_font}
                      onChange={value =>
                        this.formValueChange(value, "x_axis_font", "xaxisParam")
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
                      value={xaxisParam.x_axis_fontsize}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_axis_fontsize",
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
                          style={{ background: xaxisParam.x_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_axis_color)}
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
                      value={yaxisParam.y_axis_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "y_axis_title",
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
                      value={yaxisParam.y_axis_font}
                      onChange={value =>
                        this.formValueChange(value, "y_axis_font", "yaxisParam")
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
                      value={yaxisParam.y_axis_fontsize}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_axis_fontsize",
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
                          style={{ background: yaxisParam.y_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_axis_color)}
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
