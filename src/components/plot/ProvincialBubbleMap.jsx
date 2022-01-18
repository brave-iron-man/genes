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
  getSvgElBox,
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

import chinaGeoJson from "../../utils/chinaGeoJson";
import proviceData from "../../utils/provinceData";
import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";
const { Panel } = Collapse;

let timer = null;
let timerResize = null;
let timerSelect = null;
const rotateArr = [0, 30, 45, 60, 90];
const opacityRe = /^((0(\.|(\.\d{0,1})?))|1)?$/;

function bubbleDragMove(d) {
  d3.select(this)
    .select("circle")
    .attr("cx", d3.event.x)
    .attr("cy", d3.event.y);
  d3.select(this)
    .select("text")
    .attr("x", d3.event.x)
    .attr("y", d3.event.y + 2);
}
function labelDragMove(d) {
  d3.select(this).attr("x", d3.event.x).attr("y", d3.event.y);
}

let zoom = d3.zoom().scaleExtent([1, 10]).on("zoom", zoomed);

function zoomed() {
  d3.selectAll(".bm-svg-zoom").attr("transform", d3.event.transform);
}

const bubbleTypeArr = ["2d", "3d"];

const mapBubbleArr = [
  {
    name: "单色",
    value: "single"
  },
  {
    name: "渐变",
    value: "gradient"
  },
  {
    name: "多色",
    value: "multi"
  }
];

export default class ProvincialBubbleMap extends Component {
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

    map_pattern: "single",
    map_multi_color: "",
    map_single_color: "",
    map_gradient_color: "",

    bubble_type: "2d",
    bubble_opacity: 0.4,
    bubble_enable: true,
    bubble_pattern: "single",
    bubble_multi_color: "",
    bubble_single_color: "",
    bubble_gradient_color: "",

    main_title: "",
    main_title_font: "Arial",
    main_title_size: 14,
    main_title_color: "#000000",

    label_size: 12,
    label_enable: false,
    label_font: "Arial",
    label_color: "#000000",

