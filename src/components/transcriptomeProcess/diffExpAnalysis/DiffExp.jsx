import React, { Component } from "react";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, Select, Tooltip, message } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { history } from "./../../../App";
import { customPanelStyle } from "../../../utils/utils";
import { diffExp_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  renderOptionMethod,
  dataReorganization
} from "../../../utils/tableMethods";
import store from "../../../redux/config/Store";
import { handleFetchPostJson } from "../../../request/request";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import NewComparisonScheme from "./NewComparisonScheme";
import { storageRequest } from "../../common/analysisCommon/StorageReport";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const long_chapter = "5_diffExp/5.1_diffExp";
const chapter = "diffExp";

class DiffExp extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: false,
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      activeKey: "1",
      method: "DESeq",
      method_option: ["DESeq", "DESeq2", "edgeR"],
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      recordValue: "origin",
      newPlan: true,
      resultArr: [],
      treat: "",
      all_method_arr: [],
      method_type: "",
      path_list: [],
      method_detail: [],
      file_list: [],
      isUpdateModal: false,
      refresh: true,
      updateing: false
    };
  }

  componentDidMount() {
    let sequenceObj = {
      project_id: this.state.project_id
    };
    let { state } = this.props.location;
    if (state && state.state !== "failed") {
      sequenceObj.record = state.record || state.name;
      this.setState({
        activeKey: "2",
        recordValue: sequenceObj.record
      });
      history.push(location.pathname);
    }
    this.sequence(sequenceObj);

    this.diffExpPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
      this.sequence({
        ...requestParams,
        project_id: this.state.project_id
      });
      this.setState(preState => ({
        recordValue: recordParams,
        activeKey:
          data.operateType === "taskRoute" && data.state === "successful"
            ? "2"
            : preState.activeKey
      }));
    });
  }

  componentWillUnmount() {
    PubSub.unsubscribe(this.diffExpPubSub);
  }

  onSelectChange = value => {
    const { path_list } = this.state;
    let arr = [];
    path_list.forEach(item => {
      if (item.value === value) {
        arr.push(...item.data);
      }
    });
    this.setState({
      method_type: value,
      method_detail: arr
    });
  };

  createComparison = obj => {
    handleFetchPostJson("trans/new_compare/", obj).then(res => {
      if (res && res.data.code === 2000) {
        message.success(res.data.message);
        this.getMethod(
          {
            treat: this.state.treat
          },
          obj.compare_name
        );
      } else {
        message.error(res.data.message);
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

  showNewGroup = () => {
    this.setState(
      {
        visible: true,
        isUpdateModal: true
      },
      () => {
        this.setState({
          isUpdateModal: false
        });
      }
    );
  };

  cancelClick = () => {
    this.setState({
      visible: false
    });
  };

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    let obj = params.method
      ? {}
      : {
          method: "DESeq"
        };
    this.setState({
      ...obj,
      ...other,
      resultArr: arr
    });
    if (other.set === "none" && other.diff_exp == true) {
      this.getMethod(other);
    } else {
      if (this.state.recordValue == "origin") {
        this.sequence({ project_id: this.state.project_id }, true, other);
      } else {
        this.sequence(
          { project_id: this.state.project_id, record: this.state.recordValue },
          true,
          other
        );
      }
    }
  };

  getMethod = (other, method_type) => {
    handleFetchPostJson("trans/compare_detail/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res && res.data.code === 2000) {
        this.setState(
          {
            all_method_arr: res.data.res || []
          },
          () => {
            this.getMethodDetail(other.treat, method_type);
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  getMethodDetail = (treat, method_type) => {
    const { all_method_arr } = this.state;
    let newArr = [];
    all_method_arr.forEach(item => {
      if (treat === item.tname) {
        item.compare_list.forEach(items => {
          let obj = {};
          obj["name"] = items.compare_name;
          obj["value"] = items.compare_name;
          obj["data"] = items.compare_detail;
          newArr.push(obj);
        });
      }
    });
    let arr_list = [];
    if (method_type !== undefined) {
      newArr.forEach(item => {
        if (method_type === item.name) {
          arr_list = item.data;
        }
      });
    }
    this.setState({
      path_list: newArr,
      method_type:
        method_type === undefined
          ? newArr[0]
            ? newArr[0].value
            : "请创建比较方案"
          : method_type,
      method_detail:
        method_type === undefined ? (newArr[0] ? newArr[0].data : []) : arr_list
    });
  };

  submitClick = () => {
    let smap = [];
    let { method, treat, resultArr } = this.state;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let selected_arr = [];
    let jmap = {
      method: method,
      treat: treat,
      arr: resultArr
    };
    arr = arr.filter(item => item.status === true);
    arr.forEach(item => {
      if (item.status) {
        selected_arr.push(item.group);
      }
      item.list.forEach(val => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (this.state.method_detail.length == 0) {
      message.warning("请创建比较方案！");
      return false;
    }

    let method_detail_arr = [];
    this.state.method_detail.forEach(item => {
      method_detail_arr.push(
        item.split("vs")[0].substring(0, item.split("vs")[0].length - 1)
      );
      method_detail_arr.push(item.split("vs")[1].substr(1));
    });
    let method_detail_arr1 = [...new Set(method_detail_arr)];
    let other_arr = [];
    method_detail_arr1.forEach(item => {
      if (selected_arr.indexOf(item) < 0) {
        other_arr.push(item);
      }
    });

    if (other_arr.length > 0) {
      message.warning(
        "比较方案中有对应分组中未选中的分组，请重新选择对应分组，或者创建新的比较方案",
        6
      );
      return false;
    }

    this.setState({
      updateing: true
    });

    handleFetchPostJson("trans/diffExp/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      method: method,
      compare_name: this.state.method_type,
      compare_detail: this.state.method_detail
    }).then(res => {
      if (res && res.data.code === 2000) {
        PubSub.publish("delRecordAnalysis", {
          analysisType: "transcriptome"
        });
        this.setState({
          updateing: false
        });
        if (res.data.is_async) {
          // this.setState({ refresh: true });
          message.success(
            `分析任务已提交,请稍后选择刷新,记录号为：${res.data.rnumber}`
          );
        } else {
          this.setState({
            recordValue: res.data.rnumber
          });
          message.success(`分析成功，记录号为：${res.data.rnumber}`);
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

  sequence = (params, compare_name, other) => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("trans/diffExp_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        let resource = res.data;
        const table_data = resource.res_data.show_data || [];
        const originalResponse = dataReorganization(table_data);
        this.setState(
          {
            loading: false,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            file_list: resource.res_data.file_list || []
          },
          () => {
            this.setState({
              reSet: false
            });
          }
        );
        if (compare_name) {
          this.getMethod(other, resource.compare_name);
        }
      } else {
        message.error(res.data.message);
      }
    });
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

  downClick = url => {
    window.location.href = url;
  };

  storageButton = () => {
    const { recordValue, project_id } = this.state;
    const params = {
      project_info: {
        project_id: project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: null
      // comparison: this.state.file_list[0].file_name
    };
    storageRequest(params);
  };

  render() {
    const {
      method,
      method_option,
      plainOptions,
      dataSource,
      columns,
      loading,
      newPlan,
      recordValue,
      path_list,
      method_type,
      method_detail,
      visible,
      treat,
      isUpdateModal,
      refresh,
      updateing
    } = this.state;

    let new_path_list = [];
    new_path_list.push({ name: "请选择", value: "none", data: [] });
    path_list.forEach(item => {
      new_path_list.push(item);
    });
    return (
      <div className="analysis-container">
        <NewComparisonScheme
          {...{
            visible: visible,
            cancelClick: this.cancelClick,
            treat: treat,
            resultArr: this.state.resultArr,
            createComparison: this.createComparison,
            methodArr: new_path_list,
            isUpdateModal: isUpdateModal,
            project_id: this.state.project_id
          }}
        />
        <TranscriptomeHeaderComponent
          firstTitle="表达差异分析"
          secondTitle="差异表达分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              {/* <TabPane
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
                <div className="project-overview"></div>
              </TabPane> */}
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
                <div style={{ marginBottom: "15px" }} className="picrust2">
                  <AnalysisRecordComponent
                    {...{
                      refresh: refresh,
                      spinTime: 1000,
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: [],
                      rename: false,
                      qzv: false,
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
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="差异表达分析表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="差异表达分析表"
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                  <div className="result-file-download">
                    <div className="top-title">
                      <IconFont
                        icon="icon-result1"
                        style={{ marginRight: "5px" }}
                      />
                      <span className="title-tips">结果文件下载</span>
                    </div>
                    <div className="bottom-detail">
                      {this.state.file_list.map((item, index) => {
                        return (
                          <div key={index}>
                            <a onClick={() => this.downClick(item.down_url)}>
                              {item.file_name}
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  </div>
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
                    collapseData={diffExp_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        app_type: "trans",
                        newPlan: newPlan,
                        chapter: chapter,
                        delHide: true,
                        createPlan: this.createPlan,
                        long_chapter: long_chapter,
                        project_id: this.state.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet,
                        diff_exp: true
                      }}
                    />
                    <SelectAnalysisComponent
                      value={method}
                      selectOptionsArr={method_option}
                      labelName="分析方法"
                      selectChange={value => this.selectChange("method", value)}
                      isValue={true}
                    />

                    <div className="element-detail">
                      <span className="form-content-label">比较方案</span>
                      <Select
                        showSearch
                        onChange={this.onSelectChange}
                        value={method_type}
                      >
                        {renderOptionMethod(path_list)}
                      </Select>
                      <Tooltip title="新建比较方案">
                        <span
                          className="diff-exp-container"
                          onClick={this.showNewGroup}
                        >
                          <IconFont icon="icon-add_group" />
                        </span>
                      </Tooltip>

                      <div className="diff-exp-detail">
                        {method_detail.map((item, index) => {
                          return <p key={index}>{item}</p>;
                        })}
                      </div>
                    </div>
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
                      disabled
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container"></div>
                      </div>
                    </Panel>
                    <Panel
                      disabled
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      disabled
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      disabled
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      disabled
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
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
export default DiffExp;
