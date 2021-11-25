import * as d3 from "d3";
import $ from "jquery";
import PubSub from "pubsub-js";
import React, { Component } from "react";
import {
  Tabs,
  Icon,
  Collapse,
  Radio,
  message,
  Button,
  Dropdown,
  Menu,
  Tooltip,
  Input
} from "antd";
import ExportJsonExcel from "js-export-excel";
import { history } from "./../../../App";
import store from "../../../redux/config/Store";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import { groupDiffVeen_data } from "../../../utils/collapseData";
import { customPanelStyle } from "../../../utils/utils";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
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
  InputAddonComponent,
  SelectOwnComponent,
  AlternativeScheme,
  MultiCheckboxComponent,
  CheckedAlternativeScheme
} from "../../common/analysisCommon/FormComponent";
import api from "../../../fetch/transcriptome";
import { handleFetchPostJson } from "../../../request/request";
import "../../../utils/canvas2svg";
import "../../../utils/jvenn";
import "../../../style/venn";
const { TabPane } = Tabs;
const { Panel } = Collapse;
const { TextArea } = Input;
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
const chartStyle = {
  0: "gridBool",
  1: "numberBool"
};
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
const chartList = [
  {
    value: "花瓣图",
    name: "flower"
  },
  {
    value: "venn图",
    name: "venn"
  },
  {
    value: "upset图",
    name: "difference"
  }
];
const chartSet = {
  color_name1: "first_color",
  color_name2: "first_color",
  flowerWidth: "10",
  flowerColor: "rgb(241, 43, 11)",
  opacity: 0.5,
  displayMode: "classic",
  selected: [true, false],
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
    }
  ],
  chartBg: "#53a9ff",
  dotBg: "#FF8600",
  checkedArr: [
    {
      txt: "添加网络线",
      checked: false
    },
    {
      txt: "显示数值",
      checked: false
    }
  ],
  gridBool: false,
  numberBool: false
};
const xAxisSet = {
  x_title: "",
  x_title_font: "Arial",
  x_title_size: "12",
  x_text_size: "12",
  x_text_font: "Arial",
  x_text_rotate: "0",
  x_title_color: "#333333",
  x_text_color: "#000000"
};
const yAxisSet = {
  y_title: "",
  y_title_font: "Arial",
  y_title_size: "12",
  y_text_size: "12",
  y_text_font: "Arial",
  y_title_color: "#333333",
  y_text_color: "#000000"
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
  labelSelect: [
    {
      checked: true
    },
    {
      checked: true
    },
    {
      checked: true
    }
  ]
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
  right: 20
};
const nameObj = {
  venn: "venn_data",
  flower: "flower_data",
  difference: "barSample"
};
const long_chapter = "5_diffExp/5.6_venn";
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
class GroupDiff extends Component {
  constructor(props) {
    super(props);
    this.state = {
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      downloadOptions: [],
      columns_backend: [],
      originalData: [],
      downloadOptions: [],
      reSet: false,
      plot_mode: "flower",
      center_txt: "",

      chartSet: {
        ...JSON.parse(JSON.stringify(chartSet))
      },
      xAxisSet: {
        ...xAxisSet
      },
      yAxisSet: {
        ...yAxisSet
      },
      classSet: {
        ...classSet
      },
      themeSet: {
        ...themeSet
      },
      labelSet: {
        ...JSON.parse(JSON.stringify(labelSet))
      },

      record_list: [],
      record: "",
      alternativeValue: "",
      alternativeArr: [],
      compare_detail: [],
      compare_detail_arr: [],
      sigMethod: "",
      sigLevel: "",
      FC: "",

      selectArr: [],
      colors: [...valueRgbArr.first_color],
      labelColors: [...valueRgbArr.first_color],
      venn_data: [],
      flower_data: [],
      barSample: [],
      barCircle: [],
      exportArr: [...JSON.parse(JSON.stringify(flowerExport))],

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: [],
      isFold: false,
      runBool: false,
      vennValue: "",
      checkedAll: true,
      indeterminate: false,
      renameVisible: false,
      renameArr: []
    };
    this.project_id =
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id;
  }

