import * as d3 from "d3";
import $ from "jquery";
import React, { Component } from "react";
import { Collapse, Icon, message, Spin, Tabs } from "antd";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { cloudPlotMsgSuccess } from "../../utils/utils";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import TitleModalComponent from "../common/analysisCommon/TitleModalComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson,
} from "../../request/request";
import { storageFn, columnsData, fontSizeStaticArr } from "../../utils/utils";

import cloudApi from "../../fetch/newCloudPlot";

import SelectedIcon from "../common/analysisCommon/SelectedIconComponent";

import {
  SelectNode,
  RelationModal,
  SelectComponent,
  TooltipComponent,
  SingleCheckbox,
  InteractionTabs,
  UploadFileList,
  CloudTitleComponent,
  CustomColorComponent,
  SelectBgComponent,
  MultiCheckedIconOtherComponent,
  SliderIconComponent,
  FontSizeComponent,
} from "../common/plotCommon/PlotComponent";
import {
  flowerArr,
  valueRgbArr,
  flowerColors,
  RadioWordwrap,
  InputAddonComponent,
  SelectIconColumnStyle,
  SelectIconColumnComponent,
  MultiCheckboxComponent,
} from "../common/analysisCommon/FormComponent";
import {
  discreteColors_first,
  discreateColorIconSpecies,
  discreateColorSpecies,
  gradientColor_second,
} from "./../../utils/colorsSet";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import { history } from "../../App";
import "./../../utils/canvas2svg";
import "../../utils/jvenn";
import "./../../style/diffVenn.less";
const { Panel } = Collapse;
const { TabPane } = Tabs;
let timerInput = null;

const flowerPetalArr = ["5", "10", "15", "20", "30", "40", "50", "60", "70"];
const chartSet = {
  color_name1: "Classic", //图表颜色
  flowerWidth: "10", //花瓣宽度
  center_color: "rgb(241, 43, 11)", //中心颜色
  opacity: 0.5, //透明度填充

  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000",

  displayMode: "classic",
  selected: [true, false],
  iconSelectedArr: [
    {
      icon: "icon-g_venn_diagram",
      iconActive: "icon-venn_diagram",
      name: "经典韦恩图",
      disabled: false,
    },
    {
      icon: "icon-g_sawtooth",
      iconActive: "icon-sawtooth",
      name: "齿轮韦恩图",
      disabled: false,
    },
  ],
  chartBg: "#53a9ff",
  dotBg: "#FF8600",
  checkedArr: [
    {
      txt: "添加网络线",
      checked: false,
    },
    {
      txt: "显示数值",
      checked: false,
    },
  ],
  gridBool: false,
  numberBool: false,
};
const familyArr = [
  {
    name: "Arial",
    value: "Arial",
  },
  {
    name: "Times New Roman",
    value: "Times New Roman",
  },
  {
    name: "Calibri",
    value: "Calibri",
  },
  {
    name: "verdana",
    value: "verdana",
  },
  {
    name: "宋体",
    value: "宋体",
  },
  {
    name: "仿宋",
    value: "仿宋",
  },
  {
    name: "楷体",
    value: "楷体",
  },
  {
    name: "黑体",
    value: "黑体",
  },
];
const classSet = {
  family: "Arial",
  size: "13",
  sample: "",
  sampleBg: "",
  sample_color: valueRgbArr.first_color[0],
  sampleBg_color: valueRgbArr.first_color[0],
};

const labelSet = {
  class_family: "Arial",
  class_size: "12",
  class_color: "#000000",
  number_family: "Arial",
  number_size: "12",
  number_color: "#000000",
  center_family: "Arial",
  center_size: "12",
  center_color1: "#FFFFFF",
  labelSelect: [
    {
      checked: true,
    },
    {
      checked: true,
    },
    {
      checked: true,
    },
  ],
};

const themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000",
};

const xAxisSet = {
  x_title: "",
  x_title_font: "Arial",
  x_title_size: "12",
  x_text_size: "12",
  x_text_font: "Arial",
  x_text_rotate: "0",
  x_title_color: "#333333",
  x_text_color: "#000000",
};
const yAxisSet = {
  y_title: "",
  y_title_font: "Arial",
  y_title_size: "12",
  y_text_size: "12",
  y_text_font: "Arial",
  y_title_color: "#333333",
  y_text_color: "#000000",
};

const axisDis = 5;
const topWidthDis = 20;
const topHeightDis = 30;
const dis = 5;
const bottomWidthDis = 10;
const bottomHeightDis = 10;
const padding = {
  top: 10,
  bottom: 20,
  left: 20,
  right: 20,
};
const nameObj = {
  venn: "venn_data",
  flower: "flower_data",
  difference: "barSample",
};
const long_chapter = "5_diffExp/5.6_venn";
const chapter = "venn";

export default class DiffVenn extends Component {
  state = {
    tab: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    columns: [],
    dataSource: [],
    upFileList: [],

    tabChartKey: "1",

    ...labelSet,
    ...chartSet,
    ...classSet,
    ...themeSet,
    xAxisSet: {
      ...xAxisSet,
    },
    yAxisSet: {
      ...yAxisSet,
    },
    colors: [],
    labelColors: [],
  };

