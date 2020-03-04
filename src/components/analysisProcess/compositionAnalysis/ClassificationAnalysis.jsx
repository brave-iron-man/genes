import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Spin } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import store from "../../../redux/config/Store";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle, plotColor } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  removeColPickMethod,
  pollMethods
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import {
  SelectAnalysisComponent,
  RadioAnalysisComponent,
  SelectComponent,
  CheckboxComponent,
  RadioComponent
} from "../../common/analysisCommon/FormComponent";
import { classificationAnalysis_data } from "../../../utils/collapseData";
import Zmage from "react-zmage";
import processApi from "../../../fetch/processApi";
import $ from "jquery";
import md5 from "md5";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const iconSelectedArr = [
  {
    icon: "icon-gary_species_accumulation",
    iconActive: "icon-species_accumulation",
    name: "垂直堆积柱状图"
  }
];

const barWidthArr = ["0.5", "0.8", "1", "1.2"];

class ClassificationAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      qzv_down_url: "",
      project_id: "",
      radioValue: true,
      groupLevel: "grouped",
      classificationLevel: "phylum",
      downloadOptions: [],
      classificationLevelOption: [
        { name: "phylum", value: "phylum" },
        { name: "class", value: "class" },
        { name: "order", value: "order" },
        { name: "family", value: "family" },
        { name: "genus", value: "genus" }
      ],
      topData: "",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      searchOriginalData: [],
      reSet: false,
      img_data: "",
      png_url: "",
      pdf_url: "",
      loading: false,
      selected: [true],
      selectedValue: ["v"],
      chartSet: {
        color_name: "Accent",
        type: "v",
        style: true,
        bar_width: "0.8",
        legend_pos: "right"
      },
      themeSet: {
        main_title: "",
        main_title_font: "sans",
        main_title_size: "14",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "sans",
        x_title_size: "14",
        x_text_size: "14",
        x_text_font: "sans",
        x_text_rotate: "0",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "sans",
        y_title_size: "14",
        y_text_size: "14",
        y_text_font: "sans",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      treat: "",
      treat_list: [],
      updateing: true
    };
    this.timer = null;
  }

  componentDidMount() {
    const param_data = store.getState().paramData.param_data;
    const project_id = param_data ? param_data.project_id : "";
    const treat_list = param_data ? param_data.treat_list : [];
    this.state.project_id = project_id;

    this.state.poll_code = md5(project_id + "_taxa_summary");
    this.setState({
      treat_list: treat_list,
      treat: treat_list[0] ? treat_list[0] : ""
    });

    let param = {
      project_id: project_id,
      group_level: this.state.groupLevel,
      class_level: this.state.classificationLevel,
      trend: "",
      treat: treat_list[0] ? treat_list[0] : ""
    };
    this.dataFromRequest(param);
  }

  updateChartMethods = (poll_code, image_url) => {
    pollMethods(
      callbackValue => {
        this.pollMethodsCallBack();
        if (callbackValue.state === "finish") {
          this.setState(
            {
              reSet: true,
              png_url: callbackValue.png_url,
              pdf_url: callbackValue.pdf_url
            },
            () => {
              this.setState({
                reSet: false
              });
            }
          );
        } else {
          if (callbackValue === "error") {
            message.error("绘图失败！");
          }
        }
      },
      poll_code,
      image_url
    );
  };

  dataFromRequest = param => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.taxaSummarySet, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data = res.data.table.table_data || [];
        let originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            downloadOptions: res.data.table.down_table,
            qzv_down_url: res.data.qzv_data.down_url,
            reSet: true,
            loading: false
          },
          () => {
            this.setState({
              dataSource: originalResponse.data,
              reSet: false
            });
          }
        );

        this.updateChartMethods(this.state.poll_code, res.data.img_data);
        this.timer = setInterval(() => {
          this.updateChartMethods(this.state.poll_code, res.data.img_data);
        }, 2000);
      } else {
        message.error(res.data.message);
        this.setState({
          loading: false
        });
      }
    });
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

  radioChange = value => {
    this.state.radioValue = value;
  };

  selectChange = (name, value) => {
    this.state[name] = value;
  };

  inputChange = e => {
    this.setState({
      topData: e.target.value
    });
  };

  submitClick = () => {
    let trend = this.state.radioValue ? "" : "_without_trend";
    let param = {
      project_id: this.state.project_id,
      group_level: this.state.groupLevel,
      class_level: this.state.classificationLevel,
      trend: trend,
      treat: this.state.treat
    };
    this.dataFromRequest(param);
  };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    const xAxisSet = this.state.xAxisSet;

    if (obj_name === "chartSet") {
      chartSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    }
  };

  checkboxChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["style"] = value;
    this.setState({
      chartSet: chartSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;

    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else {
      yAxisSet[name] = value;
    }
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;

    if (obj_name === "themeSet") {
      type === "font"
        ? (themeSet["main_title_font"] = value)
        : (themeSet["main_title_size"] = value);
    } else if (obj_name === "xAxisSet") {
      style === "title"
        ? type === "font"
          ? (xAxisSet["x_title_font"] = value)
          : (xAxisSet["x_title_size"] = value)
        : style === "tag"
        ? type === "font"
          ? (xAxisSet["x_text_font"] = value)
          : (xAxisSet["x_text_size"] = value)
        : "";
    } else {
      style === "title"
        ? type === "font"
          ? (yAxisSet["y_title_font"] = value)
          : (yAxisSet["y_title_size"] = value)
        : style === "tag"
        ? type === "font"
          ? (yAxisSet["y_text_font"] = value)
          : (yAxisSet["y_text_size"] = value)
        : "";
    }
  };

  radioChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["legend_pos"] = value;
    this.setState({
      chartSet: chartSet
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else {
          yAxisSet[name] = `#${hex}`;
        }
        this.setState({
          themeSet: themeSet,
          xAxisSet: xAxisSet,
          yAxisSet: yAxisSet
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

  updateChart = () => {
    const chartParam = {
      ...this.state.chartSet,
      ...this.state.themeSet,
      ...this.state.xAxisSet,
      ...this.state.yAxisSet
    };
    chartParam["style"] = chartParam.style === true ? "1" : "0";
    chartParam["project_id"] = this.state.project_id;
    chartParam["treat"] = this.state.treat;
    chartParam["taxa"] = this.state.classificationLevel;
    chartParam["group"] = this.state.groupLevel;

    handleFetchPostJson(processApi.taxa_summaryApi, chartParam).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          updateing: true
        });
        this.timer = setInterval(() => {
          this.updateChartMethods(this.state.poll_code, this.state.img_data);
        }, 2000);
      } else {
        message.error(res.data.message);
      }
    });
  };

  pollMethodsCallBack = () => {
    this.setState({
      updateing: false
    });
    clearInterval(this.timer);
  };

  componentWillUnmount() {
    removeColPickMethod();
    clearInterval(this.timer);
  }

  downloadMoreFile = () => {
    window.location.href = this.state.qzv_down_url;
  };

  render() {
    const {
      classificationLevelOption,
      radioValue,
      classificationLevel,
      groupLevel,
      plainOptions,
      dataSource,
      columns,
      reSet,
      downloadOptions,
      img_data,
      png_url,
      pdf_url,
      loading,
      selected,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      treat,
      treat_list,
      updateing
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种组成分析"
          secondTitle="分类学组成分析"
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
                <div className="project-overview">
                  {img_data !== "" && (
                    <DownloadComponent
                      png_url={png_url}
                      pdf_url={pdf_url}
                      reSet={reSet}
                    />
                  )}
                  <div className="image-container">
                    <div className="image">
                      <Zmage src={img_data + `?key=${new Date().getTime()}`} />
                    </div>
                    {updateing && (
                      <div>
                        <div className="image-mark"></div>
                        <div className="image-mark-spin">
                          <Spin size="large" tip="正在绘图..." />
                        </div>
                      </div>
                    )}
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
                    title="各水平微生物分类单元数统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    reSet={reSet}
                    downloadOptions={downloadOptions}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                  <div style={{ position: "relative", top: "-100px" }}>
                    <a onClick={this.downloadMoreFile}>点击下载qzv文件</a>
                    <p style={{ marginTop: "10px" }}>
                      将该文件拖入
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href="https://view.qiime2.org/"
                      >
                        https://view.qiime2.org/
                      </a>
                      ，可实现可视化
                    </p>
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent
                    collapseData={classificationAnalysis_data}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={treat}
                      selectOptionsArr={treat_list}
                      labelName="分组方式"
                      selectChange={value => this.selectChange("treat", value)}
                    />
                    <SelectAnalysisComponent
                      value={classificationLevel}
                      selectOptionsArr={classificationLevelOption}
                      labelName="分类水平"
                      selectChange={value =>
                        this.selectChange("classificationLevel", value)
                      }
                    />
                    <SelectAnalysisComponent
                      value={groupLevel}
                      selectOptionsArr={["grouped", "ungrouped"]}
                      labelName="分组水平"
                      selectChange={value =>
                        this.selectChange("groupLevel", value)
                      }
                    />
                    <RadioAnalysisComponent
                      labelName="添加趋势线"
                      radioValue={radioValue}
                      radioList={[
                        { value: true, name: "是" },
                        {
                          value: false,
                          name: "否"
                        }
                      ]}
                      radioChange={this.radioChange}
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
                      header="图表设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectComponent
                            selectOptionsArr={plotColor}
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

                          <div className="form-details">
                            <span className="form-label">图表类型</span>
                            <div className="form-element">
                              <SelectedIcon
                                selectClick={this.selectClick}
                                selected={selected}
                                iconSelectedArr={iconSelectedArr}
                              />
                            </div>
                          </div>

                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加网格线"
                            checked={chartSet.style}
                            checkboxChartChange={this.checkboxChartChange}
                          />

                          <RadioComponent
                            radioArr={[
                              { value: "top", name: "上" },
                              { value: "bottom", name: "下" },
                              { value: "right", name: "右" }
                            ]}
                            value={chartSet.legend_pos}
                            labelName="图注位置"
                            radioChartChange={this.radioChartChange}
                          />

                          <SelectComponent
                            selectOptionsArr={barWidthArr}
                            value={chartSet.bar_width}
                            labelName="条形宽度"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "bar_width"
                              )
                            }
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
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={xAxisSet.x_title_color}
                          color_button={"color-button-xAxis-title"}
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
                          color_button={"color-button-xAxis-text"}
                          type="tag"
                          isRotate={true}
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
                          modalTitle="标题样式"
                          bg_color={yAxisSet.y_title_color}
                          color_button={"color-button-yAxis-title"}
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
                          color_button={"color-button-yAxis-text"}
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
                        />
                      </div>
                    </Panel>
                  </Collapse>
                </div>
                <div className="update-chart-container">
                  {updateing ? (
                    <div className="button-element">
                      <Icon type="loading" /> 绘图中
                    </div>
                  ) : (
                    <div className="button-element" onClick={this.updateChart}>
                      更新绘图
                    </div>
                  )}
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}

export default ClassificationAnalysis;
