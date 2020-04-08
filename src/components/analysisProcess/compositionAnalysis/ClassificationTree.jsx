import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Menu, Tooltip, Dropdown } from "antd";
import $ from "jquery";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import store from "../../../redux/config/Store";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import Zmage from "react-zmage";
import {
  RadioAnalysisComponent,
  SelectAnalysisComponent,
  InputAddonComponent,
  RadioWordwrap,
  SelectComponent,
  CheckboxComponent,
  ColpickComponent
} from "../../common/analysisCommon/FormComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import { classificationTree_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const reD = /^\d+$/;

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

const chartSet = {
  color_way: "AAAS",
  color_group: "AAAS",
  color_unit: "AAAS",
  taxon_number: "10",
  species: true,
  other_color: "#000000"
};
const themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000"
};
const unitSet = {
  u_level: "none",
  u_amount: "20",
  u_title_font: "Arial",
  u_title_size: "13",
  u_title_color: "#000000"
};
const legendSet = {
  l_title_one: "",
  l_title_two: "",
  l_title_font: "Arial",
  l_title_size: "13",
  l_title_color: "#000000",
  l_text_font: "Arial",
  l_text_size: "13",
  l_text_color: "#000000"
};
const long_chapter = "2_compositon/2.3_taxa_tree";
const chapter = "taxa_tree";
class ClassificationTree extends Component {
  constructor(props) {
    super(props);
    this.state = {
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      tableTitle: "OTU表格",
      reset: false,
      chartSet: {
        ...chartSet
      },
      themeSet: {
        ...themeSet
      },
      unitSet: {
        ...unitSet
      },
      legendSet: {
        ...legendSet
      },

      level_max: "genus",
      abund_aft: "0.0005",
      calculation: "sample",

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: []
    };

    this.project_id =
      store.getState().paramData.param_data &&
      store.getState().paramData.param_data.project_id;
  }

  componentDidMount() {}
  componentWillUnmount() {
    removeColPickMethod();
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
    this.setState({
      [name]: value
    });
  };