  componentDidMount() {
    this.flowerEl = document.querySelector(".ant-tabs-tabpane-active");
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id,
      });
    } else if (sessionStorage.getItem("DiffVenn")) {
      this.setState({
        ...JSON.parse(sessionStorage.getItem("DiffVenn")),
      });
    } else {
      this.sampleFn("default");
    }
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
    PubSub.unsubscribe(this.groupDiffPubSub);
  }

  // 示例接口
  sampleFn = (type) => {
    handleFetchGet(cloudApi.DiffVenn)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            // const tableObj = columnsData(data.spec_data);
            obj = {
              // columns: tableObj.columns,
              // dataSource: tableObj.data,
              width: this.flowerEl.offsetWidth,
              height: this.flowerEl.offsetHeight,
              flower_data: data.plot_data.flower_data,
              flower_center: data.plot_data.flower_center,
              venn_data: data.plot_data.venn_data,
              barCircle: data.plot_data.barCircle,
              barSample: data.plot_data.barSample,
              colors: [...valueRgbArr.first_color],
              labelColors: [...valueRgbArr.first_color],
            };
          }
          obj.submitState = 0;
          this.setState(obj, () => {
            if (data.code === 2000 && type === "default") {
              this.drawFlower();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("获取数据失败！");
      });
  };

  // 右侧图表数据、图表调整
  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };

  // 图表展开折叠
  collapseChange = (key) => {
    this.setState({
      activeKey: key,
    });
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-flower-center-color",
          "chartSet",
          "center_color"
        );
      });
    }
    if (key.includes("subjectSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-main-title-color",
          "subjectSet",
          "main_title_color"
        );
      });
    }
  };

  // 图表样式
  checkboxChartChange = (value, index) => {
    const { chartSet, barCircle } = this.state;
    chartSet[chartStyle[index]] = value;
    chartSet.checkedArr[index].checked = value;
    this.setState({
      chartSet,
    });
    if (!barCircle.length) return;
    if (index) {
      d3.selectAll(".bar-rect-g text").attr(
        "visibility",
        chartSet.numberBool ? "visible" : "hidden"
      );
    } else {
      d3.selectAll(".bar-xaxis-grid").attr(
        "visibility",
        chartSet.gridBool ? "visible" : "hidden"
      );
      d3.selectAll(".bar-yaxis-grid").attr(
        "visibility",
        chartSet.gridBool ? "visible" : "hidden"
      );
    }
  };
  bindColpickMethods = (type, obj_name, name) => {
    console.log(type, obj_name, name);
    const obj = this.state;
    const {
      selectArr,
      colors,
      labelColors,
      venn_data,
      flower_data,
      barCircle,
    } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (this.state.loading) {
          message.warning("正在加载中，请稍后再试！");
          return;
        }
        this.setState(
          {
            [name]: "#" + hex,
          },
          () => {
            if (venn_data.length) {
              this.vennFn();
            } else if (flower_data.length) {
              this.flowerUpdate();
            }
            // else if (barCircle.length) {
            //   this.updateDraw();
            // }
          }
        );
        $(el).colpickHide();
      },
    });
  };

  selectChange = (value, name, type) => {
    console.log(value, name, type);
    let { flower_data } = this.state;
    let obj = {};

    obj[name] = value;

    // this.setState({
    //   ...obj,
    // });
    this.setState(
      {
        ...obj,
      },
      () => {
        if (flower_data.length) {
          this.flowerUpdate();
        } else if (venn_data.length && plot_mode === "venn") {
          this.vennFn();
        }
      }
    );
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const {
      themeSet,
      classSet,
      xAxisSet,
      yAxisSet,
      venn_data,
      flower_data,
      barCircle,
      plot_mode,
    } = this.state;
    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
      } else {
        themeSet["main_title_size"] = value;
      }
    } else if (obj_name === "classSet") {
      if (type === "font") {
        classSet["family"] = value;
      } else {
        classSet["size"] = value;
      }
    } else if (obj_name === "xAxisSet") {
      style === "title"
        ? type === "font"
          ? (xAxisSet["x_title_font"] = value)
          : (xAxisSet["x_title_size"] = value)
        : style === "tag"
        ? type === "font"
          ? (xAxisSet["x_text_font"] = value)
          : (xAxisSet["x_text_size"] = value)
        : "";
    } else {
      style === "title"
        ? type === "font"
          ? (yAxisSet["y_title_font"] = value)
          : (yAxisSet["y_title_size"] = value)
        : style === "tag"
        ? type === "font"
          ? (yAxisSet["y_text_font"] = value)
          : (yAxisSet["y_text_size"] = value)
        : "";
    }

    this.setState(
      {
        themeSet,
        classSet,
        xAxisSet,
        yAxisSet,
      },
      () => {
        if (plot_mode === "venn" && venn_data.length) {
          this.vennFn();
        } else if (plot_mode === "flower" && flower_data.length) {
          this.flowerUpdate();
        } else if (barCircle.length) {
          this.updateDraw();
        }
      }
    );
  };

  selectClick = (index) => {
    let { chartSet, venn_data } = this.state;
    if (!venn_data.length) return;
    chartSet.selected.forEach((item, i) => {
      chartSet.selected[i] = false;
    });
    chartSet.selected[index] = true;
    chartSet.displayMode = index ? "edwards" : "classic";
    this.setState(
      {
        chartSet,
      },
      () => {
        if (venn_data.length) this.vennFn();
      }
    );
  };

  callBackFile = (obj, type, index) => {
    if (type == obj) {
      this.sampleFn("default");
    } else {
      this.setState({
        submitState: 0,
        // [`plot_file_path${number}`]: obj.file_save_path,
      });

      if (index == 0) {
        let filePathArr = obj.file_save_path.split("/");
        let upFileList = [...this.state.upFileList];
        upFileList.push(filePathArr.slice(-1).toString());
        this.setState({
          //   dataSource: obj.data,
          //   columns: obj.columns,
          upFileList,
        });
      }
    }
  };

  deleteClick = (index) => {
    let delFilePathArr = this.state.upFileList;
    delFilePathArr = delFilePathArr.splice(index, 1);
    this.setState({
      delFilePathArr,
    });
  };

  sliderChange = (value) => {
    let { flower_data } = this.state;
    this.setState(
      {
        opacity: value,
      },
      () => {
        if (flower_data.length) this.flowerUpdate();
      }
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      loading,

      plotImg,
      submitState,
      updateState,
      columns,
      dataSource,
      geneColumns,
      geneDataSource,
      plotlayoutArr,
      downloadUrl,
      project_id,
      updateTxt,
      tableVisible,
      groupColumns,
      groupDataSource,
      uploadState1,
      activeKey,

      ...other
    } = this.state;
  };

  tabChange = (key) => {
    this.setState({
      tabChartKey: key,
    });

    if (key === "1") {
      if (d3.select("#flower-container svg").empty()) {
        this.drawFlower();
      } else {
        this.flowerUpdate();
      }
    } else if (key === "2") {
      this.vennFn();
    }
  };

  // 花瓣图
  drawFlower = () => {
    let {
      width,
      height,
      center_color,
      opacity,
      labelSelect,
      center_size,
      center_family,
      center_color1,
      // chartSet,
      // labelSet,
      flower_data,
      flower_center,
    } = this.state;
    if (!flower_data.length) return;

    let svg = d3
      .select("#flower-container")
      .append("svg")
      .attr("id", "svg")
      .attr("width", "100%")
      .attr("height", "100%");

    svg
      .append("g")
      .attr("class", "t-title-flower")
      .append("text")
      .attr("text-anchor", "middle");

    let g = svg
      .append("g")
      .attr("class", "g-flower")
      .attr("transform", `translate(${width / 2}, ${height / 2 + 20})`);

    this.flowerUpdate();

    svg
      .append("g")
      .attr("class", "circle")
      .attr("transform", `translate(${width / 2}, ${height / 2 + 20})`)
      .append("circle")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("r", Math.ceil(width / 38))
      .attr("fill", center_color)
      .attr("fill-opacity", opacity)
      .attr("stroke", center_color)
      .attr("visibility", labelSelect[2].checked ? "visible" : "hidden")
      .attr("stroke-opacity", 0.8);

    d3.select(".circle")
      .append("text")
      .text(flower_center)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("font-size", center_size)
      .attr("font-family", center_family)
      .attr("fill", center_color1)
      .attr("visibility", labelSelect[2].checked ? "visible" : "hidden")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("dy", 3);

    this.mouseFn();
  };

  // 花瓣图
  flowerUpdate = () => {
    let {
      width,
      height,
      main_title,
      main_title_size,
      main_title_color,
      main_title_font,
      flowerWidth,
      color_name1,
      number_size,
      number_family,
      number_color,
      labelSelect,
      class_size,
      class_family,
      class_color,
      center_color,
      opacity,
      center_color1,
      center_size,
      center_family,
      // chartSet,
      // themeSet,
      // labelSet,
      flower_data,
      flower_center,
    } = this.state;
    if (!flower_data.length) return;

    d3.select(".g-flower").attr(
      "transform",
      `translate(${width / 2}, ${height / 2 + 20})`
    );

    d3.select(".t-title-flower text")
      .text(main_title)
      .attr(
        "transform",
        `translate(${width / 2}, ${
          parseInt(width / 9) - 60 > 20 ? parseInt(width / 9) - 60 : 20
        })`
      )
      .attr("font-size", main_title_size)
      .attr("fill", main_title_color)
      .attr("font-family", main_title_font);

    let update = d3
      .select(".g-flower")
      .selectAll(".g-subflower")
      .data(flower_data)
      .attr("transform", (d, i) => {
        return `rotate(${(360 * i) / flower_data.length}) translate(${parseInt(
          width / 13.5
        )}, 0)`;
      })
      .attr("index", (d, i) => i);

    let enter = update.enter();
    let exit = update.exit();

    update
      .selectAll(".g-ellipse-subflower")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("rx", parseInt(width / 10))
      .attr("ry", flowerWidth)
      .attr("fill", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return discreateColorSpecies[
          color_name1
        ][index % discreateColorSpecies[color_name1].length];
      })
      .attr("fill-opacity", 0.5)
      .attr("stroke", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return discreateColorSpecies[
          color_name1
        ][index % discreateColorSpecies[color_name1].length];
      })
      .attr("stroke-opacity", 0.4);

    update
      .selectAll(".g-textsample-subflower")
      .text(function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return flower_data[index].value;
      })
      .attr("font-size", number_size)
      .attr("font-family", number_family)
      .attr("fill", number_color)
      .attr("text-anchor", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return deg > 90 && deg <= 270 ? "start" : "end";
      })
      .attr("dominant-baseline", "middle")
      .attr("transform", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 12)
          : parseInt(width / 12);
      })
      .attr("visibility", labelSelect[1].checked ? "visible" : "hidden")
      .attr("dy", 2);

    update
      .selectAll(".g-textgroup-subflower")
      .text(function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return flower_data[index].sample;
      })
      .attr("font-size", class_size)
      .attr("font-family", class_family)
      .attr("fill", class_color)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("transform", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .attr("dy", 2)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 9)
          : parseInt(width / 9);
      })
      .attr("visibility", labelSelect[0].checked ? "visible" : "hidden")
      .attr("text-anchor", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return deg > 90 && deg <= 270 ? "end" : "start";
      });

    let entered = enter
      .append("g")
      .attr("class", "g-subflower")
      .attr("transform", (d, i) => {
        return `rotate(${(360 * i) / flower_data.length}) translate(${parseInt(
          width / 13.5
        )}, 0)`;
      })
      .attr("index", (d, i) => i);

    entered
      .append("ellipse")
      .attr("class", "g-ellipse-subflower")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("rx", parseInt(width / 10))
      .attr("ry", flowerWidth)
      .attr("fill", (d, i) => {
        return discreateColorSpecies[color_name1][
          i % discreateColorSpecies[color_name1].length
        ];
      })
      .attr("fill-opacity", 0.5)
      .attr("stroke", (d, i) => {
        return discreateColorSpecies[color_name1][
          i % discreateColorSpecies[color_name1].length
        ];
      })
      .attr("stroke-opacity", 0.4);

    entered
      .append("text")
      .attr("class", "g-textsample-subflower")
      .text((d, i) => {
        return flower_data[i].value;
      })
      .attr("font-size", number_size)
      .attr("font-family", number_family)
      .attr("fill", number_color)
      .attr("text-anchor", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return deg > 90 && deg <= 270 ? "start" : "end";
      })
      .attr("dominant-baseline", "middle")
      .attr("transform", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 12)
          : parseInt(width / 12);
      })
      .attr("visibility", labelSelect[1].checked ? "visible" : "hidden")
      .attr("dy", 2);
    entered
      .append("text")
      .attr("class", "g-textgroup-subflower")
      .text((d, i) => {
        return flower_data[i].sample;
      })
      .attr("font-size", class_size)
      .attr("font-family", class_family)
      .attr("fill", class_color)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("transform", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .attr("dy", 2)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 9)
          : parseInt(width / 9);
      })
      .attr("visibility", labelSelect[0].checked ? "visible" : "hidden")
      .attr("text-anchor", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return deg > 90 && deg <= 270 ? "end" : "start";
      });

    exit.remove();

    d3.select(".circle").attr(
      "transform",
      `translate(${width / 2}, ${height / 2 + 20})`
    );
    d3.select(".circle circle")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("r", Math.ceil(width / 38))
      .attr("fill", center_color)
      .attr("fill-opacity", opacity)
      .attr("stroke", center_color)
      .attr("visibility", labelSelect[2].checked ? "visible" : "hidden")
      .attr("stroke-opacity", 0.8);

    d3.select(".circle text")
      .text(flower_center)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("font-size", center_size)
      .attr("font-family", center_family)
      .attr("fill", center_color1)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("visibility", labelSelect[2].checked ? "visible" : "hidden")
      .attr("dy", 3);
    this.mouseFn();
  };

  mouseFn = () => {
    d3.selectAll(".g-ellipse-subflower, .g-textsample-subflower")
      .on("mouseover", function (d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 0.5);
        d3.select(this.parentNode).attr("opacity", 1);
      })
      .on("mouseout", function (d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 1);
      });

    d3.select(".circle")
      .on("mouseover", function (d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 0.5);
      })
      .on("mouseout", function (d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 1);
      });
  };

  //绘图venn
  vennFn = () => {
    const {
      // chartSet,
      // classSet,
      // themeSet,
      colors,
      labelColors,
      venn_data,
      displayMode,
      main_title,
      main_title_size,
      main_title_font,
      main_title_color,
      family,
      size,
    } = this.state;
    if (!venn_data.length) return;
    var _this = this;

    $("#venn-container").jvenn({
      displayMode: displayMode,
      displayStat: false,
      displaySwitch: false,
      shortNumber: false,
      title: main_title,
      titleSize: main_title_size + "px",
      titleFamily: main_title_font,
      titleColor: main_title_color,
      fontSize: size + "px",
      color: "#333",
      fontFamily: family,
      classFontSize: size + "px",
      classFontFamily: family,
      exporting: true,
      colors: colors,
      labelColors: labelColors,
      series: venn_data,
      fnClickCallback: function () {
        var value = "";
        this.list.forEach((val) => {
          value += val + "\n";
        });
        _this.list = this.list;
        _this.setState({
          vennValue: value,
        });
      },
    });
    $("#venn-container-module-export").css("visibility", "hidden");
  };

  // 绘制upset图
  originDraw = () => {
    let svg = d3
      .select("#difference-container")
      .append("svg")
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("class", "svg-express")
      .attr("id", "svg-express");

    // 主标题
    let themeTitle = svg.append("g").append("text").attr("class", "theme");

    // Y轴标题
    let yTitle = svg.append("g").append("text").attr("class", "y-title");

    // X轴标题
    let xTitle = svg.append("g").append("text").attr("class", "x-title");

    // 上部柱状图X轴
    let xAxisCall = svg.append("g").attr("class", "bar-xaxis");
    // 上部柱状图Y轴
    let yAxisCall = svg.append("g").attr("class", "bar-yaxis");
    // 上部柱状图
    let barRectBox = svg.append("g").attr("class", "bar-rect-box");

    // 底部间隔条形图
    let bottomRect = svg.append("g").attr("class", "bottom-rect");
    // 灰色圆圈
    let circleBox = svg.append("g").attr("class", "circle-box");
    // 连线
    let line = svg.append("g").attr("class", "line-box");
    // 高亮圆圈
    let circleLightBox = svg.append("g").attr("class", "circle-highlight-box");
    // 样品名
    let sample = svg.append("g").attr("class", "sample-box").attr("opacity", 0);

    // 底部左侧条形图
    let vRectBox = svg.append("g").attr("class", "v-g");
    // 底部左侧条形图X轴
    let vxAxisCall = svg.append("g").attr("class", "v-xaxis");

    this.updateDraw();
  };

  // 更新绘图
  updateDraw = () => {
    let {
      width,
      height,
      barCircle,
      barSample,

      xAxisSet,
      yAxisSet,
    } = this.state;
    this.themeFn();
    this.yAxisFn();
    this.xAxisFn();

    this.topHeight = parseInt(
      ((height -
        axisDis -
        axisDis -
        topHeightDis -
        padding.top -
        padding.bottom -
        this.themeHeight -
        this.xTitleHeight) *
        barCircle.length) /
        (barCircle.length + barSample.length)
    );

    this.bottomHeight =
      height -
      axisDis -
      axisDis -
      padding.top -
      padding.bottom -
      this.themeHeight -
      this.xTitleHeight -
      this.topHeight;

    this.sampleFn();

    this.rightWidth = parseInt(
      ((width - padding.left - padding.right - this.sampleWidth - topWidthDis) *
        barCircle.length) /
        (barCircle.length + barSample.length)
    );
    this.leftWidth =
      width - padding.left - padding.right - this.sampleWidth - this.rightWidth;

    let lMinX = d3.min(barSample, (d) => d.value);
    let lMaxX = d3.max(barSample, (d) => d.value);
    let lMedian = d3.median([0, lMaxX], (d) => d);
    this.vxScale = d3
      .scaleLinear()
      .domain([lMaxX, 0])
      .range([0, this.leftWidth - topWidthDis - bottomWidthDis]);

    let vxAxis = d3
      .axisBottom(this.vxScale)
      .ticks(3)
      .tickValues([0, lMedian, lMaxX]);

    d3.select(".v-xaxis")
      .attr(
        "transform",
        `translate(${padding.left + bottomWidthDis}, ${
          height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          bottomHeightDis -
          axisDis
        })`
      )
      .call(vxAxis);

    this.r =
      (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 > 5
        ? 5
        : (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2;

    this.dif =
      (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 - this.r;

    let topMinY = d3.min(barCircle, (d) => d.value);
    let topMaxY = d3.max(barCircle, (d) => d.value);
    let yDomain = [0, topMaxY + topMaxY * 0.1];

    this.xScale = d3
      .scaleLinear()
      .domain([0, barCircle.length * 2])
      .range([0, this.rightWidth]);

    this.yScale = d3.scaleLinear().domain(yDomain).range([this.topHeight, 0]);

    let xAxisBar = d3.axisBottom(this.xScale).tickSizeOuter(-this.topHeight);

    let yAxisBar = d3.axisLeft(this.yScale).tickSizeOuter(-this.rightWidth);

    d3.select(".bar-xaxis")
      .attr(
        "transform",
        `translate(${padding.left + this.leftWidth + this.sampleWidth}, ${
          this.topHeight + padding.top + axisDis + this.themeHeight
        })`
      )
      .call(xAxisBar);
    d3.select(".bar-xaxis").selectAll("g text").attr("opacity", 0);
    d3.select(".bar-xaxis").selectAll("g line").attr("opacity", 0);

    d3.select(".bar-yaxis")
      .attr(
        "transform",
        `translate(${padding.left + this.leftWidth + this.sampleWidth}, ${
          padding.top + this.themeHeight + axisDis
        })`
      )
      .call(yAxisBar);

    this.topBar();
    this.gridXY();
    this.leftBarFn();
    this.bottomBar();
    this.bottomCircle();
    this.lineFn();
    this.bottomHighlightCircle();
    this.mouseDifferenceFn();

    d3.select(".theme")
      .attr(
        "transform",
        `translate(${
          padding.left + this.sampleWidth + this.leftWidth + this.rightWidth / 2
        }, ${this.themeHeight + padding.top})`
      )
      .attr("opacity", 1);

    d3.select(".y-title")
      .attr(
        "transform",
        `translate(${
          width -
          d3.select(".bar-yaxis").node().getBBox().width -
          this.yTitleHeight -
          padding.right
        }, ${
          padding.top + this.themeHeight + axisDis + this.topHeight / 2
        }) rotate(-90)`
      )
      .attr("opacity", 1);

    d3.select(".x-title")
      .attr(
        "transform",
        `translate(${
          padding.left + bottomWidthDis / 2 + (this.leftWidth - topWidthDis) / 2
        }, ${height - padding.bottom})`
      )
      .attr("opacity", 1);

    d3.select(".sample-box")
      .attr(
        "transform",
        `translate(${padding.left + this.leftWidth - 5}, ${
          height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          axisDis -
          bottomHeightDis -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        })`
      )
      .attr("opacity", 1);

    d3.selectAll(".v-xaxis text")
      .attr("font-size", xAxisSet.x_text_size)
      .attr("font-family", xAxisSet.x_text_font)
      .attr("fill", xAxisSet.x_text_color);

    d3.selectAll(".bar-yaxis text")
      .attr("font-size", yAxisSet.y_text_size)
      .attr("font-family", yAxisSet.y_text_font)
      .attr("fill", yAxisSet.y_text_color);
  };
  // 网格线X轴、网格线Y轴
  gridXY = () => {
    let { chartSet } = this.state;
    d3.selectAll(".bar-xaxis-grid").remove();
    d3.selectAll(".bar-yaxis-grid").remove();
    // 网格线X轴
    d3.selectAll(".bar-xaxis .tick")
      .append("line")
      .attr("class", "bar-xaxis-grid")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", 0)
      .attr("y2", -this.topHeight)
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1)
      .attr("visibility", chartSet.checkedArr[0].checked ? "visible" : "hidden")
      .style("stroke-dasharray", "5 5");

    // 网格线Y轴
    d3.selectAll(".bar-yaxis .tick")
      .append("line")
      .attr("class", "bar-yaxis-grid")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", this.rightWidth)
      .attr("y2", 0)
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1)
      .attr("visibility", chartSet.checkedArr[0].checked ? "visible" : "hidden")
      .style("stroke-dasharray", "5 5");
  };

  // 主标题
  themeFn = () => {
    const { themeSet } = this.state;
    d3.select(".theme")
      .text(themeSet.main_title)
      .attr("opacity", 0)
      .attr("text-anchor", "middle")
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font)
      .attr("fill", themeSet.main_title_color);

    this.themeHeight = d3.select(".theme").node().getBBox().height;
  };

  // Y轴标题
  yAxisFn = () => {
    const { yAxisSet } = this.state;
    d3.select(".y-title")
      .text(yAxisSet.y_title)
      .attr("opaction", 0)
      .attr("dominant-baseline", "middle")
      .attr("font-size", yAxisSet.y_title_size)
      .attr("font-family", yAxisSet.y_title_font)
      .attr("fill", yAxisSet.y_title_color);

    this.yTitleHeight = d3.select(".y-title").node().getBBox().height;
  };

  // X轴标题
  xAxisFn = () => {
    const { xAxisSet } = this.state;
    d3.select(".x-title")
      .text(xAxisSet.x_title)
      .attr("opacity", 0)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .attr("font-size", xAxisSet.x_title_size)
      .attr("font-family", xAxisSet.x_title_font)
      .attr("fill", xAxisSet.x_title_color);

    this.xTitleHeight = d3.select(".x-title").node().getBBox().height + 10;
  };
  // 样品名称
  // sampleFn = () => {
  //   const { barSample, yAxisSet } = this.state;
  //   let sampleUpdate = d3
  //     .select(".sample-box")
  //     .selectAll("text")
  //     .data(barSample)
  //     .text((d) => d.name)
  //     .attr("y", (d, i) => {
  //       return (
  //         -(2 * i + 1) *
  //         ((this.bottomHeight - bottomHeightDis) / barSample.length / 2)
  //       );
  //     })
  //     .attr("dy", (this.bottomHeight - bottomHeightDis) / barSample.length / 2)
  //     .attr("font-size", yAxisSet.y_title_size)
  //     .attr("font-family", yAxisSet.y_title_font)
  //     .attr("fill", yAxisSet.y_title_color)
  //     .attr("dominant-baseline", "central");

  //   let sampleEnter = sampleUpdate.enter();
  //   let sampleExit = sampleUpdate.exit();
  //   sampleEnter
  //     .append("text")
  //     .attr("class", "text")
  //     .text((d) => d.name)
  //     .attr("y", (d, i) => {
  //       return (
  //         -(2 * i + 1) *
  //         ((this.bottomHeight - bottomHeightDis) / barSample.length / 2)
  //       );
  //     })
  //     .attr("dy", (this.bottomHeight - bottomHeightDis) / barSample.length / 2)
  //     .attr("font-size", yAxisSet.y_title_size)
  //     .attr("font-family", yAxisSet.y_title_font)
  //     .attr("fill", yAxisSet.y_title_color)
  //     .attr("dominant-baseline", "central");
  //   sampleExit.remove();

  //   this.sampleWidth = d3.select(".sample-box").node().getBBox().width;
  // };

  // 上部柱状图
  topBar = () => {
    const { barCircle, chartSet } = this.state;
    let barRectUpdate = d3
      .select(".bar-rect-box")
      .selectAll(".bar-rect-g")
      .data(barCircle)
      .attr("transform", (d, i) => {
        return `translate(${
          this.xScale(2 * i + 1) +
          this.leftWidth +
          this.sampleWidth +
          padding.left -
          this.rightWidth / (barCircle.length * 2 * 2)
        }, 0)`;
      });

    let barRectEnter = barRectUpdate.enter();
    let barRectExit = barRectUpdate.exit();
    barRectUpdate
      .select(".bar-rect")
      .attr("width", this.rightWidth / (barCircle.length * 2))
      .attr("height", (d) => {
        return this.topHeight - this.yScale(d.value);
      })
      .attr("fill", chartSet.chartBg)
      .attr("y", (d) => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      });

    barRectUpdate
      .select(".bar-text")
      .text((d) => d.value)
      .attr("x", this.rightWidth / (barCircle.length * 2) / 2)
      .attr("y", (d) => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      })
      .attr("font-size", 12)
      .attr("fill", "#666")
      .attr("visibility", chartSet.numberBool ? "visible" : "hidden")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "ideographic");

    let barRectEnterEnd = barRectEnter
      .append("g")
      .attr("class", "bar-rect-g")
      .attr("transform", (d, i) => {
        return `translate(${
          this.xScale(2 * i + 1) +
          this.leftWidth +
          this.sampleWidth +
          padding.left -
          this.rightWidth / (barCircle.length * 2 * 2)
        }, 0)`;
      });
    barRectEnterEnd
      .append("rect")
      .attr("class", (d, i) => {
        return `bar-rect bar-rect${i}`;
      })
      .attr("width", this.rightWidth / (barCircle.length * 2))
      .attr("height", (d) => {
        return this.topHeight - this.yScale(d.value);
      })
      .attr("fill", chartSet.chartBg)
      .attr("y", (d) => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      });
    barRectEnterEnd
      .append("text")
      .attr("class", (d, i) => {
        return `bar-text bar-text${i}`;
      })
      .text((d) => d.value)
      .attr("x", this.rightWidth / (barCircle.length * 2) / 2)
      .attr("y", (d) => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      })
      .attr("fill", "#666")
      .attr("font-size", 12)
      .attr("visibility", chartSet.numberBool ? "visible" : "hidden")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "ideographic");

    barRectExit.remove();
  };

  // 底部左侧条形图
  leftBarFn = () => {
    const { height, barSample, chartSet } = this.state;
    d3.select(".v-g").attr(
      "transform",
      `translate(${padding.left + bottomWidthDis}, ${
        height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2
      })`
    );

    let vUpdate = d3
      .select(".v-g")
      .selectAll(".v-rect")
      .data(barSample)
      .attr("width", (d) => {
        return (
          this.leftWidth - topWidthDis - bottomWidthDis - this.vxScale(d.value)
        );
      })
      .attr("height", (d) => {
        return (this.bottomHeight - bottomHeightDis) / barSample.length / 2;
      })
      .attr("fill", chartSet.chartBg)
      .attr("x", (d) => {
        return this.vxScale(d.value);
      })
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
            ((this.bottomHeight - bottomHeightDis) / barSample.length / 2) +
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2
        );
      });
    let vEnter = vUpdate.enter();
    let vExit = vUpdate.exit();

    vEnter
      .append("rect")
      .attr("class", (d, i) => `v-rect v-rect${i}`)
      .attr("width", (d) => {
        return (
          this.leftWidth - topWidthDis - bottomWidthDis - this.vxScale(d.value)
        );
      })
      .attr("height", (d) => {
        return (this.bottomHeight - bottomHeightDis) / barSample.length / 2;
      })
      .attr("fill", chartSet.chartBg)
      .attr("x", (d) => {
        return this.vxScale(d.value);
      })
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
            ((this.bottomHeight - bottomHeightDis) / barSample.length / 2) +
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2
        );
      });
    vExit.remove();
  };

  // 底部间隔
  bottomBar = () => {
    const { height, barSample } = this.state;
    d3.select(".bottom-rect").attr(
      "transform",
      `translate(0, ${
        height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2
      })`
    );
    let bottomRectUpdate = d3
      .select(".bottom-rect")
      .selectAll("rect")
      .data(barSample)
      .attr("x", padding.left + this.leftWidth + this.sampleWidth)
      .attr("y", (d, i) => {
        return (
          -i * ((this.bottomHeight - bottomHeightDis) / barSample.length) -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        );
      })
      .attr("fill", (d, i) => {
        return i % 2 ? "rgba(204, 204, 204, 0.3)" : "#fff";
      })
      .attr("width", this.rightWidth)
      .attr("height", (this.bottomHeight - bottomHeightDis) / barSample.length);

    let bottomRectEnter = bottomRectUpdate.enter();
    let bottomRectExit = bottomRectUpdate.exit();
    bottomRectEnter
      .append("rect")
      .attr("class", "rect")
      .attr("x", padding.left + this.leftWidth + this.sampleWidth)
      .attr("y", (d, i) => {
        return (
          -i * ((this.bottomHeight - bottomHeightDis) / barSample.length) -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        );
      })
      .attr("fill", (d, i) => {
        return i % 2 ? "#fff" : "rgba(204, 204, 204, 0.3)";
      })
      .attr("width", this.rightWidth)
      .attr("height", (this.bottomHeight - bottomHeightDis) / barSample.length);

    bottomRectExit.remove();
  };

  // 底部圆点
  bottomCircle = () => {
    const { height, barSample, barCircle } = this.state;
    d3.select(".circle-box").attr(
      "transform",
      `translate(0, ${
        height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2
      })`
    );

    let circleBoxUpdate = d3
      .select(".circle-box")
      .selectAll(".circle-column")
      .data(barCircle);

    let circle = circleBoxUpdate
      .selectAll("circle")
      .data((d, i) => {
        return d.circle.filter((item, index) => Number(item.subValue) === 0);
      })
      .attr("fill", "rgba(204, 204, 204, 0.5)")
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //   +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });
    let circleEnter = circle.enter();
    let circleExit = circle.exit();
    circleEnter
      .append("circle")
      .attr("class", "circle")
      .attr("fill", "rgba(204, 204, 204, 0.5)")
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //    +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });

    circleExit.remove();

    let circleBoxEnter = circleBoxUpdate.enter();
    let circleBoxExit = circleBoxUpdate.exit();
    circleBoxEnter
      .append("g")
      .attr("class", "circle-column")
      .selectAll("circle")
      .data((d) =>
        d.circle.filter((item, index) => Number(item.subValue) === 0)
      )
      .enter()
      .append("circle")
      .attr("class", "circle")
      .attr("fill", "rgba(204, 204, 204, 0.5)")
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //   +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });

    circleBoxExit.remove();
  };

  // 底部连线
  lineFn = () => {
    const { height, barSample, barCircle, chartSet } = this.state;
    let lineUpdate = d3
      .select(".line-box")
      .attr(
        "transform",
        `translate(0, ${
          height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          axisDis -
          bottomHeightDis -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        })`
      )
      .selectAll(".line-column")
      .data(barCircle);

    let lineChild = lineUpdate
      .selectAll("line")
      .data((d) => {
        let arr = d.circle.filter((item, i) => Number(item.subValue) === 1);
        let arrAxis = [];
        if (arr.length === 1) {
          arrAxis = [
            {
              a1: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length),
              },
              a2: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length),
              },
            },
          ];
        } else if (arr.length >= 2) {
          for (let i = 0; i < arr.length - 1; i++) {
            arrAxis.push({
              a1: {},
              a2: {},
            });
            arrAxis[i].a1 = {
              ...arr[i],
              x:
                this.xScale(2 * arr[i].index + 1) +
                padding.left +
                this.leftWidth +
                this.sampleWidth,
              y:
                -arr[i].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length) -
                (this.bottomHeight - bottomHeightDis) /
                  barSample.length /
                  2 /
                  2 +
                this.dif,
            };
            arrAxis[i].a2 = {
              ...arr[i + 1],
              x:
                this.xScale(2 * arr[i + 1].index + 1) +
                padding.left +
                this.leftWidth +
                this.sampleWidth,
              y:
                -arr[i + 1].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length) +
                (this.bottomHeight - bottomHeightDis) /
                  barSample.length /
                  2 /
                  2 -
                this.dif,
            };
          }
        }
        return arrAxis;
      })
      .attr("class", (d) => `line line-top${d.a1.index}`)
      .attr("stroke", chartSet.dotBg)
      .attr("x1", (d) => d.a1.x)
      .attr("y1", (d) => d.a1.y)
      .attr("x2", (d) => d.a2.x)
      .attr("y2", (d) => d.a2.y);

    let lineChildEnter = lineChild.enter();
    let lineChildExit = lineChild.exit();
    lineChildEnter
      .append("line")
      .attr("class", (d) => `line line-top${d.a1.index}`)
      .attr("stroke", chartSet.dotBg)
      .attr("x1", (d) => d.a1.x)
      .attr("y1", (d) => d.a1.y)
      .attr("x2", (d) => d.a2.x)
      .attr("y2", (d) => d.a2.y);

    lineChildExit.remove();
    let lineEnter = lineUpdate.enter();
    let lineExit = lineUpdate.exit();
    lineEnter
      .append("g")
      .attr("class", "line-column")
      .selectAll("line")
      .data((d) => {
        let arr = d.circle.filter((item, i) => Number(item.subValue) === 1);
        let arrAxis = [];
        if (arr.length === 1) {
          arrAxis = [
            {
              a1: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length),
              },
              a2: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length),
              },
            },
          ];
        } else if (arr.length >= 2) {
          for (let i = 0; i < arr.length - 1; i++) {
            arrAxis.push({
              a1: {},
              a2: {},
            });
            arrAxis[i].a1 = {
              ...arr[i],
              x:
                this.xScale(2 * arr[i].index + 1) +
                padding.left +
                this.leftWidth +
                this.sampleWidth,
              y:
                -arr[i].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length) -
                (this.bottomHeight - bottomHeightDis) /
                  barSample.length /
                  2 /
                  2 +
                this.dif,
            };
            arrAxis[i].a2 = {
              ...arr[i + 1],
              x:
                this.xScale(2 * arr[i + 1].index + 1) +
                padding.left +
                this.leftWidth +
                this.sampleWidth,
              y:
                -arr[i + 1].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length) +
                (this.bottomHeight - bottomHeightDis) /
                  barSample.length /
                  2 /
                  2 -
                this.dif,
            };
          }
        }
        return arrAxis;
      })
      .enter()
      .append("line")
      .attr("class", (d) => `line line-top${d.a1.index}`)
      .attr("stroke", chartSet.dotBg)
      .attr("x1", (d) => d.a1.x)
      .attr("y1", (d) => d.a1.y)
      .attr("x2", (d) => d.a2.x)
      .attr("y2", (d) => d.a2.y);

    lineExit.remove();
  };

  // 底部圆点(高亮)
  bottomHighlightCircle = () => {
    const { height, barSample, barCircle, chartSet } = this.state;
    d3.select(".circle-highlight-box").attr(
      "transform",
      `translate(0, ${
        height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2
      })`
    );

    let circleBoxUpdate = d3
      .select(".circle-highlight-box")
      .selectAll(".circle-column")
      .data(barCircle);

    let circle = circleBoxUpdate
      .selectAll("circle")
      .data((d, i) => {
        return d.circle.filter((item, index) => Number(item.subValue) === 1);
      })
      .attr(
        "class",
        (d) => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", chartSet.dotBg)
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //   +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });
    let circleEnter = circle.enter();
    let circleExit = circle.exit();
    circleEnter
      .append("circle")
      .attr(
        "class",
        (d) => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", chartSet.dotBg)
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
        );
      });

    circleExit.remove();
    let circleBoxEnter = circleBoxUpdate.enter();
    let circleBoxExit = circleBoxUpdate.exit();
    circleBoxEnter
      .append("g")
      .attr("class", "circle-column")
      .selectAll("circle")
      .data((d) =>
        d.circle.filter((item, index) => Number(item.subValue) === 1)
      )
      .enter()
      .append("circle")
      .attr(
        "class",
        (d, i) => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", chartSet.dotBg)
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
        );
      });

    circleBoxExit.remove();
  };

  // 鼠标事件
  mouseDifferenceFn = () => {
    // 柱状图hover
    d3.selectAll(".bar-rect-g rect")
      .on("mouseover", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 0.7);
      })
      .on("mouseout", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 1);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 1);
      });

    // 柱状图文字hover
    d3.selectAll(".bar-rect-g text")
      .on("mouseover", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 0.7);
      })
      .on("mouseout", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 1);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 1);
      });

    // 左侧柱状图hover
    d3.selectAll(".v-g rect")
      .on("mouseover", (d, i) => {
        d3.select(`.v-rect${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.circle-left${i}`).attr("fill-opacity", 0.7);
      })
      .on("mouseout", (d, i) => {
        d3.select(`.v-rect${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.circle-left${i}`).attr("fill-opacity", 1);
      });

    // 高亮圆点hover
    d3.selectAll(".circle-highlight-box circle")
      .on("mouseover", function (d, i) {
        d3.select(this).attr("fill-opacity", 0.7);
        d3.select(`.v-g .v-rect${d.childrenIndex}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-rect .bar-rect${d.index}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-rect .bar-text${d.index}`).attr("fill-opacity", 0.7);
      })
      .on("mouseout", function (d, i) {
        d3.select(this).attr("fill-opacity", 1);
        d3.select(`.v-g .v-rect${d.childrenIndex}`).attr("fill-opacity", 1);
        d3.select(`.bar-rect .bar-rect${d.index}`).attr("fill-opacity", 1);
        d3.select(`.bar-rect .bar-text${d.index}`).attr("fill-opacity", 1);
      });
  };

  resizeFn = () => {
    const { venn_data, flower_data, barCircle, chartSet, plot_mode } =
      this.state;
    let winWidth = window.screen.width;
    let centerWidth = winWidth - 790;
    this.setState({
      update: true,
      width:
        this.container.clientWidth > centerWidth
          ? centerWidth
          : this.container.clientWidth,
      height: this.container.clientHeight - 20,
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        if (plot_mode === "flower" && flower_data.length) {
          this.flowerUpdate();
        } else if (plot_mode === "venn" && venn_data.length) {
          this.vennFn();
        } else if (plot_mode === "difference" && barCircle.length) {
          this.updateDraw();
        }
      }
      this.setState({
        update: false,
      });
    }, 1000);
  };

  inputChange = (value, name) => {
    this.setState({
      [name]: value,
    });
  };
  render() {
    const {
      tab,
      tabChartKey,
      loading,
      updateState,
      plot_file_path,

      plotImg,
      submitState,
      dataSource,
      columns,

      activeKey,
      upFileList,

      color_name1,

      chartColor,
      flowerWidth,
      center_color,
      opacity,
      main_title,
      main_title_font,
      main_title_size,
      main_title_color,
    } = this.state;
    return (
      <div className="plot diffVenn-page">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              resultBool={true}
              downloadState={true}
              downloadButton={this.downloadButton}
            />
            {/* <InteractionTabs /> */}
            <div className="tabs-box">
              <Tabs type="card" onChange={this.tabChange}>
                <TabPane tab="花瓣图" key="1" forceRender={true}>
                  <div
                    id="flower-container"
                    style={{
                      position: "absolute",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "100%",
                      height: "100%",
                    }}
                  ></div>
                </TabPane>
                <TabPane tab="韦恩图" key="2" forceRender={true}>
                  <div
                    id="venn-container"
                    style={{
                      position: "absolute",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "100%",
                      height: "100%",
                    }}
                  ></div>
                </TabPane>
                <TabPane tab="UPSET" key="3" forceRender={true}>
                  <div
                    id="difference-container"
                    style={{
                      position: "absolute",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "100%",
                      height: "100%",
                    }}
                  ></div>
                </TabPane>
              </Tabs>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}
            <ReconstructionMultipleUploadComponent
              tab={tab}
              submitState={submitState}
              uploadFileTile={["数据文件"]}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              plot_file_path={plot_file_path}
              columns={columns}
              data={dataSource}
              toBottomArr={[1]}
              bottomNumber={86}
            >
              <UploadFileList
                labelName="文件列表"
                labelNameStyle={{
                  fontSize: 14,
                  marginBottom: 10,
                }}
                upFileList={upFileList}
                deleteClick={this.deleteClick}
              />
            </ReconstructionMultipleUploadComponent>
            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={(key) => this.collapseChange(key)}
                activeKey={activeKey}
              >
                <Panel
                  className="header-new-location-set"
                  key="chartSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="图表设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  {/* 花瓣图 */}
                  <div
                    className={`label-hide-set ${
                      tabChartKey === "1" ? "" : "hide"
                    }`}
                  >
                    <SelectIconColumnStyle
                      value={color_name1}
                      labelName="图表颜色"
                      colorsArr={discreateColorIconSpecies}
                      selectChartChange={(value) =>
                        this.selectChange(value, "color_name1")
                      }
                      selectBoxStyle={{
                        marginTop: 0,
                        paddingLeft: 6,
                        marginBottom: 25,
                      }}
                      selectStyle={{
                        width: 210,
                        marginLeft: 16,
                      }}
                      labelNameStyle={{
                        marginRight: 20,
                      }}
                    />
                    <SelectBgComponent
                      labelName="花瓣宽度"
                      selectArr={flowerPetalArr}
                      value={flowerWidth}
                      selectChange={(value) =>
                        this.selectChange(value, "flowerWidth")
                      }
                    />
                    <CustomColorComponent
                      colorBg={center_color}
                      labelName="中心颜色"
                      colorClass="chartSet-flower-center-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 6,
                        marginBottom: 25,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 0,
                      }}
                      customTemplatStyle={{
                        width: 210,
                        marginLeft: 6,
                        background: "#fff",
                      }}
                    />
                    <SliderIconComponent
                      labelName="填充透明度"
                      value={opacity}
                      min={0}
                      max={1}
                      step={0.01}
                      onChange={this.sliderChange}
                      labelNameStyle={{
                        paddingLeft: 6,
                      }}
                      sliderboxStyle={{
                        marginBottom: 20,
                      }}
                    />
                  </div>
                  {/* 韦恩图*/}
                  <div
                    className={`label-hide-set ${
                      tabChartKey === "2" ? "" : "hide"
                    }`}
                  >
                    <SelectIconColumnStyle
                      value={chartColor}
                      labelName="图表颜色"
                      colorsArr={discreateColorIconSpecies}
                      selectChartChange={(value) =>
                        this.selectChange(value, "chartColor")
                      }
                      selectBoxStyle={{
                        marginTop: 0,
                        paddingLeft: 6,
                        marginBottom: 25,
                      }}
                      selectStyle={{
                        width: 210,
                        marginLeft: 16,
                      }}
                      labelNameStyle={{
                        marginRight: 20,
                      }}
                    />
                    {/* <span
                      className="form-label"
                      style={{ verticalAlign: "super", paddingLeft: 6 }}
                    >
                      图表类型
                    </span>
                    <div className="form-element">
                      <SelectedIcon
                        selectClick={this.selectClick}
                        selected={chartSet.selected}
                        iconSelectedArr={chartSet.iconSelectedArr}
                      />
                    </div> */}
                  </div>
                  {/* upset图 */}
                  <div
                    className={`label-hide-set ${
                      tabChartKey === "3" ? "" : "hide"
                    }`}
                  >
                    <CustomColorComponent
                      colorBg={center_color}
                      labelName="图表颜色"
                      colorClass="chartSet-flower-center-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 6,
                        marginBottom: 25,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 0,
                      }}
                      customTemplatStyle={{
                        width: 210,
                        marginLeft: 6,
                        background: "#fff",
                      }}
                    />
                    <CustomColorComponent
                      colorBg={center_color}
                      labelName="点的颜色"
                      colorClass="chartSet-flower-center-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 6,
                        marginBottom: 25,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 0,
                      }}
                      customTemplatStyle={{
                        width: 210,
                        marginLeft: 6,
                        background: "#fff",
                      }}
                    />
                    <MultiCheckboxComponent
                      labelName="图表样式"
                      checkedArr={chartSet.checkedArr}
                      checkboxChartChange={this.checkboxChartChange}
                      labelNameStyle={{ paddingLeft: 6 }}
                      checkedContainer={{ marginTop: 8 }}
                      checkedStyle={{ marginLeft: 34 }}
                      checkboxStyle={{
                        marginBottom: 8,
                        marginRight: 5,
                      }}
                    />
                  </div>
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="subjectSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={updateState}
                    />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="subtitle-txt-style">文本样式</div>
                  {/* 花瓣图 */}
                  <div
                    className={`label-hide-set ${
                      tabChartKey === "1" ? "" : "hide"
                    }`}
                  >
                    <InputAddonComponent
                      labelName="标题"
                      value={main_title}
                      inputAddonStyle={{
                        paddingLeft: 5,
                        marginTop: 5,
                        marginBottom: 24,
                      }}
                      inputStyle={{
                        width: 210,
                        marginLeft: 5,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                      }}
                      placeholder="请输入热图图例名称"
                      onChange={(e) =>
                        this.inputChange(e.target.value, "main_title")
                      }
                    />

                    <FontSizeComponent
                      labeltitle="字体"
                      sizeValue={main_title_size}
                      familyValue={main_title_font}
                      familyArr={familyArr}
                      sizeArr={fontSizeStaticArr}
                      selectChange={(value, type) => {
                        let font =
                          type === "size"
                            ? "main_title_size"
                            : "main_title_font";
                        this.selectChange(value, font, "subjectSet");
                      }}
                      fontStyle={{
                        paddingLeft: 0,
                        marginTop: 20,
                      }}
                      labelNameOtherStyle={{
                        paddingLeft: 10,
                        paddingTop: 4,
                        display: "block",
                        width: 70,
                        marginRight: 10,
                        marginLeft: -5,
                      }}
                      selectFontStyle={{
                        marginLeft: 20,
                        width: 135,
                        marginRight: 10,
                        marginBottom: 0,
                      }}
                      selectSizeStyle={{
                        width: 65,
                      }}
                    />
                    <CustomColorComponent
                      colorBg={main_title_color}
                      labelName="颜色"
                      colorClass="chartSet-main-title-color"
                      customColorStyle={{
                        marginTop: 20,
                        paddingLeft: 6,
                        marginBottom: 5,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 0,
                      }}
                      customTemplatStyle={{
                        width: 210,
                        marginLeft: 6,
                        background: "#fff",
                      }}
                    />
                  </div>
                  {/* 韦恩图*/}
                  <div
                    className={`label-hide-set ${
                      tabChartKey === "2" ? "" : "hide"
                    }`}
                  ></div>
                  {/* upset图 */}
                  <div
                    className={`label-hide-set ${
                      tabChartKey === "3" ? "" : "hide"
                    }`}
                  ></div>
                </Panel>
                <Panel
                  className={`header-new-location-set ${
                    tabChartKey === "1" ? "" : "hide"
                  }`}
                  key="labelSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="标签设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  {/* 花瓣图 */}
                  <div
                    className={`label-hide-set ${
                      tabChartKey === "1" ? "" : "hide"
                    }`}
                  ></div>
                </Panel>
                <Panel
                  className={`header-new-location-set ${
                    tabChartKey === "2" ? "" : "hide"
                  }`}
                  key="classSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="类别设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                ></Panel>
                <Panel
                  className={`header-new-location-set ${
                    tabChartKey === "3" ? "" : "hide"
                  }`}
                  key="xSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="X轴设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                ></Panel>
                <Panel
                  className={`header-new-location-set ${
                    tabChartKey === "3" ? "" : "hide"
                  }`}
                  key="ySet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="Y轴设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                ></Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
