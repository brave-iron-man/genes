import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import $ from "jquery";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle, reD } from "../../../utils/utils";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { UPGMA_data } from "../../../utils/collapseData";
import {
  SelectIconColumnComponent,
  valueArr,
  MultiCheckboxComponent,
  MultiSelectComponent,
  Transparency,
  SelectComponent,
  SelectAnalysisComponent,
  RadioWordwrap,
  ColpickComponent,
  InputAddonComponent
} from "../../common/analysisCommon/FormComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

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

const fontsizeArr = [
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
  // color_name: "first_color"
  color_species: "AAAS",
  color_group: "AAAS",
  bar_value: "yes",
  species: "10",
  object_name: "yes"
};
const themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000",
  main_text: "",
  main_text_font: "Arial",
  main_text_size: "13",
  main_text_color: "#000000"
};
const xAxisSet = {
  x_title_font: "Arial",
  x_title_size: "13",
  x_title_color: "#000000"
};
const yAxisSet = {
  y_title_font: "Arial",
  y_title_size: "13",
  y_title_color: "#000000"
};
const legendSet = {
  l_title: "",
  l_title_font: "Arial",
  l_title_size: "13",
  l_title_color: "#000000",
  l_text: "",
  l_text_font: "Arial",
  l_text_size: "13",
  l_text_color: "#000000",
  species_family: "Arial",
  species_size: "13",
  group_family: "Arial",
  group_size: "13",
  color_species: "#000000",
  color_group: "#000000"
};
const long_chapter = "4_beta_div/4.3_hclust";
const chapter = "3_hclust";
class UPGMA extends Component {
  constructor(props) {
    super(props);
    this.state = {
      reSet: false,
      chartSet: {
        ...chartSet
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
      legendSet: {
        ...legendSet
      },
      checkedArr: [
        {
          checked: false,
          txt: "添加样品名"
        },
        {
          checked: false,
          txt: "添加网格线"
        }
      ],

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: [],
      dm: "bray_curtis",
      method: "average",
      taxa: "genus"
    };

    this.project_id =
      store.getState().paramData.param_data &&
      store.getState().paramData.param_data.project_id;
  }

  componentDidMount() {}
  componentWillUnmount() {
    removeColPickMethod();
  }
  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };
  selectChartChange = (value, obj_name, name) => {
    let { chartSet } = this.state;
    if (obj_name === "chartSet") {
      if (name === "species" && value.length && !reD.test(value)) {
        return;
      }
      chartSet[name] = value;
    }

    this.setState({
      chartSet
    });
  };

