import React, { Component } from "react";
import { Icon, Table, Select, Modal, Tabs, Checkbox, message } from "antd";
import PubSub from "pubsub-js";
import {
  handleFetchGet,
  handleFetchPostJson
} from "./../../../request/request";
import store from "../../../redux/config/Store";
import { history } from "./../../../App";
import { IconFont, IconFontSymbol } from "./../IconFontComponent";
import { CorrespondGroup } from "./../AnalysisSetCommonComponent";
import {
  SelectOwnComponent,
  InputAddonComponent,
  SelectDelIconComponent,
  IntelligenteAlternativeScheme
} from "./../analysisCommon/FormComponent";
import { intelligentChapter } from "./../../../utils/utils";
import api from "./../../../fetch/transcriptome";
import "./../../../style/stateComponent.less";
const { Option } = Select;
const { TabPane } = Tabs;

let intelligentSubMainTimer = null;
const sorterObj = {
  ascend: "asc",
  descend: "desc"
};

const stateObj = {
  successful: "完成",
  running: "分析中",
  failed: "失败",
  waiting: "等待中",
  null: "等待中"
};

const stateClass = {
  successful: " successful-unify",
  running: " running-unify",
  failed: " failed-unify",
  waiting: " waiting-unify",
  null: " waiting-unify"
};

const intelligentColumns = [
  {
    title: "章节名称",
    dataIndex: "chapter",
    key: "chapter",
    width: 140
  },
  {
    title: "记录编号",
    dataIndex: "record",
    key: "record"
  }
];
class GlobalIntelligentAnalysis extends Component {
  state = {
    modalVisible: false,
    visible: false,
    chapters: [],
    compare_detail: [],
    compare_name: "",
    jmap: {},
    FC: "",
    treat: "",
    method: "",
    sigLevel: "",
    sigMethod: "",
    recordsArr: [],
    recordValue: "",
    dataSource: [],
    fields: "start_time",
    order: "descend"
  };
  project_id =
    this.props.project_id ||
    (store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id);

  componentDidMount() {
    this.records();
    this.intelligentPubSub = PubSub.subscribe(
      "intelligentRecord",
      (type, data) => {
        if (data.type === "intelligentSubmit") {
          this.setState({
            recordValue: data.record
          });
          this.records(data.type);
        } else if (data.type === "intelligentRecordDel") {
          let recordIndex = this.state.dataSource.findIndex(
            item => item.key === data.record
          );
          if (recordIndex !== -1) {
            this.analysisList(this.state.recordValue);
          }
        } else if (data.type === "intelligentTotalDel") {
          let arr = this.state.recordsArr.filter(item => item !== data.record);
          if (arr.length && arr[0] !== this.state.recordValue) {
            this.record_info(arr[0]);
            this.analysisList(arr[0]);
          }
          if (!arr.length) {
            this.setState({
              dataSource: []
            });
          }
          this.setState({
            recordsArr: arr,
            recordValue: arr.length ? arr[0] : "暂无分析记录"
          });
        } else if (data.type === "intelligentTotalValue") {
          this.setState({
            recordValue: data.record
          });
        }
      }
    );

    this.intelligentAnalysisPubSub = PubSub.subscribe(
      "analysisTaskState",
      (type, data) => {
        if (data.type === "intelligent") {
          let arr = this.state.dataSource.filter(
            item => !(item.status === "successful" || item.status === "failed")
          );
          if (
            arr.length &&
            (this.state.modalVisible ||
              location.pathname !==
                "/transcriptomeProcess/intelligentAnalysis") &&
            sessionStorage.getItem("intelligentRefresh") !== "false"
          ) {
            this.analysisList(this.state.recordValue);
          }
        }
      }
    );

    // this.intelligentStatePubSub = PubSub.subscribe(
    //   "delRecordTask",
    //   (type, data) => {
    //     let index = this.state.dataSource.findIndex(
    //       item => item.key === data.name
    //     );
    //     if (index !== -1) {
    //       this.analysisList(this.state.recordValue);
    //     }
    //   }
    // );

    document
      .querySelector("html")
      .addEventListener("click", this.intelligentModal);
  }

  componentWillUnmount() {
    clearTimeout(intelligentSubMainTimer);
    PubSub.unsubscribe(this.intelligentPubSub);
    // PubSub.unsubscribe(this.intelligentStatePubSub);
    document
      .querySelector("html")
      .removeEventListener("click", this.intelligentModal);
  }

  intelligentModal = e => {
    let modalEl = document.querySelector(".gi-analysis-component-wrapmodal");
    let selectDropEl = document.querySelector(".giacbc-ul-li2-dropdown");
    let listEl = document.querySelector(
      ".global-intelligent-analysis-component"
    );
    if (
      !listEl.contains(e.target) &&
      !(selectDropEl && selectDropEl.contains(e.target)) &&
      !(modalEl && modalEl.contains(e.target))
    ) {
      this.setState({
        modalVisible: false
      });
    }
  };

