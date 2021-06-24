import React, { Component } from "react";
import Zmage from "react-zmage";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message } from "antd";
import { history } from "./../../../App";
import store from "../../../redux/config/Store";
import { customPanelStyle } from "../../../utils/utils";
import { genomeCircos_data } from "../../../utils/collapseData";
import { IconFont } from "../../common/IconFontComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import {
  ColpickComponent,
  MultiCheckboxComponent,
  SelectComponent,
  IconFoldComponent,
  valueArr,
  RadioWordwrap,
  SelectIconColumnComponent,
  SelectOwnComponent,
  AlternativeScheme,
  InputAddonComponent
} from "../../common/analysisCommon/FormComponent";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import api from "../../../fetch/transcriptome";
const { TabPane } = Tabs;
const { Panel } = Collapse;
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
const long_chapter = "5_diffExp/5.7_genomeCircos";
const chapter = "genomeCircos";
class GenomeCircos extends Component {
  constructor(props) {
    super(props);
    this.state = {
      record_list: [],
      record: "",
      alternativeValue: "",
      alternativeArr: [],
      compare_detail: [],
      sigMethod: "",
      sigLevel: "",
      FC: "",
      compare_name: "",
      img_data: "",
      download: {},

      activeKey: "1",
      recordValue: "origin",
      newPlan: true,
      treat: "",
      resultArr: [],
      isFold: false,
      runBool: false
    };
    this.project_id =
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id;
  }

  componentDidMount() {
    let { state } = this.props.location;
    this.statsRlist();
    if (state && state.state !== "failed") {
      this.genomeRecord(
        {
          project_id: this.project_id,
          record: state.record || state.name
        },
        "record"
      );
      this.setState({
        activeKey: "2",
        recordValue: state.record || state.name
      });
      history.push(location.pathname);
    } else {
      this.genomeRecord(
        {
          project_id: this.project_id
        },
        "origin"
      );
    }
    this.genomeCircosPubSub = PubSub.subscribe(
      "delRecordTask",
      (type, data) => {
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
        this.genomeRecord(
          {
            ...requestParams,
            project_id: this.project_id
          },
          data.state === "successful" ? "record" : "origin"
        );
      }
    );
  }

  componentWillUnmount() {
    PubSub.unsubscribe(this.genomeCircosPubSub);
  }

