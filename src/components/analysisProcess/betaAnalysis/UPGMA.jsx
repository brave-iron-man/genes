import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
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
  SelectAnalysisComponent
} from "../../common/analysisCommon/FormComponent";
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

const chartSet = {
  color_name: "first_color"
};
const themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000"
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

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };
  selectChartChange = (value, obj_name, name) => {
    let { chartSet, initialData, axisType, startIndex, endIndex } = this.state;
    if (obj_name === "chartSet") {
      if (name === "color_name") {
        initialData.forEach((item, index) => {
          d3.selectAll(`.polygon-pca${index}`)
            .attr("fill", `${valueArr[value][index]}`)
            .attr("stroke", `${valueArr[value][index]}`);

          d3.selectAll(`.subhull-pca${index}`)
            .attr("fill", `${valueArr[value][index]}`)
            .attr("stroke", `${valueArr[value][index]}`);

          d3.selectAll(`.subline-pca${index}`).attr(
            "stroke",
            `${valueArr[value][index]}`
          );

          d3.selectAll(`.subsymbol-pca${index}`)
            .attr("fill", `${valueArr[value][index]}`)
            .attr("color", `${valueArr[value][index]}`);

          d3.select(`.icon-pca${index}`).attr(
            "fill",
            `${valueArr[value][index]}`
          );
        });
      } else if (name === "xValue") {
        if (value === chartSet.yValue) {
          message.warn("X轴不能和Y轴的值相同！");
          return;
        } else {
          startIndex = value === "PC1" ? 0 : value === "PC2" ? 1 : 2;
          axisType = value + "_" + chartSet.yValue;
          this.setState(
            {
              axisType,
              startIndex
            },
            () => {
              this.chartUpdate();
            }
          );
        }
      } else if (name === "yValue") {
        if (value === chartSet.xValue) {
          message.warn("Y轴不能和X轴的值相同！");
          return;
        } else {
          endIndex = value === "PC1" ? 0 : value === "PC2" ? 1 : 2;
          axisType = chartSet.xValue + "_" + value;
          this.setState(
            {
              axisType,
              endIndex
            },
            () => {
              this.chartUpdate();
            }
          );
        }
      } else {
        this.setState({}, () => {
          this.chartUpdate();
        });
      }
    }
    chartSet[name] = value;
    this.setState({
      chartSet
    });
  };

  // 图表样式
  checkboxChartChange = (checked, index) => {
    let { checkedArr, initialData } = this.state;
    checkedArr[index].checked = checked;
    if (!index) {
      d3.selectAll(".x-grid-pca").attr(
        "visibility",
        checked ? "visible" : "hidden"
      );
      d3.selectAll(".y-grid-pca").attr(
        "visibility",
        checked ? "visible" : "hidden"
      );
      d3.selectAll(".line-xAxis-pca line").attr(
        "visibility",
        checkedArr[2].checked ? "visible" : checked ? "visible" : "hidden"
      );
      d3.selectAll(".line-yAxis-pca line").attr(
        "visibility",
        checkedArr[2].checked ? "visible" : checked ? "visible" : "hidden"
      );
    } else if (index === 1) {
      if (checked) {
        this.lineFn();
      } else {
        d3.select(".line-pca")
          .attr("visible", "false")
          .selectAll(".subline-pca")
          .attr("visibility", "hidden");
      }
    } else {
      d3.selectAll(".line-xAxis-pca line").attr(
        "visibility",
        checkedArr[0].checked ? "visible" : checked ? "visible" : "hidden"
      );
      d3.selectAll(".line-yAxis-pca line").attr(
        "visibility",
        checkedArr[0].checked ? "visible" : checked ? "visible" : "hidden"
      );
      d3.select(".line-xcenter-pca line").attr(
        "visibility",
        checked ? "visible" : "hidden"
      );
      d3.select(".line-ycenter-pca line").attr(
        "visibility",
        checked ? "visible" : "hidden"
      );
    }

    this.setState({
      checkedArr
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const {
      themeSet,
      xAxisSet,
      yAxisSet,
      title,
      startIndex,
      endIndex
    } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      d3.select(".t-title-pca text").text(value);
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      d3.select(".x-title-pca text").text(`${value}[${title[startIndex]}]`);
    } else {
      yAxisSet[name] = value;
      d3.select(".y-title-pca text").text(`${value}[${title[endIndex]}]`);
    }
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    let tTitle = d3.select(".t-title-pca text");
    let xTitle = d3.select(".x-title-pca text");
    let yTitle = d3.select(".y-title-pca text");
    let xStyle = d3.selectAll(".xAxis-pca text");
    let yStyle = d3.selectAll(".yAxis-pca text");

    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
        tTitle.attr("font-family", value);
      } else {
        themeSet["main_title_size"] = value;
        tTitle.attr("font-size", value);
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
          xTitle.attr("font-family", value);
        } else {
          xAxisSet["x_title_size"] = value;
          xTitle.attr("font-size", value);
        }
      } else {
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
          xStyle.attr("font-family", value);
        } else {
          xAxisSet["x_text_size"] = value;
          xStyle.attr("font-size", value);
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
          yTitle.attr("font-family", value);
        } else {
          yAxisSet["y_title_size"] = value;
          yTitle.attr("font-size", value);
        }
      } else {
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
          yStyle.attr("font-family", value);
        } else {
          yAxisSet["y_text_size"] = value;
          yStyle.attr("font-size", value);
        }
      }
    }
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          d3.select(".t-title-pca text").attr("fill", `#${hex}`);
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
          if (name === "x_title_color") {
            d3.select(".x-title-pca text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".xAxis-pca text").attr("fill", `#${hex}`);
          }
        } else {
          yAxisSet[name] = `#${hex}`;
          if (name === "y_title_color") {
            d3.select(".y-title-pca text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".yAxis-pca text").attr("fill", `#${hex}`);
          }
        }
        this.setState({
          themeSet,
          xAxisSet,
          yAxisSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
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
      themeSet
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
                          <MultiCheckboxComponent
                            {...{
                              labelName: "图表样式",
                              checkedArr: checkedArr,
                              checkedContainer: {
                                marginTop: 15
                              },
                              checkboxStyle: {
                                marginRight: 5,
                                marginBottom: 15
                              },
                              checkboxChartChange: this.checkboxChartChange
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
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    ></Panel>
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
export default UPGMA;
