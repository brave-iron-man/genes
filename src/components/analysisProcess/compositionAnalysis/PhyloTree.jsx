import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Menu, Tooltip, Dropdown } from "antd";
import $ from "jquery";
import PubSub from "pubsub-js";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import store from "../../../redux/config/Store";
import { history } from "../../../App";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle, recordMsgSuccess } from "../../../utils/utils";
import Zmage from "react-zmage";
import {
  RadioAnalysisComponent,
  SelectAnalysisComponent,
  InputAddonComponent,
  RadioWordwrap,
  SelectComponent,
  CheckboxComponent,
  SelectColpickComponent,
  ColpickComponent,
  MultiSelectComponent,
  SelectIconColumnComponent,
  valueArr,
  SelectIconColumnStyle,
  IconFoldComponent,
  coloArr,
  heatMapcoloArr,
  SelectIconComponent
} from "../../common/analysisCommon/FormComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import { graPhlAn_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const reD = /^([1-9][0-9]*)*$/;
const reAll = /^([1-9]+[0-9]*)?$|^([1-9]+[0-9]*\.?[0-9]*)?$|^[0]\.?$|^([0]\.\d*)?$/;
const reSD = /^([1-9]+[0-9]*)?$|^([1-9]+[0-9]*(\.[0-9]+)?)?$|^([0]\.\d+)?$/;

const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  },
  {
    value: "下载 svg",
    type: "svg"
  }
];
const flatArr = [
  {
    name: "丰度信息表",
    type: "otuTable"
  },
  {
    name: "分类学信息表",
    type: "taxTable"
  }
];

const valueName = {
  first_color: "AAAS",
  second_color: "Lancet",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  seventh_color: "NPG"
};
const valueAbundName = {
  first_color: "BrBG",
  second_color: "PiYG",
  third_color: "RdBu",
  fourth_color: "bl2rd",
  fifth_color: "gnbu",
  sixth_color: "Gwr",
  seventh_color: "matlablike",
  eighth_color: "Bwr"
};
const nameValue = {
  AAAS: "first_color",
  Lancet: "second_color",
  NEJM: "third_color",
  JAMA: "fourth_color",
  report: "fifth_color",
  DEF: "sixth_color",
  NPG: "seventh_color",
  BrBG: "first_color",
  PiYG: "second_color",
  RdBu: "third_color",
  bl2rd: "fourth_color",
  gnbu: "fifth_color",
  Gwr: "sixth_color",
  matlablike: "seventh_color",
  Bwr: "eighth_color"
};
const chartSet = {
  fan: false,
  heatmap: "sample",
  heatmap_fil: "third_color",
  heatmap_col: "#ffffff",
  wilcox: true,
  enrich_col: "#0000ff",
  sig_col: "#ffc0cb",
  bar: "abund",
  bar_type: "phylum",
  bar_top: "10",
  bar_fil: "first_color",
  bar_fil_other: "#808080",
  tip_type: "genus",
  tip_top: "10",
  tip_fil: "second_color",
  tip_fil_other: "#000000",
  tip_size: "1",
  tip_label: true,
  tip_label_font: "sans",
  tip_label_size: "1",
  tip_label_color: "#000000",
  marker_level: "none",
  marker_name: "none",
  marker_fil: "#ff0000",
  marker_col: "#000000",
  marker_shape: "22",
  marker_size: "2",
  branch_col: "tip",
  branch_size: "1",
  offset: "0.03",
  taxa_italic: "italic"
};
const themeSet = {
  main_title: "Phylogenetic tree plot",
  main_title_font: "sans",
  main_title_size: "16",
  main_title_color: "#000000"
};
const xAxisSet = {
  x_text_font: "sans",
  x_text_size: "1",
  x_text_color: "#000000",
  x_text_angle: "90"
};
const legendSet = {
  heatmap_legend_title: "Abundance",
  bar_legend_title: "Taxa",
  tip_legend_title: "Tips taxa",
  legend_title_font: "sans",
  legend_title_size: "14",
  legend_title_color: "#000000",
  legend_text_font: "sans",
  legend_text_size: "12",
  legend_text_color: "#000000"
};
const levelArr = [
  "phylum",
  "class",
  "order",
  "family",
  "genus",
  "species",
  "none"
];
const markerLevel = value => {
  let index = levelArr.indexOf(value);
  if (value === "none") {
    return levelArr.slice(0, index);
  } else {
    index = index + 1;
    return levelArr.slice(0, index);
  }
};
const selected = [true, false];
const iconSelectedArr = [
  {
    icon: "icon-g_tiling",
    iconActive: "icon-tiling",
    name: "平铺图"
  },
  {
    icon: "icon-g_circular_graph",
    iconActive: "icon-circular_graph",
    name: "环形图"
  }
];
const long_chapter = "2_composition/2.4_phylogenetic_tree";
const chapter = "phylogenetic_tree";
class PhyloTree extends Component {
  constructor(props) {
    super(props);
    this.state = {
      reSet: false,
      tab: "otuTable",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      tableTitle: "丰度信息表",

      top: "50",
      tip_glom: "0",
      tax_glom: "genus",
      calculation: "sample",
      selected: [...selected],
      branch_select: "default",
      taxGlom: "genus",
      img_data: "",
      download: {},
      otu_url: "",
      tax_url: "",
      tre_url: "",
      heatArr: [
        {
          name: "是",
          value: true,
          disabled: false
        },
        {
          name: "否",
          value: false,
          disabled: false
        }
      ],
      markerNameArr: ["none"],
      runBool: false,
      updateBool: false,
      isFold: false,
      chartSet: {
        ...chartSet
      },
      xAxisSet: {
        ...xAxisSet
      },
      themeSet: {
        ...themeSet
      },
      legendSet: {
        ...legendSet
      },

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: [],
      delGroup: ""
    };

    this.project_id =
      store.getState().paramData.param_data &&
      store.getState().paramData.param_data.project_id;
  }