  // 获取5.2分析记录数据
  statsRlist = () => {
    handleFetchPostJson(api.stats_rlist, {
      project_id: this.project_id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          let record_list = [];
          data.record_list.forEach((item, index) => {
            record_list.push({
              ...item,
              name: item.record,
              value: item.record
            });
          });
          this.setState({
            record_list
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 获取数据
  genomeRecord = (params, type) => {
    handleFetchPostJson(api.genome_record, params)
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            record: data.base_record || "origin",
            compare_name: data.compare_name,
            compare_detail: data.compare_detail,
            sigMethod: data.sigMethod,
            sigLevel: data.sigLevel,
            FC: data.FC,
            img_data: data.res.preview,
            download: {
              png: data.res.down_png,
              pdf: data.res.down_pdf
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 运行
  genomeFn = () => {
    let {
      sigLevel,
      FC,
      sigMethod,
      compare_detail,
      compare_name,
      record,
      runBool,
      record_list
    } = this.state;
    if (!record_list.length) {
      message.error("差异结果不存在！");
      return;
    } else if (compare_detail.length > 13) {
      message.error("比较组不能大于13！");
      return;
    }
    if (runBool) return;
    this.setState({
      runBool: true
    });
    let params =
      record === "origin"
        ? {}
        : {
            base_record: record
          };
    handleFetchPostJson(api.genome, {
      project_id: this.project_id,
      compare_name,
      compare_detail,
      sigMethod,
      FC,
      sigLevel,
      ...params
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "transcriptome"
          });
          if (data.is_async) {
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
                  记录号为：{data.rnumber}
                </span>
              </span>
            );
          } else {
            this.genomeRecord({
              project_id: this.project_id,
              record: data.rnumber
            });
            this.setState({
              recordValue: data.rnumber
            });
          }
        } else {
          message.error(data.message);
        }
        this.setState({
          runBool: false
        });
      })
      .catch(err => {
        this.setState({
          runBool: false
        });
      });
  };

  differenceChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const { download } = this.state;
    if (!download[type]) {
      message.error("暂无数据！");
      return;
    }
    location.href = download[type];
  };

  // 分析记录
  recordSelect = (value, type) => {
    let params = {
      project_id: this.project_id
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
    this.genomeRecord(params, "record");
  };

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
  };

  storageButton = () => {
    const { recordValue, img_data } = this.state;
    const params = {
      project_info: {
        project_id: this.project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: img_data,
      method: "add_img"
    };
    storageRequest(params);
  };

  render() {
    const {
      record_list,
      record,
      compare_name,
      alternativeArr,
      compare_detail,
      sigMethod,
      sigLevel,
      FC,
      newPlan,
      recordValue,
      isFold,
      runBool,
      img_data
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达差异分析"
          secondTitle="基因组圈图"
        />
        <div className="analysis-process-content">
          <div
            className="left-process-content"
            id="left-process-content"
            style={{ paddingBottom: 0 }}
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
                <div
                  className="project-overview"
                  style={{
                    width: "100%",
                    height: "100%"
                  }}
                >
                  <div style={{ marginBottom: 20, position: "relative" }}>
                    <AnalysisRecordComponent
                      {...{
                        refresh: true,
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      height: "calc(100% - 32px)"
                    }}
                  >
                    <Zmage src={img_data} style={{ width: "80%" }} />
                  </div>
                </div>
              </TabPane>
              {/* <TabPane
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
                <div className="project-overview left-process-overview"></div>
              </TabPane> */}
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={isFold}
              foldCallBack={this.foldCallBack}
            />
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
                    collapseData={genomeCircos_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectOwnComponent
                      labelName="差异结果"
                      selectArr={record_list}
                      selectValue={record}
                      selectChange={(value, option) => {
                        this.setState({
                          // compare_group:
                          //   record_list[option.props.index].compare_detail[0],
                          FC: record_list[option.props.index].FC,
                          record: record_list[option.props.index].record,
                          sigLevel: record_list[option.props.index].sigLevel,
                          sigMethod: record_list[option.props.index].sigMethod,
                          compare_name:
                            record_list[option.props.index].compare_name,
                          compare_detail:
                            record_list[option.props.index].compare_detail
                        });
                        this.differenceChange(value, "record");
                      }}
                      selectStyle={{ width: 260, marginLeft: 40 }}
                    />
                  </div>
                  <AlternativeScheme
                    labelName="比较方案"
                    disabled={true}
                    selectValue={compare_name}
                    selectArr={alternativeArr}
                    displayArr={compare_detail}
                    // alternativeChange={value =>
                    //   this.differenceChange(value, "compare_name")
                    // }
                    alternativeContainer={{
                      marginTop: 24,
                      marignBottom: 24,
                      marginLeft: 10
                    }}
                  />
                  <div
                    style={{
                      marginTop: 20,
                      marginLeft: 10,
                      fontSize: 14,
                      fontFamily: "PingFang",
                      fontWeight: "bold",
                      lineHeight: "18px"
                    }}
                  >
                    显著性
                  </div>
                  <InputAddonComponent
                    labelName="检验方法"
                    inputValue={sigMethod}
                    disabled={true}
                    inputStyle={{ marginLeft: 40 }}
                    inputAddonStyle={{ marginLeft: 10, marginTop: 24 }}
                  />
                  <InputAddonComponent
                    labelName="水平数值"
                    inputValue={sigLevel}
                    disabled={true}
                    inputStyle={{ marginLeft: 40 }}
                    inputAddonStyle={{ marginLeft: 10, marginTop: 24 }}
                  />
                  <InputAddonComponent
                    labelName="差异倍数"
                    inputValue={FC}
                    disabled={true}
                    inputStyle={{ marginLeft: 40 }}
                    inputAddonStyle={{ marginLeft: 10, marginTop: 24 }}
                  />
                </div>
                <div className="button-container">
                  <div className="form-content-button" onClick={this.genomeFn}>
                    {runBool ? (
                      <span>
                        <Icon type="loading" style={{ marginRight: 5 }} />
                        运行中
                      </span>
                    ) : (
                      "运行"
                    )}
                  </div>
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview chart-adjustment-conatiner">
                  <div style={{ color: "#ccc", textAlign: "center" }}>
                    暂无图表调整
                  </div>
                  {/* <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                    // onChange={this.collapseChange}
                  > */}

                  {/* <Panel
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container"></div>
                      </div>
                    </Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel> */}
                  {/* </Collapse> */}
                </div>
                {/* <div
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
                </div> */}
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default GenomeCircos;
