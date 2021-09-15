import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import $ from "jquery";
import * as d3 from "d3";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorModalOtherComponent from "../common/plotCommon/ColorModalOtherComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  storageFn,
  downloadImg,
  columnsData,
  familyStaticArr,
  fontSizeStaticArr
} from "../../utils/utils";
import {
  TableModal,
  NodeSizeInput,
  SingleCheckbox,
  SelectComponent,
  TooltipComponent,
  ZoomOutComponent,
  discreteColorsArr,
  ThemeSetComponent,
  CloudTitleComponent,
  ChartColorsComponent,
  CustomColorComponent,
  SelectInputComponent,
  TableSubmitComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection,
  PureFileUploadComponent,
  DiscreteGradientComponent,
  MultiCheckedIconComponent
} from "../common/plotCommon/PlotComponent";
import {
  valueArr,
  SlideSwitch,
  RadioWordwrap,
  InputAddonComponent,
  MultiSelectComponent,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";

import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";

import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";
const { Panel } = Collapse;

let timer = null;
let timerResize = null;
let timerSelect = null;
const rotateArr = [0, 30, 45, 60, 90];
const opacityRe = /^((0(\.|(\.\d{0,1})?))|1)?$/;

function getElBox(fontSize, text) {
  var text;
  try {
    text = d3
      .select("body")
      .append("svg")
      .attr("class", "get-fontsize-wh")
      .append("text")
      .attr("font-size", fontSize + "px")
      .text(text || "M");
    return text.node().getBBox();
  } finally {
    if (text) d3.select(".get-fontsize-wh").remove();
  }
}
function getAxis(domain, range, rotate, size) {
  var axis;
  try {
    var xScale = d3.scaleLinear().domain(domain).range(range);
    var xAxis = d3.axisBottom().scale(xScale);
    axis = d3
      .select("body")
      .append("svg")
      .attr("class", "get-axis-wh")
      .append("g")
      .call(xAxis);
    axis
      .selectAll("text")
      .attr("font-size", size || "12px")
      .attr("text-anchor", rotate ? "start" : "inherit")
      .attr("transform", `rotate(${rotate})`);
    if (rotate === 90) {
      axis.selectAll("text").attr("dy", "-0.4em").attr("x", "0.71em");
    } else if (rotate === 60) {
      axis.selectAll("text").attr("dy", "0.3em").attr("x", "0.71em");
    }
    return axis.node().getBBox();
  } finally {
    if (axis) d3.select(".get-axis-wh").remove();
  }
}

function axis(domain, range, type) {
  var xScale = d3.scaleLinear().domain(domain).range(range);
  var xAxis = d3.axisBottom().scale(xScale).ticks(5);
  return type === "axis" ? xAxis : xScale;
}

export default class BulletPlot extends Component {
  state = {
    tab: 0,
    error: "",
    update: false,
    project_id: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    zoomIn: false,
    legendArr: [],
    columns: [],
    dataSource: [],
    plot_data: [],
    modalVisible: false,

    opactiy: 1,
    color_name: "JAMA",
    tick_enable: true,
    colorsArr: discreteColorsCollection["JAMA"],

    main_title: "",
    main_title_font: "Arial",
    main_title_size: 14,
    main_title_color: "#000000",

    x_label_font: "Arial",
    x_label_size: 12,
    x_label_color: "#000000",
    x_label_rotation: 0,

    y_label_font: "Arial",
    y_label_size: 12,
    y_label_color: "#000000",

    number_enable: false,
    number_font: "Arial",
    number_size: 12,
    number_real_color: "#ffffff",
    number_target_color: "#000000",

    legend_label_color: "#000000",
    legend_label_font: "Arial",
    legend_label_size: 12
  };

  componentDidMount() {
    this.container = document.querySelector("#pci-img-bullet");
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("BulletPlot")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("BulletPlot")),
          zoomIn: false
        },
        () => {
          this.bulletChart();
        }
      );
    } else {
      this.sampleFn("default");
    }
    $(window).bind("resize", this.resizeFn);
  }

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          submitState: 0,
          cloudFile: false,
          plot_file_path: this.props.args.path
        },
        () => {
          this.cloudFileFn(this.props.args.path);
        }
      );
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    clearTimeout(timerResize);
    clearTimeout(timerSelect);
    sessionStorage.removeItem("BulletPlot");
    $(window).unbind("resize", this.resizeFn);
  }

  // 示例接口
  sampleFn = type => {
    let { colorsArr } = this.state;
    handleFetchGet(api.common_sample + "?plot_type=BulletPlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_data: data.json.plot_data,
              plot_file_path: data.data.data_path,
              legendArr: this.legendFn(data.json.plot_data, colorsArr)
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.bulletChart();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };

  // 云端接口
  cloudFileFn = path => {
    handleFetchPostJson(fetch.select_pdata, {
      select_path: path
    })
      .then(({ data }) => {
        let stateObj = {};
        let disappear = {};
        if (data.code === 2000) {
          let dataObj = columnsData(data);
          stateObj = {
            submitState: 0,
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: dataObj.columns,
            dataSource: dataObj.data,
            plot_file_path: data.data_path
          };
          disappear = {
            error: "",
            uploadState: false
          };
        } else {
          stateObj = {
            uploadState: false,
            error: data.message
          };
        }
        this.setState(stateObj, () => {
          if (data.code !== 2000) return;
          timer = setTimeout(() => {
            this.setState(disappear);
          }, 3000);
        });
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 本地上传
  localUpload = (type, data) => {
    if (type === "error") {
      this.setState({
        error: data
      });
    } else {
      if (data.code === 2000) {
        const tableObj = columnsData(data);
        this.setState(
          {
            submitState: 0,
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: tableObj.columns,
            dataSource: tableObj.data,
            plot_file_path: data.file_save_path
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
      } else {
        this.setState({
          error: data.message
        });
      }
    }
  };

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.common_result, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          let colorsArr = discreteColorsCollection[data.param_data.color_name];
          this.setState(
            {
              tab: 1,
              colorsArr,
              project_id: id,
              submitState: 2,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_data: data.plot_data.plot_data,
              plot_file_path: data.data_file.path,
              legendArr: this.legendFn(data.plot_data.plot_data, colorsArr)
            },
            () => {
              this.bulletChart();
              sessionStorage.setItem("BulletPlot", JSON.stringify(this.state));
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 提交分析
  submitImg = () => {
    const { colorsArr, submitState, plot_file_path } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.common_plot, {
      data_file: plot_file_path,
      plot_name: "BulletPlot",
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            tab: 1,
            project_id: data.project_id,
            plot_data: data.plot_data.plot_data,
            legendArr: this.legendFn(data.plot_data.plot_data, colorsArr)
          };
          message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              this.updateFn();
              this.bulletChart();
              sessionStorage.setItem("BulletPlot", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        this.setState({
          submitState: 0
        });
        message.error("提交失败！");
      });
  };

  // 更新
  updateFn = () => {
    const { project_id } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          sessionStorage.setItem("BulletPlot", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  resizeFn = () => {
    this.setState({
      update: true,
      width: this.container.clientWidth
    });
    clearTimeout(timerResize);
    timerResize = setTimeout(() => {
      clearTimeout(timerResize);
      if (this.state.update) {
        if (!d3.select("#pci-img-bullet svg").empty()) {
          this.bulletChart();
        }
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  legendFn = (arr, colorsArr) => {
    let legendArr = [];
    arr.forEach((item, index) => {
      if (!index) {
        legendArr.push(
          {
            selected: true,
            name: item.targetName,
            color: colorsArr[0]
          },
          {
            selected: false,
            name: item.realName,
            color: colorsArr[1]
          }
        );
        item.ranges.forEach((val, j) => {
          legendArr.push({
            name: val.name,
            selected: false,
            color: colorsArr[(j % colorsArr.length) + 2]
          });
        });
      }
    });
    return legendArr;
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 文件上传选择
  fileTab = index => {
    if (index === 2) {
      this.setState({
        cloudFile: true
      });
      this.props.args.cloudFile(1);
    } else if (index === 3) {
      this.sampleFn("default");
    }
  };

  // 选择类
  selectChange = (value, name, type) => {
    let obj = {};
    let { plot_data } = this.state;
    if (name === "color_name") {
      let colorsArr = discreteColorsCollection[value];
      obj = {
        colorsArr,
        legendArr: this.legendFn(plot_data, colorsArr)
      };
    }

    this.setState(
      {
        ...obj,
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
          this.bulletChart();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
  };

  inputChange = (value, name) => {
    if (!opacityRe.test(value)) return;
    this.setState(
      {
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.bulletChart();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("numberSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#numberSet-real-color",
          "numberSet",
          "number_real_color"
        );
        this.bindColpickMethods(
          "#numberSet-target-color",
          "numberSet",
          "number_target_color"
        );
      });
    }
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#themeSet-title-color",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxisSet-label-color",
          "xAxisSet",
          "x_label_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxisSet-label-color",
          "yAxisSet",
          "y_label_color"
        );
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#lgendSet-label-color",
          "legendSet",
          "legend_label_color"
        );
      });
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        this.setState(
          {
            [name]: "#" + hex
          },
          () => {
            this.updateFn();
            this.bulletChart();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  // 绘图放大
  zoomInFn = () => {
    let { zoomIn } = this.state;
    this.setState(
      {
        zoomIn: !zoomIn
      },
      () => {
        this.bulletChart();
      }
    );
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) return;
    let svg = document.querySelector("#pci-img-bullet svg");
    downloadImg(
      svg,
      "子弹图",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  customColorChange = () => {
    this.setState({
      modalVisible: true
    });
  };

  selectColorCallback = (type, legendArr, color_name) => {
    let obj = {};
    if (type === "ok") {
      let colorsArr = [];
      if (legendArr.length >= discreteColorsCollection[color_name].length) {
        legendArr.forEach(item => {
          colorsArr.push(item.color);
        });
      } else {
        discreteColorsCollection[color_name].forEach((item, index) => {
          colorsArr.push(
            legendArr.length - 1 >= index ? legendArr[index].color : item
          );
        });
      }
      obj = {
        colorsArr,
        color_name,
        legendArr
      };
    }
    this.setState(
      {
        ...obj,
        modalVisible: false
      },
      () => {
        if (type === "ok") {
          this.updateFn();
          this.bulletChart();
        }
      }
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      zoomIn,
      columns,
      update,
      colorsArr,
      plot_data,
      cloudFile,
      legendArr,
      submitTxt,
      project_id,
      dataSource,
      submitState,
      modalVisible,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,

      ...other
    } = this.state;
    return {
      ...other
    };
  };

  // 绘图方法
  bulletChart = () => {
    let {
      plot_data,
      legendArr,
      colorsArr,

      opactiy,
      color_name,
      tick_enable,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_label_font,
      x_label_size,
      x_label_color,
      x_label_rotation,

      y_label_font,
      y_label_size,
      y_label_color,

      number_font,
      number_size,
      number_enable,
      number_real_color,
      number_target_color,

      legend_label_size,
      legend_label_font,
      legend_label_color
    } = this.state;

    if (!plot_data.length) return;

    var svgMarigin = 10;
    var width = this.container.offsetWidth;

    var titleMargin = main_title ? 15 : 0;
    var titleHeight = main_title
      ? getElBox(main_title_size, main_title).height
      : 0;

    var axisAllHeight = 0;
    var axisHeightArr = [];
    var axisWidthArr = [];
    var axisMaxWidth = 0;

    var gruopNameArr = [];
    var groupNameWidth = 0;
    var groupNameMargin = 10;

    var legendWidthArr = [];
    var legendNameHeight = getElBox(
      legend_label_size,
      plot_data[0].realName
    ).height;

    var targetHeight = number_enable
      ? getElBox(number_size, plot_data[0].target).height + 3
      : 0;

    plot_data.forEach((item, index) => {
      let arr = [];
      gruopNameArr.push(getElBox(y_label_size, item.group).width);

      if (!index) {
        legendWidthArr.push(
          getElBox(legend_label_size, item.targetName).width,
          getElBox(legend_label_size, item.realName).width
        );
      }
      item.ranges.forEach((val, j) => {
        arr.push(val.value);
        if (!index) {
          legendWidthArr.push(getElBox(legend_label_size, val.name).width);
        }
      });

      let max = d3.max([...arr, item.real, item.target]);
      let min = d3.min([...arr, item.real, item.target]);
      if (max < 0) {
        item.max = 0;
        item.min = min;
      } else if (min >= 0) {
        item.max = max;
        item.min = 0;
      } else {
        item.max = max;
        item.min = min;
      }
    });

    groupNameWidth = d3.max(gruopNameArr);

    let axisWidth = width - groupNameWidth - groupNameMargin - svgMarigin * 2;

    plot_data.forEach(item => {
      var scale = axis([item.min, item.max], [0, axisWidth], "scale");
      axisWidthArr.push(
        scale(item.real) + getElBox(number_size, item.real).width,
        scale(item.target) + getElBox(number_size, item.target).width,
        getAxis([item.min, item.max], [0, axisWidth], x_label_rotation).width
      );

      var axisH = getAxis(
        [item.min, item.max],
        [0, axisWidth],
        x_label_rotation
      ).height;

      axisAllHeight += axisH;

      axisHeightArr.push(axisH);
    });

    axisMaxWidth = d3.max(axisWidthArr);

    var axisRealWidth = axisWidth * 2 - axisMaxWidth;

    plot_data.forEach((item, i) => {
      var scale = axis([item.min, item.max], [0, axisRealWidth]);
      item.scale = scale;
      item.ranges.forEach((val, j) => {
        item.ranges[j].scale = scale;
        item.ranges[j].index = i;
      });
      item.axis = axis([item.min, item.max], [0, axisRealWidth], "axis");
    });

    if (!d3.select(".bullet-svg").empty()) {
      d3.select(".bullet-svg").remove();
    }

    var svg = d3
      .select("#pci-img-bullet")
      .append("svg")
      .attr("width", width)
      .style("background", "#fff")
      .attr("class", "bullet-svg");

    svg
      .append("g")
      .attr("class", "bullet-title")
      .attr(
        "transform",
        `translate(${
          svgMarigin + groupNameWidth + groupNameMargin + axisRealWidth / 2
        }, ${svgMarigin + titleHeight})`
      )
      .attr("text-anchor", "middle")
      .append("text")
      .text(main_title)
      .attr("fill", main_title_color)
      .attr("font-family", main_title_font)
      .attr("font-size", main_title_size + "px");

    var update = svg.selectAll(".bullet-group").data(plot_data);
    var enter = update.enter();

    var allEnter = enter
      .append("g")
      .attr("class", "bullet-group")
      .attr("transform", (d, i) => {
        var axisHeight = 0;
        for (let k = 0; k < i; k++) {
          axisHeight += axisHeightArr[k];
        }
        var target = targetHeight * (i + 1);

        return `translate(${svgMarigin + groupNameWidth + groupNameMargin}, ${
          titleHeight +
          titleMargin +
          svgMarigin +
          axisHeight +
          target +
          (30 + 15) * i
        })`;
      });

    var enterRectUpdate = allEnter
      .selectAll(".bullet-group-range")
      .data(d => d.ranges);

    var enterRectEnter = enterRectUpdate.enter();

    enterRectEnter
      .append("rect")
      .attr("class", "bullet-group-range")
      .attr("width", (d, i) => {
        var value =
          plot_data[d.index].ranges[plot_data[d.index].ranges.length - 1 - i]
            .value;
        if (value >= 0) {
          return d.scale(value);
        } else {
          return d.scale(0) - d.scale(value);
        }
      })
      .attr("x", (d, i) => {
        var value =
          plot_data[d.index].ranges[plot_data[d.index].ranges.length - 1 - i]
            .value;
        if (value >= 0) {
          return 0;
        } else {
          return d.scale(value);
        }
      })
      .attr("height", "30")
      .attr("opacity", opactiy)
      .attr(
        "fill",
        (d, i) =>
          colorsArr[
            plot_data[d.index].ranges.length - 1 - (i % colorsArr.length) + 2
          ]
      );

    allEnter
      .append("rect")
      .attr("class", "bullect-group-real")
      .attr("width", d => {
        if (d.real >= 0) {
          return d.scale(d.real);
        } else {
          return d.scale(0) - d.scale(d.real);
        }
      })
      .attr("x", d => {
        if (d.real >= 0) {
          return 0;
        } else {
          return d.scale(d.real);
        }
      })
      .attr("opacity", opactiy)
      .attr("height", "12")
      .attr("fill", colorsArr[0])
      .attr("transform", "translate(0, 9)");

    allEnter
      .append("text")
      .text(d => d.real)
      .attr("x", d => d.scale(d.real))
      .attr("y", d => getElBox("14px", d.real).height + 4)
      .attr("font-size", "14px")
      .attr("class", "bullet-group-realValue")
      .attr("font-size", number_size + "px")
      .attr("font-family", number_font)
      .attr("fill", number_real_color)
      .attr("visibility", number_enable ? "visible" : "hidden");

    allEnter
      .append("rect")
      .attr("class", "bullet-group-target")
      .attr("width", "2")
      .attr("height", "24")
      .attr("x", d => d.scale(d.target))
      .attr("y", "3")
      .attr("opactiy", opactiy)
      .attr("fill", colorsArr[1]);

    allEnter
      .append("text")
      .text(d => d.target)
      .attr("y", -2)
      .attr("font-size", "14px")
      .attr("x", d => d.scale(d.target))
      .attr("class", "bullet-group-targetValue")
      .attr("font-size", number_size + "px")
      .attr("font-family", number_font)
      .attr("fill", number_target_color)
      .attr("visibility", number_enable ? "visible" : "hidden");

    allEnter
      .append("text")
      .text(d => d.group)
      .attr("font-size", y_label_size + "px")
      .attr("font-family", y_label_font)
      .attr("fill", y_label_color)
      .attr(
        "transform",
        (d, i) => `translate(${-gruopNameArr[i] - groupNameMargin}, 0)`
      )
      .attr("y", "1.5em");

    d3.selectAll(".bullet-group")._groups[0].forEach((item, index) => {
      d3.select(item)
        .append("g")
        .attr("transform", "translate(0, 30)")
        .attr("class", "bullet-group-axis")
        .call(plot_data[index].axis)
        .selectAll("text")
        .attr("font-size", x_label_size + "px")
        .attr("font-family", x_label_font)
        .attr("fill", x_label_color)
        .attr("text-anchor", x_label_rotation ? "start" : "inherit")
        .attr("transform", `rotate(${x_label_rotation})`);

      if (x_label_rotation === 90) {
        d3.selectAll(".bullet-group-axis text")
          .attr("dy", "-0.4em")
          .attr("x", "0.71em");
      } else if (x_label_rotation === 60) {
        d3.selectAll(".bullet-group-axis text")
          .attr("dy", "0.3em")
          .attr("x", "0.71em");
      }
    });

    if (!tick_enable) {
      d3.selectAll(".bullet-group-axis line").remove();
      d3.selectAll(".bullet-group-axis path").remove();
    }

    var axisHeightAll = (30 + 15 + targetHeight) * plot_data.length;

    axisHeightArr.forEach(item => {
      axisHeightAll += item;
    });

    var legendMaxWidth = d3.max(legendWidthArr);

    var len = Math.floor(
      axisWidth /
        (legendMaxWidth + legendNameHeight + legendNameHeight / 2 + 20)
    );
    var centerWidth = 0;

    if (len > legendArr.length) {
      centerWidth =
        (axisWidth -
          (legendMaxWidth + legendNameHeight + legendNameHeight / 2 + 20) *
            legendArr.length) /
        2;
    }

    var legendUpdate = svg
      .append("g")
      .attr("class", "bullet-legend")
      .selectAll(".bullet-legend-g")
      .data(legendArr)
      .enter()
      .append("g")
      .attr("class", "bullet-legend-g")
      .attr(
        "transform",
        (d, i) =>
          `translate(${
            centerWidth +
            svgMarigin +
            groupNameMargin +
            groupNameWidth +
            (i % len) *
              (legendMaxWidth + legendNameHeight + legendNameHeight / 2 + 20)
          }, ${
            titleMargin +
            titleHeight +
            svgMarigin +
            axisHeightAll +
            5 +
            Math.floor(i / len) * 20
          })`
      );

    legendUpdate
      .append("circle")
      .attr("r", legendNameHeight / 2)
      .attr("fill", d => d.color)
      .attr("opacity", opactiy);

    legendUpdate
      .append("text")
      .text(d => d.name)
      .attr("x", legendNameHeight)
      .attr("y", "0.45em")
      .attr("font-size", legend_label_size + "px")
      .attr("font-family", legend_label_font)
      .attr("fill", legend_label_color);

    svg.attr(
      "height",
      (30 + 15 + targetHeight) * plot_data.length +
        titleHeight +
        titleMargin +
        svgMarigin * 2 +
        axisAllHeight +
        d3.select(".bullet-legend").node().getBBox().height
    );

    d3.selectAll(
      ".bullet-group-range, .bullect-group-real, .bullet-group-target"
    )
      .on("mousemove", function (d) {
        d3.select(".bullet-container-tooltip")
          .style("left", d3.event.pageX + 5 + "px")
          .style("top", d3.event.pageY + 5 + "px");
      })
      .on("mouseover", function (d) {
        d3.select(".bct-target-name").text(
          d.name ? plot_data[d.index].targetName : d.targetName
        );
        d3.select(".bct-target-value").text(
          d.name ? plot_data[d.index].target : d.target
        );
        d3.select(".bct-real-name").text(
          d.name ? plot_data[d.index].realName : d.realName
        );
        d3.select(".bct-real-value").text(
          d.name ? plot_data[d.index].real : d.real
        );
        d3.select(".bullet-container-tooltip")
          .classed("hide", false)
          .style("left", d3.event.pageX + 5 + "px")
          .style("top", d3.event.pageY + 5 + "px");
      })
      .on("mouseout", function (d) {
        d3.select(".bullet-container-tooltip").classed("hide", true);
      });
  };

  render() {
    const {
      tab,
      error,
      submitTxt,
      sample_path,
      uploadState,
      submitState,
      isFontweight,
      plot_file_path,

      zoomIn,
      columns,
      dataSource,

      opactiy,
      color_name,
      tick_enable,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_label_font,
      x_label_size,
      x_label_color,
      x_label_rotation,

      y_label_font,
      y_label_size,
      y_label_color,

      number_enable,
      number_font,
      number_size,
      number_real_color,
      number_target_color,

      legend_label_color,
      legend_label_font,
      legend_label_size,

      legendArr,
      modalVisible
    } = this.state;
    return (
      <div className="plot">
        <div className="bullet-container-tooltip hide">
          <div className="bc-tooltip-target">
            <span className="bct-target-name"></span>
            <span className="bct-target-value"></span>
          </div>
          <div className="bc-tooltip-real">
            <span className="bct-real-name"></span>
            <span className="bct-real-value"></span>
          </div>
        </div>
        <div className="plot-content">
          <ColorModalOtherComponent
            color_name={color_name}
            modalVisible={modalVisible}
            category_color={legendArr}
            selectColorCallback={this.selectColorCallback}
          />
          <ZoomOutComponent zoomOut={zoomIn} zoomOutFn={this.zoomInFn} />
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="子弹图"
              helpBool={true}
              helpTitle="查看帮助"
              downloadState={true}
              zoomIn={this.zoomInFn}
              fullscreenState={true}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div
              style={{ display: "flex", alignItems: "center" }}
              className="pc-item1-img"
            >
              <div
                id="pci-img-bullet"
                className={`pci-img-bullet ${
                  zoomIn ? " pci-img-svg--zoom" : ""
                }`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  position: "absolute",
                  width: "80%",
                  minWidth: 500,
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)"
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            <PureFileUploadComponent
              tab={tab}
              error={error}
              fileTab={this.fileTab}
              uploadState={uploadState}
              sample_path={sample_path}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
            />

            <TableSubmitComponent
              tab={tab}
              columns={columns}
              textareaHide={true}
              tooltipVisible={true}
              submitTxt={submitTxt}
              dataSource={dataSource}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              submitState={submitState}
              onCancelBtn={false}
              tooltipStyle={{
                marginBottom: 10
              }}
              tableBoxStyle={{
                marginTop: 0
              }}
              tooltipTxt="下框仅展示部分上传数据"
            />

            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={key => this.collapseChange(key)}
              >
                <Panel
                  key="chartSet"
                  header={
                    <TooltipComponent content="图表设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ChartColorsComponent
                    labelName="图表颜色"
                    customColor={true}
                    selectValue={color_name}
                    colorArrIcon={discreteColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "color_name")
                    }
                    customColorChange={this.customColorChange}
                    selectStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    chartColorsBox={{
                      paddingLeft: 25
                    }}
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={Number(opactiy)}
                    sliderChange={value =>
                      this.selectChange(value, "opactiy", "slider")
                    }
                    inputValue={opactiy.toString()}
                    inputChange={e =>
                      this.inputChange(e.target.value, "opactiy", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 7
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 210
                    }}
                    inputWrapStyle={{
                      width: 210
                    }}
                  />

                  <SingleCheckbox
                    labelName="刻度线"
                    checkedName="显示"
                    checked={tick_enable}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    singleBoxStyle={{
                      marginTop: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "tick_enable")
                    }
                  />
                </Panel>
                <Panel
                  key="themeSet"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    inputValue={main_title}
                    colorBg={main_title_color}
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    colorClass="themeSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "main_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "themeSet");
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  key="xAxisSet"
                  header={
                    <TooltipComponent content="X轴设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    colorBg={x_label_color}
                    sizeValue={x_label_size}
                    familyArr={familyStaticArr}
                    familyValue={x_label_font}
                    sizeArr={fontSizeStaticArr}
                    rotateValue={x_label_rotation}
                    rotateArr={rotateArr}
                    colorClass="xAxisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_label_size"
                          : type === "family"
                          ? "x_label_font"
                          : "x_label_rotation";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    rotateBox={{
                      paddingLeft: 10
                    }}
                  />
                </Panel>
                <Panel
                  key="yAxisSet"
                  header={
                    <TooltipComponent content="Y轴设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={y_label_color}
                    sizeValue={y_label_size}
                    familyArr={familyStaticArr}
                    familyValue={y_label_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="yAxisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_label_size" : "y_label_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                  />
                </Panel>
                <Panel
                  key="numberSet"
                  header={
                    <TooltipComponent content="数值设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <SingleCheckbox
                    labelName="目标值与实际值"
                    checkedName="显示"
                    checked={number_enable}
                    labelNameStyle={{
                      width: 100,
                      marginRight: 20
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "number_enable")
                    }
                  />
                  <MultiSelectComponent
                    labelName="字体"
                    selectLeftValue={number_font}
                    selectRightValue={number_size}
                    selectLeftArr={familyStaticArr}
                    selectRightArr={fontSizeStaticArr}
                    selectLeftChange={value =>
                      this.selectChange(value, "number_font")
                    }
                    selectRightChange={value =>
                      this.selectChange(value, "number_size")
                    }
                    selectStyle={{
                      marginLeft: 68
                    }}
                    selectRightStyle={{
                      width: 78
                    }}
                    selectContainer={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                  />

                  <div
                    style={{
                      marginLeft: 25,
                      marginTop: 20,
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)"
                    }}
                  >
                    颜色
                  </div>
                  <CustomColorComponent
                    colorBg={number_real_color}
                    labelName="实际值"
                    colorClass="numberSet-real-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  <CustomColorComponent
                    colorBg={number_target_color}
                    labelName="目标值"
                    colorClass="numberSet-target-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={legend_label_color}
                    sizeValue={legend_label_size}
                    familyArr={familyStaticArr}
                    familyValue={legend_label_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="lgendSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_label_size"
                          : "legend_label_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                  />
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
