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
  SelectColpickComponent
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
const flatArr = [
  {
    name: "树文件",
    type: "treeTable"
  },
  {
    name: "差异OTU表格",
    type: "otuTable"
  },
  {
    name: "P值显著性分析表格",
    type: "analysisTable"
  }
];

const chartSet = {
  color_name: "AAAS",
  com_experience: false,
  color_shape: "#000000",
  shape: "星形"
};
const themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000"
};
const legendSet = {
  l_title: "",
  l_title_font: "Arial",
  l_title_size: "13",
  l_title_color: "#000000",
  l_text_font: "Arial",
  l_text_size: "13",
  l_text_color: "#000000"
};
const long_chapter = "2_compositon/2.4_graphlan";
const chapter = "graphlan";
class GraPhlAn extends Component {
  constructor(props) {
    super(props);
    this.state = {
      reSet: false,
      tab: "treeTable",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      tableTitle: "树文件",

      asvValue: "",
      unitNumber: "",
      name: "",
      unitLevel: "phylum",
      shape: "phylum",
      dataProcess: "None",
      chartSet: {
        ...chartSet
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
    if (name === "asvValue" || name === "unitNumber" || name === "name") {
      if (value.length && !reD.test(value)) {
        return;
      }
    }
    this.setState({
      [name]: value
    });
  };

  selectChartChange = (value, obj_name, name) => {
    const { chartSet, legendSet } = this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
    } else if (obj_name === "legendSet") {
      legendSet[name] = value;
    }
    this.setState({
      chartSet,
      legendSet
    });
  };

  checkboxChartChange = (value, type, name) => {
    const { chartSet } = this.state;
    chartSet[name] = value;
    this.setState({
      chartSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else {
      legendSet[name] = value;
    }
    this.setState({
      themeSet,
      legendSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
      } else {
        themeSet["main_title_size"] = value;
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet["x_title_font"] = value;
        } else {
          legendSet["x_title_size"] = value;
        }
      } else {
        if (type === "font") {
          legendSet["x_text_font"] = value;
        } else {
          legendSet["x_text_size"] = value;
        }
      }
    }
    this.setState({
      themeSet,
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
        } else {
          legendSet[name] = `#${hex}`;
        }
        this.setState({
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
          "#color-button-chart",
          "chartSet",
          "color_shape"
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
            legendSet: { ...legendSet },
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
      chartSet,
      themeSet,
      legendSet,
      asvValue,
      unitNumber,
      name,
      unitLevel,
      shape,
      dataProcess,
      tableTitle,
      plainOptions,
      columns,
      dataSource,
      tab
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
          secondTitle="GraPhlAn进化树图"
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
                          icon="icon-form"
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
                        saveAnalysisSet: this.saveAnalysisSet
                      }}
                    />
                    <InputAddonComponent
                      {...{
                        value: asvValue,
                        labelName: "ASV数目",
                        addonBefore: "丰度排名top",
                        placeholder: "请输入50-2000的整数",
                        onChange: e =>
                          this.selectChange("asvValue", e.target.value),
                        labelNameStyle: {
                          color: "rgba(0, 0, 0, 0.4)"
                        },
                        inputStyle: {
                          width: 235,
                          marginLeft: 45
                        }
                      }}
                    />
                    <div style={{ marginTop: 30 }}>着色分类</div>
                    <div style={{ marginTop: 15 }}>
                      <SelectAnalysisComponent
                        value={unitLevel}
                        selectOptionsArr={[
                          "phylum",
                          "class",
                          "order",
                          "family",
                          "genus",
                          "species"
                        ]}
                        labelName="单元水平"
                        selectChange={value =>
                          this.selectChange("unitLevel", value)
                        }
                        isValue={true}
                      />
                      <InputAddonComponent
                        {...{
                          value: unitNumber,
                          labelName: "单元数目",
                          // addonBefore: "丰度排名top",
                          placeholder: "请输入1-20内的整数",
                          onChange: e =>
                            this.selectChange("unitNumber", e.target.value),
                          labelNameStyle: {
                            color: "rgba(0, 0, 0, 0.4)"
                          },
                          inputStyle: {
                            width: 180,
                            marginLeft: 45
                          }
                        }}
                      />
                    </div>
                    <div style={{ marginTop: 30 }}>节点标记</div>
                    <div style={{ marginTop: 15 }}>
                      <SelectAnalysisComponent
                        value={shape}
                        selectOptionsArr={[
                          "phylum",
                          "class",
                          "order",
                          "family",
                          "genus",
                          "species"
                        ]}
                        labelName="形状"
                        selectChange={value =>
                          this.selectChange("shape", value)
                        }
                        isValue={true}
                      />
                      <InputAddonComponent
                        {...{
                          value: name,
                          labelName: "名称",
                          placeholder: "请输入1-20内的整数",
                          onChange: e =>
                            this.selectChange("name", e.target.value),
                          labelNameStyle: {
                            color: "rgba(0, 0, 0, 0.4)"
                          },
                          inputStyle: {
                            width: 180,
                            marginLeft: 72
                          }
                        }}
                      />
                      <RadioWordwrap
                        {...{
                          value: dataProcess,
                          labelName: "数据处理",
                          radioArr: [
                            {
                              name: "无",
                              value: "None"
                            },
                            {
                              name: "按组求总体平均值",
                              value: "have"
                            }
                          ],
                          radioStyle: {
                            marginTop: 15
                          },
                          labelNameStyle: {
                            marginRight: 44,
                            color: "rgba(0, 0, 0, 0.4)"
                          },
                          radioChange: e => this.selectChange("dataProcess", e)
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
                            labelName="点的颜色"
                            selectOptionsArr={["AAAS", "NPG"]}
                            value={chartSet.color_name}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name"
                              )
                            }
                          />
                          <CheckboxComponent
                            {...{
                              labelName: "图表样式",
                              checked: chartSet.com_experience,
                              checkboxName: "添加差异比较和检验",
                              checkboxChartChange: value =>
                                this.checkboxChartChange(
                                  value,
                                  "chartSet",
                                  "com_experience"
                                )
                            }}
                          />
                          <SelectColpickComponent
                            {...{
                              colorId: "color-button-chart",
                              labelName: "形状颜色",
                              selectValue: chartSet.shape,
                              selectArr: ["星形", "三角形"],
                              selectChange: value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "shape"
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
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={legendSet.l_title_color}
                          color_button={"color-button-legend-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "legendSet", "l_title")
                          }
                          fontsizeValue={legendSet.l_title_size}
                          fontValue={legendSet.l_title_font}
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
                          modalTitle="标签样式"
                          bg_color={legendSet.l_text_color}
                          color_button={"color-button-legend-text"}
                          fontsizeValue={legendSet.l_text_size}
                          fontValue={legendSet.l_text_font}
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
export default GraPhlAn;
