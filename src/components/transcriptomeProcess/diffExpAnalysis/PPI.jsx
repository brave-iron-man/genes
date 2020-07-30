import * as d3 from "d3";
import $ from "jquery";
import React, { Component } from "react";
import { Tabs, Icon, Collapse, Tooltip, message, Dropdown, Menu } from "antd";
import store from "../../../redux/config/Store";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { common_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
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
const { TabPane } = Tabs;
const { Panel } = Collapse;
const exportArr = [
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
const flatArr = [
  {
    name: "节点属性表",
    type: "nodeTable"
  },
  {
    name: "互作关系表",
    type: "relationalTable"
  }
];
const long_chapter = "5_diffExp/5.8_PPI";
const chapter = "PPI";
class PPI extends Component {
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
      tableTitle: "节点属性表",

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: [],
      isFoldL: false,
      runBool: false,
      is_async: false
    };
  }

  componentDidMount() {
    // $(window).bind("resize", this.resizeFn);
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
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
      labelColors,
      venn_data,
      flower_data,
      barCircle
    } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        // if (obj_name === "chartSet") {
        //   this.state.chartSet[name] = `#${hex}`;
        // } else if (obj_name === "themeSet") {
        //   this.state.themeSet[name] = `#${hex}`;
        // } else if (obj_name === "classSet") {
        //   this.state.classSet[name] = `#${hex}`;
        //   if (name === "sample_color") {
        //     let index = selectArr.indexOf(this.state.classSet.sample);
        //     labelColors[index] = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`;
        //   } else {
        //     let index = selectArr.indexOf(this.state.classSet.sampleBg);
        //     colors[index] = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`;
        //   }
        // } else if (obj_name === "labelSet") {
        //   this.state.labelSet[name] = `#${hex}`;
        // } else if (obj_name === "xAxisSet") {
        //   this.state.xAxisSet[name] = `#${hex}`;
        // } else if (obj_name === "yAxisSet") {
        //   this.state.yAxisSet[name] = `#${hex}`;
        // }
        // this.setState(
        //   {
        //     chartSet: this.state.chartSet,
        //     themeSet: this.state.themeSet,
        //     classSet: this.state.classSet,
        //     xAxisSet: this.state.xAxisSet,
        //     yAxisSet: this.state.yAxisSet,
        //     labelSet: this.state.labelSet,
        //     numberSet: this.state.numberSet,
        //     colors,
        //     labelColors
        //   },
        //   () => {
        //     if (this.state.chartSet.plot_mode === "venn" && venn_data.length) {
        //       this.vennFn();
        //     } else if (
        //       this.state.chartSet.plot_mode === "flower" &&
        //       flower_data.length
        //     ) {
        //       this.flowerUpdate();
        //     } else if (barCircle.length) {
        //       this.updateDraw();
        //     }
        //   }
        // );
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
    // this.expreRecord(params, "record");
  };

  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  // 绘图导出或打印文件
  exportFile = type => {
    // const {
    //   width,
    //   height,
    //   barCircle,
    //   venn_data,
    //   flower_data,
    //   chartSet
    // } = this.state;
    // if (
    //   (chartSet.plot_mode === "venn" && !venn_data.length) ||
    //   (chartSet.plot_mode === "flower" && !flower_data.length) ||
    //   (chartSet.plot_mode === "difference" && !barCircle.length)
    // ) {
    //   message.error("暂无数据！");
    //   return;
    // }
    // if (chartSet.plot_mode === "venn") {
    //   if (type === "png") {
    //     $("#venn-container-format-png").click();
    //   } else {
    //     $("#venn-container-format-svg").click();
    //   }
    // } else {
    //   let svg = document.querySelector(
    //     `#${chartSet.plot_mode === "flower" ? "svg" : "svg-express"}`
    //   );
    //   let xml = new XMLSerializer().serializeToString(svg);
    //   handleFetchPostJson("transformer/svg", {
    //     source: xml,
    //     prefix: chartSet.plot_mode === "flower" ? "花瓣图" : "upset",
    //     type: type,
    //     size: [width, height]
    //   })
    //     .then(res => {
    //       if (res.data.errMsg === "ok") {
    //         window.location.href = res.data.file_url;
    //       } else {
    //         message.error("下载失败！");
    //       }
    //     })
    //     .catch(err => {
    //       message.error("下载失败！");
    //     });
    // }
  };

  resizeChange = () => {
    const { chartSet, flower_data, venn_data, barCircle } = this.state;
    let winWidth = window.screen.width;
    let centerWidth = winWidth - 790;
    this.setState(
      {
        width:
          this.container.clientWidth > centerWidth
            ? centerWidth
            : this.container.clientWidth,
        height: this.container.clientHeight
      },
      () => {
        // if (chartSet.plot_mode === "flower" && flower_data.length) {
        //   this.flowerUpdate();
        // } else if (chartSet.plot_mode === "venn" && venn_data.length) {
        //   this.vennFn();
        // } else if (barCircle.length) {
        //   this.updateDraw();
        // }
      }
    );
  };

  foldCallBack = value => {
    this.setState(
      {
        isFold: value
      },
      () => {
        // this.resizeChange();
      }
    );
  };
  render() {
    const {
      activeKey,
      tableTitle,
      plainOptions,
      columns,
      dataSource,
      reSet,
      newPlan,
      recordValue,
      isFold
    } = this.state;
    const menu = (
      <Menu>
        {flatArr.map((item, index) => (
          <Menu.Item key={item.type}>
            <div
              style={{
                textAlign: "center",
                color: tableTitle === item.name ? "#1d6af2" : "inherit"
              }}
              onClick={() => {
                this.setState(
                  {
                    reSet: true,
                    // tab: item.type,
                    tableTitle: item.name
                    // columns: this.state[item.type].columns,
                    // originalData: this.state[item.type].data,
                    // dataSource: this.state[item.type].data,
                    // columns_backend: this.state[item.type].columns,
                    // plainOptions: this.state[item.type].plainOptions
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
        <TranscriptomeHeaderComponent
          firstTitle="表达量分析"
          secondTitle="蛋白网络互作分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" className="lp-content-center">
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
                    width: "100%"
                  }}
                >
                  <div style={{ position: "relative", marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        // refresh: true,
                        refresh: true,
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
            <IconFoldComponent
              isFold={isFold}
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
                  <CollapseComponent collapseData={common_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container"></div>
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
                        <div className="adjustment-form-container"></div>
                      </div>
                    </Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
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
export default PPI;
