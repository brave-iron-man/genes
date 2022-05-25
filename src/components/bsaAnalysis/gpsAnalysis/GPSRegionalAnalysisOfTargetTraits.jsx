import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Spin } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { gpsRegionalAnalysisOfTargetTraits_data } from "../../../utils/collapseData";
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
  dataReorganization
} from "../../../utils/tableMethods";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import api from "../../../fetch/bsaAnalysisApi";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class GPSRegionalAnalysisOfTargetTraits extends Component {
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
        type: "topn",
        ratio: 0,
        topN: 0,
        chr: "",
        start: 0,
        end: 0,
        base_record: "origin"
      },
      other_param: {
        chrlist: "",
        window: 400000
      },
      record_list: [],
      image_file: {},
      dataVerification: { test1: true, test2: true },
      reSetTask: false,
      reRecord: false,
      customArr: []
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
    const { project_id } = this.state;
    getAnalysisDetails(project_id, rnumber, response => {
      this.setState({
        other_param: response.jmap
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
      `${api.gpsTarget}${project_id}${rnumber == "origin" ? "" : "/" + rnumber}`
    ).then(res => {
      if (res.data.code === 2000) {
        const zip_file = res.data.expre_file.zip_file;
        const table_data = res.data.candidate_region_file.show_data || [];
        const originalResponse = dataReorganization(table_data);
        this.getDetails(res.data.jmap.base_record);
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
            image_file: res.data.gps_file,
            zip_file: zip_file,
            isSpin: false,
            set_param: res.data.jmap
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
    if (element_name == "base_record") {
      this.getDetails(value);
    }
    if (element_name == "type") {
      if (value == "threshold" && set_param.ratio == undefined) {
        set_param.ratio = 0.8;
      }
    }
    this.setState({
      set_param: set_param
    });
  };

  callBackTest = (value, test_name) => {
    this.state.dataVerification[test_name] = value;
  };

  submitClick = () => {
    const { set_param, project_id, record_list, dataVerification } = this.state;
    let param = { base_record: set_param.base_record, type: set_param.type };
    const r = /^\+?[1-9][0-9]*$/;
    if (set_param.type == "topn") {
      param.topN = set_param.topN;
    } else if (set_param.type == "threshold") {
      param.ratio = set_param.ratio;
    } else {
      param.start = set_param.start;
      param.chr = set_param.chr;
      param.end = set_param.end;
    }
    if (record_list.indexOf(set_param.base_record) == -1) {
      message.warning("当前GPS分布结果记录号已被删除！");
      return false;
    }
    if (param.type == "topn") {
      if (!dataVerification.test1) {
        return false;
      }
    }
    if (param.type == "threshold") {
      if (!dataVerification.test2) {
        return false;
      }
    }
    if (param.type == "custom") {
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
    handleFetchPostJson(`${api.gpsTarget}${project_id}`, {
      jmap: param,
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
        chapter: longChapter.gpsRegionalAnalysisOfTargetTraits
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
      plainOptions,
      dataSource,
      columns,
      loading,
      reSet,
      xls_url,
      set_param,
      other_param,
      rnumber,
      image_file,
      record_list,
      isSpin,
      zip_file,
      reSetTask,
      reRecord,
      customArr
    } = this.state;
    return (
      <div className="analysis-container">
        <BsaHeaderComponent
          firstTitle="GPS分析"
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
                    GPS法定位结果图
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
                    title="GPS法定位区间统计"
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
                    collapseData={gpsRegionalAnalysisOfTargetTraits_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="bsa-set-container">
                    <SelectBsaComponent
                      {...{
                        title: "GPS分布结果",
                        selectArr: record_list,
                        value: set_param.base_record,
                        element_name: "base_record",
                        otherSelectWidth: true,
                        elementChange: this.elementChange
                      }}
                    />
                    <div className="bsa-sort-container">
                      <div className="left-name">展示的染色体</div>
                      <div className="right-sort">
                        {other_param.chrlist &&
                          other_param.chrlist.split(",").map(item => {
                            return <p key={item}>{item}</p>;
                          })}
                      </div>
                    </div>
                    <InputBsaComponent
                      {...{
                        title: "窗口",
                        value: other_param.window,
                        disabled: true
                      }}
                    />
                    <BsaRadioComponent
                      {...{
                        title: "计算方法",
                        radioArr: [
                          { name: "topN", value: "topn" },
                          { name: "阈值线", value: "threshold" },
                          { name: "自定义", value: "custom" }
                        ],
                        value: set_param.type,
                        element_name: "type",
                        elementChange: this.elementChange
                      }}
                    />
                    {set_param.type == "topn" ? (
                      <InputBsaComponent
                        {...{
                          title: "",
                          value: set_param.topN,
                          placeholder: "(1,100]",
                          test_name: "test1",
                          min_number_other: 1,
                          max_number: 100,
                          err_msg: "(1,100]",
                          callBackTest: this.callBackTest,
                          element_name: "topN",
                          elementChange: this.elementChange
                        }}
                      />
                    ) : set_param.type == "threshold" ? (
                      <InputBsaComponent
                        {...{
                          title: "",
                          value: set_param.ratio,
                          placeholder: "(0,4]",
                          test_name: "test1",
                          min_number_other: 0,
                          max_number: 1,
                          err_msg: "(0,1]",
                          callBackTest: this.callBackTest,
                          element_name: "ratio",
                          elementChange: this.elementChange
                        }}
                      />
                    ) : (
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
                            value: set_param.start,
                            isCustom: true,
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
                            value: set_param.end,
                            isCustom: true,
                            placeholder: ">=起始 && 整数",
                            test_name: "test4",
                            min_number: set_param.start,
                            callBackTest: this.callBackTest,
                            element_name: "end",
                            elementChange: this.elementChange
                          }}
                        />
                      </div>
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
export default GPSRegionalAnalysisOfTargetTraits;
