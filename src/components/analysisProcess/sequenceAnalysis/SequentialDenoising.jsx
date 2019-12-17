import React, { Component } from "react";
import { Tabs, Icon, Collapse, Button, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import {
  SelectComponent,
  CheckboxComponent,
  SelectAnalysisComponent
} from "../../common/analysisCommon/FormComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import { customPanelStyle, plotColor } from "../../../utils/utils";
import { IconFont } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod,
  pollMethods
} from "../../../utils/tableMethods";
import $ from "jquery";
import md5 from "md5";
import { sequentialDenoising_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const iconSelectedArr = [
  {
    icon: "icon-gray_sequence_level",
    iconActive: "icon-sequence_level",
    name: "垂直柱状图"
  },
  {
    icon: "icon-gray_sequence_vertical",
    iconActive: "icon-sequence_vertical",
    name: "水平柱状图"
  }
];

const barWidthArr = ["0.5", "0.8", "1", "1.2"];

class SequentialDenoising extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tableFile: "",
      downloadOptions: [],
      tableOptions: [],
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      dataSource: [],
      isImage: false,
      img_data: "",
      png_url: "",
      pdf_url: "",
      reSet: false,
      loading: false,
      selected: [true, false],
      selectedValue: ["v", "h"],
      chartSet: {
        color_name: "Accent",
        type: "v",
        add_grid: true,
        bar_width: "0.8"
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
      updateing: true
    };
    this.timer = null;
  }

  componentDidMount() {
    const project_id = store.getState().paramData.param_data.project_id;
    this.state.project_id = project_id;
    const param = { project_id: project_id };
    this.dataFromRequest(param);
  }

  updateChartMethods = (poll_code, image_url) => {
    pollMethods(
      callbackValue => {
        if (callbackValue.state === "finish") {
          this.setState(
            {
              isImage: true,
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
        } else if (callbackValue === "error" || callbackValue.state === null) {
          if (callbackValue === "error") {
            message.error("绘图失败！");
          } else {
            this.setState({
              isImage: true
            });
          }
        }
        this.pollMethodsCallBack();
      },
      poll_code,
      image_url
    );
  };

  dataFromRequest = param => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.sequentialDenoisingApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data = res.data.table.table_data || [];
        let originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            reSet: true,
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            downloadOptions: res.data.table.down_table,
            tableOptions: res.data.select_content,
            tableFile: res.data.select_content[0],
            loading: false
          },
          () => {
            this.setState({
              dataSource: originalResponse.data,
              reSet: false
            });
          }
        );

        this.updateChartMethods(
          md5(this.state.project_id + "_sequences"),
          res.data.img_data
        );
        this.timer = setInterval(() => {
          this.updateChartMethods(
            md5(this.state.project_id + "_sequences"),
            res.data.img_data
          );
        }, 3500);
      } else {
        message.error(res.data.message);
      }
    });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    let arr = [];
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

  selectChange = value => {
    this.state.tableFile = value;
  };

  callback = key => {
    if (key === "secondTab") {
      this.setState(
        {
          reSet: true
        },
        () => {
          this.state.reSet = false;
        }
      );
    }
  };

  selectClick = index => {
    const selected = this.state.selected;
    const selectedVale = this.state.selectedValue;
    const chartSet = this.state.chartSet;
    for (let i = 0; i < selected.length; i++) {
      if (i === index) {
        selected[i] = true;
      } else {
        selected[i] = false;
      }
    }
    chartSet["type"] = selectedVale[selected.indexOf(true)];
    this.setState({
      selected: selected,
      chartSet: chartSet
    });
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
    chartSet["add_grid"] = value;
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

  submitClick = () => {};

  updateChart = () => {
    const chartParam = {
      ...this.state.chartSet,
      ...this.state.themeSet,
      ...this.state.xAxisSet,
      ...this.state.yAxisSet
    };
    const poll_code = md5(this.state.project_id + "_sequences");
    chartParam["add_grid"] = chartParam.add_grid === true ? "TRUE" : "FALSE";
    chartParam["project_id"] = this.state.project_id;
    handleFetchPostJson(processApi.sequencesApi, chartParam).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          updateing: true,
          isImage: false
        });
        this.timer = setInterval(() => {
          this.updateChartMethods(poll_code, this.state.img_data);
        }, 3500);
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

  render() {
    const {
      tableOptions,
      tableFile,
      columns,
      plainOptions,
      dataSource,
      isImage,
      downloadOptions,
      reSet,
      img_data,
      png_url,
      pdf_url,
      loading,
      selected,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      updateing
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="序列去噪或聚类"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    序列去噪/聚类统计
                  </span>
                }
                key="firstTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="每样本测序量统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    序列分布与统计图
                  </span>
                }
                key="secondTab"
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
                    {isImage ? (
                      <div className="image">
                        <Zmage src={img_data + `?s=${new Date().getTime()}`} />
                      </div>
                    ) : (
                      <div className="no-image-container">
                        <img
                          className="no-image"
                          src={require("../../../image/updateing_image.png")}
                        />
                        <div className="bottom-text">图片正在更新中…</div>
                      </div>
                    )}
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={sequentialDenoising_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={tableFile}
                      selectOptionsArr={tableOptions}
                      selectChange={this.selectChange}
                      labelName="表格文件"
                    />
                  </div>
                  <div className="button-container">
                    {tableOptions.length === 1 || tableOptions.length === 0 ? (
                      <Button disabled>运行</Button>
                    ) : (
                      <Button
                        className="form-content-button"
                        onClick={this.submitClick}
                      >
                        运行
                      </Button>
                    )}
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
                            checkboxName="添加网络线"
                            checked={chartSet.add_grid}
                            checkboxChartChange={this.checkboxChartChange}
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

export default SequentialDenoising;
