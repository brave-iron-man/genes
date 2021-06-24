import React, { Component } from "react";
import {
  Tabs,
  Icon,
  Collapse,
  Checkbox,
  message,
  Spin,
  InputNumber,
  Select
} from "antd";
import PubSub from "pubsub-js";
import { history } from "./../../../App";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization,
  renderOptionMethod
} from "../../../utils/tableMethods";
import { heatmap_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  RadioAnalysisComponent,
  SelectAnalysisComponent,
  SelectIconComponent,
  InputAnalysisComponent
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import { handleFetchPostJson, handleFetchPut } from "../../../request/request";
import AnalysisSetComponentNotDiff from "../../common/AnalysisSetComponentNotDiff";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import Zmage from "react-zmage";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;

const fontsizeSelectOptionsArr = [
  "5",
  "6",
  "7",
  "8",
  "9",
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

const color_content = {
  first_color: "BrBG",
  second_color: "PiYG",
  third_color: "RdBu",
  fourth_color: "bl2rd",
  fifth_color: "gnbu",
  sixth_color: "Gwr",
  seventh_color: "matlablike",
  eighth_color: "Bwr"
};

const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  }
];

const long_chapter = "5_diffExp/5.4_heatmap";

class HeatmapAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSpin: false,
      activeKey: "1",
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      chartSet: {
        heatmap_fil: "bl2rd",
        show_annotation: true,
        display_numbers: false,
        show_colnames: true,
        show_rownames: false,
        file_height: 10,
        file_width: 10,
        fontsize: 10
      },
      parameterSet: {
        clustering_distance: "euclidean",
        clustering_method: "complete",
        cluster_rows: true,
        cluster_cols: true,
        treeheight_col: 50,
        treeheight_row: 50
      },
      themeSet: {
        main_title: ""
      },
      tagSet: {
        fontsize_col: "10",
        fontsize_row: "5",
        fontsize_number: "3",
        angle_col: "270"
      },
      legendSet: {
        legend: true,
        annotation_legend: true
      },
      isTag: "fontsize_col",
      color_name: "fourth_color",
      img_data: "",
      png_url: "",
      pdf_url: "",
      svg_url: "",
      drawing: false,

      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      xls_url: "",

      recordValue: "origin",
      newPlan: true,
      renameVisible: false,
      refresh: true,
      treat: "",
      treat_detail: [],

      FC: "",
      sigMethod: "",
      sigLevel: "",
      base_record: "",
      recordArr: [],
      scale: "row",
      group: false
    };
  }

  componentDidMount() {
    let { state } = this.props.location;
    if (!state || (state && state.state === "failed")) {
      this.sequence({ project_id: this.state.project_id });
    }
    this.getDetailList();
    this.heatmapPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      let requestParams = {};
      let recordParams = "origin";
      let { state } = this.props.location;
      if (data.route !== location.pathname) return;
      if (
        data.operateType === "recordDelete" ||
        data.operateType === "setDelete"
      ) {
        if (state) {
          history.push(location.pathname);
        }
        return;
      } else if (data.operateType === "taskRoute") {
        requestParams =
          data.state === "successful"
            ? {
                record: data.name
              }
            : {};
        recordParams = data.state === "successful" ? data.name : "origin";
      }
      history.push(location.pathname);
      this.setState(preState => ({
        recordValue: recordParams,
        activeKey:
          data.operateType === "taskRoute" && data.state === "successful"
            ? "2"
            : preState.activeKey
      }));

      this.getDetailList({
        ...requestParams,
        project_id: this.state.project_id
      });
    });
  }
  componentWillUnmount() {
    PubSub.unsubscribe(this.heatmapPubSub);
  }

  getDetailList = params => {
    let { state } = this.props.location;
    handleFetchPostJson("trans/stats_rlist/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        let recordArr = [];
        res.data.record_list &&
          res.data.record_list.forEach(item => {
            recordArr.push(item.record);
          });
        this.setState({
          recordArr: recordArr,
          base_record: recordArr[0],
          record_list: res.data.record_list,
          FC: res.data.record_list[0] ? res.data.record_list[0].FC : "",
          sigLevel: res.data.record_list[0]
            ? res.data.record_list[0].sigLevel
            : "",
          sigMethod: res.data.record_list[0]
            ? res.data.record_list[0].sigMethod
            : "",
          treat_detail: res.data.record_list[0]
            ? res.data.record_list[0].treat_detail
            : []
        });
        if (params) {
          this.sequence(params);
        } else if (state && state.state !== "failed") {
          this.sequence({
            project_id: this.state.project_id,
            record: state.record || state.name
          });
          this.setState({
            activeKey: "2",
            recordValue: state.record || state.name
          });
          history.push(location.pathname);
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  selectChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["heatmap_fil"] = color_content[value];
    this.setState({
      color_name: value,
      chartSet: chartSet
    });
  };

  onChangeCheck = (value, name, type) => {
    const { chartSet, parameterSet, legendSet } = this.state;
    if (type == "chartSet") {
      chartSet[name] = value;
    } else if (type == "legendSet") {
      legendSet[name] = value;
    } else {
      parameterSet[name] = value;
    }
    this.setState({
      chartSet: chartSet,
      legendSet: legendSet,
      parameterSet: parameterSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const { chartSet, themeSet, parameterSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "chartSet") {
      chartSet[name] = value;
    } else if (obj_name == "parameterSet") {
      parameterSet[name] = value;
    }
    this.setState({
      chartSet: chartSet,
      themeSet: themeSet,
      parameterSet: parameterSet
    });
  };

  exportFile = type => {
    if (this.state[`${type}_url`] !== "") {
      window.location.href = this.state[`${type}_url`];
    }
  };

  selectChange = (name, value) => {
    if (name === "base_record") {
      let { record_list, FC, sigLevel, sigMethod, treat_detail } = this.state;
      record_list.forEach(item => {
        if (value === item.record) {
          FC = item.FC;
          sigLevel = item.sigLevel;
          sigMethod = item.sigMethod;
          treat_detail = item.treat_detail;
        }
      });
      this.setState({
        treat_detail: treat_detail,
        FC: FC,
        sigLevel: sigLevel,
        sigMethod: sigMethod,
        [name]: value
      });
    } else {
      if (name == "fontsize") {
        const chartSet = this.state.chartSet;
        chartSet[name] = value;
        this.setState({
          chartSet: chartSet
        });
      } else {
        const parameterSet = this.state.parameterSet;
        parameterSet[name] = value;
        this.setState({
          parameterSet: parameterSet
        });
      }
    }
  };

  selectChangeOther = (value, type) => {
    const tagSet = this.state.tagSet;
    if (type == "isTag") {
      this.setState({
        isTag: value
      });
    } else if (type == "angle_col") {
      tagSet["angle_col"] = value;
      this.setState({
        tagSet: tagSet
      });
    } else {
      tagSet[this.state.isTag] = value;
      this.setState({
        tagSet: tagSet
      });
    }
  };

  radioChange = (value, name) => {
    this.setState({
      [name]: value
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

  recordSelect = (value, type) => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    if (type) {
      PubSub.publish("intelligentRecord", {
        type: "intelligentRecordDel",
        record: this.state.recordValue
      });
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  submitClick = () => {
    let {
      scale,
      group,
      base_record,
      project_id,
      treat_detail,
      chartSet,
      themeSet,
      tagSet,
      legendSet,
      parameterSet
    } = this.state;

    let planValue = "",
      groupArr = [],
      smap = [];

    let type = Object.prototype.toString.call(treat_detail);

    if (type === "[object Array]") {
      let keys = Object.keys(treat_detail[0]);
      let newArr = treat_detail[0][keys[0]];
      let groupArrOther = [];
      newArr.forEach(item => {
        let obj = {};
        obj["list"] = [];
        obj["group"] = Object.keys(item)[0];
        obj["status"] = true;
        groupArrOther.push(obj);
        item[Object.keys(item)[0]].forEach(items => {
          let objs = {};
          objs["value"] = items;
          objs["status"] = true;
          obj["list"].push(objs);
        });
      });
      planValue = keys[0];
      groupArr = groupArrOther;
    } else {
      planValue = treat_detail.treat;
      groupArr = treat_detail.arr;
    }

    groupArr.forEach(item => {
      if (item.status) {
        item.list.forEach(data => {
          if (data.status) {
            smap.push(data.value);
          }
        });
      }
    });

    let jmap = {
      treat: planValue,
      arr: groupArr,
      base_record: base_record
    };
    const plot_param = Object.assign(
      {},
      chartSet,
      tagSet,
      themeSet,
      legendSet,
      parameterSet
    );
    plot_param["analysis"] = true;
    this.setState({
      updateing: true
    });
    handleFetchPostJson("trans/static_heatmap/", {
      project_id: project_id,
      treat: planValue,
      smap: smap,
      jmap: jmap,
      scale: scale,
      group: group,
      plot_param: plot_param,
      base_record: base_record === "origin" ? null : base_record
    }).then(res => {
      if (res && res.data.code === 2000) {
        PubSub.publish("delRecordAnalysis", {
          analysisType: "transcriptome"
        });
        this.setState({
          updateing: false
        });
        if (res.data.is_async && res.data.is_async.is_async) {
          message.success(
            `分析任务已提交,请稍后选择刷新,记录号为：${res.data.rnumber}`
          );
        } else {
          this.setState({ recordValue: res.data.rnumber });
          message.success(`分析成功,记录号为：${res.data.rnumber}`);
          this.sequence({
            project_id: this.state.project_id,
            record: res.data.rnumber
          });
        }
      } else {
        this.setState({
          updateing: false
        });
        message.error(res.data.message);
      }
    });
  };

  sequence = params => {
    this.setState({
      loading: true,
      isSpin: true
    });
    handleFetchPostJson("trans/statheat_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        let response = res.data;
        const table_data = res.data.res.xls_table.show_data || [];
        const originalResponse = dataReorganization(table_data);
        this.selectChange(
          "base_record",
          response.base_record === null ? "origin" : response.base_record
        );
        this.setState(
          {
            loading: false,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            xls_url: res.data.res.xls_table.down_link,
            isSpin: false,
            pdf_url: response.res.pdf.down_url,
            png_url: response.res.png.down_url,
            img_data: response.res.png.preview_url,
            base_record:
              response.base_record === null ? "origin" : response.base_record,
            group: response.group,
            scale: response.scale,
            treat_detail: response.treat_detail
          },
          () => {
            this.setState({
              reSet: false
            });
          }
        );
      } else {
        this.setState({
          loading: false,
          isSpin: false
        });
        message.error(res.data.message);
      }
    });
  };

  updateChart = () => {
    const {
      chartSet,
      parameterSet,
      themeSet,
      tagSet,
      legendSet,
      recordValue,
      project_id
    } = this.state;
    const paramSet = Object.assign(
      {},
      chartSet,
      parameterSet,
      themeSet,
      tagSet,
      legendSet
    );
    paramSet["analysis"] = false;
    this.setState({
      drawing: true
    });
    handleFetchPut("trans/static_heatmap/", {
      record: recordValue === "origin" ? null : recordValue,
      project_id: project_id,
      plot_param: paramSet
    }).then(res => {
      if (res.data.code == 2000) {
        this.setState({
          drawing: false
        });
        if (res.data.is_async.is_async) {
          message.success(
            `已更新,请稍后选择刷新,记录号为：${
              res.data.rnumber == null ? "origin" : res.data.rnumber
            }`
          );
        } else {
          this.setState({ recordValue: res.data.rnumber });
          message.success(
            `分析成功,记录号为：${
              res.data.rnumber == null ? "origin" : res.data.rnumber
            }`
          );
          this.sequence({
            project_id: this.state.project_id,
            record: res.data.rnumber
          });
        }
      } else {
        this.setState({
          drawing: false
        });
        message.error(res.data.message);
      }
    });
  };

  storageButton = () => {
    const { project_id, recordValue, img_data } = this.state;
    const params = {
      project_info: {
        project_id: project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: img_data,
      method: "add_img"
    };
    storageRequest(params);
  };

  render() {
    const {
      img_data,
      plainOptions,
      dataSource,
      columns,
      loading,
      chartSet,
      parameterSet,
      themeSet,
      tagSet,
      legendSet,
      scale,
      group,
      sigLevel,
      sigMethod,
      base_record,
      FC,
      recordArr,
      treat_detail,
      newPlan,
      recordValue,
      renameVisible,
      refresh,
      updateing,
      isSpin,
      drawing
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达差异分析"
          secondTitle="聚类分析(优化版)"
        />
        <div className="analysis-process-content">
          <div
            className="left-process-content"
            id="left-process-content-heatmap"
          >
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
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
                <div style={{ marginBottom: "15px" }}>
                  <AnalysisRecordComponent
                    {...{
                      refresh: refresh,
                      spinTime: 1000,
                      long_chapter: long_chapter,
                      chapter: "TRStaticHeatmap",
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      renameVisible,
                      rename: false,
                      reload: () => {
                        this.sequence(
                          {
                            project_id: this.state.project_id,
                            record:
                              recordValue === "origin" ? null : recordValue
                          },
                          "reload"
                        );
                      }
                    }}
                  />
                </div>
                <div className="project-overview image-chart-container">
                  {isSpin ? (
                    <div
                      className="charts"
                      style={{ paddingTop: "25%" }}
                      key="chart1"
                    >
                      <Spin size="large" tip="loading" />
                    </div>
                  ) : (
                    <Zmage
                      src={img_data + `?key=${new Date().getTime()}`}
                      style={{ width: "90%" }}
                    />
                  )}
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
                    title="聚类分析统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="聚类分析统计表"
                    downloadOptions={[
                      {
                        down_format: "xls",
                        down_url: this.state.xls_url
                      }
                    ]}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                </div>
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
                  <CollapseComponent
                    collapseData={heatmap_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={base_record}
                      selectOptionsArr={recordArr}
                      labelName="差异结果"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                      isSplitParams={true}
                      isdropdownMatchSelectWidth={true}
                    />

                    <AnalysisSetComponentNotDiff treat_detail={treat_detail} />

                    <SelectAnalysisComponent
                      value={sigMethod}
                      labelName="显著性检验"
                      selectOptionsArr={[]}
                      isDisabled={true}
                    />

                    <InputAnalysisComponent
                      inputValue={sigLevel}
                      labelName="显著性水平"
                      isDisabled={true}
                    />

                    <InputAnalysisComponent
                      inputValue={FC}
                      labelName="差异倍数"
                      isDisabled={true}
                    />
                    <RadioAnalysisComponent
                      labelName="数据处理"
                      radioValue={group}
                      radioList={[
                        { value: false, name: "无" },
                        {
                          value: true,
                          name: "按组求均值"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "group")}
                      isValue={true}
                    />
                    <RadioAnalysisComponent
                      labelName="标准化"
                      radioValue={scale}
                      radioList={[
                        {
                          value: "row",
                          name: "row"
                        },
                        {
                          value: "log10",
                          name: "log10"
                        },
                        { value: "none", name: "none" }
                      ]}
                      radioChange={value => this.radioChange(value, "scale")}
                      isValue={true}
                    />
                  </div>
                </div>
                <div className="button-container">
                  {updateing ? (
                    <div className="form-content-button">
                      <Icon type="loading" /> 运行中
                    </div>
                  ) : (
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
                  )}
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
                          <SelectIconComponent
                            value={this.state.color_name}
                            labelName="图表颜色"
                            selectChartChange={value =>
                              this.selectChartChange(value)
                            }
                          />

                          <div className="form-details">
                            <span className="form-label">图表样式</span>
                            <div className="form-element">
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "show_rownames",
                                    "chartSet"
                                  )
                                }
                                checked={chartSet.show_rownames}
                                style={{ marginRight: "10px" }}
                              >
                                显示基因名
                              </Checkbox>
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "show_colnames",
                                    "chartSet"
                                  )
                                }
                                checked={chartSet.show_colnames}
                              >
                                显示样品名
                              </Checkbox>
                            </div>
                          </div>

                          <div className="form-details">
                            <span className="form-label"></span>
                            <div className="form-element">
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "display_numbers",
                                    "chartSet"
                                  )
                                }
                                checked={chartSet.display_numbers}
                                style={{ marginRight: "24px" }}
                              >
                                显示数值
                              </Checkbox>
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "show_annotation",
                                    "chartSet"
                                  )
                                }
                                checked={chartSet.show_annotation}
                              >
                                显示分组
                              </Checkbox>
                            </div>
                          </div>

                          <div className="form-details">
                            <span className="form-label">图片大小</span>
                            <div className="form-element"></div>
                          </div>

                          <div
                            className="form-details"
                            style={{ paddingTop: "0" }}
                          >
                            <span className="form-label">高度</span>
                            <div className="form-element">
                              <InputNumber
                                min={1}
                                max={50}
                                defaultValue={chartSet.file_height}
                                onChange={e =>
                                  this.inputChartChange(
                                    e,
                                    "chartSet",
                                    "file_height"
                                  )
                                }
                                placeholder="默认10,取值范围[1,50]"
                                style={{ width: "220px" }}
                              />
                            </div>
                          </div>

                          <div
                            className="form-details"
                            style={{ paddingTop: "0" }}
                          >
                            <span className="form-label">宽度</span>
                            <div className="form-element">
                              <InputNumber
                                min={1}
                                max={50}
                                defaultValue={chartSet.file_width}
                                onChange={e =>
                                  this.inputChartChange(
                                    e,
                                    "chartSet",
                                    "file_width"
                                  )
                                }
                                placeholder="默认10,取值范围[1,50]"
                                style={{ width: "220px" }}
                              />
                            </div>
                          </div>

                          <div
                            className="form-details"
                            style={{ paddingTop: "0" }}
                          >
                            <span className="form-label">字体大小</span>
                            <div className="form-element">
                              <Select
                                value={chartSet.fontsize}
                                onChange={value =>
                                  this.selectChange("fontsize", value)
                                }
                              >
                                {renderOptionMethod(fontsizeSelectOptionsArr)}
                              </Select>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Panel>

                    <Panel
                      header="参数设置"
                      key="parameterSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <div className="form-details">
                            <span className="form-label">距离算法</span>
                            <div className="form-element">
                              <Select
                                value={parameterSet.clustering_distance}
                                onChange={value =>
                                  this.selectChange(
                                    "clustering_distance",
                                    value
                                  )
                                }
                              >
                                <Option value="euclidean">euclidean</Option>
                                <Option value="manhattan">manhattan</Option>
                              </Select>
                            </div>
                          </div>

                          <div className="form-details">
                            <span className="form-label">聚类算法</span>
                            <div className="form-element">
                              <Select
                                value={parameterSet.clustering_method}
                                onChange={value =>
                                  this.selectChange("clustering_method", value)
                                }
                              >
                                <Option value="none">none</Option>
                                <Option value="single">single</Option>
                                <Option value="complete">complete</Option>
                                <Option value="average">average</Option>
                              </Select>
                            </div>
                          </div>

                          <div className="form-details">
                            <span className="form-label">聚类方式</span>
                            <div className="form-element">
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "cluster_rows",
                                    "parameterSet"
                                  )
                                }
                                checked={parameterSet.cluster_rows}
                                style={{ marginRight: "10px" }}
                              >
                                行聚类
                              </Checkbox>
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "cluster_cols",
                                    "parameterSet"
                                  )
                                }
                                checked={parameterSet.cluster_cols}
                              >
                                列聚类
                              </Checkbox>
                            </div>
                          </div>

                          <div className="form-details">
                            <span className="form-label">聚类树高度</span>
                            <div className="form-element"></div>
                          </div>

                          <div
                            className="form-details"
                            style={{ paddingTop: "0" }}
                          >
                            <span className="form-label">样品</span>
                            <div className="form-element">
                              <InputNumber
                                min={1}
                                max={50}
                                defaultValue={parameterSet.treeheight_col}
                                onChange={e =>
                                  this.inputChartChange(
                                    e,
                                    "parameterSet",
                                    "treeheight_col"
                                  )
                                }
                                placeholder="默认50,取值范围[1,50]"
                                style={{ width: "220px" }}
                              />
                            </div>
                          </div>

                          <div
                            className="form-details"
                            style={{ paddingTop: "0" }}
                          >
                            <span className="form-label">基因</span>
                            <div className="form-element">
                              <InputNumber
                                min={1}
                                max={50}
                                defaultValue={parameterSet.treeheight_row}
                                onChange={e =>
                                  this.inputChartChange(
                                    e,
                                    "parameterSet",
                                    "treeheight_row"
                                  )
                                }
                                placeholder="默认50,取值范围[1,50]"
                                style={{ width: "220px" }}
                              />
                            </div>
                          </div>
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
                          bg_color={"#000000"}
                          color_button={"color-button"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "themeSet",
                              "main_title"
                            )
                          }
                          isValue={true}
                          inputValue={themeSet.main_title}
                          fontsizeValue={10}
                          fontValue={10}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type);
                          }}
                          isAnalysisHeatmap={true}
                        />
                      </div>
                    </Panel>

                    <Panel
                      header="标签设置"
                      key="tagSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <div className="form-details">
                            <span className="form-label">字体</span>
                            <div className="form-element">
                              <Select
                                defaultValue={this.state.isTag}
                                onChange={value =>
                                  this.selectChangeOther(value, "isTag")
                                }
                                style={{ width: "140px" }}
                              >
                                <Option value="fontsize_col">样品名</Option>
                                <Option value="fontsize_row">基因名</Option>
                                <Option value="fontsize_number">数值</Option>
                              </Select>
                              <Select
                                value={tagSet[this.state.isTag]}
                                onChange={value =>
                                  this.selectChangeOther(value, "tagSet")
                                }
                                style={{ width: "60px", marginLeft: "20px" }}
                              >
                                {renderOptionMethod(fontsizeSelectOptionsArr)}
                              </Select>
                            </div>
                          </div>

                          <div
                            className="form-details"
                            style={{ display: "flex", alignItems: "center" }}
                          >
                            <span
                              className="form-label"
                              style={{ width: "80px", marginRight: "10px" }}
                            >
                              样品名旋转角度
                            </span>
                            <div className="form-element">
                              <Select
                                defaultValue={tagSet.angle_col}
                                onChange={value =>
                                  this.selectChangeOther(value, "angle_col")
                                }
                                style={{ width: "140px" }}
                              >
                                <Option value="0">0</Option>
                                <Option value="90">90</Option>
                                <Option value="180">180</Option>
                                <Option value="270">270</Option>
                              </Select>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Panel>

                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <div className="form-details">
                            <span className="form-label">显示类别</span>
                            <div className="form-element">
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "annotation_legend",
                                    "legendSet"
                                  )
                                }
                                checked={legendSet.annotation_legend}
                                style={{ marginRight: "10px" }}
                              >
                                显示分组图例
                              </Checkbox>
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "legend",
                                    "legendSet"
                                  )
                                }
                                checked={legendSet.legend}
                              >
                                显示数值图例
                              </Checkbox>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Panel>
                  </Collapse>
                </div>
                <div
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
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default HeatmapAnalysis;
