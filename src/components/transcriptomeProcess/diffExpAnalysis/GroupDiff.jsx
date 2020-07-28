import * as d3 from "d3";
import $ from "jquery";
import React, { Component } from "react";
import { Tabs, Icon, Collapse, Radio, message, Button } from "antd";
import store from "../../../redux/config/Store";
import { customPanelStyle } from "../../../utils/utils";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import { common_data, veenComponent_data } from "../../../utils/collapseData";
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
  MultiCheckboxComponent
} from "../../common/analysisCommon/FormComponent";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import "../../../utils/canvas2svg";
import "../../../utils/jvenn";
import "../../../style/venn";
const { TabPane } = Tabs;
const { Panel } = Collapse;
const numberRe = /^([1]|(0(\.[0-9]{0,3})?))$/;
const fontFamilyArr = [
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
const chartSet = {
  color_name1: "first_color",
  color_name2: "first_color",
  flowerWidth: "10",
  flowerColor: "rgb(241, 43, 11)",
  opacity: 0.5,
  plot_mode: "difference",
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
  sample: "TKFA",
  sampleBg: "TKFA",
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
  center_txt: "157",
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
const long_chapter = "5_diffExp/5.6_venn";
const chapter = "venn";
class GroupDiff extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeKey: "1",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      downloadOptions: [],
      columns_backend: [],
      originalData: [],
      reSet: false,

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

      differenceArr: ["kkk", "aaa", "bbb"],
      differenceValue: "kkk",
      alternativeValue: "方案一",
      alternativeArr: ["方案一", "方案二", "方案三"],
      displayArr: ["one", "two", "three"],
      levelLeft: "11",
      levelRight: "111",
      multipleValue: "11",
      selectArr: ["TKFA", "TKFB", "TMFA", "TMFB", "TZFA", "TZFB"],
      colors: [...valueRgbArr.first_color],
      labelColors: [...valueRgbArr.first_color],
      venn_data: [
        {
          data: [
            "x5952",
            "x151",
            "x154",
            "x3429",
            "x6270",
            "x6271",
            "x6273",
            "x6267",
            "x6269",
            "x6265",
            "x6266"
          ],
          name: "TKFA"
        },
        {
          data: [
            "x5952",
            "x3855",
            "x149",
            "x156",
            "x3425",
            "x3424",
            "x3427",
            "x6270",
            "x6268",
            "x6265",
            "x6266"
          ],
          name: "TKFB"
        },
        {
          data: [
            "x3855",
            "x152",
            "x157",
            "x1132",
            "x3424",
            "x3427",
            "x3426",
            "x3431",
            "x6269",
            "x6265",
            "x6059"
          ],
          name: "TMFA"
        },
        {
          data: [
            "x3855",
            "x149",
            "x157",
            "x1132",
            "x3429",
            "x3427",
            "x3426",
            "x3431",
            "x6265",
            "x6266",
            "x3234"
          ],
          name: "TMFB"
        },
        {
          data: [
            "x5952",
            "x3855",
            "x1133",
            "x149",
            "x150",
            "x155",
            "x156",
            "x153",
            "x158",
            "x3426",
            "x3430",
            "x1135"
          ],
          name: "TZFA"
        },
        {
          data: [
            "x5952",
            "x3855",
            "x1133",
            "x149",
            "x155",
            "x156",
            "x153",
            "x3428",
            "x3429",
            "x3425",
            "x3424"
          ],
          name: "TZFB"
        }
      ],
      flower_data: [
        { sample: "TKFA", value: 584 },
        { sample: "TKFB", value: 491 },
        { sample: "TMFA", value: 758 },
        { sample: "TMFB", value: 630 },
        { sample: "TZFA", value: 658 },
        { sample: "TZFB", value: 657 }
      ],

      runBool: false
    };
  }

  componentDidMount() {
    this.container = document.getElementById("flower-venn");
    // $(window).bind("resize", this.resizeFn);
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
    removeColPickMethod();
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

  differenceChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  selectChartChange = (value, obj_name, name) => {
    let {
      chartSet,
      classSet,
      labelSet,
      colors,
      selectArr,
      labelColors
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
        // if (chartSet.plot_mode === "flower") {
        //   this.flowerUpdate();
        // } else {
        //   this.vennFn();
        // }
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
        // this.flowerUpdate();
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
    chartSet.plot_mode = index ? "edwards" : "classic";
    this.setState(
      {
        chartSet
      },
      () => {
        //  this.vennFn();
      }
    );
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, classSet, xAxisSet, yAxisSet } = this.state;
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
        // if (chartSet.plot_mode !== "flower") {
        //   this.vennFn();
        // } else {
        //   this.flowerUpdate();
        // }
      }
    );
  };

  inputChartChange = (value, obj_name, name) => {
    const { chartSet, themeSet, xAxisSet, yAxisSet } = this.state;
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
        // if (chartSet.plot_mode !== "flower") {
        //   this.vennFn();
        // } else {
        //   this.flowerUpdate();
        // }
      }
    );
  };

  lableChange = (value, index) => {
    let { labelSet } = this.state;
    labelSet.labelSelect[index].checked = value;
    this.setState(
      {
        labelSet
      },
      () => {
        // this.flowerUpdate();
      }
    );
  };

  // 图表样式
  checkboxChartChange = (value, index) => {
    const { chartSet, barCircle } = this.state;
    // if (!barCircle.length) return;
    chartSet[chartStyle[index]] = value;
    chartSet.checkedArr[index].checked = value;
    this.setState({
      chartSet
    });
    // if (index) {
    //   d3.selectAll(".bar-rect-g text").attr(
    //     "visibility",
    //     chartSet.numberBool ? "visible" : "hidden"
    //   );
    // } else {
    //   d3.selectAll(".bar-xaxis-grid").attr(
    //     "visibility",
    //     chartSet.gridBool ? "visible" : "hidden"
    //   );
    //   d3.selectAll(".bar-yaxis-grid").attr(
    //     "visibility",
    //     chartSet.gridBool ? "visible" : "hidden"
    //   );
    // }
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
            // if (this.state.chartSet.plot_mode !== "flower") {
            //   this.vennFn();
            // } else {
            //   this.flowerUpdate();
            // }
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

  render() {
    let {
      chartSet,
      themeSet,
      classSet,
      labelSet,
      xAxisSet,
      yAxisSet,
      activeKey,
      differenceArr,
      differenceValue,
      alternativeValue,
      alternativeArr,
      displayArr,
      levelLeft,
      levelRight,
      multipleValue,
      selectArr
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达量分析"
          secondTitle="差异基因韦恩图"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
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
                <div className="project-overview"></div>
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
                <div className="project-overview left-process-overview"></div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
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
                  <CollapseComponent collapseData={common_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectOwnComponent
                      labelName="差异结果"
                      selectArr={differenceArr}
                      selectValue={differenceValue}
                      selectChange={value =>
                        this.differenceChange(value, "differenceValue")
                      }
                      selectStyle={{ width: 260, marginLeft: 40 }}
                    />
                  </div>
                  <AlternativeScheme
                    labelName="比较方案"
                    selectValue={alternativeValue}
                    selectArr={alternativeArr}
                    displayArr={displayArr}
                    alternativeChange={value =>
                      this.differenceChange(value, "alternativeValue")
                    }
                    alternativeContainer={{
                      marginTop: 24,
                      marignBottom: 24,
                      marginLeft: 10
                    }}
                  />
                  <MultiSelectComponent
                    labelName="显著性水平"
                    selectLeftValue={levelLeft}
                    selectLeftDisabled={true}
                    selectRightValue={levelRight}
                    selectRightDisabled={true}
                    selectLeftArr={[]}
                    selectRightArr={[]}
                    selectStyle={{ marginLeft: 26 }}
                    selectContainer={{ marginTop: 24, marginLeft: 10 }}
                  />
                  <InputAddonComponent
                    labelName="差异倍数"
                    inputValue={multipleValue}
                    disabled={true}
                    inputStyle={{ marginLeft: 40 }}
                    inputAddonStyle={{ marginLeft: 10, marginTop: 24 }}
                  />
                </div>
                <div className="button-container">
                  <div
                    className="form-content-button"
                    // onClick={this.submitClick}
                  >
                    运行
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
                              chartSet.plot_mode === "difference" ? " hide" : ""
                            }`}
                          >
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
                          </div>
                          <div
                            className={`${
                              chartSet.plot_mode === "flower" ? "" : " hide"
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
                              chartSet.plot_mode === "venn" ? "" : " hide"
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
                              chartSet.plot_mode === "difference" ? "" : " hide"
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
                      className={`${
                        chartSet.plot_mode === "venn" ? "" : " hide"
                      }`}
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
                      className={`${
                        chartSet.plot_mode === "difference" ? "" : " hide"
                      }`}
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
                      className={`${
                        chartSet.plot_mode === "difference" ? "" : " hide"
                      }`}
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
                      className={`${
                        chartSet.plot_mode === "flower" ? "" : " hide"
                      }`}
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
                              fontFamily: "PingFang-SC-Bold, PingFang-SC",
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
                              fontFamily: "PingFang-SC-Bold, PingFang-SC",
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
                              fontFamily: "PingFang-SC-Bold, PingFang-SC",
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
