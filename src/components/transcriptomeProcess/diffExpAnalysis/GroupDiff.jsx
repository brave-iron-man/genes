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
  AlternativeScheme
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

const chartSet = {
  color_name1: "first_color",
  color_name2: "first_color",
  flowerWidth: "10",
  flowerColor: "rgb(241, 43, 11)",
  opacity: 0.5,
  plot_mode: "flower",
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
  ]
};
const xAxisSet = {};
const yAxisSet = {};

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
  center_txt: ""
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
        ...labelSet
      },

      differenceArr: ["kkk", "aaa", "bbb"],
      differenceValue: "kkk",
      alternativeValue: "方案一",
      alternativeArr: ["方案一", "方案二", "方案三"],
      displayArr: ["one", "two", "three"],
      levelLeft: "11",
      levelRight: "111",
      multipleValue: "11",
      selectArr: [],
      colors: [...valueRgbArr.first_color],
      labelColors: [...valueRgbArr.first_color],
      venn_data: [],
      flower_data: [],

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

  selectClick = index => {
    let {
      chartSet,
      selected,
      labelSelect,
      flower_data,
      venn_data,
      exportArr
    } = this.state;
    if (index !== 2 && !venn_data.length) return;
    // selected.forEach((item, i) => {
    //   selected[i] = false;
    // });
    // selected[index] = true;
    // chartSet.plot_mode = index === 2 ? "flower" : index ? "edwards" : "classic";
    // if (index === 2) {
    //   labelSelect.forEach((item, i) => {
    //     labelSelect[i].checked = true;
    //     labelSelect[i].disabled = false;
    //   });
    //   exportArr = [...JSON.parse(JSON.stringify(flowerExport))];
    // } else {
    //   labelSelect.forEach((item, i) => {
    //     labelSelect[i].checked = false;
    //     labelSelect[i].disabled = true;
    //   });
    //   exportArr = [...JSON.parse(JSON.stringify(vennExport))];
    // }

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
        // if (index === 2) {
        //   this.flowerUpdate();
        // } else {
        //   this.vennFn();
        // }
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
        // if (chartSet.plot_mode !== "flower") {
        //   this.vennFn();
        // } else {
        //   this.flowerUpdate();
        // }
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
                  {/* <div className="form-container">
                    <InputAnalysisComponent
                      labelName="差异倍数"
                      inputValue={multipleValue}
                      isDisabled={true}
                    />
                  </div> */}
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
                    // onChange={this.collapseChange}
                  >
                    <Panel
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <div>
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
                                selected={chartSet.selected}
                                iconSelectedArr={chartSet.iconSelectedArr}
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
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        {/* <TitleModalComponent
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
                        /> */}
                      </div>
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        {/* <TitleModalComponent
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
                        /> */}
                      </div>
                    </Panel>
                    <Panel
                      header="标签设置"
                      key="labelSet"
                      style={customPanelStyle}
                    >
                      {/* <div className="chart-adjustment-detail">
                        <LabelSwitchComponent
                          {...{
                            labelName: "显示类别设置",
                            checked: labelSelect[0].checked,
                            disabled: labelSelect[0].disabled,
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
                      </div> */}
                    </Panel>
                  </Collapse>
                </div>
                {/* <div
                  className="update-chart-container"
                  style={{ paddingBottom: "10px" }}
                >
                  {drawing ? (
                    <div className="button-element">
                      <Icon type="loading" /> 更新中
                    </div>
                  ) : (
                    <div className="button-element" onClick={this.updateChart}>
                      更新绘图
                    </div>
                  )}
                </div> */}
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default GroupDiff;
