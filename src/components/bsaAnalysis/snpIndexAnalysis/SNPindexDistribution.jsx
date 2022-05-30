import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Spin } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { snpIndexDistribution_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
import BsaRecordComponent from "../../common/bsaComponent/BsaRecordComponent";
import {
  SelectBsaComponent,
  InputBsaComponent,
  ButtonBsa,
  getRecordList,
  getAnalysisDetails,
  longChapter
} from "../../common/bsaComponent/BsaAnalysisComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  deepcopy
} from "../../../utils/tableMethods";
import api from "../../../fetch/bsaAnalysisApi";
import store from "../../../redux/config/Store";
import SortContainerChecked from "../../common/analysisCommon/SortContainerChecked";
import arrayMove from "array-move";
import Zmage from "react-zmage";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class SNPindexDistribution extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSpin: false,
      rnumber: "origin",
      activeKey: "1",
      project_id:
        store.getState().bsaAnalysis.bsaAnalysis_data &&
        store.getState().bsaAnalysis.bsaAnalysis_data.project_id,
      in_operation: false,
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false,
      xls_url: "",
      set_param: {
        chrlist: "",
        base_record: "origin",
        window: 0,
        step: 0
      },
      other_param: {
        p1tag: "",
        p2tag: "",
        f1tag: "",
        f2tag: "",
        depth1: 5,
        depth2: 5
      },
      origin_param: {
        depth1: 5,
        depth2: 5
      },
      record_list: [],
      checkedList: [],
      snp_index_file: {},
      dataVerification: { test1: true, test2: true },
      reSetTask: false,
      reRecord: false
    };
  }

  componentDidMount() {
    const { project_id, rnumber } = this.state;
    let state = this.props.location.state;
    getRecordList(project_id, record_list => {
      this.setState({
        record_list: record_list
      });
    });
    if (state == undefined) {
      this.getData(rnumber);
    } else {
      this.setState({
        rnumber: state.record_id,
        activeKey: "2"
      });
      this.getData(state.record_id);
    }
  }

  monitoringCallback = (value, type) => {
    if (type == "del") {
      this.setState(
        {
          reRecord: true
        },
        () => {
          this.setState({
            reRecord: false
          });
        }
      );
      if (value == this.state.rnumber) {
        this.getData("origin");
      }
    } else {
      this.setState({
        rnumber: value
      });
      this.getData(value);
    }
  };

  getDetails = rnumber => {
    const { project_id, origin_param } = this.state;
    getAnalysisDetails(project_id, rnumber, response => {
      response.p1tag = response.p1tag == null ? "无" : response.p1tag;
      response.p2tag = response.p2tag == null ? "无" : response.p2tag;
      this.setState({
        other_param:
          rnumber == "origin" ? Object.assign(origin_param, response) : response
      });
    });
  };

  recordSelect = value => {
    this.setState({
      rnumber: value,
      activeKey: "2"
    });
    this.getData(value);
  };

  deleteCallback = () => {
    this.setState(
      {
        rnumber: "origin",
        reSetTask: true
      },
      () => {
        this.setState({
          reSetTask: false
        });
      }
    );
    this.getData("origin");
  };

  getData = rnumber => {
    const { project_id } = this.state;
    this.setState({
      isSpin: true
    });
    handleFetchGet(
      `${api.snpIndexPlot}${project_id}${
        rnumber == "origin" ? "" : "/" + rnumber
      }`
    ).then(res => {
      if (res.data.code === 2000) {
        const chrlistArr = res.data.chrlist,
          chrlist = res.data.jmap.chrlist,
          checkedList = [];
        let arr = chrlist.split(",");
        arr.forEach(item => {
          let obj = {};
          obj.name = item;
          obj.checked = true;
          checkedList.push(obj);
        });
        chrlistArr.forEach(item => {
          if (arr.indexOf(item) < 0) {
            let obj = {};
            obj.name = item;
            obj.checked = false;
            checkedList.push(obj);
          }
        });

        let new_jmap = deepcopy(res.data.jmap);
        this.getDetails(new_jmap.base_record);
        this.setState({
          snp_index_file: res.data.snp_index_file,
          isSpin: false,
          set_param: new_jmap,
          checkedList: checkedList
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  elementChange = (value, element_name) => {
    const set_param = this.state.set_param;
    set_param[element_name] = value;
    if (element_name == "base_record") {
      this.getDetails(value);
    }
    this.setState({
      set_param: set_param
    });
  };

  onSortEnd = ({ oldIndex, newIndex }) => {
    const { checkedList } = this.state;
    this.setState({
      checkedList: arrayMove(checkedList, oldIndex, newIndex)
    });
  };

  checkElementChange = (e, name) => {
    const { checkedList } = this.state;
    const checked = e.target.checked;
    checkedList.forEach(item => {
      if (item.name == name) {
        item.checked = checked;
      }
    });
    this.setState({
      checkedList: checkedList
    });
  };

  callBackTest = (value, test_name) => {
    this.state.dataVerification[test_name] = value;
  };

  submitClick = () => {
    const {
      checkedList,
      set_param,
      project_id,
      record_list,
      dataVerification
    } = this.state;
    let chrlist = [];
    checkedList.forEach(item => {
      if (item.checked) {
        chrlist.push(item.name);
      }
    });
    set_param.chrlist = chrlist.toString();
    if (record_list.indexOf(set_param.base_record) == -1) {
      message.warning("当前SNPindex计算结果记录号已被删除！");
      return false;
    }
    if (chrlist.length == 0) {
      message.warning("展示的染色体必须勾选一个!");
      return false;
    }
    if (!dataVerification.test1 || !dataVerification.test2) {
      return false;
    }
    this.setState({
      in_operation: true
    });
    handleFetchPostJson(`${api.snpIndexPlot}${project_id}`, {
      jmap: set_param,
      requestid: React.prototype.requestid
    }).then(res => {
      if (res.data.code === 2000) {
        message.success(
          res.data.message
            ? res.data.message
            : `分析任务已提交，请稍侯刷新，记录号为：${res.data.rnumber}`
        );
        this.setState({
          in_operation: false
        });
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

  storageButton = () => {
    const { snp_index_file, project_id, rnumber } = this.state;
    const params = {
      project_info: {
        project_id: project_id,
        record_id: rnumber,
        chapter: longChapter.snpIndexDistribution
      },
      analysis_type: "bsa",
      args_info: snp_index_file.preview,
      method: "add_img"
    };
    storageRequest(params);
  };

  render() {
    const {
      activeKey,
      project_id,
      in_operation,
      set_param,
      other_param,
      rnumber,
      snp_index_file,
      record_list,
      isSpin,
      reSetTask,
      reRecord
    } = this.state;
    return (
      <div className="analysis-container">
        <BsaHeaderComponent
          firstTitle="SNPindex分析"
          secondTitle="SNPindex分布"
          monitoringCallback={this.monitoringCallback}
          reSetTask={reSetTask}
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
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
                <BsaRecordComponent
                  {...{
                    isReload: true,
                    isDownload: true,
                    rnumber: rnumber,
                    project_id: project_id,
                    recordSelect: this.recordSelect,
                    download_file: snp_index_file,
                    deleteCallback: this.deleteCallback,
                    reRecord: reRecord
                  }}
                />
                <div className="project-overview image-chart-container">
                  <div
                    style={{
                      textAlign: "center",
                      fontWeight: 600,
                      fontSize: "16px",
                      color: "#000000"
                    }}
                  >
                    SNPindex在染色体上的分布
                  </div>
                  {isSpin ? (
                    <div className="charts" style={{ paddingTop: "25%" }}>
                      <Spin size="large" tip="loading" />
                    </div>
                  ) : (
                    <Zmage
                      src={
                        snp_index_file.preview + `?key=${new Date().getTime()}`
                      }
                      style={{ width: "100%", marginTop: "20px" }}
                    />
                  )}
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
                  <CollapseComponent
                    collapseData={snpIndexDistribution_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="bsa-set-container">
                    <SelectBsaComponent
                      {...{
                        title: "SNPindex计算结果",
                        selectArr: record_list,
                        value: set_param.base_record,
                        element_name: "base_record",
                        otherSelectWidth: true,
                        elementChange: this.elementChange
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "野生亲本",
                        value: other_param.p1tag,
                        disabled: true
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "突变亲本",
                        value: other_param.p2tag,
                        disabled: true
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "野生子代混池",
                        value: other_param.f1tag,
                        disabled: true
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "突变子代混池",
                        value: other_param.f2tag,
                        disabled: true
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "亲本深度",
                        value: other_param.depth1,
                        disabled: true
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "子代深度",
                        value: other_param.depth2,
                        disabled: true
                      }}
                    />
                    <div className="bsa-sort-container">
                      <div className="left-name">展示的染色体</div>
                      <div className="right-sort">
                        <SortContainerChecked
                          arr={this.state.checkedList}
                          axis="y"
                          onSortEnd={this.onSortEnd}
                          checkElementChange={this.checkElementChange}
                        />
                      </div>
                    </div>
                    <InputBsaComponent
                      {...{
                        title: "窗口",
                        value: set_param.window,
                        placeholder: ">=100000 && 整数",
                        test_name: "test1",
                        min_number: 100000,
                        callBackTest: this.callBackTest,
                        element_name: "window",
                        elementChange: this.elementChange
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "步长",
                        value: set_param.step,
                        test_name: "test2",
                        min_number: 10000,
                        placeholder: ">=10000 && 整数",
                        callBackTest: this.callBackTest,
                        element_name: "step",
                        elementChange: this.elementChange
                      }}
                    />
                  </div>
                </div>
                <ButtonBsa
                  {...{
                    in_operation: in_operation,
                    submitClick: this.submitClick
                  }}
                />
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
                      disabled
                    ></Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                      disabled
                    ></Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                      disabled
                    ></Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                      disabled
                    ></Panel>
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                      disabled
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
export default SNPindexDistribution;
