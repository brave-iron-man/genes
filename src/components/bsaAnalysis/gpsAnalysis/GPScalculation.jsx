import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { gpsCalculation_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
import BsaRecordComponent from "../../common/bsaComponent/BsaRecordComponent";
import {
  SelectBsaComponent,
  InputBsaComponent,
  ButtonBsa,
  longChapter
} from "../../common/bsaComponent/BsaAnalysisComponent";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import {
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization
} from "../../../utils/tableMethods";
import arrayMove from "array-move";
import SortContainerChecked from "../../common/analysisCommon/SortContainerChecked";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import api from "../../../fetch/bsaAnalysisApi";
import store from "../../../redux/config/Store";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class GPScalculation extends Component {
  constructor(props) {
    super(props);
    this.state = {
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
      p_type: [],
      checkedList: [{ name: "one", checked: false }],
      set_param: {
        ftag: "",
        p1tag: "",
        p2tag: "",
        depth1: 5,
        depth2: 5
      },
      dataVerification: { test1: true, test2: true },
      reSetTask: false,
      reRecord: false
    };
  }

  componentDidMount() {
    let state = this.props.location.state;
    if (state == undefined) {
      this.getData(this.state.rnumber);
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
    this.setState({
      loading: true
    });
    handleFetchGet(
      `${api.gpsCalc}${this.state.project_id}${
        rnumber == "origin" ? "" : "/" + rnumber
      }`
    ).then(res => {
      if (res.data.code === 2000) {
        const pvalue_file = res.data.pvalue_file;
        const table_data = pvalue_file.show_data || [];
        const originalResponse = dataReorganization(table_data);
        const group_info = res.data.group_info,
          jmap = res.data.jmap;
        let set_param = this.state.set_param;
        const p_type = group_info.p_type;
        p_type.unshift("无");
        let new_set_param = Object.assign(set_param, jmap);
        const ftag_arr = res.data.ftag,
          ftag = jmap.ftag,
          checkedList = [];
        ftag_arr.forEach(item => {
          let obj = {};
          obj.name = item;
          obj.checked = ftag.split(",").indexOf(item) !== -1 ? true : false;
          checkedList.push(obj);
        });

        this.setState(
          {
            xls_url: pvalue_file.down_link || "",
            loading: false,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            p_type: p_type,
            jmap: jmap,
            set_param: new_set_param,
            checkedList: checkedList
          },
          () => {
            this.setState({
              reSet: false
            });
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  elementChange = (value, element_name) => {
    const set_param = this.state.set_param;
    set_param[element_name] = value;
    this.setState({
      set_param: set_param
    });
  };

  callBackTest = (value, test_name) => {
    this.state.dataVerification[test_name] = value;
  };

  submitClick = () => {
    const { project_id, set_param, checkedList, dataVerification } = this.state;
    let arr = [];
    checkedList.forEach(item => {
      if (item.checked) {
        arr.push(item.name);
      }
    });
    set_param.ftag = arr.toString();
    if (arr.length < 2) {
      message.warning("子代混池至少选择两个！");
      return false;
    }
    if (set_param.p1tag != null && set_param.p2tag != null) {
      if (set_param.p1tag == set_param.p2tag) {
        message.warning("野生亲本与突变亲本不能相同！");
        return false;
      }
    }

    if (!dataVerification.test1 || !dataVerification.test2) {
      return false;
    }
    this.setState({
      in_operation: true
    });
    handleFetchPostJson(`${api.gpsCalc}${project_id}`, {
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

  storageButton = () => {
    const { project_id, rnumber } = this.state;
    const params = {
      project_info: {
        project_id: project_id,
        record_id: rnumber,
        chapter: longChapter.gpsCalculation
      },
      analysis_type: "bsa"
    };
    storageRequest(params);
  };

  render() {
    const {
      activeKey,
      project_id,
      in_operation,
      plainOptions,
      dataSource,
      columns,
      loading,
      reSet,
      xls_url,
      p_type,
      set_param,
      rnumber,
      checkedList,
      reSetTask,
      reRecord
    } = this.state;
    return (
      <div className="analysis-container">
        <BsaHeaderComponent
          firstTitle="GPS分析"
          secondTitle="GPS计算"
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
                      icon="icon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <BsaRecordComponent
                  {...{
                    isReload: true,
                    rnumber: rnumber,
                    project_id: project_id,
                    recordSelect: this.recordSelect,
                    deleteCallback: this.deleteCallback,
                    reRecord: reRecord
                  }}
                />
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="GPS分析法计算结果"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={reSet}
                    downloadOptions={[
                      {
                        down_format: "xls",
                        down_url: xls_url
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
                    collapseData={gpsCalculation_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="bsa-set-container">
                    <SelectBsaComponent
                      {...{
                        title: "野生亲本",
                        selectArr: p_type,
                        value: set_param.p1tag,
                        element_name: "p1tag",
                        elementChange: this.elementChange
                      }}
                    />
                    <SelectBsaComponent
                      {...{
                        title: "突变亲本",
                        selectArr: p_type,
                        value: set_param.p2tag,
                        element_name: "p2tag",
                        elementChange: this.elementChange
                      }}
                    />
                    <div className="bsa-sort-container">
                      <div className="left-name">子代混池</div>
                      <div className="right-sort">
                        <SortContainerChecked
                          arr={checkedList}
                          axis="y"
                          onSortEnd={this.onSortEnd}
                          checkElementChange={this.checkElementChange}
                        />
                      </div>
                    </div>
                    <InputBsaComponent
                      {...{
                        title: "亲本深度",
                        value: set_param.depth1,
                        placeholder: "取值范围：>=5 的整数",
                        min_number: 5,
                        callBackTest: this.callBackTest,
                        test_name: "test1",
                        element_name: "depth1",
                        elementChange: this.elementChange
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "子代深度",
                        value: set_param.depth2,
                        placeholder: "取值范围：>=5 的整数",
                        test_name: "test2",
                        min_number: 5,
                        callBackTest: this.callBackTest,
                        element_name: "depth2",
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
export default GPScalculation;
