import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Spin } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { regionalAnalysisOfTargetTraits_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
import BsaRecordComponent from "../../common/bsaComponent/BsaRecordComponent";
import {
  SelectBsaComponent,
  InputBsaComponent,
  ButtonBsa,
  BsaRadioComponent,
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
  dataReorganization,
  deepcopy
} from "../../../utils/tableMethods";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import SortContainerChecked from "../../common/analysisCommon/SortContainerChecked";
import arrayMove from "array-move";
import api from "../../../fetch/bsaAnalysisApi";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class RegionalAnalysisOfTargetTraits extends Component {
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
      type: "default", //custom
      set_param: {
        chrlist: "",
        significant: 0.95,
        window: 0,
        step: 0,
        chr: "",
        start: 1,
        end: 2,
        base_record: "origin"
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
      customArr: [],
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

  getChrlist = rnumber => {
    const { set_param, project_id } = this.state;
    handleFetchGet(`${api.chrlists}${project_id}`).then(res => {
      if (res.data.code == 2000) {
        if (rnumber == "origin") {
          set_param.chr = res.data.chrlist[0];
        }
        this.setState({
          customArr: res.data.chrlist,
          set_param: set_param
        });
      }
    });
  };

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
      `${api.snpIndexTarget}${project_id}${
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
        const snp_index_file = res.data.snp_index_file;
        const zip_file = res.data.expre_file.zip_file;
        const table_data = res.data.candidate_region_file.show_data || [];
        const originalResponse = dataReorganization(table_data);
        let new_jmap = deepcopy(res.data.jmap);
        if (rnumber == "origin") {
          new_jmap.chrlist = "";
          new_jmap.significant = 0.95;
        }
        this.getDetails(new_jmap.base_record);
        this.setState(
          {
            xls_url: res.data.candidate_region_file.down_link || "",
            loading: false,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            snp_index_file: snp_index_file,
            zip_file: zip_file,
            isSpin: false,
            set_param: new_jmap,
            checkedList: checkedList,
            type: new_jmap.start ? "custom" : "default"
          },
          () => {
            this.setState({
              reSet: false
            });
            this.getChrlist(rnumber);
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  elementChange = (value, element_name) => {
    if (element_name == "type") {
      this.state.type = value;
      this.forceUpdate();
    } else {
      const set_param = this.state.set_param;
      set_param[element_name] = value;
      if (element_name == "base_record") {
        this.getDetails(value);
      }
      this.setState({
        set_param: set_param
      });
    }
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
      type,
      record_list,
      dataVerification
    } = this.state;
    const r = /^\+?[1-9][0-9]*$/;
    let chrlist = [];
    checkedList.forEach(item => {
      if (item.checked) {
        chrlist.push(item.name);
      }
    });
    set_param.chrlist = chrlist.toString();
    let param = {};
    param.base_record = set_param.base_record;
    param.chrlist = set_param.chrlist;
    param.step = set_param.step;
    param.window = set_param.window;
    if (type == "default") {
      param.significant = set_param.significant;
    } else {
      param.chr = set_param.chr;
      param.start = set_param.start;
      param.end = set_param.end;
    }
    if (record_list.indexOf(set_param.base_record) == -1) {
      message.warning("当前SNPindex计算结果记录号已被删除！");
      return false;
    }
    if (set_param.chrlist.length == 0) {
      message.warning("展示的染色体必须勾选一个!");
      return false;
    }

    if (!dataVerification.test1 || !dataVerification.test2) {
      return false;
    }

    if (type == "custom") {
      if (!r.test(param.start) || !Number(param.start) >= 1) {
        message.warning("自定义开始必须大于等于1且为正整数！");
        return false;
      }
      if (Number(param.end) < Number(param.start) || !r.test(param.end)) {
        message.warning("自定义结束必须大于等于自定义开始且为正整数！");
        return false;
      }
    }

    this.setState({
      in_operation: true
    });
    handleFetchPostJson(`${api.snpIndexTarget}${project_id}`, {
      jmap: param,
      requestid: React.prototype.requestid
    }).then(res => {
      if (res.data.code === 2000) {
        message.success(
          `分析任务已提交，请稍侯刷新，记录号为：${res.data.rnumber}`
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
        chapter: longChapter.regionalAnalysisOfTargetTraits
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
      plainOptions,
      dataSource,
      columns,
      loading,
      reSet,
      xls_url,
      set_param,
      other_param,
      rnumber,
      snp_index_file,
      record_list,
      isSpin,
      type,
      zip_file,
      reSetTask,
      reRecord,
      customArr
    } = this.state;
    return (
      <div className="analysis-container">
        <BsaHeaderComponent
          firstTitle="SNPindex分析"
          secondTitle="目标性状区域分析"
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
                    SNPindex法定位结果的Circos图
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
                    title="性状定位目标区域结果"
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
                  <div style={{ position: "relative", top: -150 }}>
                    <a
                      onClick={() => {
                        if (zip_file) {
                          window.location.href = zip_file;
                        } else {
                          message.error("暂无！");
                        }
                      }}
                    >
                      点击下载文件
                    </a>
                  </div>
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
                    collapseData={regionalAnalysisOfTargetTraits_data}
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
                        placeholder: ">=10000 && 整数",
                        test_name: "test2",
                        min_number: 10000,
                        callBackTest: this.callBackTest,
                        element_name: "step",
                        elementChange: this.elementChange
                      }}
                    />
                    <BsaRadioComponent
                      {...{
                        title: "候选区域",
                        radioArr: [
                          { name: "显著性", value: "default" },
                          { name: "自定义区域", value: "custom" }
                        ],
                        value: type,
                        element_name: "type",
                        elementChange: this.elementChange
                      }}
                    />
                    {type == "custom" ? (
                      <div>
                        <SelectBsaComponent
                          {...{
                            title: "染色体",
                            selectArr: customArr,
                            value: set_param.chr,
                            element_name: "chr",
                            isCustom: true,
                            elementChange: this.elementChange
                          }}
                        />
                        <InputBsaComponent
                          {...{
                            title: "起始",
                            isCustom: true,
                            value: set_param.start,
                            placeholder: ">=1 && 整数",
                            test_name: "test3",
                            min_number: 1,
                            callBackTest: this.callBackTest,
                            element_name: "start",
                            elementChange: this.elementChange
                          }}
                        />
                        <InputBsaComponent
                          {...{
                            title: "终止",
                            isCustom: true,
                            value: set_param.end,
                            placeholder: ">=起始 && 整数",
                            test_name: "test4",
                            min_number: set_param.start,
                            callBackTest: this.callBackTest,
                            element_name: "end",
                            elementChange: this.elementChange
                          }}
                        />
                      </div>
                    ) : (
                      <BsaRadioComponent
                        {...{
                          title: "",
                          radioArr: [
                            { name: "0.95", value: 0.95 },
                            { name: "0.99", value: 0.99 }
                          ],
                          value: set_param.significant,
                          element_name: "significant",
                          elementChange: this.elementChange
                        }}
                      />
                    )}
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
export default RegionalAnalysisOfTargetTraits;
