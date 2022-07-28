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
  getCategoryMethod
} from "../../utils/tableMethods";
import {
  valueArr,
  coloArr,
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  getTokenFn,
  downloadArr,
  ColorColpickComponent,
  ChartSliderInputPlot,
  ChartRadioComponent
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

class HorizontalGroupBarPlot extends Component {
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
      panelState: false,
      translate_num: 10,
      scale: 5,
      lineHeight: 2,
      newChartData: [],
      maxLength_num: 6,
      chartParam: {
        color_name: "first_color",
        cellHeight: 15,
        bar_height: 8,
        width_coefficient: 0.24,
        background_color: "#dddddd"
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
        x_text_color: "#000000"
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
      panelParam: {
        panel_color: "#cccccc",
        panel_width: 30,
        rotate: false,
        panel_text_color: "#000000",
        panel_text_size: 15,
        panel_text_font: "Arial"
      },
      width: 0,
      height: 0,
      plotWidth: 0,
      plotHeight: 0,
      margin: {
        top: 60,
        bottom: 100,
        left: 50,
        right: 10
      },
      plot_data: [],
      chartOpen: false,
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("HorizontalGroupBarPlot")) {
      this.setState(
        {
          ...getItem("HorizontalGroupBarPlot")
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
    let { chartParam, themeParam, xaxisParam, yaxisParam, panelParam } =
      this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      panelParam: panelParam
    };

    handleFetchGet(`${cloudApi.HorizontalGroupBarPlot}/${project_id}`).then(
      res => {
        if (res.data.code === 2000) {
          let data_file = res.data.data_file,
            plot_data = res.data.plot_data.plot_data,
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
            if (panelParam.hasOwnProperty(key)) {
              param.panelParam[key] = value;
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
              isFontweight: true,
              plot_data: plot_data
            },
            () => {
              this.resizeChange("color_name");
            }
          );
        } else {
          message.warning(res.data.message);
        }
      }
    );
  };

  resizeChange = name => {
    const { plot_data, category_color, old_obj, chartParam } = this.state;
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let color_arr = valueArr[chartParam.color_name];
          const category_color_Arr = getCategoryMethod(
            plot_data,
            color_arr,
            false,
            "group"
          );
          const old_data = getOldMethod(
            category_color_Arr,
            old_obj,
            color_arr,
            chartParam.color_name
          );
          this.setState(
            {
              category_color: category_color_Arr,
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
            width: clientWidth * 0.9,
            height: clientHeight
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
    removeItem("HorizontalGroupBarPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet(cloudApi.HorizontalGroupBarPlot).then(res => {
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
            submitState: 0,
            plot_data: plot_data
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
      this.updateMethodTag(param);
    } else {
      this.updateMethod(param, name);
    }
    this.updateFn();
  };

  updateMethodTag = type => {
    const { xaxisParam, yaxisParam, panelParam } = this.state;
    if (type == "xaxisParam") {
      d3.selectAll(".xAxis-text")
        .attr("fill", xaxisParam.x_text_color)
        .attr("font-family", xaxisParam.x_text_font)
        .attr("font-size", xaxisParam.x_text_size);
    } else if (type == "yaxisParam") {
      d3.selectAll(".yAxis-text")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-family", yaxisParam.y_text_font)
        .attr("font-size", yaxisParam.y_text_size);
    } else if (type === "panelParam") {
      d3.select(".right-text-container")
        .selectAll("text")
        .attr("fill", panelParam.panel_text_color)
        .attr("font-family", panelParam.panel_text_font)
        .attr("font-size", panelParam.panel_text_size);
    }
  };

  updateMethod = (type, name) => {
    const { chartParam, themeParam, xaxisParam, yaxisParam, panelParam } =
      this.state;
    if (type == "themeParam") {
      d3.select(".main-title-text")
        .text(themeParam.main_title)
        .attr("fill", themeParam.main_title_color)
        .attr("font-family", themeParam.main_title_font)
        .attr("font-size", themeParam.main_title_size);
    } else if (type == "xaxisParam") {
      d3.select(".xAxis-title-text")
        .text(xaxisParam.x_title)
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-family", xaxisParam.x_title_font)
        .attr("font-size", xaxisParam.x_title_size);
    } else if (type == "yaxisParam") {
      d3.select(".yAxis-title-text")
        .text(yaxisParam.y_title)
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    } else if (type == "panelParam") {
      if (name == "panel_width") {
        this.createChart();
      } else if (name == "rotate") {
        this.createChart();
      } else {
        d3.select(".right-text-container")
          .selectAll("text")
          .attr(
            "fill",
            panelParam.panel_color === "#cccccc" ? "#000000" : "#FFFFFF"
          );
        d3.select(".right-rect-container")
          .selectAll("rect")
          .attr("fill", panelParam.panel_color);
      }
    } else {
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else {
        if (name == "background_color") {
          d3.selectAll(".rect-container")
            .selectAll("rect")
            .attr("fill", chartParam.background_color);
        } else {
          this.createChart();
        }
      }
    }
  };

  colorSelectWrap = () => {
    const { chartParam, themeParam, xaxisParam, yaxisParam, panelParam } =
      this.state;
    this.colorSelect(
      chartParam,
      "background_color",
      ".background-color",
      "chartParam"
    );
    this.colorSelect(
      panelParam,
      "panel_text_color",
      ".panel-text-color",
      "panelParam",
      "tag"
    );
    this.colorSelect(panelParam, "panel_color", ".panel-color", "panelParam");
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
        this.updateFn(key);
        $(val).colpickHide();
      }
    });
  };

  updateFn = debounceOther(() => {
    handleFetchPut(cloudApi.HorizontalGroupBarPlot, this.paramsFn(false)).then(
      res => {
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
      }
    );
  });

  paramsFn = submit => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      panelParam,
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
      panelParam
    );
    if (submit) {
      params.data_file = plot_file_path;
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
    handleFetchPostJson(
      cloudApi.HorizontalGroupBarPlot,
      this.paramsFn(true)
    ).then(res => {
      if (res.data.code === 2000) {
        const plot_data = res.data.plot_data.plot_data;
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            chartOpen: true,
            project_id: res.data.project_id,
            plot_data: plot_data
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

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      themeParam: stateValue.themeParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      panelParam: stateValue.panelParam,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      plot_data: stateValue.plot_data,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      old_obj: stateValue.old_obj
    };
    setItem("HorizontalGroupBarPlot", plotparams);
  };

  createChart = () => {
    const {
      plot_data,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      panelParam,
      width,
      margin,
      maxLength_num,
      lineHeight,
      translate_num,
      scale,
      category_color
    } = this.state;
    const cellHeight = chartParam.cellHeight;
    const newChartData = [],
      allValueArr = [];
    plot_data.forEach(item => {
      item.data.forEach(data => {
        newChartData.push(data.value);
        allValueArr.push(data.name ? data.name.length : 0);
      });
    });
    const num = d3.max(newChartData, d => {
      return d;
    });
    const maxLength = d3.max(allValueArr, d => {
      return d;
    });
    let scale_other = 0;
    if (num > 100000) {
      scale_other = 40000;
    } else if (num <= 100000 && num >= 50000) {
      scale_other = 20000;
    } else if (num < 50000 && num >= 10000) {
      scale_other = 6000;
    } else if (num < 10000 && num >= 1000) {
      scale_other = 1000;
    } else if (num >= 200 && num < 1000) {
      scale_other = 100;
    } else if (num < 200 && num >= 60) {
      scale_other = 50;
    } else if (num >= 20 && num < 60) {
      scale_other = 10;
    } else {
      scale_other = 5;
    }

    //求出刻度的最大值
    const scale_max = Math.floor(num / scale_other) * scale_other;
    //求出所有被五整除的数字
    const scale_arr = [];
    for (let i = 0; i <= scale_max; i++) {
      if (i % scale_other == 0) {
        scale_arr.push(i);
      }
    }

    const plotWidth =
      width * chartParam.width_coefficient * scale_arr.length +
      margin.left +
      margin.right +
      maxLength * maxLength_num +
      panelParam.panel_width;

    const plotHeight =
      newChartData.length * lineHeight +
      newChartData.length * cellHeight +
      plot_data.length * cellHeight +
      (plot_data.length - 1) * cellHeight +
      margin.top +
      margin.bottom;

    this.state.plotWidth = plotWidth;
    this.state.plotHeight = plotHeight;

    const scale_num = width * chartParam.width_coefficient;
    const rect_height =
      newChartData.length * lineHeight +
      newChartData.length * cellHeight +
      plot_data.length * cellHeight +
      (plot_data.length - 1) * cellHeight;

    d3.selectAll(".HorizontalGroupBarPlot").select("svg").remove();
    const svg = d3
      .select(".HorizontalGroupBarPlot")
      .append("svg")
      .attr("id", "HorizontalGroupBarPlot")
      .attr("width", plotWidth)
      .attr("height", plotHeight);

    svg
      .append("g")
      .attr("class", "rect-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
      .append("rect")
      .attr("x", 0)
      .attr("y", 0)
      .attr("width", scale_arr.length * scale_num + 20)
      .attr("height", rect_height)
      .attr("fill", chartParam.background_color);

    svg
      .append("g")
      .attr("class", "main-title-container")
      .attr(
        "transform",
        `translate(${(plotWidth + margin.left - margin.right) / 2},${
          margin.top / 2
        })`
      )
      .append("text")
      .attr("class", "main-title-text")
      .text(themeParam.main_title)
      .attr("text-anchor", "middle")
      .attr("fill", themeParam.main_title_color)
      .attr("font-family", themeParam.main_title_font)
      .attr("font-size", themeParam.main_title_size);

    svg
      .append("g")
      .attr("class", "xAxis-title-container")
      .attr(
        "transform",
        `translate(${(plotWidth + margin.left - margin.right) / 2},${
          plotHeight - margin.bottom / 2
        })`
      )
      .append("text")
      .attr("class", "xAxis-title-text")
      .text(xaxisParam.x_title)
      .attr("text-anchor", "middle")
      .attr("fill", xaxisParam.x_title_color)
      .attr("font-family", xaxisParam.x_title_font)
      .attr("font-size", xaxisParam.x_title_size);

    svg
      .append("g")
      .attr("class", "yAxis-title-container")
      .attr(
        "transform",
        `translate(${margin.left / 2},${plotHeight / 2}) rotate(-90)`
      )
      .append("text")
      .text(yaxisParam.y_title)
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", yaxisParam.y_title_color)
      .attr("font-size", yaxisParam.y_title_size)
      .attr("font-family", yaxisParam.y_title_font);

    //纵向的白色线条
    const line_arr = [];
    scale_arr.forEach((item, index) => {
      let obj = {};
      obj.x1 = translate_num + index * scale_num;
      obj.y1 = 0;
      obj.x2 = translate_num + index * scale_num;
      obj.y2 = rect_height;
      line_arr.push(obj);
    });

    svg
      .append("g")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
      .attr("class", "line-conatiner")
      .selectAll(".lines-path")
      .data(line_arr)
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
      .style("stroke", "#ffffff")
      .style("stroke-width", "2px");

    svg
      .append("g")
      .attr("class", "xaxis-conatiner")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${
          margin.top + rect_height + 5
        })`
      )
      .selectAll("xaxis-text")
      .data(scale_arr)
      .enter()
      .append("text")
      .attr("class", "xAxis-text")
      .text(d => {
        return d;
      })
      .attr("x", (d, i) => {
        return translate_num + i * scale_num;
      })
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .attr("fill", xaxisParam.x_text_color)
      .attr("font-family", xaxisParam.x_text_font)
      .attr("font-size", xaxisParam.x_text_size);

    svg
      .append("g")
      .attr("class", "xaxis-scale-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${
          margin.top + rect_height
        })`
      )
      .selectAll("xaxis-scale")
      .data(scale_arr)
      .enter()
      .append("line")
      .attr("x1", (d, i) => {
        return translate_num + i * scale_num;
      })
      .attr("y1", 0)
      .attr("x2", (d, i) => {
        return translate_num + i * scale_num;
      })
      .attr("y2", scale)
      .style("stroke", "#000000")
      .style("stroke-width", "2px");

    let sum_length = 0;
    plot_data.forEach(item => {
      item.detailLength = item.data.length;
      sum_length += item.data.length;
      item.prevLength = sum_length - item.data.length;
    });
    let leftLineArr = [],
      rightRectArr = [];
    plot_data.forEach((item, index) => {
      let obj = {},
        rightRectObj = {};
      item.prevSum =
        item.prevLength * (cellHeight + lineHeight) + index * cellHeight * 2;
      obj.x = 0;
      if (index > 0) {
        obj.y =
          item.prevLength * (cellHeight + lineHeight) +
          (2 * index - 1) * cellHeight;
      } else {
        obj.y = 0;
      }
      rightRectObj.rectOriginX = scale_arr.length * scale_num;
      rightRectObj.rectOriginY =
        item.prevLength * (cellHeight + lineHeight) + index * cellHeight * 2;
      rightRectObj.rectWidth = scale_num;
      rightRectObj.rectHeight =
        item.data.length * (cellHeight + lineHeight) + cellHeight;
      rightRectObj.text = item.group;
      leftLineArr.push(obj);
      rightRectArr.push(rightRectObj);
    });
    leftLineArr.shift();

    svg
      .append("g")
      .attr("class", "left-rect-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
      .selectAll(".left-rect")
      .data(leftLineArr)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", d => {
        return d.y;
      })
      .attr("height", cellHeight)
      .attr("width", scale_arr.length * scale_num + 20)
      .attr("fill", "#ffffff");

    let leftLineArrOther = [],
      leftScaleArr = [];
    plot_data.forEach((item, index) => {
      item.data.forEach((data, i) => {
        let obj = {},
          objScale = {};
        obj.x = 0;
        obj.y = item.prevSum + (cellHeight + cellHeight * i) + i * lineHeight;
        obj.value = data.value;
        obj.rectOriginX = translate_num;
        obj.rectOriginY =
          item.prevSum +
          (cellHeight + cellHeight * i) +
          i * lineHeight -
          (chartParam.bar_height - lineHeight) / 2;
        obj.rectHeight = chartParam.bar_height;
        obj.rectWidth =
          (data.value / scale_max) * (scale_num * (scale_arr.length - 1));
        obj.colorIndex = index;
        obj.name = data.name;

        objScale.x = -scale;
        objScale.y =
          item.prevSum + (cellHeight + cellHeight * i) + i * lineHeight;
        objScale.text = data.name;
        leftLineArrOther.push(obj);
        leftScaleArr.push(objScale);
      });
    });

    svg
      .append("g")
      .attr("class", "left-line-rect-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
      .selectAll(".left-line-rect")
      .data(leftLineArrOther)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", d => {
        return d.y;
      })
      .attr("height", lineHeight)
      .attr("width", scale_arr.length * scale_num + 20)
      .attr("fill", "#ffffff");

    svg
      .append("g")
      .attr("class", "left-scale-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
      .selectAll(".left-scale")
      .data(leftScaleArr)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", d => {
        return d.y;
      })
      .attr("height", lineHeight)
      .attr("width", scale)
      .attr("fill", "#000000");

    svg
      .append("g")
      .attr("class", "left-scale-text-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
      .selectAll(".left-scale-text")
      .data(leftScaleArr)
      .enter()
      .append("text")
      .attr("class", "yAxis-text")
      .text(d => {
        return d.text;
      })
      .attr("x", d => {
        return d.x - 6;
      })
      .attr("y", d => {
        return d.y + 5;
      })
      .attr("text-anchor", "end")
      .attr("fill", yaxisParam.y_text_color)
      .attr("font-family", yaxisParam.y_text_font)
      .attr("font-size", yaxisParam.y_text_size);

    svg
      .append("g")
      .attr("class", "rect-value-bar-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
      .selectAll("rect-value-bar")
      .data(leftLineArrOther)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.rectOriginX;
      })
      .attr("y", d => {
        return d.rectOriginY;
      })
      .attr("width", 0)
      .attr("height", d => {
        return d.rectHeight;
      })
      .attr("fill", d => {
        return category_color[d.colorIndex].color;
      })
      .style("cursor", "pointer")
      .on("mouseover", e => {
        d3.select(".tip-new-container")
          .style("display", "block")
          .style("background", category_color[e.colorIndex].color)
          .style(
            "left",
            Math.round(
              Number(
                d3
                  .select(".line-conatiner")
                  .attr("transform")
                  .split("(")[1]
                  .split(",")[0]
              ) +
                e.rectWidth +
                20
            ) + "px"
          )
          .style("top", margin.top + e.rectOriginY + "px");
        d3.select(".name-tips").text(e.name);
        d3.select(".value-tips").text(e.value);
      })
      .on("mouseout", () => {
        d3.select(".tip-new-container").style("display", "none");
      })
      .transition()
      .duration(1000)
      .attr("width", d => {
        return d.rectWidth;
      });

    svg
      .append("g")
      .attr("class", "right-rect-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
      .selectAll(".right-rect")
      .data(rightRectArr)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.rectOriginX;
      })
      .attr("y", d => {
        return d.rectOriginY;
      })
      .attr("height", d => {
        return d.rectHeight;
      })
      .attr("width", panelParam.panel_width)
      .attr("fill", panelParam.panel_color);

    svg
      .append("g")
      .attr("class", "right-text-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
      .selectAll(".right-text")
      .data(rightRectArr)
      .enter()
      .append("text")
      .text(d => {
        return d.text;
      })
      .attr("x", d => {
        return d.rectOriginX + panelParam.panel_width / 2;
      })
      .attr("y", d => {
        return d.rectOriginY + d.rectHeight / 2 + (panelParam.rotate ? 5 : -5);
      })
      .attr("transform", d => {
        return `rotate(${panelParam.rotate ? 0 : 90},${
          d.rectOriginX + panelParam.panel_width / 2
        },${d.rectOriginY + d.rectHeight / 2})`;
      })
      .attr("text-anchor", "middle")
      .attr("alignment-baseline", "middle")
      .attr("fill", panelParam.panel_text_color)
      .attr("font-family", panelParam.panel_text_font)
      .attr("font-size", panelParam.panel_text_size);
  };

  downloadButton = value => {
    const { plotWidth, plotHeight } = this.state;
    const svg = document.querySelector("#HorizontalGroupBarPlot");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "水平分组柱状图",
      type: value,
      size: [plotWidth, plotHeight]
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
      panelParam,
      chartOpen,
      chartState,
      themeState,
      xaxisState,
      yaxisState,
      panelState,
      downloadUrl,
      category_color,
      modalVisible,
      resetColor,
      old_obj,
      width,
      height
    } = this.state;

    return (
      <div className="plot bar-plot">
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
              title="水平分组柱状图"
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
              <div
                className="HorizontalGroupBarPlot"
                style={{ width: width, height: height }}
              ></div>
              <div className="tip-new-container">
                <div>
                  <span>name</span>
                  <span className="name-tips"></span>
                </div>
                <div>
                  <span>value</span>
                  <span className="value-tips"></span>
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
                    modalContent: this.modalContent
                  }}
                />
                <ColorColpickComponent
                  {...{
                    classType: "background-color",
                    colpick_color: chartParam.background_color,
                    title: "背景颜色"
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "width_coefficient",
                    element_name: "宽度系数",
                    formValueChange: this.formValueChange,
                    min: 0.01,
                    max: 0.5,
                    step: 0.01
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "cellHeight",
                    element_name: "高度系数",
                    formValueChange: this.formValueChange,
                    min: 10,
                    max: 50,
                    step: 1
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "bar_height",
                    element_name: "柱形高度",
                    formValueChange: this.formValueChange,
                    min: 5,
                    max: 40,
                    step: 1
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
                  commonState: panelState,
                  diagramFn: () => {
                    this.diagramFn("panelState");
                  },
                  chartOpen: chartOpen,
                  name: "面板设置"
                }}
              >
                <ColorColpickComponent
                  {...{
                    classType: "panel-color",
                    colpick_color: panelParam.panel_color,
                    title: "面板颜色"
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: panelParam,
                    param_name: "panelParam",
                    name: "panel_width",
                    element_name: "面板宽度",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 300,
                    step: 10
                  }}
                />
                <ChartRadioComponent
                  {...{
                    name: "rotate",
                    param: panelParam,
                    param_name: "panelParam",
                    element_name: "标签角度",
                    radioArr: [
                      { name: "水平", value: true },
                      { name: "垂直", value: false }
                    ],
                    formValueChange: this.formValueChange
                  }}
                />
                <TagStyleComponent
                  {...{
                    param: panelParam,
                    param_name: "panelParam",
                    text_font: "panel_text_font",
                    text_size: "panel_text_size",
                    formValueChange: this.formValueChange,
                    classType: "panel-text-color",
                    color_key: "panel_text_color",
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

export default HorizontalGroupBarPlot;