  componentDidMount() {
    console.log(this.props);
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
    this.phytreeRecord({
      ...requestParams,
      project_id: this.project_id
    });

    this.phylogeneticTreePubSub = PubSub.subscribe(
      "delRecordTask",
      (type, data) => {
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
          console.log(this.props);
          return;
        } else if (data.operateType === "taskDelete") {
          if (state && state.state === "successful") {
            history.push(state.route);
          }
          console.log(this.props);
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
        this.phytreeRecord({
          ...requestParams,
          project_id: this.project_id
        });
      }
      // }
    );
  }
  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.phylogeneticTreePubSub);
  }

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

  selectChange = (name, value) => {
    const { chartSet } = this.state;
    if (name === "tip_glom") {
      if (!reAll.test(value)) {
        return;
      }
    } else if (name === "top" || name === "bar_top") {
      if (!reD.test(value)) {
        return;
      }
    }
    if (name === "branch_select") {
      chartSet.branch_col = value === "own" ? "#000000" : "tip";
    }
    this.setState({
      [name]: value,
      chartSet
    });
  };

  // 物种名
  phytreeMarker = value => {
    let markerNameArr = [];
    let { recordValue } = this.state;
    let obj = recordValue === "origin" ? {} : { record: recordValue };
    handleFetchPostJson(processApi.phytree_marker, {
      project_id: this.project_id,
      marker_level: value,
      ...obj
    })
      .then(res => {
        if (res.data.code === 2000) {
          markerNameArr = [...res.data.marker_name, "none"];
          this.setState({
            markerNameArr
          });
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {
        message.error("获取物种名失败！");
      });
  };
  selectChartChange = (value, obj_name, name) => {
    let { chartSet, xAxisSet, legendSet, markerNameArr } = this.state;
    if (obj_name === "chartSet") {
      if (name === "bar_top" || name === "tip_top") {
        if (!reD.test(value)) {
          return;
        }
      } else if (
        name === "tip_size" ||
        name === "marker_size" ||
        name === "branch_size" ||
        name === "offset"
      ) {
        if (!reAll.test(value)) {
          return;
        }
      }
      if (name === "marker_level") {
        if (value === "none") {
          markerNameArr = ["none"];
        } else {
          this.phytreeMarker(value);
        }
        chartSet.marker_name = "none";
      }
      if (name === "bar_type") {
        if (value === "自定义") {
          chartSet.bar_type = "none";
          chartSet.bar_fil = "#000000";
        } else if (value === "abund") {
          chartSet.bar_fil = "first_color";
          legendSet.bar_legend_title = "Abundance";
        } else {
          chartSet.bar_fil = "first_color";
          legendSet.bar_legend_title = "Taxa";
        }
      }
      // if (name === "tip_fil" || name === "bar_fil") {
      //   if (name === "bar_fil") {
      //     chartSet[name] =
      //       chartSet.bar_type === "abund"
      //         ? valueAbundName[value]
      //         : valueName[value];
      //   } else {
      //     chartSet[name] = valueName[value];
      //   }
      // } else {
      // }
      if (name !== "bar_type") {
        chartSet[name] = value;
      }
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else if (obj_name === "legendSet") {
      legendSet[name] = value;
    }
    this.setState({
      xAxisSet,
      chartSet,
      legendSet,
      markerNameArr
    });
  };

  checkboxChartChange = (value, type, name) => {
    const { chartSet } = this.state;
    chartSet[name] = value;
    this.setState({
      chartSet
    });
  };

  selectClick = index => {
    let { chartSet, selected } = this.state;
    selected.forEach((item, i) => {
      selected[i] = false;
    });
    selected[index] = true;
    chartSet.fan = index ? true : false;
    this.setState({
      selected,
      chartSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const { chartSet, themeSet, xAxisSet, legendSet } = this.state;
    if (obj_name === "chartSet") {
      if (name === "tip_label_size") {
        if (value.length && !reAll.test(value)) {
          return;
        }
      }
      chartSet[name] = value;
    } else if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      if (name === "x_text_size") {
        if (value.length && !reAll.test(value)) {
          return;
        }
      }
      xAxisSet[name] = value;
    } else {
      legendSet[name] = value;
    }
    this.setState({
      chartSet,
      xAxisSet,
      themeSet,
      legendSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
      } else {
        themeSet["main_title_size"] = value;
      }
    } else if (obj_name === "xAxisSet") {
      if (type === "font") {
        xAxisSet["x_text_font"] = value;
      } else {
        xAxisSet["x_text_size"] = value;
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet["legend_title_font"] = value;
        } else {
          legendSet["legend_title_size"] = value;
        }
      } else {
        if (type === "font") {
          legendSet["legend_text_font"] = value;
        } else {
          legendSet["legend_text_size"] = value;
        }
      }
    }
    this.setState({
      themeSet,
      xAxisSet,
      legendSet
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { chartSet, themeSet, legendSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
        } else if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else {
          legendSet[name] = `#${hex}`;
        }
        this.setState({
          chartSet,
          xAxisSet,
          themeSet,
          legendSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
    if (
      key.includes("chartSet") ||
      key.includes("chartSet_tip") ||
      key.includes("chartSet_marker") ||
      key.includes("chartSet_heatmap") ||
      key.includes("chartSet_different") ||
      key.includes("chartSet_bar")
    ) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet-line",
          "chartSet",
          "heatmap_col"
        );
        this.bindColpickMethods(
          "#color-button-chartSet-group",
          "chartSet",
          "enrich_col"
        );
        this.bindColpickMethods(
          "#color-button-chartSet-mark",
          "chartSet",
          "sig_col"
        );
        this.bindColpickMethods(
          "#color-button-chartSet-barfil",
          "chartSet",
          "bar_fil"
        );
        this.bindColpickMethods(
          "#color-button-chartSet-bar",
          "chartSet",
          "bar_fil_other"
        );
        this.bindColpickMethods(
          "#color-button-chartSet-tip_other",
          "chartSet",
          "tip_fil_other"
        );
        this.bindColpickMethods(
          "#color-button-chartSet-tip_label",
          "chartSet",
          "tip_label_color"
        );
        this.bindColpickMethods(
          "#color-button-chartSet-marke_fill",
          "chartSet",
          "marker_fil"
        );
        this.bindColpickMethods(
          "#color-button-chartSet-marke_color",
          "chartSet",
          "marker_col"
        );
        this.bindColpickMethods(
          "#color-button-chartSet-branch",
          "chartSet",
          "branch_col"
        );
      });
    }
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-xAxis",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-legend-title",
          "legendSet",
          "legend_title_color"
        );
        this.bindColpickMethods(
          "#color-button-legend-text",
          "legendSet",
          "legend_text_color"
        );
      });
    }
  };

  submitClick = () => {
    let smap = [];
    let {
      treat,
      resultArr,
      top,
      tip_glom,
      tax_glom,
      taxGlom,
      calculation,
      chartSet,
      themeSet,
      xAxisSet,
      legendSet,
      runBool
    } = this.state;
    if (!resultArr.length || runBool) {
      return;
    } else if (!(tip_glom >= 0 && tip_glom <= 0.5 && tip_glom.length <= 5)) {
      message.error("请输入正确的进化距离！");
      return;
    } else if (!(top >= 10 && top <= 500)) {
      message.error("请输入正确的丰度大小！");
      return;
    } else if (!(chartSet.bar_top >= 5 && chartSet.bar_top <= 50)) {
      message.error("请输入正确的柱状图物种数目！");
      return;
    } else if (!(chartSet.tip_top >= 5 && chartSet.tip_top <= 50)) {
      message.error("请输入正确的分枝顶点物种数目！");
      return;
    } else if (
      !(
        chartSet.tip_size >= 0.1 &&
        chartSet.tip_size <= 5 &&
        chartSet.tip_size.length <= 3
      )
    ) {
      message.error("请输入正确的顶点大小！");
      return;
    } else if (
      !(
        chartSet.marker_size >= 0.5 &&
        chartSet.marker_size <= 5 &&
        chartSet.marker_size.length <= 3
      )
    ) {
      message.error("请输入正确的标记顶点下的顶点大小！");
      return;
    } else if (
      !(
        chartSet.branch_size >= 0.1 &&
        chartSet.branch_size <= 5 &&
        chartSet.branch_size.length <= 3
      )
    ) {
      message.error("请输入正确的进化枝宽度！");
      return;
    } else if (
      !(
        chartSet.offset >= 0 &&
        chartSet.offset <= 0.1 &&
        chartSet.offset.length <= 4
      )
    ) {
      message.error("请输入正确的模块间距！");
      return;
    }

    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      treat: treat,
      arr: resultArr,
      top,
      tip_glom,
      tax_glom,
      calculation
    };
    arr = arr.filter((item, index) => item.status === true);
    arr.forEach((item, index) => {
      item.list.forEach((val, i) => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (arr.length < 1) {
      message.warn("分组不能为空！");
      return;
    }
    this.setState({
      runBool: true
    });
    chartSet.tip_type = tax_glom;
    handleFetchPostJson(processApi.tree, {
      project_id: this.project_id
    })
      .then(res => {
        if (
          res &&
          res.data.code === 2000 &&
          res.data.table[0].url &&
          res.data.table[1].url
        ) {
          handleFetchPostJson(processApi.phy_tree, {
            project_id: this.project_id,
            treat: treat,
            chapter: chapter,
            smap: smap,
            jmap: jmap,
            top,
            tip_glom,
            tax_glom,
            calculation,
            plot_data: {
              ...chartSet,
              bar_type:
                chartSet.bar_type === "自定义" ? "abund" : chartSet.bar_type,
              bar_fil:
                chartSet.bar_type === "abund"
                  ? valueAbundName[chartSet.bar_fil]
                  : chartSet.bar_type !== "自定义"
                  ? valueName[chartSet.bar_fil]
                  : chartSet.bar_fil,
              heatmap_fil: valueAbundName[chartSet.heatmap_fil],
              tip_fil: valueName[chartSet.tip_fil],
              tip_label_size: chartSet.tip_label_size,
              ...themeSet,
              ...xAxisSet,
              x_text_size: xAxisSet.x_text_size,
              ...legendSet
            }
          })
            .then(res => {
              if (res && res.data && res.data.code === 2000) {
                PubSub.publish("delRecordAnalysis", {
                  analysisType: "diversity"
                });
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
                  message.success(`分析成功！记录号为：${res.data.rnumber}`);
                  this.setState({
                    recordValue: res.data.rnumber
                  });
                  this.phytreeRecord(
                    {
                      record: res.data.rnumber,
                      project_id: this.project_id
                    },
                    "run"
                  );
                }
              } else {
                message.error(res.data.message);
              }
              this.setState({
                chartSet,
                runBool: false,
                taxGlom: tax_glom
              });
            })
            .catch(err => {
              this.setState({
                chartSet,
                runBool: false,
                taxGlom: tax_glom
              });
              message.error("运行失败，请重新提交！");
            });
        } else if (
          res &&
          res.data.code === 2000 &&
          (!res.data.table[0].url || !res.data.table[1].url)
        ) {
          message.error("此项目本章节不能进行分析!");
          this.setState({
            runBool: false
          });
        } else if (res.data.code === 4009) {
          this.setState({
            runBool: false
          });
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
          this.setState({
            runBool: false
          });
        }
      })
      .catch(err => {
        this.setState({
          runBool: false
        });
        message.error("运行失败，请重新提交！");
      });
  };

  // 获取数据
  phytreeRecord = (params, type) => {
    let markerNameArr = ["none"];
    let obj = type
      ? {
          chartSet: this.state.chartSet
        }
      : {
          branch_select: "default",
          chartSet: { ...chartSet },
          themeSet: { ...themeSet },
          xAxisSet: {
            ...xAxisSet
          },
          legendSet: { ...legendSet }
        };
    handleFetchPostJson(processApi.phytree_record, params)
      .then(res => {
        if (res.data && res.data.code === 2000) {
          obj.chartSet.tip_type = type
            ? this.state.chartSet.tip_type
            : res.data.tax_glom;
          let download = {
            png: res.data.result.png_url,
            pdf: res.data.result.pdf_url,
            svg: res.data.result.svg_url
          };
          let otuData = res.data.result.otu.otu_data || [];
          let taxData = res.data.result.tax.tax_data || [];
          let otuTable = dataReorganization(otuData);
          let taxTable = dataReorganization(taxData);
          // this.state.chartSet.tip_type = res.data.tax_glom;
          this.setState(
            {
              ...obj,
              download,
              markerNameArr,
              selected: [...selected],
              reSet: true,
              top: res.data.top.toString(),
              otu_url: res.data.result.otu.otu_url,
              tax_url: res.data.result.tax.tax_url,
              tre_url: res.data.result.tre_url,
              tip_glom: res.data.tip_glpm.toString(),
              tax_glom: res.data.tax_glom,
              taxGlom: res.data.tax_glom,
              calculation: res.data.calculation,
              columns: otuTable.columns,
              originalData: otuTable.data,
              dataSource: otuTable.data,
              columns_backend: otuTable.columns,
              plainOptions: otuTable.plainOptions,
              otuTable: otuTable,
              taxTable: taxTable,
              img_data:
                res.data.result.img_data + `?key=${new Date().getTime()}`
            },
            () => {
              this.setState({
                reSet: false
              });
            }
          );
          if (type && type !== "reload" && type !== "run") {
            message.success("更新任务已提交，请稍后选择刷新！");
          }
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

  // 更新
  updateChart = () => {
    let {
      chartSet,
      themeSet,
      xAxisSet,
      legendSet,
      recordValue,
      updateBool
    } = this.state;
    if (updateBool) {
      return;
    } else if (!(chartSet.bar_top >= 5 && chartSet.bar_top <= 50)) {
      message.error("请输入正确的柱状图物种数目！");
      return;
    } else if (!(chartSet.tip_top >= 5 && chartSet.tip_top <= 50)) {
      message.error("请输入正确的分枝顶点物种数目！");
      return;
    } else if (
      !(
        chartSet.tip_size >= 0.1 &&
        chartSet.tip_size <= 5 &&
        chartSet.tip_size.length <= 3
      )
    ) {
      message.error("请输入正确的顶点大小！");
      return;
    } else if (
      !(
        chartSet.tip_label_size >= 0.1 &&
        chartSet.tip_label_size <= 2 &&
        chartSet.tip_label_size.length <= 3
      )
    ) {
      message.error("请输入正确的全局设置下的字号比例！");
      return;
    } else if (
      !(
        chartSet.marker_size >= 0.5 &&
        chartSet.marker_size <= 5 &&
        chartSet.marker_size.length <= 3
      )
    ) {
      message.error("请输入正确的标记顶点下的顶点大小！");
      return;
    } else if (
      !(
        xAxisSet.x_text_size >= 0.1 &&
        xAxisSet.x_text_size <= 2 &&
        xAxisSet.x_text_size.length <= 3
      )
    ) {
      message.error("请输入正确的X轴设置下的字号比例！");
      return;
    } else if (
      !(
        chartSet.branch_size >= 0.1 &&
        chartSet.branch_size <= 5 &&
        chartSet.branch_size.length <= 3
      )
    ) {
      message.error("请输入正确的进化枝宽度！");
      return;
    } else if (
      !(
        chartSet.offset >= 0 &&
        chartSet.offset <= 0.1 &&
        chartSet.offset.length <= 4
      )
    ) {
      message.error("请输入正确的模块间距！");
      return;
    }
    this.setState({
      updateBool: true
    });
    handleFetchPostJson(processApi.tree, {
      project_id: this.project_id
    })
      .then(res => {
        if (res.data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "diversity"
          });
        }
        if (
          res &&
          res.data.code === 2000 &&
          res.data.table[0].url &&
          res.data.table[1].url
        ) {
          handleFetchPostJson(processApi.phytree_plot, {
            project_id: this.project_id,
            record: recordValue === "origin" ? null : recordValue,
            plot_data: {
              ...chartSet,
              bar_type:
                chartSet.bar_type === "自定义" ? "abund" : chartSet.bar_type,
              bar_fil:
                chartSet.bar_type === "abund"
                  ? valueAbundName[chartSet.bar_fil]
                  : chartSet.bar_type !== "自定义"
                  ? valueName[chartSet.bar_fil]
                  : chartSet.bar_fil,
              heatmap_fil: valueAbundName[chartSet.heatmap_fil],
              tip_fil: valueName[chartSet.tip_fil],
              tip_label_size: chartSet.tip_label_size,
              ...themeSet,
              ...xAxisSet,
              x_text_size: xAxisSet.x_text_size,
              ...legendSet
            }
          })
            .then(res => {
              if (res.data.code === 2000) {
                this.phytreeRecord(
                  {
                    project_id: this.project_id,
                    record: recordValue === "origin" ? null : recordValue
                  },
                  "update"
                );
              } else {
                message.error(res.data.message);
              }
              this.setState({
                updateBool: false
              });
            })
            .catch(err => {
              this.setState({
                updateBool: false
              });
              message.error("更新失败，请重新提交！");
            });
        } else if (
          res.data.code === 2000 &&
          (!res.data.table[0].url || !res.data.table[1].url)
        ) {
          message.error("此项目本章节不能进行分析!");
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
        this.setState({
          updateBool: false
        });
      })
      .catch(err => {
        this.setState({
          updateBool: false
        });
        message.error("更新失败，请重新提交！");
      });
  };

  heatRadio = params => {
    let { heatArr } = this.state;
    let smap = [];
    let arr = [...JSON.parse(JSON.stringify(params))];
    arr = arr.filter((item, index) => item.status === true);
    arr.forEach((item, index) => {
      item.list.forEach((val, i) => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (arr.length >= 2 && smap.length >= 4) {
      heatArr[0].disabled = false;
    } else {
      heatArr[0].disabled = true;
    }
    this.setState({
      heatArr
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
    this.heatRadio(arr);
  };
  // 分析记录
  recordSelect = value => {
    // console.log(value);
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
    this.phytreeRecord(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const { download } = this.state;
    location.href = download[type];
  };
  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState({
          width: clientWidth * 1.0,
          height: clientHeight * 0.8
        });
      }
    }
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

  storageButton = () => {
    const { recordValue, img_data } = this.state;
    const params = {
      project_info: {
        project_id: this.project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: img_data,
      method: "add_img"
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
    this.phytreeRecord(params);
  };
  render() {
    const {
      reSet,
      recordValue,
      newPlan,
      activeKey,
      treat,
      resultArr,
      chartSet,
      themeSet,
      xAxisSet,
      legendSet,
      top,
      tip_glom,
      tax_glom,
      taxGlom,
      calculation,
      tableTitle,
      plainOptions,
      columns,
      dataSource,
      tab,
      selected,
      branch_select,
      img_data,
      heatArr,
      otu_url,
      tax_url,
      tre_url,
      markerNameArr,
      runBool,
      updateBool,
      delGroup
    } = this.state;
    const menu = (
      <Menu>
        {flatArr.map((item, index) => (
          <Menu.Item key={item.type}>
            <div
              style={{
                textAlign: "center",
                color: tab === item.type ? "#1d6af2" : "inherit"
              }}
              onClick={() => {
                this.setState(
                  {
                    reSet: true,
                    tab: item.type,
                    tableTitle: item.name,
                    columns: this.state[item.type].columns,
                    originalData: this.state[item.type].data,
                    dataSource: this.state[item.type].data,
                    columns_backend: this.state[item.type].columns,
                    plainOptions: this.state[item.type].plainOptions
                  },
                  () => {
                    this.setState({
                      reSet: false
                    });
                  }
                );
              }}
            >
              {item.name}
            </div>
          </Menu.Item>
        ))}
      </Menu>
    );
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种组成分析"
          secondTitle="进化树图"
          // detail={{ ...this.props.param_data.callbackParams }}
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs defaultActiveKey="firstTab">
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
                    // minHeight: "480px",
                    // overflow: "auto",
                    // display: "inline-table",
                    width: "100%",
                    height: "100%"
                  }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        delGroup,
                        refresh: true,
                        spinTime: 1000,
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr,
                        analysisType: "diversity",
                        reload: () => {
                          this.phytreeRecord(
                            {
                              project_id: this.project_id,
                              record:
                                recordValue === "origin" ? null : recordValue
                            },
                            "reload"
                          );
                        }
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center"
                    }}
                  >
                    <Zmage src={img_data} style={{ width: "80%" }} />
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
                  <Tooltip
                    title={
                      <span>
                        本表仅展示部分数据，
                        <br />
                        可点击下载全部数据
                      </span>
                    }
                    placement="top"
                    overlayStyle={{ whiteSpace: "nowrap" }}
                  >
                    <Dropdown
                      trigger={["click"]}
                      overlay={menu}
                      placement="bottomCenter"
                      getPopupContainer={() => {
                        return document.getElementById("asvOtu");
                      }}
                    >
                      <div id="asvOtu">
                        <IconFont
                          icon="icon-g_form"
                          style={{ marginRight: "5px" }}
                        />
                        <span>表格切换</span>
                        <Icon
                          type="down"
                          style={{ marginBottom: -3, fontSize: 12 }}
                        />
                      </div>
                    </Dropdown>
                  </Tooltip>
                  <TableTitleComponent
                    title={tableTitle}
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    // columns={columns}
                    // dataSource={dataSource}
                    downloadOptions={[
                      {
                        down_format: "xls",
                        down_url: tab === "otuTable" ? otu_url : tax_url
                      }
                    ]}
                    reSet={reSet}
                    fileName={tableTitle}
                  />
                  <TableComponent columns={columns} dataSource={dataSource} />

                  <div style={{ marginTop: -140 }}>
                    <a href={tre_url}>点击下载树文件</a>
                    <div style={{ marginTop: "20px" }}>
                      <p>
                        树文件以Newick格式保存(
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="https://en.wikipedia.org/wiki/Newick_format"
                        >
                          https://en.wikipedia.org/wiki/Newick_format
                        </a>
                        )
                      </p>
                      <div>
                        可使用如下等软件打开
                        <div style={{ marginLeft: "10px" }}>
                          <p>
                            MEGA (
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              href="http://www.megasoftware.net/"
                            >
                              http://www.megasoftware.net/
                            </a>
                            )
                          </p>
                          <p>
                            FigTree (
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              href="http://tree.bio.ed.ac.uk/software/figtree/"
                            >
                              http://tree.bio.ed.ac.uk/software/figtree/
                            </a>
                            )
                          </p>
                          <p>
                            TopiaryExplorer ({" "}
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              href="http://topiaryexplorer.sourceforge.net/"
                            >
                              http://topiaryexplorer.sourceforge.net/
                            </a>
                            )
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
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
                  <CollapseComponent collapseData={graPhlAn_data} />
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
                    <div>合并进化枝</div>
                    <div style={{ marginTop: 15 }}>
                      <SelectAnalysisComponent
                        value={tax_glom}
                        isValue={true}
                        selectOptionsArr={[
                          "phylum",
                          "class",
                          "order",
                          "family",
                          "genus",
                          "species",
                          "none"
                        ]}
                        labelName="分类水平"
                        selectChange={value =>
                          this.selectChange("tax_glom", value)
                        }
                        isValue={true}
                      />
                      <InputAddonComponent
                        {...{
                          value: tip_glom,
                          labelName: "进化距离",
                          placeholder: "取值范围：0.000-0.500",
                          onChange: e =>
                            this.selectChange("tip_glom", e.target.value),
                          labelNameStyle: {
                            color: "rgba(0, 0, 0, 0.4)"
                          },
                          inputStyle: {
                            width: 180,
                            marginLeft: 45
                          }
                        }}
                      />
                      <InputAddonComponent
                        {...{
                          value: top,
                          labelName: "丰度大小",
                          addonBefore: "TOP",
                          placeholder: "取值范围：10-500",
                          onChange: e =>
                            this.selectChange("top", e.target.value),
                          labelNameStyle: {
                            color: "rgba(0, 0, 0, 0.4)"
                          },
                          inputStyle: {
                            width: 180,
                            marginLeft: 45
                          },
                          inputAddonStyle: {
                            marginTop: 40
                          }
                        }}
                      />
                    </div>
                    <div>
                      <RadioWordwrap
                        {...{
                          value: calculation,
                          labelName: "数据处理",
                          radioArr: [
                            {
                              name: "组内样本求均值",
                              value: "sample"
                            },
                            {
                              name: "按组求总体平均值",
                              value: "group"
                            }
                          ],
                          radioStyle: {
                            marginTop: 15
                          },
                          labelNameStyle: {
                            marginRight: 44,
                            color: "rgba(0, 0, 0, 0.4)"
                          },
                          radioChange: e => this.selectChange("calculation", e),
                          radioGroupSubStyle: {
                            marginRight: 0
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
                <div className="button-container">
                  <div
                    className="form-content-button"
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
                          <SelectColpickComponent
                            {...{
                              labelName: "进化枝颜色",
                              selectValue: branch_select,
                              colorBgValue:
                                chartSet.branch_col === "tip"
                                  ? "#000000"
                                  : chartSet.branch_col,
                              colorType: "bg",
                              selectArr: [
                                {
                                  name: "与顶点一致",
                                  value: "default"
                                },
                                {
                                  name: "自定义",
                                  value: "own"
                                }
                              ],
                              colorId: "color-button-chartSet-branch",
                              selectChange: value =>
                                this.selectChange("branch_select", value),
                              colorDisabled:
                                chartSet.branch_col === "tip" ? true : false,
                              selectBoxStyle: {
                                marginLeft: 20
                              },
                              selectColpickStyle: {
                                marginTop: 5,
                                marginBottom: 25
                              }
                            }}
                          />
                          <InputAddonComponent
                            {...{
                              labelName: "进化枝宽度",
                              inputValue: chartSet.branch_size,
                              placeholder: "取值范围：0.1-5",
                              onChange: e =>
                                this.selectChartChange(
                                  e.target.value,
                                  "chartSet",
                                  "branch_size"
                                ),
                              labelNameStyle: {
                                marginRight: 24
                              },
                              inputStyle: {
                                marginLeft: -3
                              },
                              inputAddonStyle: {
                                marginTop: 24,
                                marginBottom: 24
                              }
                            }}
                          />
                          <InputAddonComponent
                            {...{
                              labelName: "模块间距",
                              inputValue: chartSet.offset,
                              placeholder: "取值范围：0-0.10",
                              onChange: e =>
                                this.selectChartChange(
                                  e.target.value,
                                  "chartSet",
                                  "offset"
                                ),
                              labelNameStyle: {
                                marginRight: 24
                              },
                              inputStyle: {
                                marginLeft: 11
                              },
                              inputAddonStyle: {
                                marginTop: 25
                              }
                            }}
                          />
                          <RadioWordwrap
                            {...{
                              value: chartSet.taxa_italic,
                              labelName: "物种名斜体",
                              radioArr: [
                                {
                                  name: "是",
                                  value: "italic"
                                },
                                {
                                  name: "否",
                                  value: "plain"
                                }
                              ],
                              radioStyle: {
                                marginTop: 24
                              },
                              labelNameStyle: {
                                fontWeight: 500,
                                color: "rgba(0, 0, 0, 0.6)",
                                marginRight: 21
                              },
                              radioChange: e =>
                                this.selectChartChange(
                                  e,
                                  "chartSet",
                                  "taxa_italic"
                                ),
                              radioGroupSubStyle: {
                                marginRight: 0
                              }
                            }}
                          />
                          <Collapse
                            bordered={false}
                            className="chartSet-collapse"
                            onChange={this.collapseChange}
                          >
                            <Panel
                              key="chartSet_tip"
                              header="分枝顶点"
                              style={{
                                marginTop: 30,
                                paddingTop: 8,
                                borderTop: "1px solid #d9d9d9"
                              }}
                            >
                              {/* <div>分枝顶点</div> */}
                              <SelectComponent
                                labelName="展示水平"
                                defaulBool={true}
                                selectOptionsArr={[
                                  ...markerLevel(taxGlom),
                                  "none"
                                ]}
                                value={chartSet.tip_type}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "tip_type"
                                  )
                                }
                              />
                              <InputAddonComponent
                                {...{
                                  labelName: "物种数目",
                                  inputValue: chartSet.tip_top,
                                  placeholder: "取值范围：5-50",
                                  onChange: e =>
                                    this.selectChartChange(
                                      e.target.value,
                                      "chartSet",
                                      "tip_top"
                                    ),
                                  labelNameStyle: {
                                    marginRight: 24
                                  },
                                  inputAddonStyle: {
                                    marginTop: 15,
                                    marginBottom: 15
                                  }
                                }}
                              />
                              {/* <SelectComponent
                            labelName="填充颜色"
                            selectOptionsArr={["AAAS", "NPG"]}
                            value={chartSet.tip_fil}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "tip_fil"
                              )
                            }
                          /> */}
                              <SelectIconColumnComponent
                                labelName="填充颜色"
                                value={chartSet.tip_fil}
                                // value={nameValue[chartSet.tip_fil]}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "tip_fil"
                                  )
                                }
                              />
                              <ColpickComponent
                                bg_color={chartSet.tip_fil_other}
                                color_button={"color-button-chartSet-tip_other"}
                                label_name={
                                  <span
                                    style={{ position: "relative", top: 8 }}
                                  >
                                    其它物种
                                    <br />
                                    颜色
                                  </span>
                                }
                              />
                              <InputAddonComponent
                                {...{
                                  labelName: "顶点大小",
                                  inputValue: chartSet.tip_size,
                                  placeholder: "取值范围：0.1-5",
                                  onChange: e =>
                                    this.selectChartChange(
                                      e.target.value,
                                      "chartSet",
                                      "tip_size"
                                    ),
                                  labelNameStyle: {
                                    marginRight: 24
                                  },
                                  inputAddonStyle: {
                                    marginTop: 15,
                                    marginBottom: 30
                                  }
                                }}
                              />
                              <RadioWordwrap
                                {...{
                                  value: chartSet.tip_label,
                                  labelName: "顶点标签",
                                  radioArr: [
                                    {
                                      name: "是",
                                      value: true
                                    },
                                    {
                                      name: "否",
                                      value: false
                                    }
                                  ],
                                  radioStyle: {
                                    marginBottom: 30
                                  },
                                  labelNameStyle: {
                                    fontWeight: 500,
                                    color: "rgba(0, 0, 0, 0.6)",
                                    marginRight: 34
                                  },
                                  radioChange: e =>
                                    this.selectChartChange(
                                      e,
                                      "chartSet",
                                      "tip_label"
                                    ),
                                  radioGroupSubStyle: {
                                    marginRight: 0
                                  }
                                }}
                              />
                              <SelectComponent
                                selectOptionsArr={["sans", "serif", "mono"]}
                                value={chartSet.tip_label_font}
                                labelName="标签字体"
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "tip_label_font"
                                  )
                                }
                              />
                              <InputAddonComponent
                                {...{
                                  labelName: "字号比例",
                                  onChange: e =>
                                    this.inputChartChange(
                                      e.target.value,
                                      "chartSet",
                                      "tip_label_size"
                                    ),
                                  placeholder: "取值范围0.1-2",
                                  value: chartSet.tip_label_size,
                                  labelNameStyle: {
                                    fontFamily: "PingFang SC"
                                  },
                                  inputStyle: {
                                    width: 220,
                                    marginLeft: 33
                                  },
                                  inputAddonStyle: {
                                    marginTop: 15,
                                    marginBottom: 15
                                  }
                                }}
                              />
                              {/* <MultiSelectComponent
                            {...{
                              labelName: "标签字体",
                              selectLeftValue: chartSet.tip_label_font,
                              selectRightValue: chartSet.tip_label_size,
                              selectLeftArr: ["sans", "serif", "mono"],
                              selectRightArr: [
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
                              ],
                              selectLeftChange: value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "tip_label_font"
                                ),
                              selectRightChange: value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "tip_label_size"
                                ),
                              selectContainer: {
                                marginBottom: 25
                              }
                            }}
                          /> */}

                              <ColpickComponent
                                bg_color={chartSet.tip_label_color}
                                color_button={"color-button-chartSet-tip_label"}
                                label_name="标签颜色"
                              />
                            </Panel>
                            <Panel
                              key="chartSet_marker"
                              header="标记顶点"
                              style={{
                                paddingTop: 8
                              }}
                            >
                              {/* <div>标记顶点</div> */}
                              <SelectComponent
                                labelName="标记水平"
                                selectOptionsArr={[
                                  ...markerLevel(taxGlom),
                                  "none"
                                ]}
                                value={chartSet.marker_level}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "marker_level"
                                  )
                                }
                              />
                              <SelectComponent
                                defaulBool={true}
                                labelName="物种名"
                                selectOptionsArr={markerNameArr}
                                value={chartSet.marker_name}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "marker_name"
                                  )
                                }
                              />
                              <ColpickComponent
                                bg_color={chartSet.marker_fil}
                                color_button={
                                  "color-button-chartSet-marke_fill"
                                }
                                label_name="填充颜色"
                              />
                              <ColpickComponent
                                bg_color={chartSet.marker_col}
                                color_button={
                                  "color-button-chartSet-marke_color"
                                }
                                label_name="轮廓颜色"
                              />
                              <SelectComponent
                                labelName="顶点形状"
                                selectOptionsArr={[
                                  {
                                    name: "圆形",
                                    value: "21"
                                  },
                                  {
                                    name: "方形",
                                    value: "22"
                                  },
                                  {
                                    name: "菱形",
                                    value: "23"
                                  },
                                  {
                                    name: "三角形",
                                    value: "24"
                                  }
                                ]}
                                value={chartSet.marker_shape}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "marker_shape"
                                  )
                                }
                              />
                              <InputAddonComponent
                                {...{
                                  labelName: "顶点大小",
                                  inputValue: chartSet.marker_size,
                                  placeholder: "取值范围：0.5-5",
                                  onChange: e =>
                                    this.selectChartChange(
                                      e.target.value,
                                      "chartSet",
                                      "marker_size"
                                    ),
                                  labelNameStyle: {
                                    marginRight: 37
                                  },
                                  inputStyle: {
                                    marginLeft: -3
                                  },
                                  inputAddonStyle: {
                                    marginTop: 15,
                                    marginBottom: 25
                                  }
                                }}
                              />
                            </Panel>
                            <Panel
                              header="丰度热图"
                              key="chartSet_heatmap"
                              style={{
                                paddingTop: 8
                              }}
                            >
                              {/* <div>丰度热图</div> */}
                              <SelectComponent
                                labelName="展示方式"
                                selectOptionsArr={[
                                  { name: "按组", value: "group" },
                                  { name: "按样本", value: "sample" },
                                  { name: "不显示", value: "none" }
                                ]}
                                value={chartSet.heatmap}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "heatmap"
                                  )
                                }
                              />
                              {/* <SelectComponent
                                labelName="填充颜色"
                                selectOptionsArr={[
                                  "BrBG",
                                  "PiYG",
                                  "RdBu",
                                  "bl2rd",
                                  "gnbu",
                                  "matlablike",
                                  "Gwr",
                                  "Bwr"
                                ]}
                                value={chartSet.heatmap_fil}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "heatmap_fil"
                                  )
                                }
                              /> */}
                              <SelectIconComponent
                                labelName="填充颜色"
                                value={chartSet.heatmap_fil}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "heatmap_fil"
                                  )
                                }
                              />
                              <ColpickComponent
                                bg_color={chartSet.heatmap_col}
                                color_button={"color-button-chartSet-line"}
                                label_name="线条颜色"
                              />
                            </Panel>
                            <Panel
                              header="组间差异热图"
                              key="chartSet_differen"
                              style={{
                                paddingTop: 8
                              }}
                            >
                              {/* <div>组间差异热图</div> */}
                              <RadioWordwrap
                                {...{
                                  value: chartSet.wilcox,
                                  labelName: "是否显示",
                                  radioArr: heatArr,
                                  radioStyle: {
                                    marginTop: 15,
                                    marginBottom: 15
                                  },
                                  labelNameStyle: {
                                    fontWeight: 500,
                                    color: "rgba(0, 0, 0, 0.6)",
                                    marginRight: 34
                                  },
                                  radioChange: e =>
                                    this.selectChartChange(
                                      e,
                                      "chartSet",
                                      "wilcox"
                                    ),
                                  radioGroupSubStyle: {
                                    marginRight: 0
                                  }
                                }}
                              />
                              <ColpickComponent
                                bg_color={chartSet.enrich_col}
                                color_button={"color-button-chartSet-group"}
                                label_name={
                                  <span
                                    style={{ position: "relative", top: 8 }}
                                  >
                                    丰度最高的
                                    <br />
                                    组的颜色
                                  </span>
                                }
                              />
                              <ColpickComponent
                                bg_color={chartSet.sig_col}
                                color_button={"color-button-chartSet-mark"}
                                label_name={
                                  <span
                                    style={{ position: "relative", top: 8 }}
                                  >
                                    差异显著的
                                    <br />
                                    标记颜色
                                  </span>
                                }
                              />
                            </Panel>
                            <Panel
                              header="柱状图"
                              key="chartSet_bar"
                              style={{
                                paddingTop: 8
                              }}
                            >
                              {/* <div>柱状图</div> */}
                              <SelectComponent
                                labelName="展示方式"
                                selectOptionsArr={[
                                  "abund",
                                  "log2",
                                  "log10",
                                  "sqrt",
                                  "none"
                                ]}
                                value={chartSet.bar}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "bar"
                                  )
                                }
                              />
                              <SelectComponent
                                labelName="着色模式"
                                selectOptionsArr={[
                                  ...markerLevel(taxGlom),
                                  "abund",
                                  "自定义"
                                ]}
                                value={chartSet.bar_type}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "bar_type"
                                  )
                                }
                              />
                              <InputAddonComponent
                                {...{
                                  labelName: "物种数目",
                                  inputValue: chartSet.bar_top,
                                  placeholder: "取值范围：5-50",
                                  onChange: e =>
                                    this.selectChartChange(
                                      e.target.value,
                                      "chartSet",
                                      "bar_top"
                                    ),
                                  labelNameStyle: {
                                    marginRight: 24
                                  },
                                  inputAddonStyle: {
                                    marginTop: 15,
                                    marginBottom: 15
                                  }
                                }}
                              />
                              {/* <SelectComponent
                            labelName="填充颜色"
                            selectOptionsArr={["AAAS", "NPG"]}
                            value={chartSet.bar_fil}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "bar_fil"
                              )
                            }
                          /> */}
                              {/* <SelectIconColumnComponent
                                labelName="填充颜色"
                                value={nameValue[chartSet.bar_fil]}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "bar_fil"
                                  )
                                }
                              /> */}
                              <div
                                className={
                                  chartSet.bar_type !== "自定义" ? "" : "hide"
                                }
                                style={{ marginBottom: 23 }}
                              >
                                <SelectIconColumnStyle
                                  labelName="填充颜色"
                                  colorsArr={
                                    chartSet.bar_type === "abund"
                                      ? heatMapcoloArr
                                      : coloArr
                                  }
                                  value={chartSet.bar_fil}
                                  selectChartChange={value =>
                                    this.selectChartChange(
                                      value,
                                      "chartSet",
                                      "bar_fil"
                                    )
                                  }
                                  labelNameStyle={{
                                    marginRight: 34,
                                    fontWeight: 500,
                                    color: "rgba(0, 0, 0, 0.6)"
                                  }}
                                  selectStyle={{ width: 217 }}
                                />
                              </div>
                              <div
                                className={
                                  chartSet.bar_type === "自定义" ? "" : "hide"
                                }
                              >
                                <ColpickComponent
                                  bg_color={chartSet.bar_fil}
                                  color_button={"color-button-chartSet-barfil"}
                                  label_name="填充颜色"
                                />
                              </div>
                              <ColpickComponent
                                bg_color={chartSet.bar_fil_other}
                                color_button={"color-button-chartSet-bar"}
                                label_name={
                                  <span
                                    style={{ position: "relative", top: 8 }}
                                  >
                                    其它物种
                                    <br />
                                    颜色
                                  </span>
                                }
                              />
                            </Panel>
                          </Collapse>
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
                          isImage={true}
                          isValue={true}
                          inputValue={themeSet.main_title}
                          bg_color={themeSet.main_title_color}
                          color_button={"color-button"}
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
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectComponent
                            selectOptionsArr={["sans", "serif", "mon"]}
                            value={xAxisSet.x_text_font}
                            labelName="字体"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "xAxisSet",
                                "x_text_font"
                              )
                            }
                          />
                          <InputAddonComponent
                            {...{
                              labelName: "字号比例",
                              onChange: e =>
                                this.inputChartChange(
                                  e.target.value,
                                  "xAxisSet",
                                  "x_text_size"
                                ),
                              placeholder: "取值范围0.1-2",
                              value: xAxisSet.x_text_size,
                              labelNameStyle: {
                                fontFamily: "PingFang SC"
                              },
                              inputStyle: {
                                width: 220,
                                marginLeft: 34
                              },
                              inputAddonStyle: {
                                marginTop: 15,
                                marginBottom: 15
                              }
                            }}
                          />
                          <ColpickComponent
                            bg_color={xAxisSet.x_text_color}
                            color_button={"color-button-xAxis"}
                            label_name="颜色"
                          />
                          <SelectComponent
                            selectOptionsArr={["0", "30", "45", "60", "90"]}
                            value={xAxisSet.x_text_angle}
                            labelName="旋转角度"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "xAxisSet",
                                "x_text_angle"
                              )
                            }
                          />
                          {/* <TitleModalComponent
                          modalTitle="文本样式"
                          type="tag"
                          isImage={true}
                          isRotate={true}
                          rotateValue={xAxisSet.x_text_angle}
                          bg_color={xAxisSet.x_text_color}
                          color_button={"color-button-xAxis"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "xAxisSet",
                              "x_text_color"
                            )
                          }
                          selectChartChange={value =>
                            this.selectChartChange(
                              value,
                              "xAxisSet",
                              "x_text_angle"
                            )
                          }
                          fontsizeValue={xAxisSet.x_text_size}
                          fontValue={xAxisSet.x_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "xAxisSet");
                          }}
                        /> */}
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <InputAddonComponent
                          {...{
                            labelName: "丰度热图",
                            inputValue: legendSet.heatmap_legend_title,
                            placeholder: "请输入丰度热图标题",
                            onChange: e =>
                              this.selectChartChange(
                                e.target.value,
                                "legendSet",
                                "heatmap_legend_title"
                              ),
                            labelNameStyle: {
                              marginRight: 24
                            },
                            inputAddonStyle: {
                              marginTop: 15,
                              marginBottom: 15
                            }
                          }}
                        />
                        <InputAddonComponent
                          {...{
                            labelName: "柱状图",
                            inputValue: legendSet.bar_legend_title,
                            placeholder: "请输入柱状图标题",
                            onChange: e =>
                              this.selectChartChange(
                                e.target.value,
                                "legendSet",
                                "bar_legend_title"
                              ),
                            labelNameStyle: {
                              marginRight: 38
                            },
                            inputAddonStyle: {
                              marginTop: 27,
                              marginBottom: 27
                            }
                          }}
                        />
                        <InputAddonComponent
                          {...{
                            labelName: "顶点",
                            inputValue: legendSet.tip_legend_title,
                            placeholder: "请输入顶点标题",
                            onChange: e =>
                              this.selectChartChange(
                                e.target.value,
                                "legendSet",
                                "tip_legend_title"
                              ),
                            labelNameStyle: {
                              marginRight: 52
                            },
                            inputAddonStyle: {
                              marginTop: 15,
                              marginBottom: 15
                            }
                          }}
                        />
                        <TitleModalComponent
                          modalTitle="标题样式"
                          isImage={true}
                          type="tag"
                          bg_color={legendSet.legend_title_color}
                          color_button={"color-button-legend-title"}
                          fontsizeValue={legendSet.legend_title_size}
                          fontValue={legendSet.legend_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "title"
                            );
                          }}
                        />
                        <TitleModalComponent
                          type="tag"
                          isImage={true}
                          modalTitle="标签样式"
                          bg_color={legendSet.legend_text_color}
                          color_button={"color-button-legend-text"}
                          fontsizeValue={legendSet.legend_text_size}
                          fontValue={legendSet.legend_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "tag"
                            );
                          }}
                        />
                      </div>
                    </Panel>
                  </Collapse>
                </div>
                <div
                  className="update-chart-container"
                  style={{ paddingBottom: "10px" }}
                >
                  <div className="button-element" onClick={this.updateChart}>
                    {updateBool ? (
                      <span>
                        <Icon type="loading" style={{ marginRight: 5 }} />
                        更新中
                      </span>
                    ) : (
                      "更新绘图"
                    )}
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default PhyloTree;
