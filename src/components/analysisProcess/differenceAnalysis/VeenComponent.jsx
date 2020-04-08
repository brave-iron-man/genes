import React, { Component } from "react";
import { Tabs, Icon, Collapse, Radio, message, Button, Checkbox } from "antd";
import * as d3 from "d3";
import $ from "jquery";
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
  SelectOtherComponent,
  ColpickComponent,
  SelectComponent,
  SelectColpickComponent,
  MultiSelectComponent,
  Transparency,
  LabelSwitchComponent,
  RadioWordwrap
} from "../../common/analysisCommon/FormComponent";
import { customPanelStyle } from "../../../utils/utils";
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
import "../../../utils/canvas2svg";
import "../../../utils/jvenn";
import "../../../style/venn";

const { TabPane } = Tabs;
const { Panel } = Collapse;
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
  color_name: "first_color",
  flowerWidth: "5",
  flowerColor: "#000000",
  opacity: 0.8
};

const classSet = {
  family: "Arial",
  size: "13",
  sample: "A",
  sampleBg: "A",
  sample_color: "#000000",
  sampleBg_color: "#000000"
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
  class_size: "13",
  class_color: "#000000",
  number_family: "Arial",
  number_size: "13",
  number_color: "#000000",
  center_family: "Arial",
  center_size: "13",
  center_color: "#000000"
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
const long_chapter = "5_comparison/5.1_venn";
const chapter = "venn";

class FlowerComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tableTitle: "样本(组)ASV/OTU统计表",
      plainOptions: [],
      columns: [],
      dataSource: [],
      reSet: false,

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
        }
      ],
      selected: [true, false],
      labelSelect: [true, true, true],

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: [],
      method: "venn"
    };

    this.project_id =
      store.getState().paramData.param_data &&
      store.getState().paramData.param_data.project_id;
  }

  componentDidMount() {
    this.container = document.getElementById("flower-container");
    this.setState({
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    $(window).bind("resize", this.resizeFn);
    this.vennFn();
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
    removeColPickMethod();
  }

  resizeFn = () => {
    this.setState({
      update: true,
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        // this.flowerUpdate();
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
    let { chartSet, classSet } = this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
    } else if (obj_name === "classSet") {
      classSet[name] = value;
    }
    this.setState({
      chartSet,
      classSet
    });
  };

  radioChange = value => {
    this.setState({
      method: value
    });
  };

  transparencyChange = value => {
    let { chartSet } = this.state;
    chartSet.opacity = value;
    this.setState({
      chartSet
    });
  };

  selectClick = index => {
    const { iconSelectedArr, selected } = this.state;
    if (!iconSelectedArr[index]) return;
    selected.forEach((item, i) => {
      selected[i] = false;
    });
    selected[index] = true;
    this.setState([iconSelectedArr, selected]);
  };

  inputChartChange = (value, obj_name, name) => {
    const { chartSet, themeSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    }
    this.setState({
      themeSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { chartSet, themeSet, classSet, labelSet, numberSet } = this.state;

    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
      } else {
        themeSet["main_title_size"] = value;
      }
    }

    this.setState({
      themeSet
    });
  };

  lableChange = (value, index) => {
    let { labelSelect } = this.state;
    labelSelect[index] = value;
    this.setState({
      labelSelect
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { chartSet, classSet, themeSet, labelSet, numberSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
        } else if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "classSet") {
          classSet[name] = `#${hex}`;
        } else {
          labelSet[name] = `#${hex}`;
        }
        this.setState({
          chartSet,
          themeSet,
          classSet,
          labelSet,
          numberSet
        });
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
    $("#veen-container").jvenn({
      displayMode: "classic",
      // displayMode: this.state.plot_style,
      displayStat: false,
      displaySwitch: false,
      shortNumber: false,
      fontSize: "14px",
      // fontSize: this.state.num_fontsize + "px",
      color: "#666666",
      // color: "#" + this.state.num_fontcolor,
      fontFamily: "Arial",
      // fontFamily: this.state.num_font,
      classFontSize: "14px",
      // classFontSize: this.state.class_fontsize + "px",
      classFontFamily: "Arial",
      // classFontFamily: this.state.class_font,
      exporting: true,
      colors: [
        "rgba(0, 102, 0, .5)",
        "rgba(90, 155, 212, .5)",
        "rgba(241, 90, 96, .5)",
        "rgba(250, 220, 91, .5)",
        "rgba(255, 117, 0, .5)",
        "rgba(192, 152, 83, .5)"
      ],
      // colors: this.state.colors,
      // series: this.state.series,
      // labelColors: this.state.labelColors,
      labelColors: [
        "rgba(0, 102, 0)",
        "rgba(90, 155, 212)",
        "rgba(241, 90, 96)",
        "rgba(250, 220, 91)",
        "rgba(255, 117, 0)",
        "rgba(192, 152, 83)"
      ],
      fnClickCallback: function() {
        // var value = "";
        // this.list.forEach(val => {
        //   value += val + "\n";
        // });
        // _this.setState({
        //   vennValue: value
        // });
      }
    });
  };

  submitClick = () => {};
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
    this.pcoaPlot(params, "exist");
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const { width, height } = this.state;
    const svg = document.querySelector("#svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "距离矩阵与PCoA分析",
      type: type,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };
  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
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
      method
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="ASV/OTU花瓣图"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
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
                    minHeight: "480px",
                    overflow: "auto",
                    display: "inline-table",
                    width: "100%",
                    height: "100%"
                  }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr
                      }}
                    />
                    <div id="veen-container"></div>
                  </div>
                  <div
                    id="flower-container"
                    style={{
                      width: "100%",
                      height: "calc(100% - 52px)"
                    }}
                  ></div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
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
                    columns={columns}
                    dataSource={dataSource}
                    reSet={reSet}
                    fileName={tableTitle}
                  />
                  <TableComponent columns={columns} dataSource={dataSource} />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs
              activeKey={activeKey}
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
                        saveAnalysisSet: this.saveAnalysisSet
                      }}
                    />
                    <RadioWordwrap
                      {...{
                        labelName: "图表类型",
                        value: method,
                        radioArr: [
                          {
                            value: "venn",
                            name: "韦恩图"
                          },
                          {
                            value: "flower",
                            name: "花瓣图"
                          }
                        ],
                        radioGroupStyle: {
                          marginLeft: 44
                        },
                        radioChange: this.radioChange
                      }}
                    />
                  </div>
                  <div className="button-container">
                    <Button
                      className={`${
                        resultArr.length ? "button-container-custom" : ""
                      }`}
                      onClick={this.submitClick}
                    >
                      运行
                    </Button>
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
                          <SelectIconColumnComponent
                            value={chartSet.color_name}
                            labelName="图表颜色"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name"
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
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "flowerWidth"
                              )
                            }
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
                                marginTop: 30,
                                marginBottom: 15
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
                                marginLeft: 34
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
                              selectArr: ["A", "B"],
                              selectColpickStyle: {
                                marginBottom: 30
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
                              selectArr: ["A", "B"],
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
                            checked: labelSelect[0],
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
                            selectLeftDisabled: !labelSelect[0],
                            selectRightDisabled: !labelSelect[0],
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
                            disabled={!labelSelect[0]}
                            bg_color={labelSet.class_color}
                            color_button="color-button-labelSet-class"
                          />
                        </div>
                        <LabelSwitchComponent
                          {...{
                            labelName: "显示数值设置",
                            checked: labelSelect[1],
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
                            selectLeftDisabled: !labelSelect[1],
                            selectRightDisabled: !labelSelect[1],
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
                            disabled={!labelSelect[1]}
                            bg_color={labelSet.number_color}
                            color_button="color-button-labelSet-number"
                          />
                        </div>
                        <LabelSwitchComponent
                          {...{
                            labelName: "显示中心设置",
                            checked: labelSelect[2],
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
                            selectLeftDisabled: !labelSelect[2],
                            selectRightDisabled: !labelSelect[2],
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
                            disabled={!labelSelect[2]}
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
