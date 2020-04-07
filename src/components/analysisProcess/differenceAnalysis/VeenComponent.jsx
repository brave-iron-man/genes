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
import { IconFont } from "../../common/IconFontComponent";
import {
  SelectIconColumnComponent,
  valueArr,
  SelectOtherComponent,
  ColpickComponent,
  SelectComponent,
  SelectColor
} from "../../common/analysisCommon/FormComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import { veenComponent_data } from "../../../utils/collapseData";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce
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
  color_name: "first_color"
};

const themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000"
};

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
      themeSet: {
        ...themeSet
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
              if (chartSet.selectValue === "PCA") {
                this.chartUpdate();
              } else {
                this.scatterUpdate();
              }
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
              if (chartSet.selectValue === "PCA") {
                this.chartUpdate();
              } else {
                this.scatterUpdate();
              }
            }
          );
        }
      } else {
        this.setState({}, () => {
          this.scatterUpdate();
        });
      }
    }
    chartSet[name] = value;
    this.setState({
      chartSet
    });
  };

  selectClick = () => {};

  inputChartChange = (value, obj_name, name) => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      title,
      startIndex,
      endIndex
    } = this.state;
    // if (obj_name === "themeSet") {
    //   themeSet[name] = value;
    //   if (chartSet.selectValue === "PCA") {
    //     d3.select(".t-title-pca text").text(value);
    //   } else {
    //     d3.select(".t-title-scatter text").text(value);
    //   }
    // } else if (obj_name === "xAxisSet") {
    //   xAxisSet[name] = value;
    //   if (chartSet.selectValue === "PCA") {
    //     d3.select(".x-title-pca text").text(`${value}[${title[startIndex]}]`);
    //   } else {
    //     d3.select(".x-title-scatter text").text(
    //       `${value}[${title[startIndex]}]`
    //     );
    //   }
    // } else {
    //   yAxisSet[name] = value;
    //   if (chartSet.selectValue === "PCA") {
    //     d3.select(".y-title-pca text").text(`${value}[${title[endIndex]}]`);
    //   } else {
    //     d3.select(".y-title-scatter text").text(`${value}[${title[endIndex]}]`);
    //   }
    // }
    // this.setState({
    //   themeSet,
    //   xAxisSet,
    //   yAxisSet
    // });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { chartSet, themeSet, xAxisSet, yAxisSet } = this.state;
    let tTitle = d3.select(".t-title-pca text");
    let xTitle = d3.select(".x-title-pca text");
    let yTitle = d3.select(".y-title-pca text");
    let xStyle = d3.selectAll(".xAxis-pca text");
    let yStyle = d3.selectAll(".yAxis-pca text");

    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
        if (chartSet.selectValue === "PCA") {
          tTitle.attr("font-family", value);
        } else {
          d3.select(".t-title-scatter text").attr("font-family", value);
        }
      } else {
        themeSet["main_title_size"] = value;
        if (chartSet.selectValue === "PCA") {
          tTitle.attr("font-size", value);
        } else {
          d3.select(".t-title-scatter text").attr("font-size", value);
        }
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
          if (chartSet.selectValue === "PCA") {
            xTitle.attr("font-family", value);
          } else {
            d3.select(".x-title-scatter text").attr("font-family", value);
          }
        } else {
          xAxisSet["x_title_size"] = value;
          if (chartSet.selectValue === "PCA") {
            xTitle.attr("font-size", value);
          } else {
            d3.select(".x-title-scatter text").attr("font-size", value);
          }
        }
      } else {
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
          if (chartSet.selectValue === "PCA") {
            xStyle.attr("font-family", value);
          } else {
            d3.selectAll(".xAxis-scatter text").attr("font-family", value);
          }
        } else {
          xAxisSet["x_text_size"] = value;
          if (chartSet.selectValue === "PCA") {
            xStyle.attr("font-size", value);
          } else {
            d3.selectAll(".xAxis-scatter text").attr("font-size", value);
          }
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
          if (chartSet.selectValue === "PCA") {
            yTitle.attr("font-family", value);
          } else {
            d3.select(".y-title-scatter text").attr("font-family", value);
          }
        } else {
          yAxisSet["y_title_size"] = value;
          if (chartSet.selectValue === "PCA") {
            yTitle.attr("font-size", value);
          } else {
            d3.select(".y-title-scatter text").attr("font-size", value);
          }
        }
      } else {
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
          if (chartSet.selectValue === "PCA") {
            yStyle.attr("font-family", value);
          } else {
            d3.selectAll(".yAxis-scatter text").attr("font-family", value);
          }
        } else {
          yAxisSet["y_text_size"] = value;
          if (chartSet.selectValue === "PCA") {
            yStyle.attr("font-size", value);
          } else {
            d3.selectAll(".yAxis-scatter text").attr("font-size", value);
          }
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
      themeSet,
      labelSet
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
                          {/* <div className="form-details">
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
                          </div> */}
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
                      header="类别设置"
                      key="classSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <div>文本样式</div>
                          <SelectComponent
                            selectOptionsArr={fontFamilyArr}
                            value={"Arial"}
                            labelName="字体"
                            defaulBool={true}
                            selectChartChange={value =>
                              this
                                .selectChartChange
                                // value,
                                // "chartSet",
                                // "scatterSymbol"
                                ()
                            }
                          />
                          <SelectComponent
                            selectOptionsArr={fontSizeArr}
                            value={"13"}
                            labelName="字号"
                            defaulBool={true}
                            selectChartChange={value =>
                              this
                                .selectChartChange
                                // value,
                                // "chartSet",
                                // "scatterSymbol"
                                ()
                            }
                          />
                          <SelectColor
                            {...{
                              labelName: "颜色",
                              selectValue: "A",
                              selectArr: ["A", "B"],
                              selectColor: "red"
                            }}
                          />
                          <SelectColor
                            {...{
                              labelName: "填充图形",
                              selectValue: "A",
                              selectArr: ["A", "B"],
                              selectColor: "red"
                            }}
                          />
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="数值设置"
                      key="numberSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          type="tag"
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
