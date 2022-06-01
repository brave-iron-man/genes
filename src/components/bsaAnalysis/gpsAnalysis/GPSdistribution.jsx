import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Spin } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { gpsDistribution_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
import BsaRecordComponent from "../../common/bsaComponent/BsaRecordComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import {
  SelectBsaComponent,
  InputBsaComponent,
  ButtonBsa,
  getRecordList,
  getAnalysisDetails,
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
import api from "../../../fetch/bsaAnalysisApi";
import store from "../../../redux/config/Store";
import SortContainerChecked from "../../common/analysisCommon/SortContainerChecked";
import arrayMove from "array-move";
import Zmage from "react-zmage";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class GPSdistribution extends Component {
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
        window: 0
      },
      other_param: {
        p1tag: "",
        p2tag: "",
        depth1: 5,
        depth2: 5
      },
      record_list: [],
      checkedList: [],
      image_file: {},
      dataVerification: { test1: true },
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
    const { project_id } = this.state;
    getAnalysisDetails(project_id, rnumber, response => {
      response.p1tag = response.p1tag == null ? "无" : response.p1tag;
      response.p2tag = response.p2tag == null ? "无" : response.p2tag;
      this.setState({
        other_param: response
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
      `${api.gpsPlot}${project_id}${rnumber == "origin" ? "" : "/" + rnumber}`
    ).then(res => {
      if (res.data.code === 2000) {
        const table_data = res.data.ratio_file.show_data || [];
        const originalResponse = dataReorganization(table_data);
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
        this.getDetails(res.data.jmap.base_record);
        this.setState({
          reSet: true,
          xls_url: res.data.ratio_file.ratio_url || "",
          columns: originalResponse.columns,
          originalData: originalResponse.data,
          columns_backend: originalResponse.columns,
          plainOptions: originalResponse.plainOptions,
          dataSource: originalResponse.data,
          image_file: res.data.ratio_png,
          isSpin: false,
          checkedList: checkedList,
          set_param: res.data.jmap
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
      message.warning("当前GPS计算结果记录号已被删除！");
      return false;
    }
    if (chrlist.length == 0) {
      message.warning("展示的染色体不能为空!");
      return false;
    }
    if (!dataVerification.test1) {
      return false;
    }

    this.setState({
      in_operation: true
    });
    handleFetchPostJson(`${api.gpsPlot}${project_id}`, {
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
    const { image_file, project_id, rnumber } = this.state;
    const params = {
      project_info: {
        project_id: project_id,
        record_id: rnumber,
        chapter: longChapter.gpsDistribution
      },
      analysis_type: "bsa",
      args_info: image_file.preview,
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
      checkedList,
      rnumber,
      image_file,
      record_list,
      isSpin,
      plainOptions,
      dataSource,
      columns,
      loading,
      reSet,
      xls_url,
      reSetTask,
      reRecord
    } = this.state;
    return (
      <div className="analysis-container">
        <BsaHeaderComponent
          firstTitle="GPS分析"
          secondTitle="GPS分布"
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
                    download_file: image_file,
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
                    GPS结果在染色体上的分布图
                  </div>
                  {isSpin ? (
                    <div className="charts" style={{ paddingTop: "25%" }}>
                      <Spin size="large" tip="loading" />
                    </div>
                  ) : (
                    <Zmage
                      src={image_file.preview + `?key=${new Date().getTime()}`}
                      style={{ width: "100%", marginTop: "20px" }}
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
                    title="GPS分析在染色体上的计算结果"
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
                    collapseData={gpsDistribution_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="bsa-set-container">
                    <SelectBsaComponent
                      {...{
                        title: "GPS计算结果",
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
                    <div className="bsa-sort-container">
                      <div className="left-name">子代混池</div>
                      <div className="right-sort">
                        {other_param.ftag &&
                          other_param.ftag.split(",").map(item => {
                            return <p key={item}>{item}</p>;
                          })}
                      </div>
                    </div>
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
                          arr={checkedList}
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
                        min_number: 100000,
                        callBackTest: this.callBackTest,
                        test_name: "test1",
                        element_name: "window",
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
export default GPSdistribution;