    number_size: 12,
    number_font: "Arial",
    number_enable: false,
    number_color: "#ffffff"
  };

  componentDidMount() {
    this.container = document.querySelector(".pc-item1-img");
    const { state } = this.props.location;
    // if (state && state.project_id) {
    //   this.sampleFn("preview");
    //   this.resultPreview(state.project_id);
    //   this.setState({
    //     project_id: state.project_id
    //   });
    // } else if (sessionStorage.getItem("ProvincialBubbleMap")) {
    //   this.setState(
    //     {
    //       ...JSON.parse(sessionStorage.getItem("ProvincialBubbleMap")),
    //       zoomIn: false
    //     },
    //     () => {
    //       this.bulletChart();
    //     }
    //   );
    // } else {
    //   this.sampleFn("default");
    // }
    // $(window).bind("resize", this.resizeFn);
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
    sessionStorage.removeItem("ProvincialBubbleMap");
    $(window).unbind("resize", this.resizeFn);
  }

  // 示例接口
  sampleFn = type => {
    let { colorsArr } = this.state;
    handleFetchGet(api.common_sample + "?plot_type=ProvincialBubbleMap")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_data: data.json.plot_data,
              plot_file_path: data.data.data_path,
              legendArr: this.legendFn(data.json.plot_data, colorsArr)
            };
          }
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
              sessionStorage.setItem(
                "ProvincialBubbleMap",
                JSON.stringify(this.state)
              );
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
    return;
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
      plot_name: "ProvincialBubbleMap",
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
              sessionStorage.setItem(
                "ProvincialBubbleMap",
                JSON.stringify(this.state)
              );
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
    return;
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
          sessionStorage.setItem(
            "ProvincialBubbleMap",
            JSON.stringify(this.state)
          );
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
      "省级气泡地图",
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

      map_pattern,
      map_multi_color,
      map_single_color,
      map_gradient_color,

      bubble_type,
      bubble_enable,
      bubble_opacity,
      bubble_pattern,
      bubble_multi_color,
      bubble_single_color,
      bubble_gradient_color,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      label_font,
      label_size,
      label_color,
      label_enable,

      number_font,
      number_size,
      number_color,
      number_enable
    } = this.state;

    if (!plot_data.length) return;
    let width = this.container.offsetWidth;
    let height = this.container.offsetHeight;
    let bubbleType = bubble_type === "2d" ? true : false;

    let colors = ["red", "blue", "green", "yellow", "pink", "lightblue"];

    let linearColors = d3
      .scaleLinear()
      .domain([0, 100])
      .range(["#B58929", "#C61C6F", "#268BD2", "#85992C"]);

    let projection = d3
      .geoMercator()
      .center([105, 38])
      .scale(width * 0.8)
      .translate([width / 2, height / 2]);

    let path = d3.geoPath().projection(projection);

    let svg = d3
      .select("#pci-img-bullet")
      .append("svg")
      .attr("class", "bubble-map-svg");

    if (!bubbleType) {
      if (bubble_pattern === "single") {
        let defs = svg
          .append("defs")
          .append("radialGradient")
          .attr("id", "bubble-radial-gradient")
          .attr("cx", "50%")
          .attr("cy", "50%")
          .attr("r", "50%")
          .attr("fx", "50%")
          .attr("fy", "50%");

        defs
          .append("stop")
          .attr("offset", "0")
          .style("stop-color", bubble_single_color)
          .style("stop-opacity", "0");
        defs
          .append("stop")
          .attr("offset", "1")
          .style("stop-color", bubble_single_color)
          .style("stop-opacity", "1");
      } else {
        let defs = svg
          .append("g")
          .selectAll("defs")
          .data(provinceData)
          .enter()
          .append("defs")
          .append("radialGradient")
          .attr("id", (d, i) => i + d.color)
          .attr("cx", "50%")
          .attr("cy", "50%")
          .attr("r", "50%")
          .attr("fx", "50%")
          .attr("fy", "50%");

        defs
          .append("stop")
          .attr("offset", "0")
          .style("stop-color", d => d.color)
          .style("stop-opacity", "0");
        defs
          .append("stop")
          .attr("offset", "1")
          .style("stop-color", d => d.color)
          .style("stop-opacity", "1");
      }
    }

    svg
      .append("g")
      .attr("class", "bm-svg-zoom")
      .selectAll("path")
      .data(chinaGeoJson.features)
      .enter()
      .append("path")
      .attr("d", path)
      .style("fill", (d, i) => colors[i % colors.length])
      .style("stroke", "#999");

    let bubble = svg
      .append("g")
      .attr("class", "bm-svg-zoom")
      .selectAll(".circle-text")
      .data(provinceData)
      .enter()
      .append("g")
      .call(d3.drag().on("drag", bubbleDragMove).on(".drag", null));

    bubble
      .append("circle")
      .attr("class", `${bubble_enable ? "" : " hide"}`)
      .attr("cx", d => projection([d.long, d.lat])[0])
      .attr("cy", d => projection([d.long, d.lat])[1])
      .attr("r", d => Math.sqrt(d.value) * 3)
      .attr("stroke-width", bubbleType ? 1 : 0)
      .attr("fill-opacity", bubbleType ? Number(bubble_opacity) : 1)
      .attr("stroke", d => {
        return bubble_pattern === "single" ? bubble_single_color : d.color;
      })
      .style("fill", (d, i) => {
        return bubbleType
          ? bubble_pattern === "single"
            ? bubble_single_color
            : d.color
          : bubble_pattern === "single"
          ? "url(#bubble-radial-gradient)"
          : `url(#${i + d.color})`;
      });

    bubble
      .append("text")
      .attr("class", `${number_enable ? "" : " hide"}`)
      .text(d => d.value)
      .attr("x", d => projection([d.long, d.lat])[0])
      .attr("y", d => projection([d.long, d.lat])[1] + 2)
      .attr("fill", number_color)
      .attr("text-anchor", "middle")
      .attr("font-size", number_size)
      .attr("font-family", number_font)
      .attr("dominant-baseline", "middle");

    svg
      .append("g")
      .attr("class", `bm-svg-zoom ${label_enable ? "" : " hide"}`)
      .selectAll("text")
      .data(provinceData)
      .enter()
      .append("text")
      .text(d => d.province)
      .attr("x", d => projection([d.long, d.lat])[0])
      .attr("y", d => {
        let y;
        let n = getSvgElBox(14, "00").height;
        let p = getSvgElBox(14, "安徽").height;
        let r = Math.sqrt(d.value) * 3;
        y =
          !bubble_enable && !number_enable
            ? 0
            : bubble_enable && number_enable
            ? r
              ? r + p / 2
              : n
            : bubble_enable
            ? r
              ? r + p / 2
              : 0
            : number_enable
            ? n
            : 0;
        return projection([d.long, d.lat])[1] + y;
      })
      .attr("fill", label_color)
      .attr("cursor", "pointer")
      .attr("font-size", label_size)
      .attr("text-anchor", "middle")
      .attr("font-family", label_font)
      .attr("dominant-baseline", "middle")
      .call(d3.drag().on("drag", labelDragMove).on(".drag", null));

    svg.call(zoom);
    //直接缩放
    svg.call(zoom.transform, d3.zoomIdentity.translate(0, 0));
    //多少时间内完成缩放
    svg
      .transition()
      .duration(1000)
      .call(zoom.transform, d3.zoomIdentity.translate(0, 0));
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

      map_pattern,
      map_multi_color,
      map_single_color,
      map_gradient_color,

      bubble_type,
      bubble_enable,
      bubble_opacity,
      bubble_pattern,
      bubble_multi_color,
      bubble_single_color,
      bubble_gradient_color,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      label_font,
      label_size,
      label_color,
      label_enable,

      number_font,
      number_size,
      number_color,
      number_enable,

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
          {/* <ColorModalOtherComponent
            color_name={color_name}
            modalVisible={modalVisible}
            category_color={legendArr}
            selectColorCallback={this.selectColorCallback}
          /> */}
          <ZoomOutComponent zoomOut={zoomIn} zoomOutFn={this.zoomInFn} />
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="省级气泡地图"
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
                  // disabled={storageFn("token") && submitState ? false : true}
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
                  // disabled={storageFn("token") && submitState ? false : true}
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
                  key="labelSet"
                  header={
                    <TooltipComponent content="标签设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <SingleCheckbox
                    labelName="标签"
                    checkedName="显示"
                    checked={label_enable}
                    labelNameStyle={{
                      width: 100,
                      marginRight: 20
                    }}
                    singleBoxStyle={{
                      marginBottom: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "label_enable")
                    }
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={label_color}
                    sizeValue={label_size}
                    familyArr={familyStaticArr}
                    familyValue={label_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="labelSet-label-color"
                    selectChange={(value, type) => {
                      let font = type === "size" ? "label_size" : "label_font";
                      this.selectChange(value, font, "labelSet");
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
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <SingleCheckbox
                    labelName="数值"
                    checkedName="显示"
                    checked={number_enable}
                    labelNameStyle={{
                      width: 100,
                      marginRight: 20
                    }}
                    singleBoxStyle={{
                      marginBottom: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "number_enable")
                    }
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={number_color}
                    sizeValue={number_size}
                    familyValue={number_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorClass="numberSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "number_size" : "number_font";
                      this.selectChange(value, font, "numberSet");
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

                  {/* <div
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
                  /> */}
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
