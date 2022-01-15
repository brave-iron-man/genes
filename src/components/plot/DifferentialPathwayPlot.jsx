import React, { Component } from "react";
import * as d3 from "d3";
import { message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import {
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  getCategoryMethod,
  getGroupMethod
} from "../../utils/tableMethods";
import {
  valueArr,
  coloArr,
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  getTokenFn,
  downloadArr,
  ChartRadioComponent,
  ChartSelectPlot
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
import "../../style/InteStripBarplot";

const DifferentialPathwayPlotData = require("./DifferentialPathwayPlotData.json");

class DifferentialPathwayPlot extends Component {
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
      submitTxt: "提交绘图",
      isFontweight: false,
      chartState: false,
      themeState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        color_name: "first_color",
        group_color_name: "seventh_color",
        latin_italics: "italic"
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
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_size: 12,
        x_text_font: "Arial",
        x_text_color: "#000000",
        x_text_rotate: 60
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_size: 12,
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      legendParam: {
        legend_title: "Stratifications",
        legend_title_font: "Arial",
        legend_title_size: 12,
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: 12,
        legend_text_color: "#000000",
        legend_title2: "Group",
        legend_title_font2: "Arial",
        legend_title_size2: 12,
        legend_title_color2: "#000000",
        legend_text_font2: "Arial",
        legend_text_size2: 12,
        legend_text_color2: "#000000"
      },
      width: 0,
      height: 0,
      margin: {
        top: 60,
        right: 200,
        bottom: 100,
        left: 120
      },
      plot_data: [],
      chartOpen: true,
      category_color: [],
      category_color_group: [],
      modalVisible: false,
      modalVisible_group: false,
      old_obj1: {},
      old_obj2: {},
      legend_max_length1: 0,
      legend_max_length2: 0
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("DifferentialPathwayPlot")) {
      this.setState(
        {
          ...getItem("DifferentialPathwayPlot")
        },
        () => {
          this.dataProcessing(getItem("DifferentialPathwayPlot").plot_data);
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
      legendParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    };

    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          plot_data = res.data.plot_data,
          param_data = res.data.param_data;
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
            isFontweight: true
          },
          () => {
            this.dataProcessing(plot_data);
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const {
      chart_columns,
      margin,
      groupArr,
      chartParam,
      category_color,
      category_color_group,
      old_obj1,
      old_obj2
    } = this.state;
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth } = resize_node;
      if (clientWidth != null) {
        let legend_max_length1, legend_max_length2;
        legend_max_length1 =
          d3.max(chart_columns, d => {
            return d.length;
          }) *
            8 +
          20;

        legend_max_length2 =
          d3.max(groupArr, d => {
            return d.group.length;
          }) *
            8 +
          20;

        const groupDetail1 = getGroupMethod(
          chart_columns.length,
          20,
          legend_max_length1,
          legend_max_length1
        );

        const groupDetail2 = getGroupMethod(
          groupArr.length,
          20,
          legend_max_length2,
          legend_max_length2
        );

        if (
          category_color.length == 0 ||
          name == "color_name" ||
          name == "render"
        ) {
          let color = valueArr[chartParam.color_name];
          let backup_color = [...valueArr[chartParam.color_name]];
          groupDetail1.arr.forEach((item, index) => {
            if (index >= 2) {
              color = color.concat(backup_color);
            }
          });
          let color_arr = valueArr[chartParam.color_name];
          const category_color_arr = getCategoryMethod(
            chart_columns,
            color_arr,
            false
          );
          const old_data1 = getOldMethod(
            category_color_arr,
            old_obj1,
            color_arr,
            chartParam.color_name
          );

          this.setState(
            {
              category_color: category_color_arr,
              resetColor: true,
              old_obj1: old_data1
            },
            () => {
              this.setState({
                resetColor: false
              });
            }
          );
        }

        if (
          category_color_group.length == 0 ||
          name == "group_color_name" ||
          name == "render"
        ) {
          let color_group = valueArr[chartParam.group_color_name];
          let backup_color_group = [...valueArr[chartParam.group_color_name]];
          groupDetail2.arr.forEach((item, index) => {
            if (index >= 2) {
              color_group = color_group.concat(backup_color_group);
            }
          });

          const category_color_arr = getCategoryMethod(
            groupArr,
            color_group,
            false,
            "group"
          );
          let color_arr = valueArr[chartParam.group_color_name];
          const old_data2 = getOldMethod(
            category_color_arr,
            old_obj2,
            color_arr,
            chartParam.group_color_name
          );

          this.setState(
            {
              category_color_group: category_color_arr,
              resetColor_group: true,
              old_obj2: old_data2
            },
            () => {
              this.setState({
                resetColor_group: false
              });
            }
          );
        }

        const columnLength = chart_columns.length;
        groupDetail1.arr.forEach((item, index) => {
          if (index == 0) {
            if (columnLength <= item.all) {
              margin.right = item.marginRight + 20;
            }
          } else {
            if (
              columnLength > groupDetail1.arr[index - 1].all &&
              columnLength <= item.all
            ) {
              margin.right = item.marginRight + 20;
            }
          }
        });

        this.setState(
          {
            width: clientWidth * 0.9 + margin.right,
            height:
              margin.top +
              margin.bottom +
              (chart_columns.length <= 20
                ? chart_columns.length * 15
                : 20 * 15) +
              30 +
              (groupArr.length <= 20 ? groupArr.length * 15 : 20 * 15) +
              10,
            groupDetail1: groupDetail1,
            groupDetail2: groupDetail2,
            legend_max_length1: legend_max_length1,
            legend_max_length2: legend_max_length2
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
    removeItem("DifferentialPathwayPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=ErrorLinePlot").then(
      res => {
        if (res.data.code === 2000) {
          const data = res.data.data;
          const dataSource = dataReorganization(
            data.show_data.length > 51
              ? data.show_data.slice(0, 51)
              : data.show_data
          );
          const plot_data = res.data.json.plot_data;
          this.setState(
            {
              plot_file_path: data.data_path,
              downloadUrl: data.data_path,
              isFontweight: isFontweight,
              columns: dataSource.columns,
              data: dataSource.data,
              error: "",
              submitState: 0
            },
            () => {
              this.dataProcessing(DifferentialPathwayPlotData.plot_data);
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

  dataProcessing = plot_data => {
    const chart_columns = [...plot_data[0].matrix[0]],
      samples = [],
      newDataArr = [],
      groupArr = [],
      groupName = [],
      groupAndSamples = [];
    chart_columns.splice(0, 1);
    plot_data.forEach(item => {
      let obj = {};
      obj.group = item.group;
      obj.length = item.matrix ? item.matrix.length - 1 : 0;
      groupArr.push(obj);
      item.matrix.forEach((data, index) => {
        let object = [];
        if (index !== 0) {
          samples.push(data[0]);
          let dataBackup = [...data];
          dataBackup.splice(0, 1);
          newDataArr.push(dataBackup);
          groupName.push(item.group);
          object.sample = data[0];
          object.group = item.group;
          groupAndSamples.push(object);
        }
      });
    });

    const sumArr = [];
    newDataArr.forEach(item => {
      let sum = item.reduce((prev, cur) => {
        return prev + cur;
      }, 0);
      sumArr.push(sum);
    });
    const maxScale = d3.max(sumArr, item => {
      return item;
    });

    this.setState(
      {
        samples: samples,
        chart_columns: chart_columns,
        newDataArr: newDataArr,
        maxScale: maxScale,
        groupArr: groupArr,
        groupName: [...new Set(groupName)],
        groupAndSamples: groupAndSamples,
        plot_data: plot_data
      },
      () => {
        this.resizeChange("render");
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

  formValueChange = (value, name, param, types) => {
    this.state[param][name] = value;
    this.forceUpdate();
    if (types == "tag") {
      this.updateMethodTag(param, name);
    } else {
      this.updateMethod(param, name);
    }
    this.updateFn();
  };

  updateMethodTag = (type, name) => {
    const { xaxisParam, yaxisParam, legendParam } = this.state;
    if (type == "xaxisParam") {
      d3.selectAll(".xAxis-text")
        .attr("fill", xaxisParam.x_text_color)
        .attr("font-size", xaxisParam.x_text_size)
        .attr("font-family", xaxisParam.x_text_font);
      if (name == "x_text_rotate") {
        const value = xaxisParam.x_text_rotate;
        if (value === 45) {
          d3.select(".xAxis-container")
            .selectAll("text")
            .attr("text-anchor", "start")
            .attr("transform", `rotate(${value} ${0} ${0})`);
        } else if (value === 0) {
          d3.select(".xAxis-container")
            .selectAll("text")
            .attr("text-anchor", "middle")
            .attr("transform", `rotate(${value} ${0} ${0})`);
        } else if (value === 90) {
          d3.select(".xAxis-container")
            .selectAll("text")
            .attr("text-anchor", "start")
            .attr("transform", `rotate(${value} 2 32)`);
        } else if (value === 30) {
          d3.select(".xAxis-container")
            .selectAll("text")
            .attr("text-anchor", "start")
            .attr("transform", `rotate(${value} 0 26)`);
        } else {
          d3.select(".xAxis-container")
            .selectAll("text")
            .attr("text-anchor", "start")
            .attr("transform", `rotate(${value} 0 30)`);
        }
      }
    } else if (type == "yaxisParam") {
      d3.selectAll(".yAxis-text")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-size", yaxisParam.y_text_size)
        .attr("font-family", yaxisParam.y_text_font);
    } else {
      d3.selectAll(".legend-text-detail")
        .attr("fill", legendParam.legend_text_color)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-family", legendParam.legend_text_font);
      d3.selectAll(".legend-group-detail")
        .attr("fill", legendParam.legend_text_color2)
        .attr("font-size", legendParam.legend_text_size2)
        .attr("font-family", legendParam.legend_text_font2);
    }
  };

  updateMethod = (type, name) => {
    const {
      themeParam,
      xaxisParam,
      yaxisParam,
      chartParam,
      legendParam
    } = this.state;
    if (type == "themeParam") {
      d3.select(".main-title-text")
        .text(themeParam.main_title)
        .attr("fill", themeParam.main_title_color)
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font);
    } else if (type == "xaxisParam") {
      d3.select(".xAxis-title-text")
        .text(xaxisParam.x_title)
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-size", xaxisParam.x_title_size)
        .attr("font-family", xaxisParam.x_title_font);
    } else if (type == "yaxisParam") {
      d3.select(".yAxis-title-text")
        .text(yaxisParam.y_title)
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    } else if (type == "legendParam") {
      d3.select(".legend-title-text")
        .text(legendParam.legend_title)
        .attr("fill", legendParam.legend_title_color)
        .attr("font-size", legendParam.legend_title_size)
        .attr("font-family", legendParam.legend_title_font);
      d3.select(".legend-group-title")
        .text(legendParam.legend_title2)
        .attr("fill", legendParam.legend_title_color2)
        .attr("font-size", legendParam.legend_title_size2)
        .attr("font-family", legendParam.legend_title_font2);
    } else {
      if (name == "color_name") {
        this.resizeChange("color_name");
      }
      if (name == "group_color_name") {
        this.resizeChange("group_color_name");
      }
      if (name == "latin_italics") {
        d3.selectAll(".legend-text-detail").attr(
          "font-style",
          chartParam.latin_italics
        );
      }
    }
  };

  colorSelectWrap = () => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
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
      "xaxisParam",
      "tag"
    );
    this.colorSelect(
      yaxisParam,
      "y_text_color",
      ".yaxis-text-color",
      "yaxisParam",
      "tag"
    );
    this.colorSelect(
      legendParam,
      "legend_text_color",
      ".legend-text-color",
      "legendParam",
      "tag"
    );
    this.colorSelect(
      legendParam,
      "legend_text_color2",
      ".legend-text-color2",
      "legendParam",
      "tag"
    );
    this.colorSelect(
      legendParam,
      "legend_title_color",
      ".legend-color",
      "legendParam"
    );
    this.colorSelect(
      legendParam,
      "legend_title_color2",
      ".legend-color2",
      "legendParam"
    );
  };

  colorSelect = (param, key, val, param_name, type) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        if (type == "tag") {
          this.updateMethodTag(param_name);
        } else {
          this.updateMethod(param_name);
        }
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  updateFn = debounceOther(() => {
    // handleFetchPut("/plottool/common_plot/", this.paramsFn(false)).then(res => {
    //   if (res.data.code === 2000) {
    //     this.setState(
    //       {
    //         submitState: 1,
    //         submitTxt: "提交绘图",
    //         tab: 1,
    //         project_id: res.data.project_id,
    //       },
    //       () => {
    //         this.saveArg();
    //       }
    //     );
    //   } else {
    //     message.error(res.data.message);
    //   }
    // });
  });

  paramsFn = submit => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_file_path,
      project_id
    } = this.state;
    let params = {};
    params.plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    if (submit) {
      params.data_file = plot_file_path;
      params.plot_name = "DifferentialPathwayPlot";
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
    this.setState({
      submitState: 2,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson("/plottool/common_plot/", this.paramsFn(true)).then(
      res => {
        if (res.data.code === 2000) {
          const plot_data = res.data.plot_data;
          this.setState(
            {
              submitState: 1,
              submitTxt: "提交绘图",
              tab: 1,
              chartOpen: true,
              project_id: res.data.project_id
            },
            () => {
              this.saveArg();
              this.dataProcessing(plot_data);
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

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      themeParam: stateValue.themeParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      legendParam: stateValue.legendParam,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      plot_data: stateValue.plot_data,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      old_obj1: stateValue.old_obj1,
      old_obj2: stateValue.old_obj2
    };
    setItem("DifferentialPathwayPlot", plotparams);
  };

  createChart = () => {
    const {
      width,
      height,
      margin,
      maxScale,
      newDataArr,
      samples,
      chart_columns,
      groupName,
      groupArr,
      groupAndSamples,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      groupDetail1,
      groupDetail2,
      legend_max_length1,
      legend_max_length2,
      category_color,
      category_color_group
    } = this.state;

    d3.selectAll(".DifferentialPathwayPlot").select("svg").remove();
    const svg = d3
      .select(".DifferentialPathwayPlot")
      .append("svg")
      .attr("id", "DifferentialPathwayPlot")
      .attr("width", width)
      .attr("height", height);

    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([0, maxScale * 1.05]);
    const xScale = d3
      .scaleBand()
      .domain(samples)
      .rangeRound([margin.left, width - margin.right]);

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSizeOuter(-(width - margin.left - margin.right));
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickSize(0)
      .tickPadding(30)
      .tickSizeOuter(-(height - margin.top - margin.bottom));

    const newDrawDataArr = [];
    newDataArr.forEach((item, index) => {
      newDrawDataArr[index] = [];
      item.forEach((data, i) => {
        let sumArr = item.slice(0, i + 1);
        let sum = sumArr.reduce((prev, cur) => {
          return prev + cur;
        }, 0);
        newDrawDataArr[index].push(sum);
      });
    });

    const allSpotArr = [];
    newDrawDataArr.forEach((item, index) => {
      item.forEach((data, i) => {
        let obj = {};
        obj.x = xScale(samples[index]);
        obj.width = xScale.bandwidth();
        obj.y = yScale(data);
        obj.height =
          i == 0
            ? yScale(0) - yScale(data)
            : yScale(item[i - 1]) - yScale(data);
        obj.colorIndex = i;
        obj.sample = samples[index];
        obj.column = chart_columns[i];
        obj.value = newDataArr[index][i];
        allSpotArr.push(obj);
      });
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

    if (xaxisParam.x_text_rotate === 45) {
      d3.select(".xAxis-container")
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${xaxisParam.x_text_rotate} ${0} ${0})`);
    } else if (xaxisParam.x_text_rotate === 0) {
      d3.select(".xAxis-container")
        .selectAll("text")
        .attr("text-anchor", "middle")
        .attr("transform", `rotate(${xaxisParam.x_text_rotate} ${0} ${0})`);
    } else if (xaxisParam.x_text_rotate === 90) {
      d3.select(".xAxis-container")
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${xaxisParam.x_text_rotate} 2 32)`);
    } else if (xaxisParam.x_text_rotate === 30) {
      d3.select(".xAxis-container")
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${xaxisParam.x_text_rotate} 0 26)`);
    } else {
      d3.select(".xAxis-container")
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${xaxisParam.x_text_rotate} 0 30)`);
    }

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
      .attr("class", "main-title-text")
      .attr("text-anchor", "middle")
      .text(themeParam.main_title)
      .attr("fill", themeParam.main_title_color)
      .attr("font-size", themeParam.main_title_size)
      .attr("font-family", themeParam.main_title_font);

    svg
      .append("g")
      .attr("class", "xAxis-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.right) / 2 + margin.left / 2},${
          height - margin.bottom / 2 + 20
        })`
      )
      .append("text")
      .attr("class", "xAxis-title-text")
      .text(xaxisParam.x_title)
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
      .attr("class", "yAxis-title-text")
      .text(yaxisParam.y_title)
      .attr("text-anchor", "middle")
      .attr("fill", yaxisParam.y_title_color)
      .attr("font-size", yaxisParam.y_title_size)
      .attr("font-family", yaxisParam.y_title_font);

    svg
      .append("g")
      .attr("class", "bar-container")
      .selectAll(".bar-detail")
      .data(allSpotArr)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", yScale(0))
      .attr("height", 0)
      .attr("width", d => {
        return d.width;
      })
      .attr("cursor", "pointer")
      .on("mouseover", d => {
        d3.select(".tool-tips")
          .style("visibility", "visible")
          .style("border-color", category_color[d.colorIndex].color)
          .select(".tips-title")
          .text(d.sample);
        d3.select(".color-circle").style(
          "background",
          category_color[d.colorIndex].color
        );
        d3.select(".tips-name").text(d.column + ":");
        d3.select(".tips-value").text(d.value);
      })
      .on("mousemove", d => {
        d3.select(".tool-tips")
          .style("display", "block")
          .style("top", d.y + "px")
          .style("left", d.x + xScale.bandwidth() + "px");
      })
      .on("mouseout", () => {
        d3.select(".tool-tips").style("display", "none");
      })
      .transition()
      .duration(1000)
      .attr("y", d => {
        return d.y;
      })
      .attr("height", d => {
        return d.height;
      })
      .attr("fill", d => {
        return category_color[d.colorIndex].color;
      });

    const lengthArr = [],
      groupArrBackup = [...groupArr];
    groupArrBackup.forEach(item => {
      lengthArr.push(item.length);
    });
    groupArrBackup.forEach((item, index) => {
      item.lengthSum = lengthArr.slice(0, index + 1).reduce((prev, curr) => {
        return prev + curr;
      }, 0);
    });
    const lineSpot = [];
    groupArrBackup.pop();
    groupArrBackup.forEach(item => {
      let obj = {};
      obj.x1 = xScale(samples[item.lengthSum]);
      obj.y1 = yScale(0);
      obj.x2 = xScale(samples[item.lengthSum]);
      obj.y2 = margin.top;
      lineSpot.push(obj);
    });

    svg
      .append("g")
      .attr("class", "line-conatiner")
      .selectAll("line")
      .data(lineSpot)
      .enter()
      .append("line")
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
      .attr("stroke-width", 2)
      .attr("stroke", "#000000");

    const groupSpot = [];
    groupAndSamples.forEach(item => {
      let obj = {};
      obj.x = xScale(item.sample);
      obj.y = yScale(0) + 5;
      obj.width = xScale.bandwidth();
      obj.height = 20;
      obj.color = category_color_group[groupName.indexOf(item.group)].color;
      groupSpot.push(obj);
    });

    svg
      .append("g")
      .attr("class", "group-container")
      .selectAll("group-detail")
      .data(groupSpot)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", d => {
        return d.y;
      })
      .attr("height", d => {
        return d.height;
      })
      .attr("width", d => {
        return d.width;
      })
      .attr("fill", d => {
        return d.color;
      })
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 0);

    let legend_container = svg
      .append("g")
      .attr(
        "transform",
        `translate(${width - margin.right + 20},${margin.top + 15})`
      )
      .attr("class", "lengend-container");

    for (let i = 0; i < chart_columns.length; i++) {
      let rect_details = legend_container
        .append("rect")
        .attr("height", 8)
        .attr("width", 15)
        .attr("fill", category_color[i].color);

      let text_details = legend_container
        .append("text")
        .attr("class", "legend-text-detail")
        .text(chart_columns[i])
        .attr("text-anchor", "start")
        .attr("fill", legendParam.legend_text_color)
        .attr("font-family", legendParam.legend_text_font)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-style", chartParam.latin_italics);

      if (groupDetail1.group == 1) {
        rect_details
          .attr("x", () => {
            return 0;
          })
          .attr("y", () => {
            return 15 * i + 8;
          });
        text_details
          .attr("x", () => {
            return 20;
          })
          .attr("y", () => {
            return 15 * i + 15;
          });
      } else {
        groupDetail1.arr.forEach((item, index) => {
          if (index == 0) {
            if (i <= item.all - 1) {
              rect_details
                .attr("x", () => {
                  return 0;
                })
                .attr("y", () => {
                  return 15 * i + 8;
                });

              text_details
                .attr("x", () => {
                  return 20;
                })
                .attr("y", () => {
                  return 15 * i + 15;
                });
            }
          } else {
            if (i <= item.all - 1 && i > groupDetail1.arr[index - 1].all - 1) {
              rect_details
                .attr("x", () => {
                  return index * legend_max_length1;
                })
                .attr("y", () => {
                  return 15 * (i - groupDetail1.arr[index - 1].all) + 8;
                });
              text_details
                .attr("x", () => {
                  return 20 + index * legend_max_length1;
                })
                .attr("y", () => {
                  return 15 * (i - groupDetail1.arr[index - 1].all) + 15;
                });
            }
          }
        });
      }
    }

    legend_container
      .append("g")
      .attr("class", "legend-title-container")
      .attr("transform", `translate(0,-5)`)
      .append("text")
      .attr("class", "legend-title-text")
      .text(legendParam.legend_title)
      .attr("text-anchor", "start")
      .attr("fill", legendParam.legend_title_color)
      .attr("font-family", legendParam.legend_title_font)
      .attr("font-size", legendParam.legend_title_size);

    let group_legend_container = legend_container
      .append("g")
      .attr(
        "transform",
        `translate(0,${
          (chart_columns.length <= 20 ? chart_columns.length * 15 : 20 * 15) +
          30
        })`
      );

    group_legend_container
      .append("g")
      .append("text")
      .attr("class", "legend-group-title")
      .text(legendParam.legend_title2)
      .attr("fill", legendParam.legend_title_color2)
      .attr("font-family", legendParam.legend_title_font2)
      .attr("font-size", legendParam.legend_title_size2);

    for (let i = 0; i < groupName.length; i++) {
      let rect_details_group = group_legend_container
        .append("rect")
        .attr("height", 8)
        .attr("width", 15)
        .attr("fill", category_color_group[i].color);

      let text_details_group = group_legend_container
        .append("text")
        .attr("class", "legend-group-detail")
        .text(groupName[i])
        .attr("text-anchor", "start")
        .attr("fill", legendParam.legend_text_color2)
        .attr("font-family", legendParam.legend_text_font2)
        .attr("font-size", legendParam.legend_text_size2);

      if (groupDetail2.group == 1) {
        rect_details_group
          .attr("x", () => {
            return 0;
          })
          .attr("y", () => {
            return i * 15 + 10;
          });
        text_details_group
          .attr("x", () => {
            return 20;
          })
          .attr("y", () => {
            return i * 15 + 18;
          });
      } else {
        groupDetail2.arr.forEach((item, index) => {
          if (index == 0) {
            if (i <= item.all - 1) {
              rect_details_group
                .attr("x", () => {
                  return 0;
                })
                .attr("y", () => {
                  return i * 15 + 10;
                });
              text_details_group
                .attr("x", () => {
                  return 20;
                })
                .attr("y", () => {
                  return i * 15 + 18;
                });
            }
          } else {
            if (i <= item.all - 1 && i > groupDetail2.arr[index - 1].all - 1) {
              rect_details_group
                .attr("x", () => {
                  return index * legend_max_length2;
                })
                .attr("y", () => {
                  return 15 * (i - groupDetail2.arr[index - 1].all) + 10;
                });

              text_details_group
                .attr("x", () => {
                  return index * legend_max_length2 + 20;
                })
                .attr("y", () => {
                  return 15 * (i - groupDetail2.arr[index - 1].all) + 18;
                });
            }
          }
        });
      }
    }
  };

  downloadButton = value => {
    const { width, height } = this.state;
    const svg = document.querySelector("#DifferentialPathwayPlot");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "垂直分组柱状图",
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

  handleCancel = () => {
    this.setState({
      modalVisible: false
    });
  };

  handleOk = old_obj => {
    const chartParam = this.state.chartParam;
    chartParam.color_name = old_obj.color_name;
    this.setState(
      {
        modalVisible: false,
        category_color: old_obj.category_color,
        chartParam: chartParam,
        old_obj1: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
  };

  modalContentGroup = () => {
    this.setState({
      modalVisible_group: true
    });
  };

  handleCancel_group = () => {
    this.setState({
      modalVisible_group: false
    });
  };

  handleOk_group = old_obj => {
    const chartParam = this.state.chartParam;
    chartParam.group_color_name = old_obj.color_name;
    this.setState(
      {
        chartParam: chartParam,
        old_obj2: old_obj,
        modalVisible_group: false,
        category_color_group: old_obj.category_color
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
      data,
      submitState,
      submitTxt,
      isFontweight,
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
      downloadUrl,
      category_color,
      category_color_group,
      modalVisible,
      modalVisible_group,
      old_obj1,
      old_obj2,
      resetColor,
      resetColor_group
    } = this.state;

    return (
      <div className="plot bar-plot">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.color_name,
            reset: resetColor,
            old_obj: old_obj1
          }}
        />

        <ColorModalComponent
          {...{
            modalVisible: modalVisible_group,
            handleCancel: this.handleCancel_group,
            handleOk: this.handleOk_group,
            category_color: category_color_group,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.group_color_name,
            reset: resetColor_group,
            old_obj: old_obj2
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="垂直分组柱状图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />

            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{ position: "relative" }}
            >
              <div className="DifferentialPathwayPlot"></div>
              <div className="tool-tips" style={{ display: "none" }}>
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
                <ChartColorSelect
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "color_name",
                    formValueChange: this.formValueChange,
                    selectList: coloArr,
                    isModal: true,
                    element: "图表颜色",
                    modalContent: this.modalContent
                  }}
                />
                <ChartColorSelect
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "group_color_name",
                    formValueChange: this.formValueChange,
                    selectList: coloArr,
                    isModal: true,
                    element: "分组颜色",
                    modalContent: this.modalContentGroup
                  }}
                />
                <ChartRadioComponent
                  {...{
                    name: "latin_italics",
                    param: chartParam,
                    param_name: "chartParam",
                    element_name: "物种名斜体",
                    radioArr: [
                      { name: "是", value: "italic" },
                      { name: "否", value: "normal" }
                    ],
                    formValueChange: this.formValueChange
                  }}
                />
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
                <ChartSelectPlot
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    name: "x_text_rotate",
                    element_name: "旋转角度",
                    formValueChange: (value, name, param) =>
                      this.formValueChange(value, name, param, "tag"),
                    style: { paddingTop: 0 },
                    selectArr: [0, 30, 45, 60, 90]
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
                    classType: "legend-color",
                    color_key: "legend_title_color",
                    element_title: "物种图例"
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
                    isTag: true,
                    element_title: "物种图例标签"
                  }}
                />
                <TextStyleComponent
                  {...{
                    param: legendParam,
                    param_name: "legendParam",
                    title: "legend_title2",
                    title_font: "legend_title_font2",
                    title_size: "legend_title_size2",
                    formValueChange: this.formValueChange,
                    classType: "legend-color2",
                    color_key: "legend_title_color2",
                    element_title: "分组图例"
                  }}
                />
                <TagStyleComponent
                  {...{
                    param: legendParam,
                    param_name: "legendParam",
                    text_font: "legend_text_font2",
                    text_size: "legend_text_size2",
                    formValueChange: this.formValueChange,
                    classType: "legend-text-color2",
                    color_key: "legend_text_color2",
                    isTag: true,
                    element_title: "分组图例标签"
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

export default DifferentialPathwayPlot;
