import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Select } from "antd";
import Highcharts from "highcharts";
import Highcharts3D from "highcharts/highcharts-3d";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import { customPanelStyle } from "../../../utils/utils";
import { inDelnotes_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import {
  removeColPickMethod,
  getOldMethod,
  getCategoryMethod,
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization
} from "../../../utils/tableMethods";
import { SelectIconArrComponent } from "../../common/bsaComponent/BsaAnalysisComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  IconFoldComponent,
  valueArr,
  coloArr,
  SelectIconColumnComponent
} from "../../common/analysisCommon/FormComponent";
import BsaRecordComponent from "../../common/bsaComponent/BsaRecordComponent";
import { longChapter } from "../../common/bsaComponent/BsaAnalysisComponent";
import store from "../../../redux/config/Store";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import api from "../../../fetch/bsaAnalysisApi";
import $ from "jquery";
Highcharts3D(Highcharts);

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;

const iconSelectedArr = [
  {
    icon: "icon-g_pie_chart",
    iconActive: "icon-pie_chart",
    name: "饼图"
  },
  {
    icon: "icon-g_circular_graph1",
    iconActive: "icon-circular_graph1",
    name: "圆环图"
  },
  {
    icon: "icon-g_3d_pie_chart",
    iconActive: "icon-3d_pie_chart",
    name: "3D饼图"
  }
];

