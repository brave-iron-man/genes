import React, { Component } from "react";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message, Table } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { RadioAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { PICRUSt2_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import { history } from "../../../App";
import "../../../style/tableComponent";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const long_chapter = "7_function/7.1_picrust2";
const chapter = "picrust2";
const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  },
  {
    value: "下载 svg",
    type: "svg"
  }
];
const metaCyc_name = [
  "基于EC归一化数据的非分层的样本代谢通路丰度表",
  "非分层的样本预测宏基因组EC归一化丰度表"
];
const kegg_name = [
  "基于KO归一化数据的非分层的样本代谢通路丰度表",
  "非分层的样本预测宏基因组KO归一化丰度表"
];
const cog_name = ["非分层的样本预测宏基因组COG归一化丰度表"];

class PICRUSt2 extends Component {
  constructor(props) {
    super(props);
    this.state = {
      database: "MetaCyc",
      databaseArr: [],
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      treat: "",
      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      resultArr: [],
      renameArr: [],
      renameVisible: false,
      dataSource: [],
      loading: false,
      updateing: false,
      submitDisable: false,
      delGroup: "",
      columns: [
        {
          title: "表格名称",
          dataIndex: "intro"
        },
        {
          title: "下载链接",
          dataIndex: "name",
          render: text => {
            return (
              <div>
                <a onClick={() => this.uploadClick(text)}>{text}</a>
              </div>
            );
          }
        }
      ]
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
    this.picrust2PubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
    handleFetchPostJson("imdiv/pic2_db/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let originArr = [
          { name: "MetaCyc", value: "MetaCyc", disable: false },
          { name: "KEGG", value: "KEGG", disable: false },
          { name: "COG", value: "COG", disable: false }
        ];
        originArr.forEach(item => {
          if (res.data.db.indexOf(item.value) != -1) {
            item.disable = false;
          } else {
            item.disable = true;
          }
        });
        this.setState({
          databaseArr: originArr,
          database: res.data.db[0]
        });
      }
    });
  }

  componentWillUnmount() {
    PubSub.unsubscribe(this.picrust2PubSub);
  }

  radioChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  submitClick = () => {
    let smap = [];
    let { database, treat, resultArr } = this.state;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      database: database,
      treat: treat,
      arr: resultArr
    };
    arr = arr.filter(item => item.status === true);
    arr.forEach(item => {
      item.list.forEach(val => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (!smap.length) {
      message.warn("对应分组不能为空！");
      return;
    }
    this.setState({
      updateing: true
    });
    handleFetchPostJson("imdiv/picrust2/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      database: database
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
            `分析任务已提交,请稍后选择刷新,记录号为：${res.data.rnumber}`
          );
        } else {
          this.setState({
            recordValue: res.data.rnumber
            // updateing: false
          });
          this.sequence({
            project_id: this.state.project_id,
            record: res.data.rnumber
          });
          message.success(`分析成功！记录号为：${res.data.rnumber}`);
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
    handleFetchPostJson("imdiv/pic2_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        const file_data = res.data.file_data || [];
        const newData = [];
        file_data.forEach((item, index) => {
          if (item != "") {
            const obj = {};
            if (res.data.database === "MetaCyc") {
              obj["intro"] = metaCyc_name[index];
            } else if (res.data.database === "KEGG") {
              obj["intro"] = kegg_name[index];
            } else {
              obj["intro"] = cog_name[index];
            }
            obj["name"] = item;
            newData.push(obj);
          }
        });
        if (res.data.err_info && res.data.err_info.messages) {
          message.error(res.data.err_info.messages);
          if (
            res.data.err_info.messages ===
            "该项目不属于16S细菌/古菌、18S真菌或ITS真菌项目；暂不支持进行功能预测分析"
          ) {
            this.setState({
              submitDisable: true
            });
          }
        }
        this.setState({
          dataSource: newData,
          loading: false,
          database: res.data.database
        });
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    this.setState({
      ...other,
      resultArr: arr
    });
  };

  // 分析记录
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

  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  uploadClick = value => {
    let params;
    if (this.state.recordValue !== "origin") {
      params = {
        project_id: this.state.project_id,
        record: this.state.recordValue,
        file_name: value
      };
    } else {
      params = {
        project_id: this.state.project_id,
        file_name: value
      };
    }

    handleFetchPostJson("imdiv/pic2_file/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        let file_url = res.data.file_data.file_url;
        window.location.href = file_url;
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 删除分组
  delGroupFn = value => {
    let params = {
      project_id: this.state.project_id
    };
    this.setState({
      delGroup: value
    });
    this.sequence(params);
  };

  render() {
    const {
      database,
      newPlan,
      recordValue,
      columns,
      dataSource,
      databaseArr,
      loading,
      updateing,
      submitDisable,
      delGroup
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="功能潜能预测" secondTitle="PICRUSt2分析" />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs onChange={this.callback}>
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
                      delGroup,
                      refresh: true,
                      spinTime: 1000,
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
                      analysisType: "diversity",
                      // isDelete: true,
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
                  <div className="table-paginaion-container1">
                    <div className="table-container1">
                      <Table
                        bordered={true}
                        pagination={false}
                        columns={columns}
                        dataSource={dataSource}
                        rowKey={(record, index) => `tableKey${index}`}
                        loading={loading}
                      />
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
                  <CollapseComponent collapseData={PICRUSt2_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        newPlan: newPlan,
                        chapter: chapter,
                        createPlan: this.createPlan,
                        long_chapter: long_chapter,
                        project_id: this.state.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet,
                        delGroupFn: this.delGroupFn,
                        analysisType: "diversity"
                      }}
                    />
                    <RadioAnalysisComponent
                      labelName="数据库选择"
                      radioValue={database}
                      radioList={databaseArr}
                      radioChange={value => this.radioChange(value, "database")}
                      isValue={true}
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
export default PICRUSt2;