  selectChartChange = (value, obj_name, name) => {
    const { chartSet, legendSet } = this.state;
    if (obj_name === "chartSet") {
      if (name === "taxon_number") {
        if (value.length && !reD.test(value)) {
          return;
        }
      }
      chartSet[name] = value;
    } else if (obj_name === "legendSet") {
      legendSet[name] = value;
    }
    this.setState({
      chartSet,
      legendSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    console.log(1);
    const { themeSet, legendSet, unitSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "unitSet") {
      if (value.length && !reD.test(value)) {
        return;
      }
      unitSet[name] = value;
    } else {
      legendSet[name] = value;
    }
    this.setState({
      themeSet,
      legendSet,
      unitSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    console.log(2);
    const { unitSetthemeSet, unitSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
      } else {
        themeSet["main_title_size"] = value;
      }
    } else if (obj_name === "unitSet") {
      if (type === "font") {
        unitSet["u_title_font"] = value;
      } else {
        unitSet["u_title_size"] = value;
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet["l_title_font"] = value;
        } else {
          legendSet["l_title_size"] = value;
        }
      } else {
        if (type === "font") {
          legendSet["l_text_font"] = value;
        } else {
          legendSet["l_text_size"] = value;
        }
      }
    }
    this.setState({
      themeSet,
      unitSet,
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
        console.log(3);
        if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
        } else if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "unitSet") {
          themeSet[name] = `#${hex}`;
        } else {
          legendSet[name] = `#${hex}`;
        }
        this.setState({
          chartSet,
          themeSet,
          legendSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet",
          "chartSet",
          "other_color"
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
    if (key.includes("unitSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-unit",
          "unitSet",
          "u_title_color"
        );
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-legend-title",
          "legendSet",
          "l_title_color"
        );
        this.bindColpickMethods(
          "#color-button-legend-text",
          "legendSet",
          "l_text_color"
        );
      });
    }
  };

  submitClick = () => {
    return;
    let smap = [];
    let { treat, resultArr, level, c_level } = this.state;
    if (!resultArr.length) return;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      treat: treat,
      arr: resultArr
    };
    arr = arr.filter((item, index) => item.status === true);
    arr.forEach((item, index) => {
      item.list.forEach((val, i) => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (arr.length <= 1 || smap.length < 3) {
      message.warn("分组不能少于两个且总样品数不能少于3个！");
      return;
    }
    handleFetchPostJson(processApi.pcoa, {
      project_id: this.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      level: level,
      c_level: c_level
    }).then(res => {
      if (res && res.data && res.data.code === 2000) {
        message.success("运行成功！");
        this.setState({
          recordValue: res.data.rnumber
        });
        this.pcoaPlot(
          {
            project_id: this.project_id,
            record: res.data.rnumber
          },
          "exist"
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  pcoaPlot = (params, type) => {
    let symbolObj = {};
    let selectLeftArr = [];
    let { checkedArr, selected, iconSelectedArr, chartSet } = this.state;
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.pcoa_plot, params).then(res => {
      if (res.data && res.data.code === 2000) {
        let matrixData = res.data.table.table_data || [];
        let sampleData = res.data.show_data || [];
        let originalMatrix = dataReorganization(matrixData);
        let originalSample = dataReorganization(sampleData);
        res.data.table.list.forEach((item, index) => {
          legendClass[`.subsymbol-pca${index}`] = `.icon-pca${index}`;
          symbolObj[item.group] = d3.symbolCircle;
          selectLeftArr.push({
            name: item.group,
            value: `.subsymbol-pca${index}`
          });
          groupIndex[item.group] = index;
        });
        checkedArr.forEach((item, index) => {
          checkedArr[index].checked = false;
          selected[index] = index ? false : true;
        });
        checkedArr[1].disabled = res.data.table.line_add ? false : true;

        iconSelectedArr[1].disabled =
          res.data.table.type === "one" ? true : false;
        iconSelectedArr[2].disabled =
          res.data.table.type !== "three" ? true : false;
        this.setState(
          {
            selected,
            symbolObj,
            selectLeftArr,
            loading: false,
            reSet: true,
            checkedArr,
            axisType: "PC1_PC2",
            selectLeftValue: "A",
            selectRightValue: "circle",
            startIndex: 0,
            endIndex: 1,
            iconSelectedArr,
            chartSet: { ...chartSet },
            themeSet: { ...themeSet },
            xAxisSet: { ...xAxisSet },
            yAxisSet: { ...yAxisSet },
            c_level: res.data.c_level,
            level: "genus",
            lineAdd: res.data.table.line_add,
            chartType: res.data.table.type,
            xyAxis: res.data.table.axis,
            title: res.data.table.var,
            width: this.container.clientWidth,
            height: this.container.clientHeight,
            selectLeftValue: res.data.table.list[0].group,
            initialData: this.dataTransform(res.data.table.list),
            columns: originalMatrix.columns,
            originalData: originalMatrix.data,
            dataSource: originalMatrix.data,
            columns_backend: originalMatrix.columns,
            plainOptions: originalMatrix.plainOptions,
            matrixTable: originalMatrix,
            sampleTable: originalSample
          },
          () => {
            if (type === "exist") {
              if (chartSet.selectValue === "PCA") {
                this.chartUpdate();
              } else {
                this.drawScatter();
              }
            } else {
              this.drawPCA();
            }
            this.setState({
              reSet: false
            });
          }
        );
      } else {
        message.error(res.data.message);
        this.setState({
          loading: false
        });
      }
    });
  };

  updateChart = () => {};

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
      reSet,
      recordValue,
      newPlan,
      activeKey,
      treat,
      resultArr,
      tableTitle,
      plainOptions,
      columns,
      dataSource,
      level_max,
      abund_aft,
      calculation,
      chartSet,
      themeSet,
      unitSet,
      legendSet
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="物种组成分析" secondTitle="分类等级树图" />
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
                  </div>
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
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={classificationTree_data} />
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
                    <div style={{ marginTop: 15 }}>
                      <SelectAnalysisComponent
                        value={level_max}
                        selectOptionsArr={[
                          "phylum",
                          "class",
                          "order",
                          "family",
                          "genus",
                          "species"
                        ]}
                        labelName="最高分类水平"
                        selectChange={value =>
                          this.selectChange("level_max", value)
                        }
                        isValue={true}
                      />
                      <SelectAnalysisComponent
                        value={abund_aft}
                        selectOptionsArr={["0,0.005"]}
                        labelName="丰度阈值"
                        selectChange={value =>
                          this.selectChange("abund_aft", value)
                        }
                        isValue={true}
                      />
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
                          radioGroupSubStyle: {
                            marginRight: 0
                          },
                          labelNameStyle: {
                            marginRight: 44,
                            color: "rgba(0, 0, 0, 0.4)"
                          },
                          radioChange: e => this.selectChange("calculation", e)
                        }}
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
                          <SelectComponent
                            labelName="着色方式"
                            labelClass={true}
                            selectOptionsArr={["AAAS", "NPG"]}
                            value={chartSet.color_way}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_way"
                              )
                            }
                          />
                          <SelectComponent
                            labelName="分组颜色"
                            labelClass={true}
                            selectOptionsArr={["AAAS", "NPG"]}
                            value={chartSet.color_group}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_group"
                              )
                            }
                          />
                          <SelectComponent
                            labelName="分类单元颜色"
                            labelClass={true}
                            selectOptionsArr={["AAAS", "NPG"]}
                            value={chartSet.color_unit}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_unit"
                              )
                            }
                          />
                          <InputAddonComponent
                            {...{
                              labelName: "分类单元数目",
                              placeholder: "取值范围：5-50",
                              inputValue: chartSet.taxon_number,
                              onChange: e =>
                                this.selectChartChange(
                                  e.target.value,
                                  "chartSet",
                                  "taxon_number"
                                ),
                              inputStyle: {
                                width: 219,
                                marginLeft: 16
                              }
                            }}
                          />
                          <ColpickComponent
                            labelClass={true}
                            bg_color={chartSet.other_color}
                            color_button={"color-button-chartSet"}
                            label_name="Other颜色"
                          />
                          <RadioWordwrap
                            {...{
                              value: chartSet.species,
                              labelName: "数据处理",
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
                                marginTop: 15
                              },
                              radioGroupSubStyle: {
                                marginRight: 0
                              },
                              labelNameStyle: {
                                marginRight: 44,
                                fontWeight: "normal",
                                color: "rgba(0, 0, 0, 0.6)"
                              },
                              radioChange: e =>
                                this.selectChartChange(e, "chartSet", "species")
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
                      header="分类单元标签设置"
                      key="unitSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectComponent
                            selectOptionsArr={[
                              "none",
                              "phylum",
                              "class",
                              "order",
                              "family",
                              "genus",
                              "species"
                            ]}
                            value={unitSet.u_level}
                            labelName="水平"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "unitSet",
                                "u_level"
                              )
                            }
                          />
                        </div>
                        <InputAddonComponent
                          {...{
                            labelName: "数目",
                            onChange: e =>
                              this.inputChartChange(
                                e.target.value,
                                "unitSet",
                                "u_amount"
                              ),
                            value: unitSet.u_amount,
                            inputStyle: {
                              width: 220,
                              marginLeft: 62
                            }
                          }}
                        />
                        <TitleModalComponent
                          type="tag"
                          bg_color={unitSet.u_title_color}
                          color_button={"color-button-unit"}
                          fontsizeValue={unitSet.u_title_size}
                          fontValue={unitSet.u_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "unitSet");
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div style={{ marginBottom: 20 }}>
                          <InputAddonComponent
                            {...{
                              labelName: "标题1",
                              placeholder: "请输入分组/物种的标题",
                              onChange: e =>
                                this.inputChartChange(
                                  e.target.value,
                                  "legendSet",
                                  "l_title_one"
                                ),
                              value: legendSet.l_title_one,
                              inputStyle: {
                                width: 220,
                                marginLeft: 54
                              }
                            }}
                          />
                        </div>
                        <InputAddonComponent
                          {...{
                            labelName: "标题2",
                            placeholder: "请输入分类水平的标题",
                            onChange: e =>
                              this.inputChartChange(
                                e.target.value,
                                "legendSet",
                                "l_title_two"
                              ),
                            value: legendSet.l_title_two,
                            inputStyle: {
                              width: 220,
                              marginLeft: 54
                            }
                          }}
                        />
                        <TitleModalComponent
                          type="tag"
                          bg_color={legendSet.l_title_color}
                          color_button={"color-button-legend-title"}
                          fontsizeValue={legendSet.l_title_size}
                          fontValue={legendSet.l_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "legendSet");
                          }}
                        />
                        <TitleModalComponent
                          type="tag"
                          modalTitle="标签样式"
                          bg_color={legendSet.l_text_color}
                          color_button={"color-button-legend-text"}
                          fontsizeValue={legendSet.l_text_size}
                          fontValue={legendSet.l_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "legendSet");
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

export default ClassificationTree;