  // 图表样式
  checkboxChartChange = (checked, index) => {
    let { checkedArr } = this.state;
    checkedArr[index].checked = checked;
    this.setState({
      checkedArr
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "legendSet") {
      legendSet[name] = value;
    }
    this.setState({
      themeSet,
      legendSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;

    if (obj_name === "themeSet") {
      if (style === "title") {
        if (type === "font") {
          themeSet["main_title_font"] = value;
        } else {
          themeSet["main_title_size"] = value;
        }
      } else {
        if (type === "font") {
          themeSet["main_text_font"] = value;
        } else {
          themeSet["main_text_size"] = value;
        }
      }
    } else if (obj_name === "xAxisSet") {
      if (type === "font") {
        xAxisSet["x_title_font"] = value;
      } else {
        xAxisSet["x_title_size"] = value;
      }
    } else if (obj_name === "yAxisSet") {
      if (type === "font") {
        yAxisSet["y_title_font"] = value;
      } else {
        yAxisSet["y_title_size"] = value;
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet["l_title_font"] = value;
        } else {
          legendSet["l_title_size"] = value;
        }
      } else if (style === "tag") {
        if (type === "font") {
          legendSet["l_text_font"] = value;
        } else {
          legendSet["l_text_size"] = value;
        }
      } else if (style === "species") {
        if (type === "font") {
          legendSet.species_family = value;
        } else {
          legendSet.species_size = value;
        }
      } else {
        if (type === "font") {
          legendSet.group_family = value;
        } else {
          legendSet.group_size = value;
        }
      }
    }
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else if (obj_name === "yAxisSet") {
          yAxisSet[name] = `#${hex}`;
        } else {
          legendSet[name] = `#${hex}`;
        }
        this.setState({
          themeSet,
          xAxisSet,
          yAxisSet,
          legendSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-theme-title",
          "themeSet",
          "main_title_color"
        );
        this.bindColpickMethods(
          "#color-button-theme-text",
          "themeSet",
          "main_text_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-xAxis",
          "xAxisSet",
          "x_title_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-yAxis",
          "yAxisSet",
          "y_title_color"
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
        this.bindColpickMethods(
          "#color-button-legend-species",
          "legendSet",
          "color_species"
        );
        this.bindColpickMethods(
          "#color-button-legend-group",
          "legendSet",
          "color_group"
        );
      });
    }
  };

  downloadTables = () => {
    window.location.href = this.state.tre_down_link;
  };
  submitClick = () => {
    return;
    let smap = [];
    let { treat, resultArr, method, c_level } = this.state;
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
      method: method,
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
    let { checkedArr, selected, iconSelectedArr } = this.state;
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
            method: res.data.dist,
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
              this.chartUpdate();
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
      recordValue,
      newPlan,
      activeKey,
      treat,
      resultArr,
      dm,
      method,
      taxa,
      checkedArr,
      reSet,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Beta多样性分析"
          secondTitle="UPGMA聚类分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="1">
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
                key="1"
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
                key="2"
              >
                <div className="project-overview left-process-overview">
                  <a onClick={this.downloadTables}>点击下载树文件</a>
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
                  <CollapseComponent collapseData={UPGMA_data} />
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
                        value={dm}
                        selectOptionsArr={[
                          "jaccard",
                          "abund_jaccard",
                          "bray_curtis",
                          "canberra",
                          "unweighted_unifrac",
                          "weighted_unifrac"
                        ]}
                        labelName="距离算法"
                        selectChange={value => this.selectChange("dm", value)}
                        isValue={true}
                      />
                      <SelectAnalysisComponent
                        value={method}
                        selectOptionsArr={[
                          "ward.D",
                          "ward.D2",
                          "single",
                          "complete",
                          "average",
                          "mcquitty",
                          "median",
                          "centroid"
                        ]}
                        labelName="聚类方式"
                        selectChange={value =>
                          this.selectChange("method", value)
                        }
                        isValue={true}
                      />
                    </div>
                    <SelectAnalysisComponent
                      value={taxa}
                      selectOptionsArr={[
                        "phylum",
                        "class",
                        "order",
                        "family",
                        "genus",
                        "species"
                      ]}
                      labelName="分类学水平"
                      selectChange={value => this.selectChange("taxa", value)}
                      isValue={true}
                    />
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
                            labelName="物种颜色"
                            selectOptionsArr={["AAAS", "NPG"]}
                            value={chartSet.color_species}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_species"
                              )
                            }
                          />
                          <SelectComponent
                            labelName="分组颜色"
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
                          {/* <SelectIconColumnComponent
                            value={chartSet.color_name}
                            labelName="图表颜色"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name"
                              )
                            }
                          /> */}
                          <RadioWordwrap
                            {...{
                              labelName: "柱状图",
                              value: chartSet.bar_value,
                              radioChange: value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "bar_value"
                                ),
                              radioArr: [
                                { name: "显示", value: "yes" },
                                { name: "不显示", value: "no" }
                              ],
                              labelNameStyle: {
                                fontFamily: "PingFang-SC-Medium, PingFang-SC",
                                fontWeight: 500,
                                color: "rgba(0, 0, 0, 0.6)",
                                marginRight: 48
                              },
                              radioStyle: {
                                marginTop: 15
                              }
                            }}
                          />
                          <InputAddonComponent
                            {...{
                              labelName: "物种数",
                              inputValue: chartSet.species,
                              placeholder: "取值范围：5-50",
                              onChange: e =>
                                this.selectChartChange(
                                  e.target.value,
                                  "chartSet",
                                  "species"
                                ),
                              inputAddonStyle: {
                                marginTop: 30
                              },
                              inputStyle: {
                                marginLeft: 48
                              }
                            }}
                          />
                          <RadioWordwrap
                            {...{
                              labelName: "物种名斜体",
                              value: chartSet.object_name,
                              radioChange: value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "object_name"
                                ),
                              radioArr: [
                                { name: "是", value: "yes" },
                                { name: "否", value: "no" }
                              ],
                              labelNameStyle: {
                                fontFamily: "PingFang-SC-Medium, PingFang-SC",
                                fontWeight: 500,
                                color: "rgba(0, 0, 0, 0.6)",
                                marginRight: 20
                              },
                              radioStyle: {
                                marginTop: 30
                              }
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
                          modalTitle="主标题样式"
                          bg_color={themeSet.main_title_color}
                          color_button={"color-button-theme-title"}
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
                            this.selecteOtherChange(
                              value,
                              type,
                              "themeSet",
                              "title"
                            );
                          }}
                        />
                        <TitleModalComponent
                          modalTitle="副标题样式"
                          bg_color={themeSet.main_text_color}
                          color_button={"color-button-theme-text"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "themeSet",
                              "main_text"
                            )
                          }
                          fontsizeValue={themeSet.main_text_size}
                          fontValue={themeSet.main_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "themeSet",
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
                          type="tag"
                          modalTitle="标签格式"
                          bg_color={xAxisSet.x_title_color}
                          color_button={"color-button-xAxis"}
                          fontsizeValue={xAxisSet.x_title_size}
                          fontValue={xAxisSet.x_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "xAxisSet");
                          }}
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
                          type="tag"
                          modalTitle="标签格式"
                          bg_color={yAxisSet.y_title_color}
                          color_button={"color-button-yAxis"}
                          fontsizeValue={yAxisSet.y_title_size}
                          fontValue={yAxisSet.y_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "yAxisSet");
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
                          modalTitle="分组图例"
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
                        <MultiSelectComponent
                          {...{
                            labelName: "标签字体",
                            selectLeftValue: legendSet.species_family,
                            selectRightValue: legendSet.species_size,
                            selectLeftArr: fontFamilyArr,
                            selectRightArr: fontsizeArr,
                            selectLeftChange: value =>
                              this.selecteOtherChange(
                                value,
                                "font",
                                "legendSet",
                                "species"
                              ),
                            selectRightChange: value =>
                              this.selecteOtherChange(
                                value,
                                "size",
                                "legendSet",
                                "species"
                              ),
                            selectStyle: {
                              marginLeft: 34
                            },
                            selectLeftStyle: {
                              fontWeight: "normal"
                            },
                            selectRightStyle: {
                              fontWeight: "normal"
                            }
                          }}
                        />
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            bg_color={legendSet.color_species}
                            color_button={"color-button-legend-species"}
                            label_name="颜色"
                          />
                        </div>
                        <TitleModalComponent
                          modalTitle="物种图例"
                          bg_color={legendSet.l_title_color}
                          color_button={"color-button-legend-text"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "legendSet", "l_text")
                          }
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
                        <MultiSelectComponent
                          {...{
                            labelName: "标签字体",
                            selectLeftValue: legendSet.group_family,
                            selectRightValue: legendSet.group_size,
                            selectLeftArr: fontFamilyArr,
                            selectRightArr: fontsizeArr,
                            selectLeftChange: value =>
                              this.selecteOtherChange(
                                value,
                                "font",
                                "legendSet",
                                "group"
                              ),
                            selectRightChange: value =>
                              this.selecteOtherChange(
                                value,
                                "size",
                                "legendSet",
                                "group"
                              ),
                            selectStyle: {
                              marginLeft: 34
                            },
                            selectLeftStyle: {
                              fontWeight: "normal"
                            },
                            selectRightStyle: {
                              fontWeight: "normal"
                            }
                          }}
                        />
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            bg_color={legendSet.color_group}
                            color_button={"color-button-legend-group"}
                            label_name="颜色"
                          />
                        </div>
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
export default UPGMA;