  componentDidMount() {
    let { state } = this.props.location;
    this.container = document.getElementById("flower-venn-difference");
    $(window).bind("resize", this.resizeFn);
    if (state && state.state !== "failed") {
      this.vennRecord(
        {
          project_id: this.project_id,
          record: state.record || state.name
        },
        "origin"
      );
      this.setState({
        activeKey: "2",
        recordValue: state.record || state.name
      });
      history.push(location.pathname);
    } else {
      this.vennRecord(
        {
          project_id: this.project_id
        },
        "origin"
      );
    }

    this.statsRlist();

    this.groupDiffPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      let requestParams = {};
      let recordParams = "origin";
      let { state } = this.props.location;
      if (data.route !== location.pathname) return;
      if (
        data.operateType === "recordDelete" ||
        data.operateType === "setDelete"
      ) {
        if (state) {
          history.push(location.pathname);
        }
        return;
      } else if (data.operateType === "taskRoute") {
        requestParams =
          data.state === "successful"
            ? {
                record: data.name
              }
            : {};
        recordParams = data.state === "successful" ? data.name : "origin";
      }
      history.push(location.pathname);
      this.setState(preState => ({
        recordValue: recordParams,
        activeKey:
          data.operateType === "taskRoute" && data.state === "successful"
            ? "2"
            : preState.activeKey
      }));
      this.vennRecord(
        {
          ...requestParams,
          project_id: this.project_id
        },
        "origin"
      );
      this.statsRlist();
    });
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
    removeColPickMethod();
    PubSub.unsubscribe(this.groupDiffPubSub);
  }

  // 获取5.2分析记录数据
  statsRlist = () => {
    handleFetchPostJson(api.stats_rlist, {
      project_id: this.project_id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          let record_list = [];
          data.record_list.forEach((item, index) => {
            record_list.push({
              ...item,
              name: item.record,
              value: item.record
            });
          });
          this.setState({
            record_list
            // FC: record_list.length && record_list[0].FC,
            // record: record_list.length && record_list[0].record,
            // sigLevel: record_list.length && record_list[0].sigLevel,
            // sigMethod: record_list.length && record_list[0].sigMethod,
            // compare_name: record_list.length && record_list[0].compare_name,
            // compare_detail: record_list.length && record_list[0].compare_detail
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };
  // 运行
  vennRun = () => {
    const {
      compare_name,
      record,
      compare_detail,
      compare_detail_arr,
      sigMethod,
      sigLevel,
      FC,
      record_list
    } = this.state;
    if (!record_list.length) {
      message.warning("分析设置出错！");
      return;
    }
    let arr = [];
    let unselected_compare = [];
    compare_detail_arr.forEach((item, index) => {
      if (!item.checked) unselected_compare.push(item.value);
      if (item.checked) arr.push(item.value);
    });

    if (arr.length < 2) {
      message.warning("必须有两个比较方案！");
      return;
    }

    this.setState({
      runBool: true
    });
    let params =
      record === "origin"
        ? {}
        : {
            base_record: record
          };

    handleFetchPostJson(api.trans_venn, {
      ...params,
      project_id: this.project_id,
      compare_name,
      compare_detail,
      unselected_compare,
      sigMethod,
      sigLevel,
      FC
    })
      .then(({ data }) => {
        this.setState({
          runBool: false
        });
        if (data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "transcriptome"
          });
          if (data.table && data.table.messages) {
            message.error(data.table.messages);
            return;
          }
          if (data.is_async) {
            message.success(
              <span
                style={{
                  display: "inline-block",
                  textAlign: "left",
                  verticalAlign: "top"
                }}
              >
                分析任务已提交，请稍后选择刷新！ <br />
                <span style={{ marginLeft: -25 }}>
                  记录号为：{data.rnumber}
                </span>
              </span>
            );
          } else {
            message.success(data.rnumber);
            this.vennRecord({
              project_id: this.project_id,
              record: data.rnumber
            });
          }
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        this.setState({
          runBool: false
        });
      });
  };
  // 获取数据
  vennRecord = (params, type) => {
    let { checkedAll, indeterminate } = this.state;
    let stateObj =
      type === "origin"
        ? {
            classSet: {
              ...classSet
            }
          }
        : {
            chartSet: {
              ...JSON.parse(JSON.stringify(chartSet))
            },
            themeSet: {
              ...themeSet
            },
            xAxisSet: {
              ...xAxisSet
            },
            yAxisSet: {
              ...yAxisSet
            },
            classSet: {
              ...classSet
            },
            labelSet: {
              ...JSON.parse(JSON.stringify(labelSet))
            }
          };

    handleFetchPostJson(api.venn_record, {
      ...params
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          if (data.table && data.table.messages) {
            message.error(data.table.messages);
            return;
          }
          let winWidth = window.screen.width;
          let centerWidth = winWidth - 790;
          let difGeneTable = dataReorganization(
            data.res.diff_file.show_data || []
          );
          let downloadOptions = [
            {
              down_txt: "下载差异基因统计表文件",
              down_format: "下载差异基因统计表文件",
              down_url: data.res.diff_file.down_link
            },
            {
              down_txt: "下载基因集列表文件",
              down_format: "下载基因集列表文件",
              down_url: data.res.data_file.down_link
            }
          ];
          let barCircle = [];
          data.res.json_data.barCircle.forEach((item, index) => {
            barCircle.push({
              value: item.value,
              circle: []
            });
            item.circle.forEach((val, i) => {
              barCircle[index].circle[i] = {
                childrenIndex: i,
                index,
                subValue: val
              };
            });
          });
          let selectArr = [];
          data.res.json_data.venn_data.forEach((item, index) => {
            selectArr.push(item.name);
          });
          stateObj.classSet.sample = selectArr[0];
          stateObj.classSet.sampleBg = selectArr[0];

          let compare_detail_arr = [];
          data.compare_detail.forEach((item, index) => {
            compare_detail_arr.push({
              name: item,
              value: item,
              checked:
                data.unselected_compare && data.unselected_compare.length
                  ? data.unselected_compare.indexOf(item) === -1
                    ? true
                    : false
                  : true
            });
          });

          if (!data.unselected_compare || !data.unselected_compare.length) {
            checkedAll = true;
            indeterminate = false;
          } else {
            checkedAll = false;
            indeterminate = true;
          }

          this.setState(
            {
              ...stateObj,
              selectArr,
              barCircle,
              downloadOptions,
              compare_detail_arr,
              checkedAll,
              indeterminate,
              colors: [...valueRgbArr.first_color],
              labelColors: [...valueRgbArr.first_color],
              center_txt: data.res.json_data.flower_center,
              barSample: data.res.json_data.barSample,
              venn_data: data.res.json_data.venn_data,
              flower_data: data.res.json_data.flower_data,
              columns: difGeneTable.columns,
              originalData: difGeneTable.data,
              dataSource: difGeneTable.data,
              columns_backend: difGeneTable.columns,
              plainOptions: difGeneTable.plainOptions,
              width:
                this.container.clientWidth > centerWidth
                  ? centerWidth
                  : this.container.clientWidth,
              height: this.container.clientHeight - 20,
              FC: data.FC,
              record: data.base_record || "origin",
              sigLevel: data.sigLevel,
              sigMethod: data.sigMethod,
              compare_name: data.compare_name,
              compare_detail: data.compare_detail
            },
            () => {
              if (
                data.res.json_data.flower_data.length &&
                this.state.plot_mode === "flower"
              ) {
                if (d3.select("#svg").empty()) {
                  this.drawFlower();
                } else {
                  this.flowerUpdate();
                }
                this.renameFn(data.res.json_data.flower_data);
              } else if (
                data.res.json_data.venn_data.length &&
                this.state.plot_mode === "venn"
              ) {
                this.vennFn();
                this.renameFn(data.res.json_data.venn_data);
              } else if (
                data.res.json_data.barCircle.length &&
                this.state.plot_mode === "difference"
              ) {
                if (d3.select("#svg-express").empty()) {
                  this.originDraw();
                } else {
                  this.updateDraw();
                }
                this.renameFn(data.res.json_data.barSample);
              } else if (
                !data.res.json_data.venn_data.length &&
                this.state.plot_mode === "venn"
              ) {
                this.setState(
                  {
                    plot_mode: "flower",
                    exportArr: flowerExport
                  },
                  () => {
                    this.renameFn(data.res.json_data.flower_data);
                  }
                );
                if (d3.select("#svg").empty()) {
                  this.drawFlower();
                } else {
                  this.flowerUpdate();
                }
              }
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  renameFn = arr => {
    let { plot_mode } = this.state;
    let renameArr = [];
    arr.forEach((item, index) => {
      renameArr.push(plot_mode === "flower" ? item.sample : item.name);
    });
    this.setState({
      renameArr
    });
  };
  //绘图venn
  vennFn = () => {
    const { chartSet, classSet, themeSet, colors, labelColors, venn_data } =
      this.state;
    if (!venn_data.length) return;
    var _this = this;
    $("#venn-container").jvenn({
      displayMode: chartSet.displayMode,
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
    let { width, height, chartSet, labelSet, flower_data, center_txt } =
      this.state;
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
      .attr("fill", chartSet.flowerColor)
      .attr("fill-opacity", chartSet.opacity)
      .attr("stroke", chartSet.flowerColor)
      .attr(
        "visibility",
        labelSet.labelSelect[2].checked ? "visible" : "hidden"
      )
      .attr("stroke-opacity", 0.8);

    d3.select(".circle")
      .append("text")
      .text(center_txt)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("font-size", labelSet.center_size)
      .attr("font-family", labelSet.center_family)
      .attr("fill", labelSet.center_color)
      .attr(
        "visibility",
        labelSet.labelSelect[2].checked ? "visible" : "hidden"
      )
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
      chartSet,
      themeSet,
      labelSet,
      flower_data,
      center_txt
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
        return flowerColors[
          chartSet.color_name1
        ][index % flowerColors[chartSet.color_name1].length];
      })
      .attr("fill-opacity", 0.5)
      .attr("stroke", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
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
      .attr(
        "visibility",
        labelSet.labelSelect[1].checked ? "visible" : "hidden"
      )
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
      .attr(
        "visibility",
        labelSet.labelSelect[0].checked ? "visible" : "hidden"
      )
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
      .attr(
        "visibility",
        labelSet.labelSelect[1].checked ? "visible" : "hidden"
      )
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
      .attr(
        "visibility",
        labelSet.labelSelect[0].checked ? "visible" : "hidden"
      )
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
      .attr(
        "visibility",
        labelSet.labelSelect[2].checked ? "visible" : "hidden"
      )
      .attr("stroke-opacity", 0.8);

    d3.select(".circle text")
      .text(center_txt)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("font-size", labelSet.center_size)
      .attr("font-family", labelSet.center_family)
      .attr("fill", labelSet.center_color)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr(
        "visibility",
        labelSet.labelSelect[2].checked ? "visible" : "hidden"
      )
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

  // 初始化upset绘图
  // originDraw = () => {
  //   let svg = d3
  //     .select("#difference-container")
  //     .append("svg")
  //     .attr("width", "100%")
  //     .attr("height", "100%")
  //     .attr("class", "svg-express")
  //     .attr("id", "svg-express");

  //   // 主标题
  //   let themeTitle = svg
  //     .append("g")
  //     .append("text")
  //     .attr("class", "theme");

  //   // Y轴标题
  //   let yTitle = svg
  //     .append("g")
  //     .append("text")
  //     .attr("class", "y-title");

  //   // X轴标题
  //   let xTitle = svg
  //     .append("g")
  //     .append("text")
  //     .attr("class", "x-title");

  //   // 上部柱状图
  //   let barRectBox = svg.append("g").attr("class", "bar-rect-box");
  //   // 底部左侧条形图
  //   let vRectBox = svg.append("g").attr("class", "v-g");
  //   // 底部间隔条形图
  //   let bottomRect = svg.append("g").attr("class", "bottom-rect");
  //   // 灰色圆圈
  //   let circleBox = svg.append("g").attr("class", "circle-box");
  //   // 连线
  //   let line = svg.append("g").attr("class", "line-box");
  //   // 高亮圆圈
  //   let circleLightBox = svg.append("g").attr("class", "circle-highlight-box");
  //   // 样品名
  //   let sample = svg
  //     .append("g")
  //     .attr("class", "sample-box")
  //     .attr("opacity", 0);
  //   // 上部柱状图X轴
  //   let xAxisCall = svg.append("g").attr("class", "bar-xaxis");
  //   // 上部柱状图Y轴
  //   let yAxisCall = svg.append("g").attr("class", "bar-yaxis");
  //   // 底部左侧条形图X轴
  //   let vxAxisCall = svg.append("g").attr("class", "v-xaxis");

  //   this.updateDraw();
  // };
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
    // 底部左侧条形图
    let vRectBox = svg.append("g").attr("class", "v-g");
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
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet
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

    let lMinX = d3.min(barSample, d => d.value);
    let lMaxX = d3.max(barSample, d => d.value);
    let lMedian = d3.median([0, lMaxX], d => d);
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

    let topMinY = d3.min(barCircle, d => d.value);
    let topMaxY = d3.max(barCircle, d => d.value);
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
  sampleFn = () => {
    const { barSample, yAxisSet } = this.state;
    let sampleUpdate = d3
      .select(".sample-box")
      .selectAll("text")
      .data(barSample)
      .text(d => d.name)
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
          ((this.bottomHeight - bottomHeightDis) / barSample.length / 2)
        );
      })
      .attr("dy", (this.bottomHeight - bottomHeightDis) / barSample.length / 2)
      .attr("font-size", yAxisSet.y_title_size)
      .attr("font-family", yAxisSet.y_title_font)
      .attr("fill", yAxisSet.y_title_color)
      .attr("dominant-baseline", "central");

    let sampleEnter = sampleUpdate.enter();
    let sampleExit = sampleUpdate.exit();
    sampleEnter
      .append("text")
      .attr("class", "text")
      .text(d => d.name)
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
          ((this.bottomHeight - bottomHeightDis) / barSample.length / 2)
        );
      })
      .attr("dy", (this.bottomHeight - bottomHeightDis) / barSample.length / 2)
      .attr("font-size", yAxisSet.y_title_size)
      .attr("font-family", yAxisSet.y_title_font)
      .attr("fill", yAxisSet.y_title_color)
      .attr("dominant-baseline", "central");
    sampleExit.remove();

    this.sampleWidth = d3.select(".sample-box").node().getBBox().width;
  };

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
      .attr("height", d => {
        return this.topHeight - this.yScale(d.value);
      })
      .attr("fill", chartSet.chartBg)
      .attr("y", d => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      });

    barRectUpdate
      .select(".bar-text")
      .text(d => d.value)
      .attr("x", this.rightWidth / (barCircle.length * 2) / 2)
      .attr("y", d => {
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
      .attr("height", d => {
        return this.topHeight - this.yScale(d.value);
      })
      .attr("fill", chartSet.chartBg)
      .attr("y", d => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      });
    barRectEnterEnd
      .append("text")
      .attr("class", (d, i) => {
        return `bar-text bar-text${i}`;
      })
      .text(d => d.value)
      .attr("x", this.rightWidth / (barCircle.length * 2) / 2)
      .attr("y", d => {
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
      .attr("width", d => {
        return (
          this.leftWidth - topWidthDis - bottomWidthDis - this.vxScale(d.value)
        );
      })
      .attr("height", d => {
        return (this.bottomHeight - bottomHeightDis) / barSample.length / 2;
      })
      .attr("fill", chartSet.chartBg)
      .attr("x", d => {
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
      .attr("width", d => {
        return (
          this.leftWidth - topWidthDis - bottomWidthDis - this.vxScale(d.value)
        );
      })
      .attr("height", d => {
        return (this.bottomHeight - bottomHeightDis) / barSample.length / 2;
      })
      .attr("fill", chartSet.chartBg)
      .attr("x", d => {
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
      .attr("cx", d => {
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
      .attr("cx", d => {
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
      .data(d => d.circle.filter((item, index) => Number(item.subValue) === 0))
      .enter()
      .append("circle")
      .attr("class", "circle")
      .attr("fill", "rgba(204, 204, 204, 0.5)")
      .attr("r", this.r)
      .attr("cx", d => {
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
      .data(d => {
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
                  ((this.bottomHeight - bottomHeightDis) / barSample.length)
              },
              a2: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length)
              }
            }
          ];
        } else if (arr.length >= 2) {
          for (let i = 0; i < arr.length - 1; i++) {
            arrAxis.push({
              a1: {},
              a2: {}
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
                this.dif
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
                this.dif
            };
          }
        }
        return arrAxis;
      })
      .attr("class", d => `line line-top${d.a1.index}`)
      .attr("stroke", chartSet.dotBg)
      .attr("x1", d => d.a1.x)
      .attr("y1", d => d.a1.y)
      .attr("x2", d => d.a2.x)
      .attr("y2", d => d.a2.y);

    let lineChildEnter = lineChild.enter();
    let lineChildExit = lineChild.exit();
    lineChildEnter
      .append("line")
      .attr("class", d => `line line-top${d.a1.index}`)
      .attr("stroke", chartSet.dotBg)
      .attr("x1", d => d.a1.x)
      .attr("y1", d => d.a1.y)
      .attr("x2", d => d.a2.x)
      .attr("y2", d => d.a2.y);

    lineChildExit.remove();
    let lineEnter = lineUpdate.enter();
    let lineExit = lineUpdate.exit();
    lineEnter
      .append("g")
      .attr("class", "line-column")
      .selectAll("line")
      .data(d => {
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
                  ((this.bottomHeight - bottomHeightDis) / barSample.length)
              },
              a2: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length)
              }
            }
          ];
        } else if (arr.length >= 2) {
          for (let i = 0; i < arr.length - 1; i++) {
            arrAxis.push({
              a1: {},
              a2: {}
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
                this.dif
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
                this.dif
            };
          }
        }
        return arrAxis;
      })
      .enter()
      .append("line")
      .attr("class", d => `line line-top${d.a1.index}`)
      .attr("stroke", chartSet.dotBg)
      .attr("x1", d => d.a1.x)
      .attr("y1", d => d.a1.y)
      .attr("x2", d => d.a2.x)
      .attr("y2", d => d.a2.y);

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
        d => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", chartSet.dotBg)
      .attr("r", this.r)
      .attr("cx", d => {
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
        d => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", chartSet.dotBg)
      .attr("r", this.r)
      .attr("cx", d => {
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

    circleExit.remove();
    let circleBoxEnter = circleBoxUpdate.enter();
    let circleBoxExit = circleBoxUpdate.exit();
    circleBoxEnter
      .append("g")
      .attr("class", "circle-column")
      .selectAll("circle")
      .data(d => d.circle.filter((item, index) => Number(item.subValue) === 1))
      .enter()
      .append("circle")
      .attr(
        "class",
        (d, i) => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", chartSet.dotBg)
      .attr("r", this.r)
      .attr("cx", d => {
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
      height: this.container.clientHeight - 20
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

  differenceChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  checkboxChange = (checked, index) => {
    let { checkedAll, indeterminate, compare_detail_arr } = this.state;
    compare_detail_arr[index].checked = checked;
    let arr = compare_detail_arr.filter((item, i) => item.checked === true);
    if (!arr.length) {
      checkedAll = false;
      indeterminate = false;
    } else if (arr.length !== compare_detail_arr.length) {
      checkedAll = false;
      indeterminate = true;
    } else {
      checkedAll = true;
      indeterminate = false;
    }
    this.setState({
      checkedAll,
      indeterminate,
      compare_detail_arr
    });
  };

  checkboxAllChange = e => {
    let { compare_detail_arr } = this.state;
    compare_detail_arr.forEach((item, index) => {
      compare_detail_arr[index].checked = e.target.checked;
    });
    this.setState({
      indeterminate: false,
      checkedAll: e.target.checked
    });
  };

  selectChartChange = (value, obj_name, name) => {
    let {
      chartSet,
      classSet,
      labelSet,
      colors,
      selectArr,
      labelColors,
      venn_data,
      flower_data,
      plot_mode
    } = this.state;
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
        if (flower_data.length && plot_mode === "flower") {
          this.flowerUpdate();
        } else if (venn_data.length && plot_mode === "venn") {
          this.vennFn();
        }
      }
    );
  };

  transparencyChange = value => {
    let { chartSet, flower_data } = this.state;
    chartSet.opacity = value;
    this.setState(
      {
        chartSet
      },
      () => {
        if (flower_data.length) this.flowerUpdate();
      }
    );
  };

  selectClick = index => {
    let { chartSet, venn_data } = this.state;
    if (!venn_data.length) return;
    chartSet.selected.forEach((item, i) => {
      chartSet.selected[i] = false;
    });
    chartSet.selected[index] = true;
    chartSet.displayMode = index ? "edwards" : "classic";
    this.setState(
      {
        chartSet
      },
      () => {
        if (venn_data.length) this.vennFn();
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
      plot_mode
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
        yAxisSet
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

  inputChartChange = (value, obj_name, name) => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      venn_data,
      flower_data,
      barCircle,
      plot_mode
    } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else if (obj_name === "yAxisSet") {
      yAxisSet[name] = value;
    }
    this.setState(
      {
        themeSet,
        xAxisSet,
        yAxisSet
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

  lableChange = (value, index) => {
    let { labelSet, flower_data } = this.state;
    labelSet.labelSelect[index].checked = value;
    this.setState(
      {
        labelSet
      },
      () => {
        if (flower_data.length) this.flowerUpdate();
      }
    );
  };

  // 图表样式
  checkboxChartChange = (value, index) => {
    const { chartSet, barCircle } = this.state;
    chartSet[chartStyle[index]] = value;
    chartSet.checkedArr[index].checked = value;
    this.setState({
      chartSet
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
    const obj = this.state;
    const {
      // chartSet,
      // classSet,
      // themeSet,
      // labelSet,
      // numberSet,
      selectArr,
      colors,
      labelColors,
      venn_data,
      flower_data,
      barCircle,
      plot_mode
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
        } else if (obj_name === "labelSet") {
          this.state.labelSet[name] = `#${hex}`;
        } else if (obj_name === "xAxisSet") {
          this.state.xAxisSet[name] = `#${hex}`;
        } else if (obj_name === "yAxisSet") {
          this.state.yAxisSet[name] = `#${hex}`;
        }
        this.setState(
          {
            chartSet: this.state.chartSet,
            themeSet: this.state.themeSet,
            classSet: this.state.classSet,
            xAxisSet: this.state.xAxisSet,
            yAxisSet: this.state.yAxisSet,
            labelSet: this.state.labelSet,
            numberSet: this.state.numberSet,
            colors,
            labelColors
          },
          () => {
            if (this.state.plot_mode === "venn" && venn_data.length) {
              this.vennFn();
            } else if (
              this.state.plot_mode === "flower" &&
              flower_data.length
            ) {
              this.flowerUpdate();
            } else if (barCircle.length) {
              this.updateDraw();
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
        this.bindColpickMethods(
          "#color-button-chartSet-type",
          "chartSet",
          "chartBg"
        );
        this.bindColpickMethods(
          "#color-button-chartSet-dot",
          "chartSet",
          "dotBg"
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
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-xAxisSet-title",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#color-button-xAxisSet-text",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-yAxisSet-title",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#color-button-yAxisSet-text",
          "yAxisSet",
          "y_text_color"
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
  recordSelect = (value, type) => {
    let params = {
      project_id: this.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    if (type) {
      PubSub.publish("intelligentRecord", {
        type: "intelligentRecordDel",
        record: this.state.recordValue
      });
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.vennRecord(params, "origin");
  };

  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const {
      width,
      height,
      barCircle,
      venn_data,
      flower_data,
      chartSet,
      plot_mode
    } = this.state;
    if (
      (plot_mode === "venn" && !venn_data.length) ||
      (plot_mode === "flower" && !flower_data.length) ||
      (plot_mode === "difference" && !barCircle.length)
    ) {
      message.error("暂无数据！");
      return;
    }
    if (plot_mode === "venn") {
      if (type === "png") {
        $("#venn-container-format-png").click();
      } else {
        $("#venn-container-format-svg").click();
      }
    } else {
      let svg = document.querySelector(
        `#${plot_mode === "flower" ? "svg" : "svg-express"}`
      );
      let xml = new XMLSerializer().serializeToString(svg);
      handleFetchPostJson("transformer/svg", {
        source: xml,
        prefix: plot_mode === "flower" ? "花瓣图" : "upset",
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

  resizeChange = () => {
    const { chartSet, flower_data, venn_data, barCircle, plot_mode } =
      this.state;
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
        if (plot_mode === "flower" && flower_data.length) {
          this.flowerUpdate();
        } else if (plot_mode === "venn" && venn_data.length) {
          this.vennFn();
        } else if (barCircle.length) {
          this.updateDraw();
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

  // 图形切换
  menuChart = () => {
    const { barSample, venn_data, flower_data, plot_mode } = this.state;
    return (
      <Menu>
        {chartList.map((item, index) => (
          <Menu.Item
            key={item.value}
            disabled={item.name === "venn" && !venn_data.length ? true : false}
          >
            <div
              style={{
                textAlign: "center",
                color: plot_mode === item.name ? "#1d6af2" : "inherit"
              }}
              onClick={e => {
                this.setState(
                  {
                    plot_mode: item.name,
                    chartSet: {
                      ...JSON.parse(JSON.stringify(chartSet))
                    },
                    xAxisSet: {
                      ...xAxisSet
                    },
                    yAxisSet: {
                      ...yAxisSet
                    },
                    classSet: {
                      ...classSet,
                      sample: this.state.classSet.sample,
                      sampleBg: this.state.classSet.sampleBg
                    },
                    themeSet: {
                      ...themeSet
                    },
                    labelSet: {
                      ...JSON.parse(JSON.stringify(labelSet))
                    },
                    exportArr: item.name === "venn" ? vennExport : flowerExport
                  },
                  () => {
                    if (item.name === "venn" && venn_data.length) {
                      this.vennFn();
                      this.renameFn(venn_data);
                    } else if (item.name === "flower" && flower_data.length) {
                      if (d3.select("#svg").empty()) {
                        this.drawFlower();
                      } else {
                        this.flowerUpdate();
                      }
                      this.renameFn(flower_data);
                    } else if (item.name === "difference" && barSample.length) {
                      if (d3.select("#svg-express").empty()) {
                        this.originDraw();
                      } else {
                        this.updateDraw();
                      }
                      this.renameFn(barSample);
                    }
                  }
                );
              }}
            >
              {item.value}
            </div>
          </Menu.Item>
        ))}
      </Menu>
    );
  };

  storageButton = () => {
    let w;
    let h;
    let svg;
    let sourceObj = {};
    const { recordValue, width, height, plot_mode } = this.state;
    if (plot_mode === "venn") {
      let html = document.querySelector("#venn-container");
      svg = document.querySelector("#venn-container-canvasEllipse>svg");
      sourceObj = {
        legend: new XMLSerializer().serializeToString(html)
      };
      w = html.offsetWidth;
      h = html.offsetHeight;
    } else {
      w = width;
      h = height;
      svg = document.querySelector(
        `#${plot_mode === "flower" ? "svg" : "svg-express"}`
      );
    }
    if (svg == null) {
      message.info("存入报告失败");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    sourceObj.source = xml;
    const params = {
      project_info: {
        project_id: this.project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: {
        ...sourceObj,
        // source: xml,
        prefix: plot_mode,
        size: [w, h]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  showRename = obj => {
    let { plot_mode } = this.state;
    let arr = this.state[nameObj[plot_mode]];
    if (obj.renameArr && obj.renameArr.length) {
      obj.renameArr.forEach((item, index) => {
        arr[index][plot_mode === "flower" ? "sample" : "name"] =
          obj.renameArr[index];
      });
    }
    this.setState(
      {
        ...obj,
        [nameObj[plot_mode]]: arr
      },
      () => {
        if (plot_mode === "flower" && obj.renameArr && obj.renameArr.length) {
          this.flowerUpdate();
        } else if (
          plot_mode === "venn" &&
          obj.renameArr &&
          obj.renameArr.length
        ) {
          this.vennFn();
        } else if (
          plot_mode === "difference" &&
          obj.renameArr &&
          obj.renameArr.length
        ) {
          this.updateDraw();
        }
      }
    );
  };

  renameDraw = () => {};

  render() {
    let {
      chartSet,
      themeSet,
      classSet,
      labelSet,
      xAxisSet,
      yAxisSet,
      activeKey,
      // differenceArr,
      record_list,
      record,
      compare_name,
      alternativeArr,
      compare_detail,
      sigMethod,
      sigLevel,
      FC,
      selectArr,
      newPlan,
      recordValue,
      isFold,
      exportArr,
      plainOptions,
      columns,
      dataSource,
      reSet,
      downloadOptions,
      plot_mode,
      runBool,
      vennValue,
      compare_detail_arr,
      indeterminate,
      checkedAll,
      renameVisible,
      renameArr
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达差异分析"
          secondTitle="差异基因韦恩图"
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
                    overflow: "auto",
                    width: "100%"
                  }}
                >
                  <div style={{ position: "relative", marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        refresh: true,
                        long_chapter: long_chapter,
                        chapter: "TRvenn",
                        newPlan: newPlan,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr,
                        renameArr,
                        rename: true,
                        renameVisible: renameVisible,
                        showHideRename: this.showRename
                      }}
                    />
                    <Dropdown
                      trigger={["click"]}
                      overlay={this.menuChart()}
                      placement="bottomCenter"
                      getPopupContainer={() => {
                        return document.getElementById("fvd");
                      }}
                    >
                      <div
                        id="fvd"
                        style={{
                          position: "absolute",
                          top: 0,
                          right: 105,
                          borderRadius: 2,
                          background: "rgb(240, 240, 240)",
                          display: "flex",
                          alignItems: "center",
                          height: 32,
                          width: 100,
                          justifyContent: "center",
                          cursor: "pointer"
                        }}
                      >
                        <IconFont
                          icon="icon-image"
                          style={{ marginRight: "5px" }}
                        />
                        <span>
                          {plot_mode === "flower"
                            ? "花瓣图"
                            : plot_mode === "venn"
                            ? "venn图"
                            : "upset图"}
                        </span>
                        <Icon
                          type="down"
                          style={{ marginBottom: -3, fontSize: 12 }}
                        />
                      </div>
                    </Dropdown>
                  </div>
                  <div
                    id="flower-venn-difference"
                    style={{
                      position: "relative",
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
                        width: "100%",
                        height: "100%"
                      }}
                      className={plot_mode === "flower" ? "" : "hide"}
                    ></div>
                    <div
                      className={plot_mode === "venn" ? "" : "hide"}
                      style={{
                        marginTop: 60,
                        position: "absolute",
                        left: "50%",
                        top: "50%",
                        transform: "translate(-50%, -50%)"
                        // width: "100%",
                        // height: "inherit"
                      }}
                    >
                      {/* <div
                        style={{
                          position: "relative",
                          marginTop: 60,
                          left: "50%",
                          top: "50%",
                          transform: "translate(-50%, -50%)"
                        }}
                      > */}
                      <div id="venn-container"></div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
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
                      {/* </div> */}
                    </div>
                    <div
                      id="difference-container"
                      style={{
                        position: "absolute",
                        left: "50%",
                        top: "50%",
                        transform: "translate(-50%, -50%)",
                        width: "100%",
                        height: "100%"
                      }}
                      className={plot_mode === "difference" ? "" : "hide"}
                    ></div>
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
                <div className="project-overview left-process-overview asvOtu-project-overview">
                  <TableTitleComponent
                    title="差异基因表(部分)"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    columns={columns}
                    downloadOptions={downloadOptions}
                    dataSource={dataSource}
                    reSet={reSet}
                    // fileName={tableTitle}
                  />
                  <TableComponent columns={columns} dataSource={dataSource} />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={isFold}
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
                  <CollapseComponent
                    collapseData={groupDiffVeen_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectOwnComponent
                      labelName="差异结果"
                      selectArr={record_list}
                      selectValue={record}
                      selectChange={(value, option) => {
                        let compare_detail_arr = [];
                        record_list[option.props.index].compare_detail.forEach(
                          (item, index) => {
                            compare_detail_arr.push({
                              name: item,
                              value: item,
                              checked: true
                            });
                          }
                        );
                        this.setState({
                          checkedAll: true,
                          compare_detail_arr,
                          indeterminate: false,
                          FC: record_list[option.props.index].FC,
                          record: record_list[option.props.index].record,
                          sigLevel: record_list[option.props.index].sigLevel,
                          sigMethod: record_list[option.props.index].sigMethod,
                          compare_name:
                            record_list[option.props.index].compare_name,
                          compare_detail:
                            record_list[option.props.index].compare_detail
                        });
                        this.differenceChange(value, "record");
                      }}
                      selectStyle={{ width: 260, marginLeft: 40 }}
                    />
                  </div>
                  {/* <AlternativeScheme
                    labelName="比较方案"
                    disabled={true}
                    selectValue={compare_name}
                    selectArr={alternativeArr}
                    displayArr={compare_detail}
                    alternativeChange={value =>
                      this.differenceChange(value, "compare_name")
                    }
                    alternativeContainer={{
                      marginTop: 24,
                      marignBottom: 24,
                      marginLeft: 10
                    }}
                  /> */}
                  <CheckedAlternativeScheme
                    labelName="比较方案"
                    selectDisabled={true}
                    checkedAll={checkedAll}
                    selectValue={compare_name}
                    selectArr={alternativeArr}
                    indeterminate={indeterminate}
                    displayArr={compare_detail_arr}
                    checkboxChange={this.checkboxChange}
                    checkboxAllChange={this.checkboxAllChange}
                    alternativeChange={value =>
                      this.differenceChange(value, "compare_name")
                    }
                    alternativeContainer={{
                      marginTop: 24,
                      marignBottom: 24,
                      marginLeft: 10
                    }}
                  />
                  <div
                    style={{
                      marginTop: 20,
                      marginLeft: 10,
                      fontSize: 14,
                      fontFamily: "PingFang",
                      fontWeight: "bold",
                      lineHeight: "18px"
                    }}
                  >
                    显著性
                  </div>
                  {/* <div className="form-container">
                    <SelectOwnComponent
                      labelName="检验方法   "
                    />
                    <SelectOwnComponent
                      labelName="差异结果"
                    />
                  </div>     */}
                  {/* <MultiSelectComponent
                    labelName="显著性水平"
                    selectLeftValue={sigMethod}
                    selectLeftDisabled={true}
                    selectRightValue={sigLevel}
                    selectRightDisabled={true}
                    selectLeftArr={[]}
                    selectRightArr={[]}
                    selectStyle={{ marginLeft: 26 }}
                    selectContainer={{ marginTop: 24, marginLeft: 10 }}
                  /> */}
                  <InputAddonComponent
                    labelName="检验方法"
                    inputValue={sigMethod}
                    disabled={true}
                    inputStyle={{ marginLeft: 40 }}
                    inputAddonStyle={{ marginLeft: 10, marginTop: 24 }}
                  />
                  <InputAddonComponent
                    labelName="水平数值"
                    inputValue={sigLevel}
                    disabled={true}
                    inputStyle={{ marginLeft: 40 }}
                    inputAddonStyle={{ marginLeft: 10, marginTop: 24 }}
                  />
                  <InputAddonComponent
                    labelName="差异倍数"
                    inputValue={FC}
                    disabled={true}
                    inputStyle={{ marginLeft: 40 }}
                    inputAddonStyle={{ marginLeft: 10, marginTop: 24 }}
                  />
                </div>
                <div className="button-container">
                  <div className="form-content-button" onClick={this.vennRun}>
                    {runBool ? (
                      <span>
                        <Icon type="loading" style={{ marginRight: 5 }} />
                        运行中
                      </span>
                    ) : (
                      "运行"
                    )}
                  </div>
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
                          <div
                            className={`${
                              plot_mode === "difference" ? " hide" : ""
                            }`}
                          >
                            <SelectIconColumnComponent
                              colorsArr={
                                plot_mode === "flower" ? flowerArr : valueRgbArr
                              }
                              marginRight={130}
                              value={
                                plot_mode === "flower"
                                  ? chartSet.color_name1
                                  : chartSet.color_name2
                              }
                              labelName="图表颜色"
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  plot_mode === "flower"
                                    ? "color_name1"
                                    : "color_name2"
                                )
                              }
                            />
                          </div>
                          <div
                            className={`${
                              plot_mode === "flower" ? "" : " hide"
                            }`}
                          >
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
                              selectChartChange={value => {
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "flowerWidth"
                                );
                              }}
                            />

                            <ColpickComponent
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
                                transparencyStyle: {
                                  marginTop: 10,
                                  marginBottom: 11
                                }
                              }}
                            />
                          </div>
                          <div
                            className={`form-details${
                              plot_mode === "venn" ? "" : " hide"
                            }`}
                          >
                            <span
                              className="form-label"
                              style={{ verticalAlign: "super" }}
                            >
                              图表类型
                            </span>
                            <div className="form-element">
                              <SelectedIcon
                                selectClick={this.selectClick}
                                selected={chartSet.selected}
                                iconSelectedArr={chartSet.iconSelectedArr}
                              />
                            </div>
                          </div>
                          <div
                            className={`${
                              plot_mode === "difference" ? "" : " hide"
                            }`}
                          >
                            <ColpickComponent
                              label_name="图表颜色"
                              bg_color={chartSet.chartBg}
                              color_button="color-button-chartSet-type"
                            />
                            <ColpickComponent
                              label_name="点的颜色"
                              bg_color={chartSet.dotBg}
                              color_button="color-button-chartSet-dot"
                            />
                            <MultiCheckboxComponent
                              labelName="图表样式"
                              checkedArr={chartSet.checkedArr}
                              checkboxChartChange={this.checkboxChartChange}
                              checkedContainer={{ marginTop: 8 }}
                              checkedStyle={{ marginLeft: 34 }}
                              checkboxStyle={{
                                marginBottom: 8,
                                marginRight: 5
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="类别设置"
                      key="classSet"
                      style={customPanelStyle}
                      className={`${plot_mode === "venn" ? "" : " hide"}`}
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
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                      className={`${plot_mode === "difference" ? "" : " hide"}`}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          isValue={true}
                          inputValue={xAxisSet.x_title}
                          bg_color={xAxisSet.x_title_color}
                          color_button={"color-button-xAxisSet-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "xAxisSet", "x_title")
                          }
                          fontsizeValue={xAxisSet.x_title_size}
                          fontValue={xAxisSet.x_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "xAxisSet",
                              "title"
                            );
                          }}
                        />
                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={xAxisSet.x_text_color}
                          color_button={"color-button-xAxisSet-text"}
                          type="tag"
                          // isRotate={true}
                          rotateValue={xAxisSet.x_text_rotate}
                          fontsizeValue={xAxisSet.x_text_size}
                          fontValue={xAxisSet.x_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "xAxisSet",
                              "tag"
                            );
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                      className={`${plot_mode === "difference" ? "" : " hide"}`}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          isValue={true}
                          inputValue={yAxisSet.y_title}
                          bg_color={yAxisSet.y_title_color}
                          color_button={"color-button-yAxisSet-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "yAxisSet", "y_title")
                          }
                          fontsizeValue={yAxisSet.y_title_size}
                          fontValue={yAxisSet.y_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "yAxisSet",
                              "title"
                            );
                          }}
                        />

                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={yAxisSet.y_text_color}
                          color_button={"color-button-yAxisSet-text"}
                          type="tag"
                          rotateValue={yAxisSet.y_text_rotate}
                          fontsizeValue={yAxisSet.y_text_size}
                          fontValue={yAxisSet.y_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "yAxisSet",
                              "tag"
                            );
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="标签设置"
                      key="labelSet"
                      style={customPanelStyle}
                      className={`${plot_mode === "flower" ? "" : " hide"}`}
                    >
                      <div className="chart-adjustment-detail">
                        <LabelSwitchComponent
                          {...{
                            labelName: "显示类别设置",
                            checked: labelSet.labelSelect[0].checked,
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
                            bg_color={labelSet.class_color}
                            color_button="color-button-labelSet-class"
                          />
                        </div>
                        <LabelSwitchComponent
                          {...{
                            labelName: "显示数值设置",
                            checked: labelSet.labelSelect[1].checked,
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
                            bg_color={labelSet.number_color}
                            color_button="color-button-labelSet-number"
                          />
                        </div>
                        <LabelSwitchComponent
                          {...{
                            labelName: "显示中心设置",
                            checked: labelSet.labelSelect[2].checked,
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
export default GroupDiff;
