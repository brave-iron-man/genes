import React, { Component } from "react";
import { Icon, Table, Select, Modal, Tabs, Checkbox, message } from "antd";
import PubSub from "pubsub-js";
import {
  handleFetchGet,
  handleFetchPostJson,
} from "./../../../request/request";
import store from "../../../redux/config/Store";
import { history } from "./../../../App";
import { IconFont, IconFontSymbol } from "./../IconFontComponent";
import { CorrespondGroup } from "./../AnalysisSetCommonComponent";
import {
  SelectOwnComponent,
  InputAddonComponent,
  SelectDelIconComponent,
  IntelligenteAlternativeScheme,
} from "./../analysisCommon/FormComponent";
import { intelligentChapter } from "./../../../utils/utils";
import api from "./../../../fetch/transcriptome";
import "./../../../style/stateComponent.less";
const { Option } = Select;
const { TabPane } = Tabs;

let intelligentSubMainTimer = null;
const sorterObj = {
  ascend: "asc",
  descend: "desc",
};

const stateObj = {
  successful: "完成",
  running: "分析中",
  failed: "失败",
  waiting: "等待中",
  null: "等待中",
};

const stateClass = {
  successful: " successful-unify",
  running: " running-unify",
  failed: " failed-unify",
  waiting: " waiting-unify",
  null: " waiting-unify",
};

