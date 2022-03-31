import React, { Component } from "react";
import { Tabs, Icon, Collapse, Radio, message, Button, Checkbox,  Input } from "antd";
import * as d3 from "d3";
import $ from "jquery";
import PubSub from "pubsub-js";
import ExportJsonExcel from "js-export-excel";
import { history } from "../../../App";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import {
  SelectIconColumnComponent,
  valueArr,
  valueRgbArr,
  flowerColors,
  flowerArr,
  SelectOtherComponent,
  ColpickComponent,
  SelectComponent,
  SelectColpickComponent,
  MultiSelectComponent,
  Transparency,
  LabelSwitchComponent,
  RadioWordwrap,
  IconFoldComponent,
  InputAddonComponent
} from "../../common/analysisCommon/FormComponent";
import { customPanelStyle, recordMsgSuccess } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import { veenComponent_data } from "../../../utils/collapseData";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import "../../../utils/canvas2svg";
import "../../../utils/jvenn";
import "../../../style/venn";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { TextArea } = Input;

const numberRe = /^([1]|(0(\.[0-9]{0,3})?))$/;
const fontFamilyArr = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];

const fontSizeArr = [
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

const chartSet = {
  color_name1: "first_color",
  color_name2: "first_color",
  flowerWidth: "10",
  flowerColor: "rgb(241, 43, 11)",
  opacity: 0.5,
  plot_mode: "flower"
};

const classSet = {
  family: "Arial",
  size: "13",
  sample: "",
  sampleBg: "",
  sample_color: valueRgbArr.first_color[0],
  sampleBg_color: valueRgbArr.first_color[0]
};

const themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000"
};

const numberSet = {};

const labelSet = {
  class_family: "Arial",
  class_size: "12",
  class_color: "#000000",
  number_family: "Arial",
  number_size: "12",
  number_color: "#000000",
  center_family: "Arial",
  center_size: "12",
  center_color: "#fff",
  center_txt: ""
};

const labelArr = [
  {
    labelName: "显示类别设置",
    family: "Arial",
    size: "13",
    color: "#000000",
    left: "class_family",
    right: "class_size",
    class: "color-button-labelSet-class"
  },
  {
    labelName: "显示数值设置",
    family: "Arial",
    size: "13",
    color: "#000000",
    left: "number_family",
    right: "number_size",
    class: "color-button-labelSet-number"
  },
  {
    labelName: "显示中心设置",
    family: "Arial",
    size: "13",
    color: "#000000",
    left: "center_family",
    right: "cente_size",
    class: "color-button-labelSet-cente"
  }
];

const flowerExport = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 svg",
    type: "svg"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  }
];
const vennExport = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 svg",
    type: "svg"
  }
];
const long_chapter = "5_comparison/5.1_venn";
const chapter = "venn";

// 导出数据转换
const transformExcelExport = params => {
  if (!params || (params && !params.length)) {
    message.warning("暂无数据！");
    return;
  }
  let arr = [];
  let option = {};
  option.fileName = `数据信息`;
  params.forEach(item => {
    arr.push({
      value: item
    });
  });
  option.datas = [
    {
      sheetData: [...arr],
      sheetName: "sheet",
      sheetFilter: ["value"],
      sheetHeader: ["数据"]
    }
  ];

  let toExcel = new ExportJsonExcel(option); //new
  toExcel.saveExcel(); //保存
};

class FlowerComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      freq: "0",
      tableTitle: "样本(组)ASV/OTU统计表",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      downloadOptions: [],
      columns_backend: [],
      originalData: [],
      reSet: false,
      runBool: false,
      chartSet: {
        ...chartSet
      },
      classSet: {
        ...classSet
      },
      themeSet: {
        ...themeSet
      },
      numberSet: {
        ...numberSet
      },
      labelSet: {
        ...labelSet
      },
      iconSelectedArr: [
        {
          icon: "icon-g_venn_diagram",
          iconActive: "icon-venn_diagram",
          name: "经典韦恩图",
          disabled: false
        },
        {
          icon: "icon-g_sawtooth",
          iconActive: "icon-sawtooth",
          name: "齿轮韦恩图",
          disabled: false
        },
        {
          icon: "icon-g_flower",
          iconActive: "icon-flower",
          name: "花瓣图",
          disabled: false
        }
      ],
      radioArr: [
        {
          value: "venn",
          name: "韦恩图",
          disabled: false
        },
        {
          value: "flower",
          name: "花瓣图",
          disabled: false
        }
      ],
      selected: [false, false, true],
      labelSelect: [
        {
          checked: true,
          disabled: false
        },
        {
          checked: true,
          disabled: false
        },
        {
          checked: true,
          disabled: false
        }
      ],
      exportArr: [...JSON.parse(JSON.stringify(flowerExport))],
      selectArr: [],
      colors: [...valueRgbArr.first_color],
      labelColors: [...valueRgbArr.first_color],
      venn_data: [],
      flower_data: [],

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: [],
      isFoldL: false,
      delGroup: "",
      vennValue: ""
    };

    this.project_id =
      store.getState().paramData.param_data &&
      store.getState().paramData.param_data.project_id;
  }

  componentDidMount() {
    this.container = document.getElementById("flower-venn");
    let requestParams = {};
    let { state } = this.props.location;
    if (state && state.state === "successful") {
      this.setState({
        activeKey: "2",
        recordValue: state.name
      });
      requestParams = {
        record: state.name
      };
    }
    this.vennPlot({
      ...requestParams,
      project_id: this.project_id
    });
    this.vennPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      requestParams = {};
      let recordParams = "origin";
      let { state } = this.props.location;
      if (data.route !== location.pathname) return;
      // if (data.analysisType === "diversity") {
      if (
        data.operateType === "recordDelete" ||
        data.operateType === "setDelete"
      ) {
        if (state) {
          history.push(location.pathname);
        }
        return;
      } else if (data.operateType === "taskDelete") {
        if (state && state.state === "successful") {
          history.push(state.route);
        }
      } else if (data.operateType === "taskRoute") {
        requestParams =
          data.state === "successful"
            ? {
                record: data.name
              }
            : {};
        recordParams = data.state === "successful" ? data.name : "origin";
      }
      this.setState(preState => ({
        recordValue: recordParams,
        activeKey: data.state === "successful" ? "2" : preState.activeKey
      }));
      this.vennPlot({
        ...requestParams,
        project_id: this.project_id
      });
      // }
    });
    $(window).bind("resize", this.resizeFn);
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
    removeColPickMethod();
    PubSub.unsubscribe(this.vennPubSub);
  }

  resizeFn = () => {
    let winWidth = window.screen.width;
    let centerWidth = winWidth - 790;
    this.setState({
      update: true,
      width:
        this.container.clientWidth > centerWidth
          ? centerWidth
          : this.container.clientWidth,
      height: this.container.clientHeight
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        if (this.state.chartSet.plot_mode === "flower") {
          if (!d3.select("#svg").empty()) {
            this.flowerUpdate();
          }
        } else {
          this.vennFn();
        }
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });
  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.setState({
      searchValue: value,
      dataSource: arr
    });
  };
  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState(
      {
        columns: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };

  selectChartChange = (value, obj_name, name) => {
    let { chartSet, classSet, labelSet, colors, selectArr, labelColors } =
      this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
      if (name === "color_name2") {
        colors = [...valueRgbArr[value]];
        let index = selectArr.indexOf(classSet.sampleBg);
        classSet.sampleBg_color = colors[index];
      }
    } else if (obj_name === "classSet") {
      classSet[name] = value;
      let index = selectArr.indexOf(value);
      if (name === "sample") {
        classSet.sample_color = labelColors[index];
      } else {
        classSet.sampleBg_color = colors[index];
      }
    } else if (obj_name === "labelSet") {
      labelSet[name] = value;
    }
    this.setState(
      {
        chartSet,
        classSet,
        labelSet,
        colors
      },
      () => {
        if (chartSet.plot_mode === "flower") {
          this.flowerUpdate();
        } else {
          this.vennFn();
        }
      }
    );
  };

  transparencyChange = value => {
    let { chartSet } = this.state;
    chartSet.opacity = value;
    this.setState(
      {
        chartSet
      },
      () => {
        this.flowerUpdate();
      }
    );
  };

  selectClick = index => {
    let { chartSet, selected, labelSelect, flower_data, venn_data, exportArr } =
      this.state;
    if (index !== 2 && !venn_data.length) return;
    selected.forEach((item, i) => {
      selected[i] = false;
    });
    selected[index] = true;
    chartSet.plot_mode = index === 2 ? "flower" : index ? "edwards" : "classic";
    if (index === 2) {
      labelSelect.forEach((item, i) => {
        labelSelect[i].checked = true;
        labelSelect[i].disabled = false;
      });
      exportArr = [...JSON.parse(JSON.stringify(flowerExport))];
    } else {
      labelSelect.forEach((item, i) => {
        labelSelect[i].checked = false;
        labelSelect[i].disabled = true;
      });
      exportArr = [...JSON.parse(JSON.stringify(vennExport))];
    }

    this.setState(
      {
        exportArr,
        selected,
        labelSelect,
        chartSet: {
          ...chartSet,
          color_name1: "first_color",
          color_name2: "first_color",
          flowerWidth: "10",
          flowerColor: "rgb(241, 43, 11)",
          opacity: 0.5
        },
        classSet: {
          ...classSet,
          sample: flower_data[0].sample,
          sampleBg: flower_data[0].sample
        },
        themeSet: {
          ...themeSet
        },
        labelSet: {
          ...labelSet,
          center_txt: this.state.labelSet.center_txt
        },
        colors: [...valueRgbArr.first_color],
        labelColors: [...valueRgbArr.first_color]
      },
      () => {
        if (index === 2) {
          this.flowerUpdate();
        } else {
          this.vennFn();
        }
      }
    );
  };

  inputChartChange = (value, obj_name, name) => {
    const { chartSet, themeSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    }
    this.setState(
      {
        themeSet
      },
      () => {
        if (chartSet.plot_mode !== "flower") {
          this.vennFn();
        } else {
          this.flowerUpdate();
        }
      }
    );
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { chartSet, themeSet, classSet, labelSet, numberSet } = this.state;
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
    }

    this.setState(
      {
        themeSet,
        classSet
      },
      () => {
        if (chartSet.plot_mode !== "flower") {
          this.vennFn();
        } else {
          this.flowerUpdate();
        }
      }
    );
  };

  lableChange = (value, index) => {
    let { labelSelect } = this.state;
    labelSelect[index].checked = value;
    this.setState(
      {
        labelSelect
      },
      () => {
        this.flowerUpdate();
      }
    );
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const {
      // chartSet,
      // classSet,
      // themeSet,
      // labelSet,
      // numberSet,
      selectArr,
      colors,
      labelColors
    } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "chartSet") {
          this.state.chartSet[name] = `#${hex}`;
        } else if (obj_name === "themeSet") {
          this.state.themeSet[name] = `#${hex}`;
        } else if (obj_name === "classSet") {
          this.state.classSet[name] = `#${hex}`;
          if (name === "sample_color") {
            let index = selectArr.indexOf(this.state.classSet.sample);
            labelColors[index] = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`;
          } else {
            let index = selectArr.indexOf(this.state.classSet.sampleBg);
            colors[index] = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`;
          }
        } else {
          this.state.labelSet[name] = `#${hex}`;
        }
        this.setState(
          {
            chartSet: this.state.chartSet,
            themeSet: this.state.themeSet,
            classSet: this.state.classSet,
            labelSet: this.state.labelSet,
            numberSet: this.state.numberSet,
            colors,
            labelColors
          },
          () => {
            if (this.state.chartSet.plot_mode !== "flower") {
              this.vennFn();
            } else {
              this.flowerUpdate();
            }
          }
        );
        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet-flower",
          "chartSet",
          "flowerColor"
        );
      });
    }
    if (key.includes("classSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-classSet-sample",
          "classSet",
          "sample_color"
        );
        this.bindColpickMethods(
          "#color-button-classSet-sampleBg",
          "classSet",
          "sampleBg_color"
        );
      });
    }

    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-theme",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-labelSet-class",
          "labelSet",
          "class_color"
        );
        this.bindColpickMethods(
          "#color-button-labelSet-number",
          "labelSet",
          "number_color"
        );
        this.bindColpickMethods(
          "#color-button-labelSet-center",
          "labelSet",
          "center_color"
        );
      });
    }
  };

  //绘图venn
  vennFn = () => {
    const _this = this;
    const {
      chartSet,
      classSet,
      themeSet,
      labelSet,
      colors,
      labelColors,
      venn_data
    } = this.state;
    if (!venn_data.length) return;
    $("#venn-container").jvenn({
      displayMode: chartSet.plot_mode,
      displayStat: false,
      displaySwitch: false,
      shortNumber: false,
      title: themeSet.main_title,
      titleSize: themeSet.main_title_size + "px",
      titleFamily: themeSet.main_title_font,
      titleColor: themeSet.main_title_color,
      fontSize: classSet.size + "px",
      color: "#333",
      // color: classSet.sample_color,
      fontFamily: classSet.family,
      classFontSize: classSet.size + "px",
      classFontFamily: classSet.family,
      exporting: true,
      colors: colors,
      labelColors: labelColors,
      series: venn_data,
      fnClickCallback: function () {
        var value = "";
        this.list.forEach(val => {
          value += val + "\n";
        });
        _this.list = this.list;
        _this.setState({
          vennValue: value
        });
      }
    });
    $("#venn-container-module-export").css("visibility", "hidden");
  };

  drawFlower = () => {
    let {
      width,
      height,
      chartSet,
      themeSet,
      labelSet,
      labelSelect,
      flower_data
    } = this.state;
    if (!flower_data.length) return;
    let svg = d3
      .select("#flower-container")
      .append("svg")
      .attr("id", "svg")
      .attr("width", "100%")
      .attr("height", "100%");

    // this.scaleSequential = d3
    //   .scaleSequential()
    //   .domain([0, flower_data.length])
    //   .interpolator(d3.interpolateRainbow);
    // this.colors = [
    //   "rgb(241, 43, 11)",
    //   "rgb(237, 42, 20)",
    //   "rgb(217, 34, 67)",
    //   "rgb(198, 27, 114)",
    //   "rgb(178, 20, 161)",
    //   "rgb(166, 15, 189)",
    //   "rgb(0, 128, 0)",
    //   "rgb(38, 147, 0)",
    //   "rgb(102, 179, 0)",
    //   "rgb(153, 204, 0)",
    //   "rgb(204, 230, 0)",
    //   "rgb(242, 249, 0)",
    //   "rgb(255, 192, 203)",
    //   "rgb(230, 173, 208)",
    //   "rgb(191, 144, 216)",
    //   "rgb(128, 96, 229)",
    //   "rgb(64, 48, 242)",
    //   "rgb(13, 10, 252)",
    //   "rgb(0, 255, 220)",
    //   "rgb(0, 217, 225)"
    // ];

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
      .attr("fill", chartSet.flowerColor)
      .attr("fill-opacity", chartSet.opacity)
      .attr("stroke", chartSet.flowerColor)
      .attr("visibility", labelSelect[2].checked ? "visible" : "hidden")
      .attr("stroke-opacity", 0.8);

    d3.select(".circle")
      .append("text")
      .text(labelSet.center_txt)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("font-size", labelSet.center_size)
      .attr("font-family", labelSet.center_family)
      .attr("fill", labelSet.center_color)
      .attr("visibility", labelSelect[2].checked ? "visible" : "hidden")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("dy", 3);

    this.mouseFn();
  };

  // 花瓣图
  flowerUpdate = () => {
    let _this = this;
    let {
      width,
      height,
      chartSet,
      themeSet,
      labelSet,
      labelSelect,
      flower_data
    } = this.state;
    if (!flower_data.length) return;
    d3.select(".g-flower").attr(
      "transform",
      `translate(${width / 2}, ${height / 2 + 20})`
    );
    d3.select(".t-title-flower text")
      .text(themeSet.main_title)
      .attr(
        "transform",
        `translate(${width / 2}, ${
          parseInt(width / 9) - 60 > 20 ? parseInt(width / 9) - 60 : 20
        })`
      )
      .attr("font-size", themeSet.main_title_size)
      .attr("fill", themeSet.main_title_color)
      .attr("font-family", themeSet.main_title_font);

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
      .attr("ry", chartSet.flowerWidth)
      .attr("fill", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        // return _this.colors[index];
        // return _this.scaleSequential(index);
        return flowerColors[
          chartSet.color_name1
        ][index % flowerColors[chartSet.color_name1].length];
      })
      .attr("fill-opacity", 0.5)
      .attr("stroke", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        // return _this.scaleSequential(index);
        return flowerColors[
          chartSet.color_name1
        ][index % flowerColors[chartSet.color_name1].length];
      })
      .attr("stroke-opacity", 0.4);

    update
      .selectAll(".g-textsample-subflower")
      .text(function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return flower_data[index].value;
      })
      .attr("font-size", labelSet.number_size)
      .attr("font-family", labelSet.number_family)
      .attr("fill", labelSet.number_color)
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
      .attr("font-size", labelSet.class_size)
      .attr("font-family", labelSet.class_family)
      .attr("fill", labelSet.class_color)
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
      .attr("ry", chartSet.flowerWidth)
      .attr("fill", (d, i) => {
        // return this.colors[i];
        // return this.scaleSequential(i);
        return flowerColors[chartSet.color_name1][
          i % flowerColors[chartSet.color_name1].length
        ];
      })
      .attr("fill-opacity", 0.5)
      .attr("stroke", (d, i) => {
        // return this.scaleSequential(i);
        return flowerColors[chartSet.color_name1][
          i % flowerColors[chartSet.color_name1].length
        ];
      })
      .attr("stroke-opacity", 0.4);

    entered
      .append("text")
      .attr("class", "g-textsample-subflower")
      .text((d, i) => {
        return flower_data[i].value;
      })
      .attr("font-size", labelSet.number_size)
      .attr("font-family", labelSet.number_family)
      .attr("fill", labelSet.number_color)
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
      .attr("font-size", labelSet.class_size)
      .attr("font-family", labelSet.class_family)
      .attr("fill", labelSet.class_color)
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
      .attr("fill", chartSet.flowerColor)
      .attr("fill-opacity", chartSet.opacity)
      .attr("stroke", chartSet.flowerColor)
      .attr("visibility", labelSelect[2].checked ? "visible" : "hidden")
      .attr("stroke-opacity", 0.8);

    d3.select(".circle text")
      .text(labelSet.center_txt)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("font-size", labelSet.center_size)
      .attr("font-family", labelSet.center_family)
      .attr("fill", labelSet.center_color)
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
  submitClick = () => {
    let smap = [];
    let { treat, resultArr, runBool, freq } = this.state;
    if (!resultArr.length || runBool) return;
    if (!freq || freq === "0.") {
      message.error("请输入正确的分组样本出现频率！");
      return;
    }
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      treat: treat,
      arr: resultArr,
      freq: freq
    };
    arr = arr.filter((item, index) => item.status === true);
    arr.forEach((item, index) => {
      item.list.forEach((val, i) => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (arr.length <= 1) {
      message.warn("分组不能少于两个！");
      return;
    }
    this.setState({
      runBool: true
    });
    handleFetchPostJson(processApi.venn_run, {
      project_id: this.project_id,
      treat: treat,
      chapter: chapter,
      freq: freq,
      smap: smap,
      jmap: jmap,
      method: arr.length <= 6 ? "venn" : "flower"
    })
      .then(res => {
        if (res && res.data && res.data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "diversity"
          });
          // if (res.data.table && res.data.table.messages) {
          //   message.error(res.data.messages);
          //   this.setState({
          //     runBool: false
          //   });
          //   return;
          // }
          let index = store
            .getState()
            .paramData.param_record.findIndex(
              (item, i) => item.record === res.data.rnumber
            );
          if (
            res.data.is_async ||
            (res.data.is_async !== false && index === -1)
          ) {
            recordMsgSuccess(res.data.rnumber);
          } else {
            this.setState({
              recordValue: res.data.rnumber
            });
            this.vennPlot(
              {
                project_id: this.project_id,
                record: res.data.rnumber
              },
              "exist"
            );
            message.success(`分析成功！记录号为：${res.data.rnumber}`);
          }
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
        this.setState({
          runBool: false
        });
      })
      .catch(err => {
        this.setState({
          runBool: false
        });
        message.error("运行失败，请重新提交！");
      });
  };

  vennPlot = (params, type) => {
    let { selected, iconSelectedArr, labelSelect, exportArr } = this.state;
    handleFetchPostJson(processApi.venn_plot, params)
      .then(res => {
        if (res.data && res.data.code === 2000) {
          if (res.data.table && res.data.table.messages) {
            message.error(res.data.table.messages);
            return;
          }
          let selectArr = [];
          let downloadOptions = [];
          let json_data = res.data.table.json_data;
          let showData = res.data.table.show_data || [];
          let originalObj = dataReorganization(showData);
          downloadOptions.push({
            down_format: "tsv",
            down_url: res.data.table.down_link
          });
          if (
            !json_data.venn_data.length &&
            this.state.chartSet.plot_mode !== "flower"
          ) {
            selected.forEach((item, index) => {
              selected[index] = false;
            });
            selected[2] = true;
            labelSelect.forEach((item, i) => {
              labelSelect[i].checked = true;
              labelSelect[i].disabled = false;
            });
            exportArr = [...JSON.parse(JSON.stringify(flowerExport))];
            // exportArr.push({
            //   value: "下载 pdf",
            //   type: "pdf"
            // });
          }

          iconSelectedArr[0].disabled =
            json_data.venn_data.length &&
            json_data.venn_data.length >= 2 &&
            json_data.venn_data.length <= 6
              ? false
              : true;
          iconSelectedArr[1].disabled =
            json_data.venn_data.length &&
            json_data.venn_data.length >= 2 &&
            json_data.venn_data.length <= 6
              ? false
              : true;
          json_data.flower_data.forEach((item, index) => {
            selectArr.push(item.sample);
          });
          let winWidth = window.screen.width;
          let centerWidth = winWidth - 790;
          this.setState(
            state => ({
              reSet: true,
              freq: res.data.freq,
              chartSet: {
                ...chartSet,
                plot_mode: json_data.venn_data.length
                  ? state.chartSet.plot_mode
                  : "flower"
              },
              classSet: {
                ...classSet,
                sample: json_data.flower_data[0].sample,
                sampleBg: json_data.flower_data[0].sample
              },
              themeSet: {
                ...themeSet
              },
              labelSet: {
                ...labelSet,
                center_txt: json_data.flower_center
              },
              colors: [...valueRgbArr.first_color],
              labelColors: [...valueRgbArr.first_color],
              selectArr,
              downloadOptions,
              iconSelectedArr,
              venn_data: json_data.venn_data,
              flower_data: json_data.flower_data,
              width:
                this.container.clientWidth > centerWidth
                  ? centerWidth
                  : this.container.clientWidth,
              height: this.container.clientHeight,
              columns: originalObj.columns,
              originalData: originalObj.data,
              dataSource: originalObj.data,
              columns_backend: originalObj.columns,
              plainOptions: originalObj.plainOptions
            }),
            () => {
              if (type === "exist" && !d3.select("#svg").empty()) {
                if (
                  this.state.chartSet.plot_mode === "flower" ||
                  !json_data.venn_data.length
                ) {
                  this.flowerUpdate();
                } else {
                  this.vennFn();
                }
              } else {
                if (!json_data.flower_data.length) {
                  message.error("分组或样品数据不满足要求！");
                } else {
                  this.drawFlower();
                }
              }
              this.setState({
                reSet: false
              });
            }
          );
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };
  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    this.setState({
      ...other,
      resultArr: arr
    });
  };
  // 分析记录
  recordSelect = value => {
    let params = {
      project_id: this.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.vennPlot(params, "exist");
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const { width, height, chartSet } = this.state;
    if (chartSet.plot_mode !== "flower") {
      if (type === "png") {
        $("#venn-container-format-png").click();
      } else {
        $("#venn-container-format-svg").click();
      }
    } else {
      // ASV/OTU花瓣图
      const svg = document.querySelector("#svg");
      const xml = new XMLSerializer().serializeToString(svg);
      handleFetchPostJson("transformer/svg", {
        source: xml,
        prefix: "花瓣图",
        type: type,
        size: [width, height]
      })
        .then(res => {
          if (res.data.errMsg === "ok") {
            window.location.href = res.data.file_url;
          } else {
            message.error("下载失败！");
          }
        })
        .catch(err => {
          message.error("下载失败！");
        });
    }
  };
  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  resizeChange = () => {
    let winWidth = window.screen.width;
    let centerWidth = winWidth - 790;
    this.setState(
      {
        width:
          this.container.clientWidth > centerWidth
            ? centerWidth
            : this.container.clientWidth,
        height: this.container.clientHeight
      },
      () => {
        if (this.state.chartSet.plot_mode === "flower") {
          this.flowerUpdate();
        } else {
          this.vennFn();
        }
      }
    );
  };

  foldCallBack = value => {
    this.setState(
      {
        isFold: value
      },
      () => {
        this.resizeChange();
      }
    );
  };

  inputFn = (name, value) => {
    if (!value || numberRe.test(value)) {
      this.setState({
        [name]: value
      });
    }
  };

  storageButton = () => {
    let w;
    let h;
    let selectorEl;
    let vennEl = {};
    const { recordValue, width, height, chartSet } = this.state;
    if (chartSet.plot_mode === "flower") {
      w = width;
      h = height;
      selectorEl = "#flower-container svg";
    } else {
      selectorEl = "#venn-container svg";
      let html = document.querySelector("#venn-container");
      vennEl = {
        legend: new XMLSerializer().serializeToString(html)
      };
      w = html.offsetWidth;
      h = html.offsetHeight;
    }
    const svg = document.querySelector(selectorEl);
    if (svg == null) {
      message.info("存入报告失败");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    vennEl.source = xml;
    const params = {
      project_info: {
        project_id: this.project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: {
        // source: xml,
        ...vennEl,
        prefix: "ASV/OTU韦恩图",
        size: [w, h]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  // 删除分组
  delGroupFn = value => {
    let params = {
      project_id: this.project_id
    };
    this.setState({
      delGroup: value
    });
    this.vennPlot(params, "exist");
  };

  render() {
    const {
      tableTitle,
      plainOptions,
      columns,
      dataSource,
      reSet,
      activeKey,
      newPlan,
      recordValue,
      resultArr,
      chartSet,
      classSet,
      themeSet,
      numberSet,
      labelSet,
      iconSelectedArr,
      selected,
      labelSelect,
      radioArr,
      exportArr,
      selectArr,
      downloadOptions,
      runBool,
      freq,
      delGroup,
      vennValue
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="ASV/OTU韦恩图"
          // detail={{ ...this.props.param_data.callbackParams }}
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs defaultActiveKey="firstTab" className="lp-content-center">
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    图(Figures)
                  </span>
                }
                key="firstTab"
              >
                <div
                  className="project-overview"
                  style={{
                    minHeight: "480px",
                    overflow: "auto"
                  }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        delGroup,
                        refresh: true,
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr,
                        analysisType: "diversity"
                      }}
                    />
                  </div>
                  <div
                    id="flower-venn"
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "calc(100% - 52px)",
                      paddingBottom: 20
                    }}
                  >
                    <div
                      id="flower-container"
                      style={{
                        position: "absolute",
                        left: "50%",
                        transform: "translateX(-50%)",
                        width: this.state.width,
                        height: "100%"
                      }}
                      className={chartSet.plot_mode === "flower" ? "" : "hide"}
                    ></div>
                      
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                      }}
                    className={chartSet.plot_mode !== "flower" ? "" : "hide"}>

                    <div
                      id="venn-container"
                      style={{
                        
                        // position: "absolute",
                        // left: "50%",
                        // top: "50%",
                        // transform: "translate(-50%, -50%)"
                      }}
                    ></div>
                    <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          width: '80%',
                          marginTop: 20,
                          marginBottom: 20
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            lineHeight: 1,
                            paddingLeft: 5,
                            marginBottom: 10,
                            borderLeft: "3px solid #53a9ff"
                          }}
                        >
                          点击Venn图中数字显示关联元素
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              fontSize: 12,
                              padding: "3px 5px",
                              marginLeft: 10,
                              color: "#53a9ff",
                              cursor: "pointer",
                              borderRadius: 4,
                              border: "1px solid #53a9ff"
                            }}
                            onClick={() => transformExcelExport(this.list)}
                          >
                            <Icon
                              type="vertical-align-bottom"
                              style={{
                                fontSize: 16
                              }}
                            />
                            下载
                          </div>
                        </div>
                        <TextArea
                          value={vennValue}
                          disabled={true}
                          style={{
                            resize: "none",
                            height: 100,
                            fontWeight: "bold",
                            color: "rgba(0, 0, 0, 0.5)"
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title={tableTitle}
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    // columns={columns}
                    // dataSource={dataSource}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
                    fileName={tableTitle}
                  />
                  <TableComponent columns={columns} dataSource={dataSource} />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={this.state.isFold}
              foldCallBack={this.foldCallBack}
            />
            <Tabs
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={veenComponent_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        newPlan: newPlan,
                        chapter: chapter,
                        createPlan: this.createPlan,
                        long_chapter: long_chapter,
                        project_id: this.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet,
                        delGroupFn: this.delGroupFn,
                        analysisType: "diversity"
                      }}
                    />
                    <InputAddonComponent
                      labelName={
                        <span>
                          分组样本
                          <br />
                          出现频率
                        </span>
                      }
                      labelNameStyle={{
                        color: "rgba(0, 0, 0, 0.4)",
                        marginRight: 33
                      }}
                      inputValue={freq}
                      placeholder="取值范围[0, 1]"
                      onChange={e => this.inputFn("freq", e.target.value)}
                    />
                  </div>
                </div>
                <div className="button-container">
                  <Button
                    className="button-container-custom"
                    onClick={this.submitClick}
                  >
                    {runBool ? (
                      <span>
                        <Icon type="loading" style={{ marginRight: 5 }} />
                        运行中
                      </span>
                    ) : (
                      "运行"
                    )}
                  </Button>
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview chart-adjustment-conatiner">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                    onChange={this.collapseChange}
                  >
                    <Panel
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectIconColumnComponent
                            colorsArr={
                              chartSet.plot_mode === "flower"
                                ? flowerArr
                                : valueRgbArr
                            }
                            marginRight={130}
                            value={
                              chartSet.plot_mode === "flower"
                                ? chartSet.color_name1
                                : chartSet.color_name2
                            }
                            labelName="图表颜色"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                chartSet.plot_mode === "flower"
                                  ? "color_name1"
                                  : "color_name2"
                              )
                            }
                          />
                          <SelectComponent
                            selectOptionsArr={[
                              "5",
                              "10",
                              "15",
                              "20",
                              "30",
                              "40",
                              "50",
                              "60",
                              "70"
                            ]}
                            value={chartSet.flowerWidth}
                            labelName="花瓣宽度"
                            defaulBool={true}
                            disabled={
                              chartSet.plot_mode === "flower" ? false : true
                            }
                            selectChartChange={value => {
                              if (chartSet.plot_mode !== "flower") return;
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "flowerWidth"
                              );
                            }}
                          />

                          <ColpickComponent
                            disabled={
                              chartSet.plot_mode === "flower" ? false : true
                            }
                            label_name="中心颜色"
                            bg_color={chartSet.flowerColor}
                            color_button="color-button-chartSet-flower"
                          />
                          <Transparency
                            {...{
                              min: 0,
                              max: 1,
                              step: 0.01,
                              value: chartSet.opacity,
                              labelName: "透明度",
                              onChange: this.transparencyChange,
                              iconStyle: {
                                marginLeft: 48
                              },
                              disabled:
                                chartSet.plot_mode === "flower" ? false : true,
                              transparencyStyle: {
                                marginTop: 10,
                                marginBottom: 11
                              }
                            }}
                          />

                          <div className="form-details">
                            <span
                              className="form-label"
                              style={{ verticalAlign: "super" }}
                            >
                              图表类型
                            </span>
                            <div className="form-element">
                              <SelectedIcon
                                selectClick={this.selectClick}
                                selected={selected}
                                iconSelectedArr={iconSelectedArr}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="类别设置"
                      key="classSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <div style={{ marginBottom: 15 }}>文本样式</div>
                          <MultiSelectComponent
                            {...{
                              labelName: "字体",
                              selectLeftValue: classSet.family,
                              selectRightValue: classSet.size,
                              selectLeftArr: fontFamilyArr,
                              selectRightArr: fontSizeArr,
                              selectLeftDisabled:
                                chartSet.plot_mode !== "flower" ? false : true,
                              selectRightDisabled:
                                chartSet.plot_mode !== "flower" ? false : true,
                              selectLeftChange: value =>
                                this.selecteOtherChange(
                                  value,
                                  "font",
                                  "classSet"
                                ),
                              selectRightChange: value =>
                                this.selecteOtherChange(
                                  value,
                                  "size",
                                  "classSet"
                                ),
                              selectStyle: {
                                marginLeft: 62
                              },
                              selectContainer: {
                                marginBottom: 30
                              }
                            }}
                          />
                          <SelectColpickComponent
                            {...{
                              colorId: "color-button-classSet-sample",
                              labelName: "颜色",
                              colorType: "bg",
                              colorBgValue: classSet.sample_color,
                              selectValue: classSet.sample,
                              selectArr: selectArr,
                              selectColpickStyle: {
                                marginBottom: 30
                              },
                              selectBoxStyle: {
                                marginLeft: 62
                              },
                              disabled:
                                chartSet.plot_mode !== "flower" ? false : true,
                              colorDisabled:
                                chartSet.plot_mode !== "flower" ? false : true,
                              selectChange: value =>
                                this.selectChartChange(
                                  value,
                                  "classSet",
                                  "sample"
                                )
                            }}
                          />
                          <SelectColpickComponent
                            {...{
                              colorId: "color-button-classSet-sampleBg",
                              labelName: "填充",
                              colorType: "bg",
                              colorBgValue: classSet.sampleBg_color,
                              selectValue: classSet.sampleBg,
                              selectArr: selectArr,
                              selectBoxStyle: {
                                marginLeft: 62
                              },
                              disabled:
                                chartSet.plot_mode !== "flower" ? false : true,
                              colorDisabled:
                                chartSet.plot_mode !== "flower" ? false : true,
                              selectChange: value =>
                                this.selectChartChange(
                                  value,
                                  "classSet",
                                  "sampleBg"
                                )
                            }}
                          />
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="文本样式"
                          isValue={true}
                          inputValue={themeSet.main_title}
                          bg_color={themeSet.main_title_color}
                          color_button={"color-button-theme"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "themeSet",
                              "main_title"
                            )
                          }
                          fontsizeValue={themeSet.main_title_size}
                          fontValue={themeSet.main_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "themeSet");
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="标签设置"
                      key="labelSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <LabelSwitchComponent
                          {...{
                            labelName: "显示类别设置",
                            checked: labelSelect[0].checked,
                            disabled: labelSelect[0].disabled,
                            checkboxChange: e =>
                              this.lableChange(e.target.checked, 0),
                            labelNameStyle: {
                              fontSiZe: 14,
                              fontFamily: "PingFang",
                              fontWeight: "bold",
                              color: "rgba(0, 0, 0, 0.6)",
                              marginRight: 5
                            }
                          }}
                        />
                        <MultiSelectComponent
                          {...{
                            labelName: "字体",
                            selectLeftDisabled: !labelSelect[0].checked,
                            selectRightDisabled: !labelSelect[0].checked,
                            selectLeftValue: labelSet.class_family,
                            selectRightValue: labelSet.class_size,
                            selectLeftArr: fontFamilyArr,
                            selectRightArr: fontSizeArr,
                            selectContainer: {
                              margin: "15px 0"
                            },
                            selectLeftChange: value =>
                              this.selectChartChange(
                                value,
                                "labelSet",
                                "class_family"
                              ),
                            selectRightChange: value =>
                              this.selectChartChange(
                                value,
                                "labelSet",
                                "class_size"
                              ),
                            selectLeftStyle: {
                              fontWeight: "normal"
                            },
                            selectRightStyle: {
                              fontWeight: "normal"
                            },
                            selectStyle: {
                              marginLeft: 62
                            }
                          }}
                        />
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            label_name="颜色"
                            disabled={!labelSelect[0].checked}
                            bg_color={labelSet.class_color}
                            color_button="color-button-labelSet-class"
                          />
                        </div>
                        <LabelSwitchComponent
                          {...{
                            labelName: "显示数值设置",
                            checked: labelSelect[1].checked,
                            disabled: labelSelect[1].disabled,
                            checkboxChange: e =>
                              this.lableChange(e.target.checked, 1),
                            labelNameStyle: {
                              fontSiZe: 14,
                              fontFamily: "PingFang",
                              fontWeight: "bold",
                              color: "rgba(0, 0, 0, 0.6)",
                              marginRight: 5
                            }
                          }}
                        />
                        <MultiSelectComponent
                          {...{
                            labelName: "字体",
                            selectLeftDisabled: !labelSelect[1].checked,
                            selectRightDisabled: !labelSelect[1].checked,
                            selectLeftValue: labelSet.number_family,
                            selectRightValue: labelSet.number_size,
                            selectLeftArr: fontFamilyArr,
                            selectRightArr: fontSizeArr,
                            selectContainer: {
                              margin: "15px 0"
                            },
                            selectLeftChange: value =>
                              this.selectChartChange(
                                value,
                                "labelSet",
                                "number_family"
                              ),
                            selectRightChange: value =>
                              this.selectChartChange(
                                value,
                                "labelSet",
                                "number_size"
                              ),
                            selectLeftStyle: {
                              fontWeight: "normal"
                            },
                            selectRightStyle: {
                              fontWeight: "normal"
                            },
                            selectStyle: {
                              marginLeft: 62
                            }
                          }}
                        />
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            label_name="颜色"
                            disabled={!labelSelect[1].checked}
                            bg_color={labelSet.number_color}
                            color_button="color-button-labelSet-number"
                          />
                        </div>
                        <LabelSwitchComponent
                          {...{
                            labelName: "显示中心设置",
                            checked: labelSelect[2].checked,
                            disabled: labelSelect[2].disabled,
                            checkboxChange: e =>
                              this.lableChange(e.target.checked, 2),
                            labelNameStyle: {
                              fontSiZe: 14,
                              fontFamily: "PingFang",
                              fontWeight: "bold",
                              color: "rgba(0, 0, 0, 0.6)",
                              marginRight: 5
                            }
                          }}
                        />
                        <MultiSelectComponent
                          {...{
                            labelName: "字体",
                            selectLeftDisabled: !labelSelect[2].checked,
                            selectRightDisabled: !labelSelect[2].checked,
                            selectLeftValue: labelSet.center_family,
                            selectRightValue: labelSet.center_size,
                            selectLeftArr: fontFamilyArr,
                            selectRightArr: fontSizeArr,
                            selectContainer: {
                              margin: "15px 0"
                            },
                            selectLeftChange: value =>
                              this.selectChartChange(
                                value,
                                "labelSet",
                                "center_family"
                              ),
                            selectRightChange: value =>
                              this.selectChartChange(
                                value,
                                "labelSet",
                                "center_size"
                              ),
                            selectLeftStyle: {
                              fontWeight: "normal"
                            },
                            selectRightStyle: {
                              fontWeight: "normal"
                            },
                            selectStyle: {
                              marginLeft: 62
                            }
                          }}
                        />
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            label_name="颜色"
                            disabled={!labelSelect[2].checked}
                            bg_color={labelSet.center_color}
                            color_button="color-button-labelSet-center"
                          />
                        </div>
                      </div>
                    </Panel>
                  </Collapse>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default FlowerComponent;
