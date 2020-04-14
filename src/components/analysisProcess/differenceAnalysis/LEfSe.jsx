import React, { Component } from "react";
import { Tabs, Icon, Collapse, Radio, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import {
  SelectAnalysisComponent,
  SelectOwnComponent,
  RadioAnalysisComponent,
  InputAnalysisComponent,
  InputOtherComponent,
  RadioComponent
} from "../../common/analysisCommon/FormComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import { SelectComponent } from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { LEfSe_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import $ from "jquery";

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

const long_chapter = "5_comparison/5.5_lefse";
const chapter = "lefse";

class LEfSe extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectValue: "first_image",
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,

      treat1: "",
      treat2: "",
      recordValue: "origin",
      newPlan1: true,
      newPlan2: true,
      resultArr1: [],
      resultArr2: [],
      renameArr: [],
      renameVisible: false,

      /*
      
      
      
      
      
      
      
      
      */
      method: "0",
      lda: "2",
      wilcoxon: "0",
      wilcoxon_test: "1",
      abund_pre: "0",
      calculate: "group",

      isDisplay: true,

      activeKey: "1",
      /*
      
      


















      
      
      */
      chartSet_first: {
        color_name: "AAAS", //NPG
        level_max: "genus",
        lda: "2",
        abund_aft: "0.005",
        top: "200",
        taxa_italic: "italic"
      },
      themeSet_first: {
        main_title: "",
        main_title_font: "serif",
        main_title_size: "12",
        main_title_color: "#000000",
        subtitle: "",
        subtitle_color: "#000000",
        subtitle_font: "serif",
        subtitle_size: "12"
      },
      legendSet_first: {
        legend_title: "",
        legend_title_font: "serif",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "serif",
        legend_text_size: "12",
        legend_text_color: "#000000",
        legend_pos1: "right",

        legend_title2: "",
        legend_title_font2: "serif",
        legend_title_size2: "12",
        legend_title_color2: "#000000",
        legend_text_font2: "serif",
        legend_text_size2: "12",
        legend_text_color2: "#000000",
        legend_pos2: "right"
      },

      /*
      
      */

      chartSet_second: {
        color_name: "AAAS", //NPG
        level_max: "genus",
        lda: "2",
        top: "200",
        taxa_italic: "italic"
      },
      themeSet_second: {
        main_title: "",
        main_title_font: "serif",
        main_title_size: "12",
        main_title_color: "#000000",
        subtitle: "",
        subtitle_color: "#000000",
        subtitle_font: "serif",
        subtitle_size: "12"
      },

      xAxisSet: {
        x_text_size: "8",
        x_text_font: "serif",
        x_text_rotate: "90",
        x_text_color: "#000000",
        x_title: "",
        x_title_size: "8",
        x_title_font: "serif",
        x_title_color: "#000000"
      },
      yAxisSet: {
        y_text_size: "8",
        y_text_font: "serif",
        y_text_color: "#000000",
        y_text_rotate: "90",
        y_title: "",
        y_title_size: "8",
        y_title_font: "serif",
        y_title_color: "#000000"
      },

      legendSet_second: {
        legend_title: "",
        legend_title_font: "serif",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "serif",
        legend_text_size: "12",
        legend_text_color: "#000000",
        legend_pos: "right"
      }
    };
  }

  componentDidMount() {}

  radioChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  inputAnalysisChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  /*




*/
  selectChartChangeFirst = (value, obj_name, name) => {
    const { chartSet_first } = this.state;
    if (obj_name === "chartSet_first") {
      chartSet_first[name] = value;
    }
  };

  selectChartChangeSecond = (value, obj_name, name) => {
    const { chartSet_second } = this.state;
    if (obj_name === "chartSet_second") {
      chartSet_second[name] = value;
    }
  };

  inputChartChangeFirst = (value, obj_name, name) => {
    const { chartSet_first, themeSet_first, legendSet_first } = this.state;
    if (obj_name === "themeSet_first") {
      themeSet_first[name] = value;
    } else if (obj_name === "chartSet_first") {
      chartSet_first[name] = value;
    } else {
      legendSet_first[name] = value;
    }
    this.setState({
      chartSet_first: chartSet_first,
      themeSet_first: themeSet_first,
      legendSet_first: legendSet_first
    });
  };

  inputChartChangeSecond = (value, obj_name, name) => {
    const { chartSet_second, themeSet_second, legendSet_second } = this.state;
    if (obj_name === "themeSet_second") {
      themeSet_second[name] = value;
    } else if (obj_name === "chartSet_second") {
      chartSet_second[name] = value;
    } else {
      legendSet_second[name] = value;
    }
    this.setState({
      chartSet_second: chartSet_second,
      themeSet_second: themeSet_second,
      legendSet_second: legendSet_second
    });
  };

  radioChartChangeFirst = value => {
    const chartSet_first = this.state.chartSet_first;
    chartSet_first["taxa_italic"] = value;
    this.setState({
      chartSet_first: chartSet_first
    });
  };

  radioChartChangeSecond = value => {
    const chartSet_second = this.state.chartSet_second;
    chartSet_second["taxa_italic"] = value;
    this.setState({
      chartSet_second: chartSet_second
    });
  };

  radioChartChangeFirstLegend = (name, value) => {
    const legendSet_first = this.state.legendSet_first;
    legendSet_first[name] = value;
    this.setState({
      legendSet_first: legendSet_first
    });
  };

  radioChartChangeSecondLegend = (name, value) => {
    const legendSet_second = this.state.legendSet_second;
    legendSet_second[name] = value;
    this.setState({
      legendSet_second: legendSet_second
    });
  };

  selecteOtherChangeFirst = (value, type, obj_name, style) => {
    const { themeSet_first, legendSet_first } = this.state;

    if (obj_name === "themeSet_first") {
      if (style === "title") {
        if (type === "font") {
          themeSet_first["main_title_font"] = value;
        } else {
          themeSet_first["main_title_size"] = value;
        }
      } else {
        if (type === "font") {
          themeSet_first["subtitle_font"] = value;
        } else {
          themeSet_first["subtitle_size"] = value;
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet_first["legend_title_font"] = value;
        } else {
          legendSet_first["legend_title_size"] = value;
        }
      } else {
        if (type === "font") {
          legendSet_first["legend_text_font"] = value;
        } else {
          legendSet_first["legend_text_size"] = value;
        }
      }
    }
  };

  selecteOtherChangeSecond = (value, type, obj_name, style) => {
    const { themeSet_second, legendSet_second } = this.state;

    if (obj_name === "themeSet_second") {
      if (style === "title") {
        if (type === "font") {
          themeSet_second["main_title_font"] = value;
        } else {
          themeSet_second["main_title_size"] = value;
        }
      } else {
        if (type === "font") {
          themeSet_second["subtitle_font"] = value;
        } else {
          themeSet_second["subtitle_size"] = value;
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet_second["legend_title_font"] = value;
        } else {
          legendSet_second["legend_title_size"] = value;
        }
      } else {
        if (type === "font") {
          legendSet_second["legend_text_font"] = value;
        } else {
          legendSet_second["legend_text_size"] = value;
        }
      }
    }
  };

  inputChartChange = (value, obj_name, name) => {
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;

    if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else {
      yAxisSet[name] = value;
    }
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;

    if (obj_name === "xAxisSet") {
      if (style === "title") {
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
        } else {
          xAxisSet["x_title_size"] = value;
        }
      } else {
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
        } else {
          xAxisSet["x_text_size"] = value;
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
        } else {
          yAxisSet["y_title_size"] = value;
        }
      } else {
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
        } else {
          yAxisSet["y_text_size"] = value;
        }
      }
    }
  };

  bindColpickMethodsFirst = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet_first, legendSet_first } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet_first") {
          themeSet_first[name] = `#${hex}`;
        } else {
          legendSet_first[name] = `#${hex}`;
        }
        this.setState({
          themeSet_first: themeSet_first,
          legendSet_first: legendSet_first
        });
        $(el).colpickHide();
      }
    });
  };

  bindColpickMethodsSecond = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet_second, legendSet_second } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet_second") {
          themeSet_second[name] = `#${hex}`;
        } else {
          legendSet_second[name] = `#${hex}`;
        }
        this.setState({
          themeSet_seocnd: themeSet_second,
          legendSet_second: legendSet_second
        });
        $(el).colpickHide();
      }
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else {
          yAxisSet[name] = `#${hex}`;
        }
        this.setState({
          xAxisSet: xAxisSet,
          yAxisSet: yAxisSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChangeSecond = key => {
    if (key.includes("themeSet_second")) {
      this.setState({}, () => {
        this.bindColpickMethodsSecond(
          "#color-button-second",
          "themeSet_second",
          "main_title_color"
        );
        this.bindColpickMethodsSecond(
          "#color-sub-button-second",
          "themeSet_second",
          "subtitle_color"
        );
      });
    }

    if (key.includes("legendSet_second")) {
      this.setState({}, () => {
        this.bindColpickMethodsSecond(
          "#color-button-legend-title-second",
          "legendSet_second",
          "legend_title_color"
        );
        this.bindColpickMethodsSecond(
          "#color-button-legend-text-second",
          "legendSet_second",
          "legend_text_color"
        );
      });
    }

    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-xAxis-title",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#color-button-xAxis-text",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-yAxis-title",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#color-button-yAxis-text",
          "yAxisSet",
          "y_text_color"
        );
      });
    }
  };

  selectChartChange = (value, obj_name, name) => {
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;
    if (obj_name === "yAxisSet") {
      yAxisSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
  }

  chartTypeChange = value => {
    this.setState({
      selectValue: value
    });
  };

  submitClick = () => {
    return false;
    let smap1 = [],
      smap2 = [];
    let { method, test, treat1, treat2, resultArr1, resultArr2 } = this.state;
    let arr1 = [...JSON.parse(JSON.stringify(resultArr1))];
    let arr2 = [...JSON.parse(JSON.stringify(resultArr2))];
    let jmap = {
      treat1: treat1,
      treat2: treat2,
      arr1: resultArr1,
      arr2: resultArr2,
      method: method,
      test: test
    };
    arr1 = arr1.filter(item => item.status === true);
    arr1.forEach(item => {
      item.list.forEach(val => {
        if (val.status) {
          smap1.push(val.value);
        }
      });
    });

    arr2 = arr2.filter(item => item.status === true);
    arr2.forEach(item => {
      item.list.forEach(val => {
        if (val.status) {
          smap2.push(val.value);
        }
      });
    });

    handleFetchPostJson("imdiv/path2taxa/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap1: smap1,
      smap2: smap2,
      jmap: jmap,
      method: method,
      test: test
    }).then(res => {
      if (res && res.data.code === 2000) {
        message.success(`分析成功，记录号为：${res.data.rnumber}`);
        this.setState({
          recordValue: res.data.rnumber
        });
        this.sequence({
          project_id: this.state.project_id,
          record: res.data.rnumber
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/path2taxa_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({}, () => {
          this.setState({
            reSet: false
          });
          this.resizeChange();
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 保留分析设置参数
  saveAnalysisSet1 = params => {
    if (!params) return;
    let { arr, ...other } = params;
    let obj = params.method
      ? {}
      : {
          method: "0",
          test: "permanova"
        };
    this.setState({
      ...obj,
      ...other,
      resultArr1: arr
    });
  };

  saveAnalysisSet2 = params => {
    if (!params) return;
    let { arr, ...other } = params;
    let obj = params.method
      ? {}
      : {
          method: "0",
          test: "permanova"
        };
    this.setState({
      ...obj,
      ...other,
      resultArr2: arr
    });
  };

  // 分析记录
  recordSelect = value => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    window.location.href = this.state[`${type}_url`];
  };

  createPlan1 = () => {
    this.setState(state => ({
      newPlan1: state.newPlan1 ? false : true
    }));
  };

  createPlan2 = () => {
    this.setState(state => ({
      newPlan2: state.newPlan2 ? false : true
    }));
  };

  render() {
    const {
      chartSet_first,
      themeSet_first,
      legendSet_first,

      chartSet_second,
      themeSet_second,
      xAxisSet,
      yAxisSet,
      legendSet_second,

      /*
      
      
      
      */
      newPlan1,
      newPlan2,
      recordValue,
      renameVisible,
      renameArr,
      selectValue,

      method,
      lda,
      wilcoxon,
      wilcoxon_test,
      abund_pre,
      calculate,

      isDisplay
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="LEfSe分析"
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
                <div style={{ marginBottom: "15px" }}>
                  <AnalysisRecordComponent
                    {...{
                      long_chapter: long_chapter,
                      chapter: chapter,
                      // newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      renameVisible,
                      renameArr,
                      rename: false,
                      qzv: false
                    }}
                  />
                </div>

                <div>
                  <SelectOwnComponent
                    {...{
                      labelName: "图形类别",
                      selectValue: selectValue,
                      selectArr: [
                        {
                          value: "first_image",
                          name: "分类学分支图"
                        },
                        {
                          value: "second_image",
                          name: "LAD柱状图"
                        }
                      ],
                      selectChange: this.chartTypeChange
                    }}
                  />
                </div>
                <div className="project-overview"></div>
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
                <div className="project-overview left-process-overview"></div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs
              activeKey={this.state.activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={LEfSe_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        newPlan: newPlan1,
                        chapter: chapter,
                        createPlan: this.createPlan1,
                        long_chapter: long_chapter,
                        project_id: this.state.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet1
                      }}
                    />

                    <RadioAnalysisComponent
                      labelName="添加二级分组"
                      radioValue={isDisplay}
                      radioList={[
                        { value: true, name: "是" },
                        {
                          value: false,
                          name: "否"
                        }
                      ]}
                      radioChange={value => {
                        this.radioChange("isDisplay", value);
                      }}
                      isValue={true}
                    />

                    {isDisplay && (
                      <div className="lefse-content">
                        <AnalysisSetComponent
                          {...{
                            newPlan: newPlan2,
                            chapter: chapter,
                            createPlan: this.createPlan2,
                            long_chapter: long_chapter,
                            project_id: this.state.project_id,
                            recordValue: recordValue,
                            saveAnalysisSet: this.saveAnalysisSet2
                          }}
                        />
                      </div>
                    )}

                    <RadioAnalysisComponent
                      labelName="比较策略"
                      radioValue={method}
                      radioList={[
                        { value: "0", name: "all-against-all" },
                        {
                          value: "1",
                          name: "one-against-all"
                        }
                      ]}
                      radioChange={value => {
                        this.radioChange("method", value);
                      }}
                      isValue={true}
                    />

                    <InputAnalysisComponent
                      inputValue={lda}
                      inputAnalysisChange={value => {
                        this.inputAnalysisChange("lda", value);
                      }}
                      labelName="LDA阈值"
                      placeholder="取值范围：1~5整数"
                    />

                    <InputAnalysisComponent
                      inputValue={abund_pre}
                      inputAnalysisChange={value => {
                        this.inputAnalysisChange("abund_pre", value);
                      }}
                      labelName="丰度过滤阈值"
                      placeholder="取值范围：0~0.01小数"
                    />

                    <RadioAnalysisComponent
                      labelName="Wilcoxon检验"
                      radioValue={wilcoxon_test}
                      radioList={[
                        { value: "1", name: "是" },
                        {
                          value: "0",
                          name: "否"
                        }
                      ]}
                      radioChange={value => {
                        this.radioChange("wilcoxon_test", value);
                      }}
                      isValue={true}
                    />

                    <RadioAnalysisComponent
                      labelName="检验比较方式"
                      radioValue={wilcoxon}
                      radioList={[
                        { value: "1", name: "严格" },
                        {
                          value: "0",
                          name: "宽松"
                        }
                      ]}
                      radioChange={value => {
                        this.radioChange("wilcoxon", value);
                      }}
                      isValue={true}
                    />

                    <RadioAnalysisComponent
                      labelName="数据处理"
                      radioValue={calculate}
                      radioList={[
                        { value: "sample", name: "组内样本求均值" },
                        {
                          value: "group",
                          name: "按组求总体平均值"
                        }
                      ]}
                      radioChange={value => {
                        this.radioChange("calculate", value);
                      }}
                      isValue={true}
                      isOtherStyle={true}
                    />
                  </div>
                </div>
                <div className="button-container">
                  <div
                    className="form-content-button"
                    onClick={this.submitClick}
                  >
                    运行
                  </div>
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                {selectValue == "first_image" ? (
                  <div className="right-process-overview chart-adjustment-conatiner">
                    <Collapse
                      bordered={false}
                      defaultActiveKey={[]}
                      expandIcon={({ isActive }) => (
                        <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                      )}
                      onChange={this.collapseChangeFirst}
                    >
                      <Panel
                        header="全局设置"
                        key="chartSet_first"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <div className="adjustment-form-container">
                            <SelectComponent
                              labelName="图表颜色"
                              selectOptionsArr={["AAAS", "NPG"]}
                              value={chartSet_first.color_name}
                              selectChartChange={value =>
                                this.selectChartChangeFirst(
                                  value,
                                  "chartSet_first",
                                  "color_name"
                                )
                              }
                            />

                            <SelectComponent
                              labelName="最高分类水平"
                              selectOptionsArr={[
                                "class",
                                "order",
                                "family",
                                "genus",
                                "species"
                              ]}
                              value={chartSet_first.level_max}
                              selectChartChange={value =>
                                this.selectChartChangeFirst(
                                  value,
                                  "chartSet_first",
                                  "level_max"
                                )
                              }
                            />

                            <InputOtherComponent
                              labelName="LDA阈值"
                              placeholder="取值范围：[1,5],整数，一位小数"
                              inputChartChange={value =>
                                this.inputChartChangeFirst(
                                  value,
                                  "chartSet_first",
                                  "lda"
                                )
                              }
                              value={chartSet_first.lda}
                            />

                            <InputOtherComponent
                              labelName="分类水平阈值"
                              placeholder="取值范围：0~0.01"
                              inputChartChange={value =>
                                this.inputChartChangeFirst(
                                  value,
                                  "chartSet_first",
                                  "abund_aft"
                                )
                              }
                              value={chartSet_first.abund_aft}
                            />

                            <InputOtherComponent
                              labelName="分类水平数目"
                              placeholder="1~200整数"
                              addonBefore="LDA值TOP"
                              inputChartChange={value =>
                                this.inputChartChangeFirst(
                                  value,
                                  "chartSet_first",
                                  "top"
                                )
                              }
                              value={chartSet_first.top}
                            />

                            <RadioComponent
                              radioArr={[
                                { value: "italic", name: "是" },
                                { value: "plain", name: "否" }
                              ]}
                              value={chartSet_first.taxa_italic}
                              labelName="物种名斜体"
                              radioChartChange={this.radioChartChangeFirst}
                            />
                          </div>
                        </div>
                      </Panel>
                      <Panel
                        header="主标题设置"
                        key="themeSet_first"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="主标题样式"
                            bg_color={themeSet_first.main_title_color}
                            color_button={"color-button-first"}
                            inputChartChange={value =>
                              this.inputChartChangeFirst(
                                value,
                                "themeSet_first",
                                "main_title"
                              )
                            }
                            fontsizeValue={themeSet_first.main_title_size}
                            isImage={true}
                            fontValue={themeSet_first.main_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeFirst(
                                value,
                                type,
                                "themeSet_first",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="副标题样式"
                            bg_color={themeSet_first.subtitle_color}
                            color_button={"color-sub-button-first"}
                            fontsizeValue={themeSet_first.subtitle_size}
                            fontValue={themeSet_first.subtitle_font}
                            inputChartChange={value =>
                              this.inputChartChangeFirst(
                                value,
                                "themeSet_first",
                                "subtitle"
                              )
                            }
                            isImage={true}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeFirst(
                                value,
                                type,
                                "themeSet_first",
                                "tag"
                              );
                            }}
                          />
                        </div>
                      </Panel>
                      <Panel
                        header="图例设置"
                        key="legendSet_first"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="分组图例"
                            bg_color={legendSet_first.legend_title_color}
                            color_button={"color-button-legend-title-first"}
                            inputChartChange={value =>
                              this.inputChartChangeFirst(
                                value,
                                "legendSet_first",
                                "legend_title"
                              )
                            }
                            isImage={true}
                            fontsizeValue={legendSet_first.legend_title_size}
                            fontValue={legendSet_first.legend_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeFirst(
                                value,
                                type,
                                "legendSet_first",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="分组图例标签"
                            bg_color={legendSet_first.legend_text_color}
                            color_button={"color-button-legend-text-first"}
                            type="tag"
                            fontsizeValue={legendSet_first.legend_text_size}
                            fontValue={legendSet_first.legend_text_font}
                            isImage={true}
                            isLegend_pos={true}
                            legend_pos={legendSet_first.legend_pos1}
                            radioChartChange={value =>
                              this.radioChartChangeFirstLegend(
                                "legend_pos1",
                                value
                              )
                            }
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeFirst(
                                value,
                                type,
                                "legendSet_first",
                                "tag"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="物种图例"
                            bg_color={legendSet_first.legend_title_color2}
                            color_button={"color-button-legend-title-first2"}
                            inputChartChange={value =>
                              this.inputChartChangeFirst(
                                value,
                                "legendSet_first",
                                "legend_title2"
                              )
                            }
                            isImage={true}
                            fontsizeValue={legendSet_first.legend_title_size2}
                            fontValue={legendSet_first.legend_title_font2}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeFirst(
                                value,
                                type,
                                "legendSet_first",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="物种图例标签"
                            bg_color={legendSet_first.legend_text_color2}
                            color_button={"color-button-legend-text-first2"}
                            type="tag"
                            fontsizeValue={legendSet_first.legend_text_size2}
                            fontValue={legendSet_first.legend_text_font2}
                            isImage={true}
                            isLegend_pos={true}
                            legend_pos={legendSet_first.legend_pos2}
                            radioChartChange={value =>
                              this.radioChartChangeFirstLegend(
                                "legend_pos2",
                                value
                              )
                            }
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeFirst(
                                value,
                                type,
                                "legendSet_first",
                                "tag"
                              );
                            }}
                          />
                        </div>
                      </Panel>
                    </Collapse>
                  </div>
                ) : (
                  <div className="right-process-overview chart-adjustment-conatiner">
                    <Collapse
                      bordered={false}
                      defaultActiveKey={[]}
                      expandIcon={({ isActive }) => (
                        <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                      )}
                      onChange={this.collapseChangeSecond}
                    >
                      <Panel
                        header="全局设置"
                        key="chartSet_second"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <div className="adjustment-form-container">
                            <SelectComponent
                              labelName="图表颜色"
                              selectOptionsArr={["AAAS", "NPG"]}
                              value={chartSet_second.color_name}
                              selectChartChange={value =>
                                this.selectChartChangeSecond(
                                  value,
                                  "chartSet_second",
                                  "color_name"
                                )
                              }
                            />

                            <SelectComponent
                              labelName="最高分类水平"
                              selectOptionsArr={[
                                "class",
                                "order",
                                "family",
                                "genus",
                                "species"
                              ]}
                              value={chartSet_second.level_max}
                              selectChartChange={value =>
                                this.selectChartChangeSecond(
                                  value,
                                  "chartSet_second",
                                  "level_max"
                                )
                              }
                            />

                            <InputOtherComponent
                              labelName="LDA阈值"
                              placeholder="取值范围：[1,5],整数，一位小数"
                              inputChartChange={value =>
                                this.inputChartChangeSecond(
                                  value,
                                  "chartSet_second",
                                  "lda"
                                )
                              }
                              value={chartSet_second.lda}
                            />

                            <InputOtherComponent
                              labelName="分类水平数目"
                              placeholder="1~200整数"
                              addonBefore="LDA值TOP"
                              inputChartChange={value =>
                                this.inputChartChangeSecond(
                                  value,
                                  "chartSet_second",
                                  "top"
                                )
                              }
                              value={chartSet_second.top}
                            />

                            <RadioComponent
                              radioArr={[
                                { value: "italic", name: "是" },
                                { value: "plain", name: "否" }
                              ]}
                              value={chartSet_second.taxa_italic}
                              labelName="物种名斜体"
                              radioChartChange={this.radioChartChangeSecond}
                            />
                          </div>
                        </div>
                      </Panel>
                      <Panel
                        header="主标题设置"
                        key="themeSet_second"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="主标题样式"
                            bg_color={themeSet_second.main_title_color}
                            color_button={"color-button-second"}
                            inputChartChange={value =>
                              this.inputChartChangeSecond(
                                value,
                                "themeSet_second",
                                "main_title"
                              )
                            }
                            fontsizeValue={themeSet_second.main_title_size}
                            isImage={true}
                            fontValue={themeSet_second.main_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeSecond(
                                value,
                                type,
                                "themeSet_second",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="副标题样式"
                            bg_color={themeSet_second.subtitle_color}
                            color_button={"color-sub-button-second"}
                            fontsizeValue={themeSet_second.subtitle_size}
                            fontValue={themeSet_second.subtitle_font}
                            inputChartChange={value =>
                              this.inputChartChangeSecond(
                                value,
                                "themeSet_second",
                                "subtitle"
                              )
                            }
                            isImage={true}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeSecond(
                                value,
                                type,
                                "themeSet_second",
                                "tag"
                              );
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
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={xAxisSet.x_title_color}
                            color_button={"color-button-xAxis-title"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "xAxisSet",
                                "x_title"
                              )
                            }
                            fontsizeValue={xAxisSet.x_title_size}
                            fontValue={xAxisSet.x_title_font}
                            isImage={true}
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
                            color_button={"color-button-xAxis-text"}
                            type="tag"
                            isRotate={true}
                            rotateValue={xAxisSet.x_text_rotate}
                            fontsizeValue={xAxisSet.x_text_size}
                            fontValue={xAxisSet.x_text_font}
                            isImage={true}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "xAxisSet",
                                "tag"
                              );
                            }}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "xAxisSet",
                                "x_text_rotate"
                              )
                            }
                          />
                        </div>
                      </Panel>
                      <Panel
                        header="Y轴设置"
                        key="yAxisSet"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={yAxisSet.y_title_color}
                            color_button={"color-button-yAxis-title"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "yAxisSet",
                                "y_title"
                              )
                            }
                            fontsizeValue={yAxisSet.y_title_size}
                            fontValue={yAxisSet.y_title_font}
                            isImage={true}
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
                            color_button={"color-button-yAxis-text"}
                            type="tag"
                            isRotate={true}
                            rotateValue={yAxisSet.y_text_rotate}
                            fontsizeValue={yAxisSet.y_text_size}
                            fontValue={yAxisSet.y_text_font}
                            isImage={true}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "yAxisSet",
                                "tag"
                              );
                            }}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "yAxisSet",
                                "y_text_rotate"
                              )
                            }
                          />
                        </div>
                      </Panel>
                      <Panel
                        header="图例设置"
                        key="legendSet_second"
                        style={customPanelStyle}
                      >
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={legendSet_second.legend_title_color}
                            color_button={"color-button-legend-title-second"}
                            inputChartChange={value =>
                              this.inputChartChangeSecond(
                                value,
                                "legendSet_second",
                                "legend_title"
                              )
                            }
                            isImage={true}
                            fontsizeValue={legendSet_second.legend_title_size}
                            fontValue={legendSet_second.legend_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeSecond(
                                value,
                                type,
                                "legendSet_second",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={legendSet_second.legend_text_color}
                            color_button={"color-button-legend-text-second"}
                            type="tag"
                            fontsizeValue={legendSet_second.legend_text_size}
                            fontValue={legendSet_second.legend_text_font}
                            isImage={true}
                            isLegend_pos={true}
                            legend_pos={legendSet_second.legend_pos}
                            radioChartChange={value =>
                              this.radioChartChangeSecondLegend(
                                "legend_pos",
                                value
                              )
                            }
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChangeSecond(
                                value,
                                type,
                                "legendSet_second",
                                "tag"
                              );
                            }}
                          />
                        </div>
                      </Panel>
                    </Collapse>
                  </div>
                )}

                <div
                  className="update-chart-container"
                  style={{ paddingBottom: "10px" }}
                >
                  <div className="button-element" onClick={this.updateChart}>
                    更新绘图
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
export default LEfSe;
