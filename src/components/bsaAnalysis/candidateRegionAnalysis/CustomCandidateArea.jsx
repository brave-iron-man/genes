import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { customCandidateArea_data } from "../../../utils/collapseData";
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
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import api from "../../../fetch/bsaAnalysisApi";
import store from "../../../redux/config/Store";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class CustomCandidateArea extends Component {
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
      set_param: {
        snpindex: "origin",
        ed: "无",
        gps: "无",
        mutmap: "无",
        chr: "",
        start: "",
        end: ""
      },
      snpindex: [],
      ed: [],
      gps: [],
      mutmap: [],
      dataVerification: { test1: true, test2: true },
      reSetTask: false,
      reRecord: false,
      customArr: []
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

  getChrlist = rnumber => {
    const { set_param, project_id } = this.state;
    handleFetchGet(`${api.chrlists}${project_id}`).then(res => {
      if (res.data.code == 2000) {
        res.data.chrlist.unshift("无");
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
      `${api.targetRegion}${this.state.project_id}${
        rnumber == "origin" ? "" : "/" + rnumber
      }`
    ).then(res => {
      if (res.data.code === 2000) {
        const candidate_region_file = res.data.candidate_region_file;
        const table_data = candidate_region_file.show_data || [];
        const originalResponse = dataReorganization(table_data);
        const jmap = res.data.jmap;
        const snpindex = res.data.snpindex,
          ed = res.data.ed,
          gps = res.data.gps,
          mutmap = res.data.mutmap;
        snpindex.unshift("无");
        ed.unshift("无");
        gps.unshift("无");
        mutmap.unshift("无");
        if (rnumber == "origin") {
          jmap.snpindex = "origin";
        }
        this.setState(
          {
            xls_url: candidate_region_file.down_link || "",
            loading: false,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            set_param: jmap,
            snpindex: snpindex,
            ed: ed,
            gps: gps,
            mutmap: mutmap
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
    const { project_id, set_param } = this.state;
    const r = /^\+?[1-9][0-9]*$/;
    if (set_param.chr == "无") {
      set_param.chr = null;
      set_param.start = null;
      set_param.end = null;
    }

    if (
      set_param.snpindex == null &&
      set_param.ed == null &&
      set_param.gps == null &&
      set_param.mutmap == null
    ) {
      if (set_param.chr == null) {
        message.warning("自定义区域不能为无");
        return;
      }
    }

    if (set_param.chr != null) {
      if (!r.test(set_param.start) || !Number(set_param.start) >= 1) {
        message.warning("自定义开始必须大于等于1且为正整数！");
        return false;
      }
      if (
        Number(set_param.end) < Number(set_param.start) ||
        !r.test(set_param.end)
      ) {
        message.warning("自定义结束必须大于等于自定义开始且为正整数！");
        return false;
      }
    }

    this.setState({
      in_operation: true
    });
    handleFetchPostJson(`${api.targetRegion}${project_id}`, {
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
    const { project_id, rnumber } = this.state;
    const params = {
      project_info: {
        project_id: project_id,
        record_id: rnumber,
        chapter: longChapter.customCandidateArea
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
      set_param,
      rnumber,
      snpindex,
      ed,
      gps,
      mutmap,
      reSetTask,
      reRecord,
      customArr
    } = this.state;
    return (
      <div className="analysis-container">
        <BsaHeaderComponent
          firstTitle="候选区域分析"
          secondTitle="自定义候选区域"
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
                    title="自定义候选区域信息"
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
                    collapseData={customCandidateArea_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="bsa-set-container">
                    <SelectBsaComponent
                      {...{
                        title: "SNPIndex",
                        selectArr: snpindex,
                        value: set_param.snpindex,
                        element_name: "snpindex",
                        elementChange: this.elementChange
                      }}
                    />
                    <SelectBsaComponent
                      {...{
                        title: "ED",
                        selectArr: ed,
                        value: set_param.ed,
                        element_name: "ed",
                        elementChange: this.elementChange
                      }}
                    />
                    <SelectBsaComponent
                      {...{
                        title: "GPS",
                        selectArr: gps,
                        value: set_param.gps,
                        element_name: "gps",
                        elementChange: this.elementChange
                      }}
                    />
                    <SelectBsaComponent
                      {...{
                        title: "MutMap",
                        selectArr: mutmap,
                        value: set_param.mutmap,
                        element_name: "mutmap",
                        elementChange: this.elementChange
                      }}
                    />
                    <SelectBsaComponent
                      {...{
                        title: "染色体",
                        selectArr: customArr,
                        value: set_param.chr,
                        element_name: "chr",
                        elementChange: this.elementChange
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "起始",
                        value: set_param.start,
                        placeholder: ">=1 && 整数",
                        test_name: "test1",
                        min_number: 1,
                        callBackTest: this.callBackTest,
                        element_name: "start",
                        elementChange: this.elementChange
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "终止",
                        value: set_param.end,
                        placeholder: ">=起始 && 整数",
                        test_name: "test2",
                        min_number: set_param.start,
                        callBackTest: this.callBackTest,
                        element_name: "end",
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
export default CustomCandidateArea;