class InDelnotes extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSpin: false,
      activeKey: "1",
      project_id:
        store.getState().bsaAnalysis.bsaAnalysis_data &&
        store.getState().bsaAnalysis.bsaAnalysis_data.project_id,
      chartSet: {
        color_name: "third_color",
        type: "one"
      },
      themeSet: {
        main_title: "InDel 在全基因组上注释位置分布图", //InDel 在外显子上注释类型分布图
        main_title_font: "SimSun",
        main_title_size: 16,
        main_title_color: "#000000"
      },
      width: 0,
      height: 0,
      isFold: false,
      drawType: "variant", //exon
      variant_chart: [],
      exon_chart: [],
      category_color: [],
      modalVisible: false,
      old_obj: {},
      originData: {},
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      selected: [true, false, false],
      selectedValue: ["one", "two", "three"]
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.getPlotData();
  }

  getPlotData = () => {
    handleFetchPostJson(api.indel_anno_stat, {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        const chartData = res.data;
        const table_data = chartData.xls_data.show_data || [];
        const originalResponse = dataReorganization(table_data);
        this.setState(
          {
            variant_chart: chartData.variant.plot_data,
            exon_chart: chartData.exon.plot_data,
            xls_url: chartData.xls_data.down_link || "",
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data
          },
          () => {
            this.resizeChange();
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  onDrawChange = value => {
    const themeSet = this.state.themeSet;
    if (value == "variant") {
      themeSet.main_title = "InDel 在全基因组上注释位置分布图";
    } else {
      themeSet.main_title = "InDel 在外显子上注释类型分布图";
    }
    this.setState(
      {
        drawType: value
      },
      () => {
        this.resizeChange();
      }
    );
  };

  resizeChange = name => {
    const resize_node = document.getElementById("left-process-content");
    const {
      chartSet,
      category_color,
      old_obj,
      drawType,
      variant_chart,
      exon_chart
    } = this.state;
    let plot_data = drawType == "variant" ? variant_chart : exon_chart;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let color_arr = valueArr[chartSet.color_name];
          const category_color_arr = getCategoryMethod(
            plot_data,
            color_arr,
            false,
            "name"
          );
          const old_data = getOldMethod(
            category_color_arr,
            old_obj,
            color_arr,
            chartSet.color_name
          );
          this.setState(
            {
              category_color: category_color_arr,
              resetColor: true,
              old_obj: old_data
            },
            () => {
              this.setState({
                resetColor: false
              });
            }
          );
        }

        this.setState(
          {
            width: clientWidth * 0.9,
            height: clientHeight * 0.75
          },
          () => {
            this.drawChart();
          }
        );
      }
    }
  };

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
    this.resizeChange();
  };

  drawChart = () => {
    const {
      themeSet,
      drawType,
      variant_chart,
      exon_chart,
      category_color,
      chartSet
    } = this.state;
    let colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });
    let plot_data = drawType == "variant" ? variant_chart : exon_chart;
    this.diffStatsCharts = Highcharts.chart("highcharts-chart", {
      chart:
        chartSet.type == "one"
          ? {
              type: "pie"
            }
          : chartSet.type == "two"
          ? { spacing: [40, 0, 40, 0] }
          : {
              type: "pie",
              options3d: {
                enabled: true,
                alpha: 45,
                beta: 0
              }
            },
      colors: colors,
      title: {
        text: themeSet.main_title,
        style: {
          color: themeSet.main_title_color,
          fontSize: themeSet.main_title_size,
          fontFamily: themeSet.main_title_font,
          fontWeight: 600
        }
      },
      exporting: {
        enabled: false
      },
      credits: { enabled: false },
      tooltip: {
        pointFormat: "{series.name}: <b>{point.percentage:.1f}%</b>"
      },
      plotOptions: {
        pie: {
          depth: 30,
          allowPointSelect: true,
          cursor: "pointer",
          dataLabels: {
            enabled: true,
            format: "<b>{point.name}</b>: {point.percentage:.1f} %"
          }
        }
      },
      series:
        chartSet.type == "two"
          ? [
              {
                type: "pie",
                innerSize: "60%",
                name: "value",
                colorByPoint: true,
                data: plot_data
              }
            ]
          : [{ name: "value", colorByPoint: true, data: plot_data }]
    });
  };

  selectChartChange = (value, obj_name, name) => {
    this.state[obj_name][name] = value;
    this.resizeChange("color_name");
    this.forceUpdate();
  };

  formValueChange = (value, key, param) => {
    this.state[param][key] = value;
    this.forceUpdate();
    this.updateMethod(param);
  };

  updateMethod = param => {
    const { themeSet } = this.state;
    if (param == "themeSet") {
      this.diffStatsCharts.update({
        title: {
          text: themeSet.main_title,
          style: {
            fontSize: themeSet.main_title_size,
            fontFamily: themeSet.main_title_font,
            color: themeSet.main_title_color,
            fontWeight: 600
          }
        }
      });
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (...args) => {
        obj[obj_name][name] = `#${args[1]}`;
        this.forceUpdate();
        this.updateMethod(obj_name);
        $(args[3]).colpickHide();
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
  };

  componentWillUnmount() {
    removeColPickMethod();
  }

  getXml = () => {
    const svg = document.querySelector(".highcharts-root");
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const width = svg.clientWidth,
      height = svg.clientHeight;
    if (svg == null) {
      message.info("失败，图未加载出来");
      return;
    }
    return {
      xml: new XMLSerializer().serializeToString(svg),
      width: width,
      height: height
    };
  };

  exportFile = type => {
    let xml_obj = this.getXml();
    handleFetchPostJson("transformer/svg", {
      source: xml_obj.xml,
      prefix: "InDel注释及结果统计",
      type: type,
      size: [xml_obj.width, xml_obj.height]
    })
      .then(res => {
        if (res.data.errMsg === "ok") {
          window.location.href = res.data.file_url;
        } else {
          message.error("下载失败！");
        }
      })
      .catch(() => {
        message.error("下载失败！");
      });
  };

  storageButton = () => {
    const { project_id, drawType } = this.state;
    let xml_obj = this.getXml();
    const params = {
      project_info: {
        project_id: project_id,
        record_id: "origin",
        chapter: longChapter.inDelnotes
      },
      analysis_type: "bsa",
      args_info: {
        source: xml_obj.xml,
        prefix: "inDelnotes" + drawType,
        size: [xml_obj.width, xml_obj.height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  modalContent = value => {
    this.setState({
      modalVisible: value
    });
  };

  handleOk = old_obj => {
    const chartSet = this.state.chartSet;
    chartSet.color_name = old_obj.color_name;
    this.setState(
      {
        chartSet: chartSet,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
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
  selectClick = index => {
    let { selected, selectedValue, chartSet } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    chartSet.type = selectedValue[selected.indexOf(true)];
    this.setState(
      {
        selected,
        chartSet
      },
      () => {
        this.resizeChange();
      }
    );
  };

  monitoringCallback = () => {};

  render() {
    const {
      width,
      height,
      chartSet,
      themeSet,
      isFold,
      activeKey,
      modalVisible,
      category_color,
      old_obj,
      resetColor,
      plainOptions,
      dataSource,
      columns,
      reSet,
      xls_url,
      selected
    } = this.state;
    return (
      <div className="analysis-container">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.modalContent,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartSet.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <BsaHeaderComponent
          firstTitle="InDel检测"
          secondTitle="InDel注释及结果统计"
          monitoringCallback={this.monitoringCallback}
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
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
                  <BsaRecordComponent
                    {...{
                      recordDisabled: true,
                      isDownload: true,
                      isChart: true,
                      exportFile: this.exportFile
                    }}
                  />
                  <Select
                    value={this.state.drawType}
                    onChange={this.onDrawChange}
                    style={{
                      width: "120px",
                      position: "absolute",
                      top: "63px",
                      left: "0px"
                    }}
                  >
                    <Option key="variant" value="variant">
                      全基因组
                    </Option>
                    <Option key="exon" value="exon">
                      外显子区域
                    </Option>
                  </Select>
                </div>
                <div className="project-overview-other chart-container">
                  <div
                    className="charts"
                    id="highcharts-chart"
                    style={{ width: width, height: height }}
                  ></div>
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
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="群体 InDel 的注释结果统计"
                    isBsa={true}
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    reSet={reSet}
                    dataSource={dataSource}
                    columns={columns}
                    downloadOptions={[
                      {
                        down_format: "xls",
                        down_url: xls_url
                      }
                    ]}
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
                  <CollapseComponent
                    collapseData={inDelnotes_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div style={{ color: "#ccc", textAlign: "center" }}>
                    暂无设置
                  </div>
                  <div className="form-container"></div>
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
                          <div className="modal-content-new-container">
                            <SelectIconColumnComponent
                              value={chartSet.color_name}
                              isValue={true}
                              labelName="图表颜色"
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "color_name"
                                )
                              }
                            />
                            <IconFontSymbol
                              icon="icon-add_group"
                              iconClass="icon-new-svg"
                              onClick={() => this.modalContent(true)}
                            />
                          </div>
                          <SelectIconArrComponent
                            title="图表类型"
                            selected={selected}
                            iconSelectedArr={iconSelectedArr}
                            selectClick={this.selectClick}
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
                          isValue={true}
                          inputValue={themeSet.main_title}
                          color_button="color-button"
                          title="main_title"
                          title_font="main_title_font"
                          title_size="main_title_size"
                          inputChartChange={(value, key) => {
                            this.formValueChange(value, key, "themeSet");
                          }}
                          fontsizeValue={themeSet.main_title_size}
                          fontValue={themeSet.main_title_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "themeSet", type);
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
export default InDelnotes;