const intelligentColumns = [
  {
    title: "章节名称",
    dataIndex: "chapter",
    key: "chapter",
    width: 140,
  },
  {
    title: "记录编号",
    dataIndex: "record",
    key: "record",
  },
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
    order: "descend",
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
            recordValue: data.record,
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
              dataSource: [],
            });
          }
          this.setState({
            recordsArr: arr,
            recordValue: arr.length ? arr[0] : "暂无分析记录",
          });
        } else if (data.type === "intelligentTotalValue") {
          this.setState({
            recordValue: data.record,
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
        modalVisible: false,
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
                recordValue: data.record_list[0],
              };
              this.record_info(data.record_list[0]);
              this.analysisList(data.record_list[0]);
            }
            this.setState({
              ...obj,
              recordsArr: data.record_list,
            });
          } else {
            this.setState({
              recordsArr: data.record_list,
              recordValue: data.record_list.length
                ? data.record_list[0]
                : "暂无分析记录",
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
              chapters: data.record_info.chapters,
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
              ),
            });
            if (item.state === "running") {
              runningArr.push(item);
            } else if (item.state === "waiting" || !item.state) {
              waitingArr.push(item);
            }
          });

          this.setState(
            {
              dataSource,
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
                    analysisType: "transcriptome",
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
        state: obj.state,
      },
    });
  };

  selectChange = (value, name) => {
    this.setState({
      [name]: value,
    });
    this.record_info(value);
    this.analysisList(value);
  };
  modalChange = name => {
    let { recordsArr, recordValue, dataSource, chapters } = this.state;
    if (name === "visible" && !recordsArr.length) return;
    this.setState(
      state => ({
        [name]: !state[name],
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
      dataSource,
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
              visible: false,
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

const IntelligentGuideTitle = props => {
  return (
    <div className="intelligent-guide-title" style={{ ...props.style }}>
      <div className="ig-title-tag">
        <img
          src={require("./../../../image/adorn.png")}
          className="igt-tag-img"
        />
        <span className="igt-tag-txt">{props.title}</span>
      </div>
      <div className="ig-title-intro">{props.intro}</div>
    </div>
  );
};

const IntelligentGuideButton = props => {
  return (
    <div className="intelligent-guide-button">
      <div
        className={`ig-button-skip ${props.skip ? "" : " hide"}`}
        onClick={() => props.click(props.index, "skip", props.type)}
      >
        <IconFontSymbol icon="icon-jump_over" style={{ fontSize: 78 }} />
        <span className="igb-skip-txt">{props.skip}</span>
      </div>
      <div
        className="ig-button-next"
        onClick={() => props.click(props.index, "button", props.type)}
      >
        <IconFontSymbol icon="icon-click_on" style={{ fontSize: 136 }} />
        <span className="igb-next-txt">{props.next}</span>
      </div>
    </div>
  );
};

const TooltipVertical = props => {
  return (
    <div className="tooltip-vertical-component">
      <div className="tv-component-block">{props.value}</div>
      <Icon
        type={`${props.type === "success" ? "caret-up" : "caret-down"}`}
        className={`tv-component-icon ${
          props.type === "success" ? " tv-component-success" : ""
        }`}
      />
    </div>
  );
};

const TooltipHorizontal = props => {
  return (
    <div className="tooltip-horizontal-component">
      <div
        className={`th-component-block ${
          props.type === "entry" ? " th-component-entrywidth" : ""
        }`}
      >
        {props.value}
      </div>
      <Icon
        type={`${props.type === "entry" ? "caret-right" : "caret-left"}`}
        className={`th-component-icon ${
          props.type === "entry" ? " th-component-entry" : ""
        }`}
      />
    </div>
  );
};

class IntelligentGuideMask extends Component {
  state = {
    scrollObj: {
      0: 200,
      1: 500,
      // 1: 364,
      4: 0,
    },
    submitUpdate: false,
    submitState: false,
    recordUpdate: false,
    recordState: false,
    submitArr: [
      {
        state: true,
        skip: "跳过",
        next: "下一步",
        title: "分析内容",
        intro: "勾选分析的章节",
        subClassBtn: "igmsrcc-name-btn",
        subClassTitle: "igmsrcc-name-title",
        parentClass: "igmsrc-content-name",
        parentClassActive: " igmsrc-content-name--highlight",
      },
      {
        state: false,
        skip: "跳过",
        next: "下一步",
        title: "样品分组",
        intro: "调整样品分组及比较方案",
        subClassBtn: "igmsrcc-sample-btn",
        subClassTitle: "igmsrcc-sample-title",
        parentClass: "igmsrc-content-sample",
        parentClassActive: " igmsrc-content-sample--highlight",
      },
      {
        state: false,
        skip: "",
        next: "完成",
        title: "分析参数",
        intro: "设置分析参数",
        subClassBtn: "igmsrcc-params-btn",
        subClassTitle: "igmsrcc-params-title",
        parentClass: "igmsrc-content-params",
        parentClassActive: " igmsrc-content-params--highlight",
      },
    ],
    recordArr: [true, false, false, false, false, false, false],
  };
  componentDidMount() {
    this.setState({
      submitState: this.props.submit,
    });
  }
  componentDidUpdate(nextProps, nextState) {
    // console.log(nextProps);
    // console.log(nextState);
    if (
      nextProps.submit !== this.state.submitState &&
      !this.state.submitUpdate
    ) {
      this.setState({
        submitUpdate: true,
        submitState: true,
      });
    }
    if (
      nextProps.record !== this.state.recordState &&
      !this.state.recordUpdate
    ) {
      this.setState({
        recordUpdate: true,
        recordState: true,
      });
    }
  }
  submitFn = (index, subType, type) => {
    let { submitArr } = this.state;
    if (index !== submitArr.length - 1 && subType !== "skip") {
      submitArr.forEach(item => {
        item.state = false;
      });
      submitArr[index + 1].state = true;
    }
    this.setState({
      submitArr,
      submitState:
        subType === "skip"
          ? false
          : index === submitArr.length - 1
          ? false
          : true,
    });
  };
  recordFn = (index, type) => {
    let { recordArr, scrollObj } = this.state;
    if (type === "button" && index !== recordArr.length - 1) {
      recordArr.forEach((item, i) => {
        recordArr[i] = false;
      });
      recordArr[index + 1] = true;
      console.log(index);
      if (index === 0 || index === 1 || index === 4) {
        this.props.scroll(scrollObj[index]);
      }
    } else {
      recordArr.forEach((item, i) => {
        recordArr[i] = false;
      });
    }
    this.setState({
      recordArr,
      recordState:
        type === "skip" ? false : index === recordArr.length - 1 ? false : true,
    });
  };
  render() {
    let { submitArr, recordArr, submitState, recordState } = this.state;

    return (
      <div
        className={`intelligent-guide-mask ${
          submitState || recordState ? "" : " hide"
        }`}
      >
        <div className={`ig-mask-submit ${submitState ? "" : " hide"}`}>
          <div className="igm-submit-left"></div>
          <div className="igm-submit-right">
            <div className="igms-right-top"></div>
            <div className="igms-right-center">
              <div className="igmsr-center-content">
                {submitArr.map((item, index) => (
                  <div
                    className={`${item.parentClass} ${
                      item.state ? item.parentClassActive : ""
                    }`}
                    key={item.parentClass}
                  >
                    <div
                      className={`${item.subClassTitle} ${
                        item.state ? "" : " hide"
                      }`}
                    >
                      <IntelligentGuideTitle
                        title={item.title}
                        intro={item.intro}
                      />
                    </div>
                    <div
                      className={`${item.subClassBtn} ${
                        item.state ? "" : " hide"
                      }`}
                    >
                      <IntelligentGuideButton
                        type="submit"
                        index={index}
                        skip={item.skip}
                        next={item.next}
                        click={this.submitFn}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="igmsr-center-edge"></div>
            </div>
            <div className="igms-right-footer"></div>
          </div>
        </div>
        <div className={`ig-mask-record ${recordState ? "" : " hide"}`}>
          <div className="igm-record-left"></div>
          <div className="igm-record-center">
            <div className="igmr-center-nav"></div>
            <div
              className={`igmr-center-header ${
                recordArr[6] ? " igmr-center-header--highlight" : ""
              }`}
            >
              <div
                className={`igmrc-header-box ${recordArr[6] ? "" : " hide"}`}
              >
                <div className="igmrc-header-running">
                  <TooltipVertical value="分析中" />
                </div>
                <div className="igmrc-header-failed">
                  <TooltipVertical value="失败" />
                </div>
                <div className="igmrc-header-success">
                  <TooltipVertical value="完成" type="success" />
                </div>
              </div>
              <div
                className={`igmrc-header-successbox ${
                  recordArr[6] ? "" : " hide"
                }`}
              >
                <IntelligentGuideButton
                  next="完成"
                  click={this.recordFn}
                  index={6}
                />
              </div>
            </div>
            <div className="igmr-center-title">
              <div className="igmrc-title-left"></div>
              <div className="igmrc-title-right">
                <div className="igmrct-right-top"></div>
                <div
                  className={`igmrct-right-bottom ${
                    recordArr[5] ? " igmrct-right-bottom--highlight" : ""
                  }`}
                >
                  <div
                    className={`igmrctr-bottom-tooltip ${
                      recordArr[5] ? "" : " hide"
                    }`}
                  >
                    <TooltipHorizontal
                      type="entry"
                      value="分析快捷入口，可查看分析记录完成页面跳转。"
                    />
                  </div>
                  <div
                    className={`igmrctr-bottom-box ${
                      recordArr[5] ? "" : " hide"
                    }`}
                  >
                    <IntelligentGuideButton
                      skip="跳过"
                      next="下一步"
                      click={this.recordFn}
                      index={5}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="igmr-center-content">
              <div className="igmrc-content-area">
                <div
                  className={`igmrcc-area-select ${
                    recordArr[0] ? " igmrcc-area-select--highlight" : ""
                  }`}
                >
                  <div
                    className={`igmrcca-select-tooltip ${
                      recordArr[0] ? "" : " hide"
                    }`}
                  >
                    查看或者删除记录号
                  </div>
                  <div
                    className={`igmrcca-select-box ${
                      recordArr[0] ? "" : " hide"
                    }`}
                  >
                    <IntelligentGuideButton
                      skip="跳过"
                      next="下一步"
                      click={this.recordFn}
                      index={0}
                    />
                  </div>
                </div>
                <div className="igmrcc-area-part"></div>
                <div
                  className={`igmrcc-area-detail ${
                    recordArr[1] ? " igmrcc-area-detail--highlight" : ""
                  }`}
                >
                  <div
                    className={`igmrcca-detail-box ${
                      recordArr[1] ? "" : " hide"
                    }`}
                  >
                    <IntelligentGuideButton
                      skip="跳过"
                      next="下一步"
                      click={this.recordFn}
                      index={1}
                    />
                  </div>
                </div>
                <div className="igmrcc-area-part"></div>
                <div
                  className={`igmrcc-area-intelligent ${
                    recordArr[2]
                      ? " igmrcc-area-intelligent--highlight"
                      : !recordArr[2] || !recordArr[3] || recordArr[3]
                      ? " hide"
                      : ""
                  }`}
                >
                  <div
                    className={`igmrcca-intelligent-box ${
                      recordArr[2] ? "" : " hide"
                    }`}
                  >
                    <IntelligentGuideButton
                      skip="跳过"
                      next="下一步"
                      click={this.recordFn}
                      index={2}
                    />
                  </div>
                </div>
                <div
                  className={`igmrcc-area-refreshpart ${
                    !recordArr[2] && (!recordArr[3] || recordArr[3])
                      ? " hide"
                      : ""
                  }`}
                ></div>
                <div
                  className={`igmrcc-area-refresh ${
                    recordArr[2] ? " hide" : ""
                  }`}
                >
                  <div
                    className={`igmrcca-refresh-left ${
                      recordArr[3] ? " igmrcca-refresh-left--highlight" : ""
                    }`}
                  >
                    <div
                      className={`igmrccar-left-box ${
                        recordArr[3] ? "" : " hide"
                      }`}
                    >
                      <IntelligentGuideButton
                        skip="跳过"
                        next="下一步"
                        click={this.recordFn}
                        index={3}
                      />
                    </div>
                  </div>
                  <div className="igmrcca-refresh-right"></div>
                </div>
                <div className="igmrcc-area-table">
                  <div
                    className={`igmrcca-table-left ${
                      recordArr[4] ? " igmrcca-table-left--highlight" : ""
                    }`}
                  >
                    <div
                      className={`igmrccat-left-tooltip ${
                        recordArr[4] ? "" : " hide"
                      }`}
                    >
                      <TooltipHorizontal value="实时查看任务状态，当分析状态为完成时，点击记录编号的可快速获取相应分析内容。" />
                    </div>
                    <div
                      className={`igmrccat-left-box ${
                        recordArr[4] ? "" : " hide"
                      }`}
                    >
                      <IntelligentGuideButton
                        skip="跳过"
                        next="下一步"
                        click={this.recordFn}
                        index={4}
                      />
                    </div>
                  </div>
                  <div className="igmrcca-table-right"></div>
                </div>
              </div>
              <div className="igmrc-content-edge"></div>
            </div>
            <div className="igmr-center-footer"></div>
          </div>
          <div className="igm-record-right"></div>
        </div>
      </div>
    );
  }
}
export { GlobalIntelligentAnalysis, IntelligentGuideMask };