  // 记录列表
  records = type => {
    handleFetchGet(api.records + `?project_id=${this.project_id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          if (type) {
            let obj = {};
            if (data.record_list.length === 1) {
              obj = {
                recordValue: data.record_list[0]
              };
              this.record_info(data.record_list[0]);
              this.analysisList(data.record_list[0]);
            }
            this.setState({
              ...obj,
              recordsArr: data.record_list
            });
          } else {
            this.setState({
              recordsArr: data.record_list,
              recordValue: data.record_list.length
                ? data.record_list[0]
                : "暂无分析记录"
            });
            if (data.record_list.length) {
              this.record_info(data.record_list[0]);
              this.analysisList(data.record_list[0]);
            }
          }
        }
      })
      .catch(err => {});
  };

  // 参数信息
  record_info = record => {
    handleFetchGet(api.record_info + "?record=" + record)
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState(
            {
              jmap: data.record_info.map_detail,
              treat: data.record_info.map,
              method: data.record_info.method,
              FC: data.record_info.FC,
              sigMethod: data.record_info.sigMethod,
              sigLevel: data.record_info.sigLevel,
              compare_detail: data.record_info.compare_detail || [],
              compare_name: data.record_info.compare_name,
              chapters: data.record_info.chapters
            },
            () => {
              // this.analysisList(record);
            }
          );
        }
      })
      .catch(err => {});
  };

  // 任务列表
  analysisList = record => {
    let { fields, order, recordValue, chapters } = this.state;
    handleFetchGet(
      api.analysis_list +
        `?record=${record}&fields=${fields}&order=${sorterObj[order]}`
    )
      .then(({ data }) => {
        let waitingArr = [];
        let runningArr = [];
        let dataSource = [];
        if (data.code === 2000 && data.analysis_list.length) {
          data.analysis_list.forEach((item, index) => {
            dataSource.push({
              key: index.toString(),
              status: item.state,
              chapter: intelligentChapter[item.chapter].title,
              record: (
                <span
                  onClick={() => this.tableRoute(item)}
                  className={`${
                    item.is_delete
                      ? " giacb-content-td"
                      : item.rnumber && item.state === "successful"
                      ? " giacb-content-rnumber"
                      : item.rnumber && item.state === "failed"
                      ? " giacb-content-failed"
                      : stateClass[item.state]
                  }`}
                >
                  {item.rnumber &&
                  (item.state === "successful" || item.state === "failed")
                    ? item.rnumber
                    : stateObj[item.state]}
                </span>
              )
            });
            if (item.state === "running") {
              runningArr.push(item);
            } else if (item.state === "waiting" || !item.state) {
              waitingArr.push(item);
            }
          });

          this.setState(
            {
              dataSource
            },
            () => {
              if (
                location.pathname !==
                  "/transcriptomeProcess/intelligentAnalysis" &&
                waitingArr.length &&
                !runningArr.length
              ) {
                intelligentSubMainTimer = setTimeout(() => {
                  clearTimeout(intelligentSubMainTimer);
                  PubSub.publish("delRecordAnalysis", {
                    analysisType: "transcriptome"
                  });
                }, 3000);
              }
            }
          );
        }
        // if (chapters.length && chapters.length !== dataSource.length) {
        //   this.analysisList(recordValue);
        // }
      })
      .catch(err => {});
  };

  tableRoute = obj => {
    if (obj.is_delete) {
      message.warning("该记录已删除！");
      return;
    } else if (!(obj.state === "successful" || obj.state === "failed")) {
      return;
    }
    history.push({
      pathname: intelligentChapter[obj.chapter].route,
      state: {
        record: obj.rnumber,
        state: obj.state
      }
    });
  };

  selectChange = (value, name) => {
    this.setState({
      [name]: value
    });
    this.record_info(value);
    this.analysisList(value);
  };
  modalChange = name => {
    let { recordsArr, recordValue, dataSource, chapters } = this.state;
    if (name === "visible" && !recordsArr.length) return;
    this.setState(
      state => ({
        [name]: !state[name]
      }),
      () => {
        if (
          name === "modalVisible" &&
          this.state.modalVisible &&
          recordValue &&
          recordValue !== "暂无分析记录"
        ) {
          this.analysisList(recordValue);
        }
      }
    );
  };
  render() {
    let {
      modalVisible,
      visible,
      chapters,
      compare_detail,
      compare_name,
      jmap,
      FC,
      treat,
      method,
      sigLevel,
      sigMethod,
      recordsArr,
      recordValue,
      dataSource
    } = this.state;
    return (
      <div className="global-intelligent-analysis-component">
        <div className="gi-analysis-component-block">
          <div
            className="gia-component-block-btn"
            onClick={() => this.modalChange("modalVisible")}
          >
            <IconFontSymbol icon="icon-kuaijie" style={{ fontSize: 22 }} />
          </div>
          <div
            className={`gia-component-block-content ${
              modalVisible ? " " : " hide"
            }`}
          >
            <div className="giac-block-content-title">一键分析结果快捷访问</div>
            <ul className="giac-block-content-ul">
              <li className="giacb-content-ul-li1">分析记录</li>
              <li className="giacb-content-ul-li2">
                <Select
                  value={recordValue}
                  onChange={value => this.selectChange(value, "recordValue")}
                  className="giacbc-ul-li2-select"
                  dropdownClassName="giacbc-ul-li2-dropdown"
                >
                  {recordsArr.map(item => (
                    <Option value={item} key={item}>
                      {item}
                    </Option>
                  ))}
                </Select>
              </li>
              <li
                className="giacb-content-ul-li3"
                onClick={() => this.modalChange("visible")}
              >
                <IconFontSymbol
                  icon={recordsArr.length ? "icon-canshu1" : "icon-j_canshu"}
                />
              </li>
            </ul>
            <Table
              scroll={{ y: 300 }}
              pagination={false}
              columns={intelligentColumns}
              dataSource={dataSource}
              className="giac-block-content-table"
            />
          </div>
        </div>
        <Modal
          width={650}
          visible={visible}
          footer={null}
          title="查看参数内容"
          onCancel={() => {
            this.setState({
              visible: false
            });
          }}
          className="gi-analysis-component-modal"
          wrapClassName="gi-analysis-component-wrapmodal"
        >
          <Tabs defaultActiveKey="1" className="gia-component-modal-tab">
            <TabPane
              tab={
                <span>
                  <IconFont
                    icon="icon-neirong1"
                    style={{ fontSize: 14, marginRight: 5 }}
                  />
                  分析内容
                </span>
              }
              key="1"
            >
              {chapters.map(item => (
                <div key={item}>
                  <Checkbox checked={true} disabled>
                    {intelligentChapter[item] && intelligentChapter[item].title}
                  </Checkbox>
                </div>
              ))}
            </TabPane>
            <TabPane
              tab={
                <span>
                  <IconFont
                    icon="icon-fenzu"
                    style={{ fontSize: 14, marginRight: 5 }}
                  />
                  样品分组
                </span>
              }
              key="2"
            >
              <SelectOwnComponent
                labelName="分组方案"
                selectValue={treat}
                selectArr={[]}
                disabled={true}
                selectStyle={{ width: 242, marginLeft: 40 }}
                selectBoxStyle={{ marginBottom: 24 }}
              />
              <CorrespondGroup
                intelligentEntry={true}
                groupArr={jmap.arr || []}
              />
              <IntelligenteAlternativeScheme
                disabled={true}
                labelName="比较方案"
                selectValue={compare_name}
                selectArr={[]}
                displayArr={compare_detail}
              />
            </TabPane>
            <TabPane
              tab={
                <span>
                  <IconFont
                    icon="icon-set_shu"
                    style={{ fontSize: 17, marginRight: 5 }}
                  />
                  分析参数
                </span>
              }
              key="3"
            >
              <SelectOwnComponent
                disabled={true}
                labelName="分析方法"
                selectValue={method}
                selectArr={["DESeq", "DESeq2", "edgeR"]}
                selectStyle={{ width: 242, marginLeft: 54 }}
              />
              <SelectOwnComponent
                disabled={true}
                labelName="显著性检验"
                selectValue={sigMethod}
                selectArr={["pvalue", "padjust"]}
                selectBoxStyle={{ marginTop: 20, marginBottom: 20 }}
                selectStyle={{ width: 242, marginLeft: 40 }}
              />
              <InputAddonComponent
                disabled={true}
                labelName="显著性水平"
                inputValue={sigLevel}
                placeholder="[0, 1] 最多三位小数"
                inputAddonStyle={{ marginTop: 20 }}
                inputStyle={{ width: 242, marginLeft: 40 }}
              />
              <InputAddonComponent
                disabled={true}
                labelName="差异倍数"
                inputValue={FC}
                placeholder="范围上下限制1-100"
                inputAddonStyle={{ marginTop: 20 }}
                inputStyle={{ width: 242, marginLeft: 54 }}
              />
            </TabPane>
          </Tabs>
        </Modal>
      </div>
    );
  }
}
export { GlobalIntelligentAnalysis };
