import React, { Component } from "react";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message, Menu, Dropdown, Tooltip } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce
} from "../../../utils/tableMethods";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { topologicalIndex_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponentNot from "../../common/AnalysisSetComponentNot";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import { history } from "../../../App";
const { TabPane } = Tabs;
const { Panel } = Collapse;
const exportArr = [];
const flatArr = [
  {
    name: "网络水平的拓扑指数表",
    type: "network_topo"
  },
  {
    name: "子网络的网络水平拓扑指数表",
    type: "subnetwork_topo"
  },
  {
    name: "节点水平的拓扑指数表",
    type: "node_topo"
  }
];
const long_chapter = "6_network/6.3_topology";
const chapter = "topology";

class TopologicalIndex extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      recordArr: [],
      base_record: "origin",
      activeKey: "1",
      newPlan: true,
      recordValue: "origin",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false,
      updateing: false,
      tag: true,
      treat_detail: [],
      table_name: "网络水平的拓扑指数表",
      table_data: [],
      submitDisable: false
    };
  }

  componentDidMount() {
    let requestParams = {};
    let { state } = this.props.location;
    if (state && state.state === "successful") {
      this.setState({
        activeKey: "2",
        recordValue: state.name
      });
      requestParams = {
        record: state.name
      };
    }
    this.sequence({
      ...requestParams,
      project_id: this.state.project_id
    });
    handleFetchPostJson("imdiv/con_rlist/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res && res.data.code === 2000) {
        const recordArr = this.state.recordArr;
        const record = [...res.data.record];
        record.forEach(item => {
          recordArr.push(item.record);
        });
        this.setState({
          recordArr: recordArr,
          originRecord: record
        });
      } else {
        // message.error(res.data.message);
        this.setState({
          submitDisable: true
        });
      }
    });
    this.topologyPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      requestParams = {};
      let recordParams = "origin";
      let { state } = this.props.location;
      if (data.route !== location.pathname) return;
      // if (data.analysisType === "diversity") {
      if (
        data.operateType === "recordDelete" ||
        data.operateType === "setDelete"
      ) {
        if (state) {
          history.push(location.pathname);
        }
        console.log(this.props);
        return;
      } else if (data.operateType === "taskDelete") {
        if (state && state.state === "successful") {
          history.push(state.route);
        }
        console.log(this.props);
      } else if (data.operateType === "taskRoute") {
        requestParams =
          data.state === "successful"
            ? {
                record: data.name
              }
            : {};
        recordParams = data.state === "successful" ? data.name : "origin";
      }
      this.setState(preState => ({
        recordValue: recordParams,
        activeKey: data.state === "successful" ? "2" : preState.activeKey
      }));
      this.sequence({
        ...requestParams,
        project_id: this.state.project_id
      });
      // }
    });
  }

  componentWillUnmount() {
    PubSub.unsubscribe(this.topologyPubSub);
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
    this.setState({
      [name]: value,
      treat_detail: this.state.originRecord[this.state.recordArr.indexOf(value)]
        .treat_detail
    });
  };

  submitClick = () => {
    this.setState({
      updateing: true
    });
    handleFetchPostJson("imdiv/topology/", {
      project_id: this.state.project_id,
      chapter: chapter,
      base_record:
        this.state.base_record === "origin" ? null : this.state.base_record
    }).then(res => {
      if (res && res.data.code === 2000) {
        PubSub.publish("delRecordAnalysis", {
          analysisType: "diversity"
        });
        let index = store
          .getState()
          .paramData.param_record.findIndex(
            (item, i) => item.record === res.data.rnumber
          );
        if (
          res.data.is_async ||
          (res.data.is_async !== false && index === -1)
        ) {
          message.success(
            <span
              style={{
                display: "inline-block",
                textAlign: "left",
                verticalAlign: "top"
              }}
            >
              分析任务已提交，请稍后选择刷新！ <br />
              <span style={{ marginLeft: -25 }}>
                记录号为：{res.data.rnumber}
              </span>
            </span>
          );
        } else if (res.data.is_async === false) {
          message.success(`分析成功，记录号为：${res.data.rnumber}`);
          this.setState({
            recordValue: res.data.rnumber
            // updateing: false
          });
          this.sequence({
            project_id: this.state.project_id,
            record: res.data.rnumber
          });
        }
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.error(res.data.message);
      }
      this.setState({
        updateing: false
      });
    });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/topo_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        if (res.data.table.messages) {
          message.error(res.data.table.messages);
          this.setState({
            loading: false
          });
        } else {
          const network_topo = res.data.table["network_topo"];
          const originalResponse = dataReorganization(network_topo);
          this.setState(
            {
              table_data: res.data.table,
              tab: "network_topo",
              reSet: true,
              loading: false,
              columns: originalResponse.columns,
              originalData: originalResponse.data,
              columns_backend: originalResponse.columns,
              plainOptions: originalResponse.plainOptions,
              dataSource: originalResponse.data,
              table_name: "网络水平的拓扑指数表"
            },
            () => {
              this.setState({
                reSet: false
              });
            }
          );
        }

        this.setState({
          base_record:
            res.data.base_record == null ? "origin" : res.data.base_record,
          treat_detail: res.data.treat_detail ? res.data.treat_detail : []
        });
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.error(res.data.message);
      }
    });
  };

  recordSelect = value => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  determineClick = type => {
    if (this.state.table_data[type] === undefined) {
      message.warning("暂无此表格!");
      return false;
    }
    const originalResponse = dataReorganization(this.state.table_data[type]);
    let table_name = "";
    flatArr.forEach(item => {
      if (item.type === type) {
        table_name = item.name;
      }
    });
    this.setState(
      {
        reSet: true,
        columns: originalResponse.columns,
        originalData: originalResponse.data,
        columns_backend: originalResponse.columns,
        plainOptions: originalResponse.plainOptions,
        dataSource: originalResponse.data,
        tab: type,
        table_name: table_name
      },
      () => {
        this.setState({
          reSet: false
        });
      }
    );
  };

  storageButton = () => {
    const { project_id, recordValue } = this.state;
    const params = {
      project_info: {
        project_id: project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: null,
      method: null
    };
    storageRequest(params);
  };

  render() {
    const {
      recordArr,
      base_record,
      newPlan,
      recordValue,
      dataSource,
      columns,
      loading,
      plainOptions,
      updateing,
      tab,
      table_name,
      submitDisable
    } = this.state;
    const menu = (
      <Menu>
        {flatArr.map(item => (
          <Menu.Item
            key={item.type}
            onClick={() => {
              this.determineClick(item.type);
            }}
          >
            <div
              style={{
                textAlign: "center",
                color: tab === item.type ? "#1d6af2" : "inherit"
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
          firstTitle="关联网络分析"
          secondTitle="拓扑指数"
          // detail={{ ...this.props.param_data.callbackParams }}
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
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
                      refresh: true,
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      rename: false,
                      qzv: false,
                      analysisType: "diversity"
                    }}
                  />
                </div>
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
                    title={table_name}
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName={table_name}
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
                  <CollapseComponent collapseData={topologicalIndex_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={base_record}
                      selectOptionsArr={recordArr}
                      labelName="分析数据"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                      isSplitParams={true}
                      isdropdownMatchSelectWidth={true}
                      tipContents='该分析数据来自于"关联网络的构建"章节分析记录，若对应分析记录被删除，本章节将不能进行分析。'
                    />
                    <AnalysisSetComponentNot
                      base_record={base_record}
                      treat_detail={this.state.treat_detail}
                    />
                  </div>
                </div>
                <div className="button-container">
                  {submitDisable ? (
                    <div className="form-content-button-disabled">运行</div>
                  ) : updateing ? (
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
                <div className="right-process-overview">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                  >
                    <Panel
                      disabled
                      header="图表设置"
                      key="1"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      disabled
                      header="主标题设置"
                      key="2"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      disabled
                      header="X轴设置"
                      key="3"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      disabled
                      header="Y轴设置"
                      key="4"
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

export default TopologicalIndex;
