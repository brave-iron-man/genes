import React, { Component } from "react";
import * as d3 from "d3";
import { Input, Select, Checkbox, Menu, Dropdown, Icon, message } from "antd";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponent from "../common/plotCommon/UploadfileComponent";
import {
  columnsData,
  storageFn,
  storageDel,
  colorPrefix
} from "../../utils/utils";
import {
  colorRgb,
  dataConversion,
  getGroupMethod,
  debounce,
  removeColPickMethod,
  fontsize_list,
  font_list,
  stripscript1
} from "../../utils/tableMethods";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import { coloArr, valueArr } from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet,
  LegendSet
} from "../common/plotCommon/SetComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import $ from "jquery";
import api from "../../fetch/fetch";
import "../../style/barplot";
import "../../style/InteStripBarplot";

const { Option } = Select;

class InteStripBarplot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      previewBool: false,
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
      dataSource: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      graphState: false,
      themeState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        style: "1",
        type: "1",
        color_name: "first_color"
      },
      themeParam: {
        maintitle: "",
        maintitle_font: "Arial",
        maintitle_size: "12",
        maintitle_color: "#000000"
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
      legendParam: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000"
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
      eventsArr: [],
      colorCycle: false,
      category_color: [],
      colorOrigin: [],
      modalVisible: false
    };
    this.chartOpen = false;
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    const resize_node = document.getElementById("plot-content-img-box");
    const { clientWidth, clientHeight } = resize_node;
    this.setState({
      width: clientWidth * 0.8,
      height: clientHeight * 0.87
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
          this.resizeChange();
        }
      );
    } else {
      if (this.props.location.state) {
        this.barPlotYun(this.props.location.state.path, true);
      } else {
        this.sampleFn();
      }
    }
  }

  resizeChange = name => {
    const resize_node = document.getElementById("plot-content-img-box");
    const { chartParam, category_color, columns } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      const isTransition = true;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          const legend_max_length =
            d3.max(columns, d => {
              return d.length;
            }) *
              7.5 +
            15;

          const groupDetail = getGroupMethod(
            columns.length,
            21,
            legend_max_length,
            legend_max_length
          );

          let color = valueArr[chartParam.color_name];
          let backup_color = [...valueArr[chartParam.color_name]];
          groupDetail.arr.forEach((item, index) => {
            if (index >= 2) {
              color = color.concat(backup_color);
            }
          });

          this.state.samples.forEach((item, index) => {
            let obj = {};
            obj["color"] = color[index];
            obj["name"] = item;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
          });

          this.setState(
            {
              colorOrigin: color,
              category_color: category_color1,
              colorCycle: color.length > 50 ? true : false,
              resetColor: true
            },
            () => {
              this.state.resetColor = false;
            }
          );
        }
        this.setState(
          {
            width: clientWidth * 0.8,
            height: clientHeight * 0.87,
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
    removeColPickMethod();
    storageDel("tab");
    storageDel("InteStripBarplot");
    clearTimeout(this.timeOut);
  }

  sampleFn = index => {
    handleFetchGet("plot/strip_sample/").then(res => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        let dataSource = [...res.data.plot_data.dataSource];
        dataSource = dataConversion(dataSource);

        const legend_max_length =
          d3.max(res.data.plot_data.columns, d => {
            return d.length;
          }) *
            7.5 +
          15;

        const groupDetail = getGroupMethod(
          res.data.plot_data.columns.length,
          21,
          legend_max_length,
          legend_max_length
        );
        const margin = this.state.margin;
        const columnLength = res.data.plot_data
          ? res.data.plot_data.columns.length
          : 0;
        groupDetail.arr.forEach((item, index) => {
          if (index == 0) {
            if (columnLength <= item.all) {
              margin["right"] = item.marginRight + 10;
            }
          } else {
            if (
              columnLength > groupDetail.arr[index - 1].all &&
              columnLength <= item.all
            ) {
              margin["right"] = item.marginRight + 10;
            }
          }
        });

        let samples_arr = res.data.plot_data.samples;
        let max_length = d3.max(samples_arr, d => {
          return d.length;
        });

        this.setState(
          {
            dataSource: data.data,
            columns: data.columns,
            plot_file_path: res.data.sample_filepath,
            submitState: 0,
            error: "",
            downloadUrl: res.data.sample_filepath,
            dataSource_chart: dataSource,
            columns_chart: res.data.plot_data.samples,
            samples: [...res.data.plot_data.columns],
            eventsArr: [...res.data.plot_data.columns],
            groupDetail: groupDetail,
            max_length: max_length,
            legend_max_length: legend_max_length
          },
          () => {
            if (index === 3) {
              this.setState({
                isFontweight: true
              });
            } else {
              this.setState({
                isFontweight: false
              });
              this.resizeChange("color_name");
            }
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
    this.setState({
      select: !this.state.select,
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

  diagramFn = name => {
    if (!storageFn("token") || !this.chartOpen) return;
    const {
      graphState,
      themeState,
      xaxisState,
      yaxisState,
      legendState
    } = this.state;
    switch (name) {
      case "graph":
        this.setState({
          graphState: !graphState
        });
        break;
      case "theme":
        this.setState({
          themeState: !themeState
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

  formValueChange = (value, name, param, types) => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    if (param === "chartParam") {
      chartParam[name] = value;
      if (name == "color_name") {
        this.resizeChange("color_name");
      }
    } else if (param === "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param);
    } else if (param === "xaxisParam") {
      xaxisParam[name] = value;
      this.updateMethod(param);
      if (name === "x_title") {
        if (value !== "") {
          this.state.eventsArr = [...this.state.samples];
          this.drawChart(true);
        } else if (value === "") {
          this.state.eventsArr = [...this.state.samples];
          this.drawChart(true);
        }
      }
      if (types === "tag") {
        this.updateMethodTag(param);
      }
    } else if (param == "yaxisParam") {
      yaxisParam[name] = value;
      this.updateMethod(param);
      if (types === "tag") {
        this.updateMethodTag(param);
      }
    } else {
      legendParam[name] = value;
      this.updateMethod(param);
      if (types == "tag") {
        this.updateMethodTag(param);
      }
    }
    this.setState({
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    });
    this.updateFn(false);
  };

  updateMethodTag = type => {
    const { xaxisParam, yaxisParam, legendParam } = this.state;
    if (type === "xaxisParam") {
      d3.selectAll(".xaxis-container")
        .selectAll("text")
        .attr("fill", xaxisParam.x_text_color)
        .attr("font-size", xaxisParam.x_text_size)
        .attr("font-family", xaxisParam.x_text_font);
    } else if (type === "yaxisParam") {
      d3.selectAll(".yaxis-container")
        .selectAll("text")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-size", yaxisParam.y_text_size)
        .attr("font-family", yaxisParam.y_text_font);
    } else {
      d3.selectAll(".legend-text-details")
        .attr("fill", legendParam.legend_text_color)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-family", legendParam.legend_text_font);
    }
  };

  updateMethod = type => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    if (type === "themeParam") {
      d3.selectAll(".main-title-container")
        .selectAll("text")
        .text(themeParam.maintitle)
        .attr("fill", themeParam.maintitle_color)
        .attr("font-size", themeParam.maintitle_size)
        .attr("font-family", themeParam.maintitle_font);
    } else if (type === "xaxisParam") {
      d3.selectAll(".x-title-container")
        .selectAll("text")
        .text(xaxisParam.x_title)
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-size", xaxisParam.x_title_size)
        .attr("font-family", xaxisParam.x_title_font);
    } else if (type === "yaxisParam") {
      d3.selectAll(".y-title-container")
        .selectAll("text")
        .text(yaxisParam.y_title)
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    } else {
      d3.selectAll(".legend-title")
        .text(legendParam.legend_title)
        .attr("fill", legendParam.legend_title_color)
        .attr("font-size", legendParam.legend_title_size)
        .attr("font-family", legendParam.legend_title_font);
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

  colorSelectWrap = () => {
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
    this.colorSelect(".legend-color", ".legend-color-colpick");
    this.colorSelect(".legend-text-color", ".legend-text-color-colpick");
  };

  fixColor = val => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    if (val === ".theme-color") {
      return colorPrefix(themeParam.maintitle_color);
    } else if (val === ".xaxis-color") {
      return colorPrefix(xaxisParam.x_title_color);
    } else if (val === ".yaxis-color") {
      return colorPrefix(yaxisParam.y_title_color);
    } else if (val === ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
    } else if (val === ".yaxis-text-color") {
      return colorPrefix(yaxisParam.y_text_color);
    } else if (val === ".legend-color") {
      return colorPrefix(legendParam.legend_title_color);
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
        const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
        if (val === ".theme-color") {
          themeParam.maintitle_color = "#" + hex;
          this.updateMethod("themeParam");
        } else if (val === ".xaxis-color") {
          xaxisParam.x_title_color = "#" + hex;
          this.updateMethod("xaxisParam");
        } else if (val === ".yaxis-color") {
          yaxisParam.y_title_color = "#" + hex;
          this.updateMethod("yaxisParam");
        } else if (val === ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
          this.updateMethodTag("xaxisParam");
        } else if (val === ".yaxis-text-color") {
          yaxisParam.y_text_color = "#" + hex;
          this.updateMethodTag("yaxisParam");
        } else if (val === ".legend-color") {
          legendParam.legend_title_color = "#" + hex;
          this.updateMethod("legendParam");
        } else {
          legendParam.legend_text_color = "#" + hex;
          this.updateMethodTag("legendParam");
        }
        this.setState({
          xaxisParam: xaxisParam,
          yaxisParam: yaxisParam,
          themeParam: themeParam,
          legendParam: legendParam
        });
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
    this.setState(
      {
        previewBool: true
      },
      () => {
        this.updateFn(true);
      }
    );
  };

  updateFn = debounce(isRender => {
    let params;
    if (this.state.project_id) {
      params = Object.assign(this.paramsFn(), {
        project_id: this.state.project_id
      });
    } else if (
      !this.state.previewBool &&
      this.props.location.state &&
      this.props.location.state.project_id
    ) {
      params = Object.assign(this.paramsFn(), {
        project_id: this.props.location.state.project_id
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
            submitState: 1,
            tab: 1,
            eventsArr: [...this.state.samples]
          },
          () => {
            this.saveArg();
            if (isRender) {
              this.resizeChange("color_name");
            }
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  }, 800);

  paramsFn = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_file_path
    } = this.state;
    const params = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    params["plot_filepath"] = plot_file_path;
    params["project_state"] = "successed";
    return params;
  };

  saveArg = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    const stateValue = this.state;
    const plotparams = {
      submit: {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam,
        legendParam: legendParam
      },
      other: {
        dataSource: stateValue.dataSource,
        columns: stateValue.columns,
        dataSource_chart: stateValue.dataSource_chart,
        columns_chart: stateValue.columns_chart,
        samples: [...stateValue.samples],
        eventsArr: [...stateValue.samples],
        fileState: stateValue.fileState,
        graphState: stateValue.graphState,
        themeState: stateValue.themeState,
        xaxisState: stateValue.xaxisState,
        yaxisState: stateValue.yaxisState,
        legendState: stateValue.legendState,
        submitState: stateValue.submitState,
        project_id: stateValue.project_id,
        plot_file_path: stateValue.plot_file_path,

        groupDetail: stateValue.groupDetail,
        legend_max_length: stateValue.legend_max_length,
        max_length: stateValue.max_length,
        margin: stateValue.margin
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
          var data = columnsData(res.data);
          let dataSource = [...res.data.plot_data.dataSource];
          dataSource = dataConversion(dataSource);
          const legend_max_length =
            d3.max(res.data.plot_data.columns, d => {
              return d.length;
            }) *
              7.5 +
            15;

          const groupDetail = getGroupMethod(
            res.data.plot_data.columns.length,
            21,
            legend_max_length,
            legend_max_length
          );
          const margin = this.state.margin;
          const columnLength = res.data.plot_data
            ? res.data.plot_data.columns.length
            : 0;
          groupDetail.arr.forEach((item, index) => {
            if (index == 0) {
              if (columnLength <= item.all) {
                margin["right"] = item.marginRight + 10;
              }
            } else {
              if (
                columnLength > groupDetail.arr[index - 1].all &&
                columnLength <= item.all
              ) {
                margin["right"] = item.marginRight + 10;
              }
            }
          });

          let samples_arr = res.data.plot_data.samples;
          let max_length = d3.max(samples_arr, d => {
            return d.length;
          });

          let params = type
            ? {
                tab: 1,
                project_id: "",
                submitState: 1,
                dataSource_chart: dataSource,
                columns_chart: res.data.plot_data.samples,
                samples: [...res.data.plot_data.columns],
                eventsArr: [...res.data.plot_data.columns],

                max_length: max_length,
                legend_max_length: legend_max_length,
                groupDetail: groupDetail
              }
            : {
                submitState: 0
              };
          let param = {
            chartParam: this.state.chartParam,
            themeParam: this.state.themeParam,
            xaxisParam: this.state.xaxisParam,
            yaxisParam: this.state.yaxisParam,
            legendParam: this.state.legendParam
          };
          type &&
            this.props.location.state &&
            this.props.location.state.params.forEach(item => {
              if (item.en_name == "color" || item.en_name == "type") {
                param["chartParam"][item.en_name] = item.value;
              }
              if (
                item.en_name == "maintitle" ||
                item.en_name.split("_")[0] == "maintitle"
              ) {
                param["themeParam"][item.en_name] = item.value;
              }
              if (item.en_name.split("_")[0] == "x") {
                param["xaxisParam"][item.en_name] = item.value;
              }
              if (item.en_name.split("_")[0] == "y") {
                param["yaxisParam"][item.en_name] = item.value;
              }
              if (item.en_name.split("_")[0] == "legend") {
                param["legendParam"][item.en_name] = item.value;
              }
            });
          this.setState(
            {
              ...params,
              ...param,
              dataSource: data.data,
              uploadState: true,
              columns: data.columns,
              plot_file_path: res.data.yun_data_path,
              isFontweight: true,
              dataSource_chart: dataSource,
              columns_chart: res.data.plot_data.samples,
              samples: [...res.data.plot_data.columns],
              eventsArr: [...res.data.plot_data.samples],
              error: "文件上传成功",

              max_length: max_length,
              legend_max_length: legend_max_length,
              groupDetail: groupDetail
            },
            () => {
              this.timeOut = setTimeout(() => {
                this.setState({
                  error: "",
                  uploadState: false
                });
              }, 3000);
              if (type) {
                this.chartOpen = true;
                this.colorSelectWrap();
                this.resizeChange("color_name");
                this.updateFn(true);
              }
            }
          );
        } else {
          this.setState({
            error: res.data.message
          });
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
      eventsArr,
      groupDetail,
      chartParam,
      category_color
    } = this.state;
    // const eventsArr = eventsArr.reverse();

    let color = valueArr[chartParam.color_name];
    let backup_color = [...valueArr[chartParam.color_name]];
    groupDetail.arr.forEach((item, index) => {
      if (index >= 2) {
        color = color.concat(backup_color);
      }
    });

    d3.select(".bar-container").select("svg").remove();

    const svg = d3
      .select(".bar-container")
      .append("svg")
      .attr("id", "svg")
      .attr("height", height)
      .attr("width", width + margin.right);

    const x = d3
      .scaleBand()
      .domain(columns_chart)
      .rangeRound([margin.left, width])
      .padding(0.5);

    const y = d3
      .scaleLinear()
      .domain([0, 100])
      .rangeRound([height - margin.bottom, margin.top]);

    svg
      .append("g")
      .attr("class", "main-title-container")
      .append("text")
      .attr(
        "transform",
        `translate(${(width - margin.left) / 2 + margin.left} ${
          margin.top / 2
        })`
      )
      .attr("text-anchor", "middle")
      .text(this.state.themeParam.maintitle)
      .attr("font-size", this.state.themeParam.maintitle_size)
      .attr("font-family", this.state.themeParam.maintitle_font)
      .attr("fill", this.state.themeParam.maintitle_color);

    svg
      .append("g")
      .attr("class", "y-title-container")
      .append("text")
      .attr(
        "transform",
        `translate(${margin.left / 2 - 10}, ${
          (height - margin.top - margin.bottom) / 2 + margin.top
        }) rotate(-90)`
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
        `translate(${(width - margin.left) / 2 + margin.left} ${height - 30})`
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

    d3.select(".xaxis-container").select("path").attr("stroke", "#999999");

    d3.select(".xaxis-container").selectAll("line").attr("stroke-width", "0");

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
          .tickFormat(d => d)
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
          colorArr.push(category_color[i].color); //color[i]);
          return category_color[i].color; //color[i];
        })
        .attr("class", (d, i) => {
          return `rect_${stripscript1(samples[i])}`;
        })
        .on("mouseover", (d, i) => {
          d3.select(".tool-tips")
            .style("visibility", "visible")
            .style("border-color", category_color[i].color) //color[i])
            .select(".tips-title")
            .text(columns_chart[index]);
          d3.select(".color-circle").style(
            "background",
            category_color[i].color
          ); //color[i]);
          d3.select(".tips-name").text(samples[i] + ":");
          d3.select(".tips-value").text(d.toFixed(2) + "%");
        })
        .on("mousemove", function () {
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
      eventsArr: eventsArr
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
    this.legendMethods(category_color); //color);
  };

  legendMethods = category_color => {
    //color => {
    const {
      width,
      samples,
      eventsArr,
      groupDetail,
      legend_max_length,
      legendParam
    } = this.state;

    let legend = d3.select(".legend-container");
    d3.select(".legend-container").selectAll("g").remove();

    d3.select(".legend-container")
      .attr("transform", `translate(${width + 10},50)`)
      .append("text")
      .text(legendParam.legend_title)
      .attr("class", "legend-title")
      .attr("transform", "translate(0,-10)")
      .attr("color", legendParam.legend_title_color)
      .attr("font-size", legendParam.legend_title_size)
      .attr("font-family", legendParam.legend_title_font);

    for (let i = 0; i < eventsArr.length; i++) {
      let legend_items = legend
        .append("g")
        .attr("class", "legend-items")
        .attr("id", eventsArr[i])
        .style("cursor", "pointer");

      let rect_details = legend_items
        .append("rect")
        .attr("width", 11)
        .attr("height", 11)
        .attr("fill", category_color[i].color); //color[i]);

      let text_details = legend_items
        .append("text")
        .attr("class", "legend-text-details")
        .text(eventsArr[i])
        .attr("fill", legendParam.legend_text_color)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-family", legendParam.legend_text_font);

      if (groupDetail.group == 1) {
        rect_details
          .attr("x", () => {
            return 0;
          })
          .attr("y", () => {
            return 11 * i + 4 * i;
          });

        text_details
          .attr("x", () => {
            return 15;
          })
          .attr("y", () => {
            return 11 * i + 4 * i + 10;
          });
      } else {
        groupDetail.arr.forEach((item, index) => {
          if (index == 0) {
            if (i <= item.all - 1) {
              rect_details
                .attr("x", () => {
                  return 0;
                })
                .attr("y", () => {
                  return 11 * i + 4 * i;
                });
              text_details
                .attr("x", () => {
                  return 15;
                })
                .attr("y", () => {
                  return 11 * i + 4 * i + 10;
                });
            }
          } else {
            if (i <= item.all - 1 && i > groupDetail.arr[index - 1].all - 1) {
              rect_details
                .attr("x", () => {
                  return index * legend_max_length;
                })
                .attr("y", () => {
                  return (
                    11 * (i - groupDetail.arr[index - 1].all) +
                    4 * (i - groupDetail.arr[index - 1].all)
                  );
                });
              text_details
                .attr("x", () => {
                  return index * legend_max_length + 15;
                })
                .attr("y", () => {
                  return (
                    11 * (i - groupDetail.arr[index - 1].all) +
                    4 * (i - groupDetail.arr[index - 1].all) +
                    10
                  );
                });
            }
          }
        });
      }

      this.timeOut = setTimeout(() => {
        legend_items
          .on("mouseover", function () {
            const arr = [...samples];
            const arr_backup = [...samples];
            const id = d3.select(this).attr("id");
            arr.splice(arr.indexOf(id), 1);
            for (let item of arr) {
              d3.selectAll(`.rect_${stripscript1(item)}`)
                .transition()
                .duration(1000)
                .style("opacity", 0);
            }
            for (let item of arr_backup) {
              d3.selectAll(`.path_${stripscript1(item)}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0);
            }
          })
          .on("mouseout", function () {
            const arr = [...samples];
            for (let item of arr) {
              d3.selectAll(`.rect_${stripscript1(item)}`)
                .transition()
                .duration(1000)
                .style("opacity", 1);
              d3.selectAll(`.path_${stripscript1(item)}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0.2);
            }
          });
      }, 1000);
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
              .attr("class", `path_${stripscript1(params.eventsArr[i])}`)
              .attr("fill-opacity", 0.2);
          } else {
            trendLine_g_other
              .transition()
              .duration(1000)
              .attr("d", `M${x1},${y1}L${x2},${y2}L${x3},${y3}L${x4},${y4}`)
              .attr("fill", newColorArr[i])
              .attr("class", `path_${stripscript1(params.eventsArr[i])}`)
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
    const { width, height, margin } = this.state;
    const svg = document.querySelector("#svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "带状条形图",
      type: value,
      size: [width + margin.right, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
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
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      modalVisible,
      category_color,
      colorCycle,
      colorOrigin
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
              if (
                storage + 0.2 + file.size / 1024 / 1024 / 1024 <=
                storageAll
              ) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson("plot/strip_local/", formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      var data = columnsData(res.data);
                      let dataSource = [...res.data.plot_data.dataSource];
                      dataSource = dataConversion(dataSource);

                      const legend_max_length =
                        d3.max(res.data.plot_data.columns, d => {
                          return d.length;
                        }) *
                          7.5 +
                        15;

                      const groupDetail = getGroupMethod(
                        res.data.plot_data.columns.length,
                        21,
                        legend_max_length,
                        legend_max_length
                      );
                      const margin = this.state.margin;
                      const columnLength = res.data.plot_data
                        ? res.data.plot_data.columns.length
                        : 0;
                      groupDetail.arr.forEach((item, index) => {
                        if (index == 0) {
                          if (columnLength <= item.all) {
                            margin["right"] = item.marginRight + 10;
                          }
                        } else {
                          if (
                            columnLength > groupDetail.arr[index - 1].all &&
                            columnLength <= item.all
                          ) {
                            margin["right"] = item.marginRight + 10;
                          }
                        }
                      });

                      let samples_arr = res.data.plot_data.samples;
                      let max_length = d3.max(samples_arr, d => {
                        return d.length;
                      });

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
                          eventsArr: [...res.data.plot_data.columns],

                          max_length: max_length,
                          legend_max_length: legend_max_length,
                          groupDetail: groupDetail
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
        <ColorMpdalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.color_name,
            formValueChange: this.formValueChange,
            colorCycle: colorCycle,
            colorOrigin: colorOrigin,
            reset: this.state.resetColor
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="交互彩带柱状图"
              helpTitle="查看帮助"
            />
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
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      分组颜色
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

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      图表样式
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.type === "1" ? true : false}
                        onChange={this.plotStyleFn}
                      >
                        <span className="check-val">添加趋势线</span>
                      </Checkbox>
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
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={themeParam.maintitle}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "maintitle",
                          "themeParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={themeParam.maintitle_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "maintitle_font",
                          "themeParam"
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
                      value={themeParam.maintitle_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "maintitle_size",
                          "themeParam"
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

                  <div className="angle">
                    <div className="angle-item1 new-chart-title">角度</div>
                    <Select
                      value={xaxisParam.x_text_rotate}
                      onChange={this.xaxisRotateFn}
                      className="new-right-element"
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

                <LegendSet
                  legendState={this.state.legendState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.legendState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={legendParam.legend_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "legend_title",
                          "legendParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={legendParam.legend_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_title_font",
                          "legendParam"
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
                      value={legendParam.legend_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_title_size",
                          "legendParam"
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
                          style={{ background: legendParam.legend_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_title_color)}
                        </div>
                        <div className="legend-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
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

export default InteStripBarplot;
