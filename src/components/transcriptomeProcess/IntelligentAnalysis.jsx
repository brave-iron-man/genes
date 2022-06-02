import React, { Component } from "react";
import {
  Tabs,
  message,
  Table,
  Icon,
  Tree,
  Checkbox,
  Progress,
  Modal,
  Switch,
} from "antd";
import $ from "jquery";
import PubSub from "pubsub-js";
import store from "../../redux/config/Store";
import { history } from "./../../App";
import api from "./../../fetch/transcriptome";
import { intelligentChapter } from "./../../utils/utils";
import { IconFont, IconFontSymbol } from "./../common/IconFontComponent";
import NewComparisonScheme from "./../transcriptomeProcess/diffExpAnalysis/NewComparisonScheme";
import AnalysisSetComponent from "./../common/AnalysisSetComponent";
import { CorrespondGroup } from "./../common/AnalysisSetCommonComponent";
import { IntelligentGuideMask } from "./../common/containerComponents/StateComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchDelete,
} from "./../../request/request";
import {
  SelectOwnComponent,
  InputAddonComponent,
  SelectDelIconComponent,
  IntelligenteAlternativeScheme,
} from "./../common/analysisCommon/FormComponent";
import TranscriptomeHeaderComponent from "../common/analysisCommon/TranscriptomeHeaderComponent";
import "./../../style/intelligentAnalysis";
const { TabPane } = Tabs;
const { TreeNode } = Tree;

let intelligentMainTimer = null;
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
  successful: "successful-unify",
  running: "running-unify",
  failed: "failed-unify",
  waiting: "waiting-unify",
  null: "waiting-unify",
};

const lRe = /^((0(\.[0-9]{0,3})?)?|1)$/;
const fcRe = /^(([1-9][0-9]?)?|([1-9][0-9]?)(\.?|(\.[0-9])?)|100)$/;
// const fcRe = /^(([1-9][0-9]?)?|100)$/;
const treeData = [
  {
    title: "表达量分析",
    key: "0-0",
    children: [
      {
        title: "表达量分析",
        key: "expression",
      },
      {
        title: "相关性分析",
        key: "correlation",
      },
      {
        title: "PCA分析",
        key: "PCA",
      },
    ],
  },
  {
    title: "差异分析",
    key: "0-1",
    children: [
      {
        title: "差异表达分析",
        key: "diffExp",
        disabled: true,
      },
      { title: "差异表达结果统计", key: "diffStats", disabled: true },
      { title: "火山图", key: "volcano" },
      { title: "聚类分析", key: "TRStaticHeatmap" },
      { title: "趋势分析", key: "trend" },
      { title: "差异基因韦恩图", key: "venn" },
      { title: "基因组圈图", key: "genomeCircos" },
      { title: "蛋白网络互作分析", key: "PPI" },
      { title: "差异表达转录因子分布", key: "diffExpTf" },
    ],
  },
  {
    title: "富集分析",
    key: "0-2",
    children: [
      { title: "GO富集分析", key: "goEnrichment" },
      { title: "KEGG富集分析", key: "keggEnrichment" },
    ],
  },
];

const tableColumns = [
  {
    title: "章节名称",
    dataIndex: "chapter",
    key: "chapter",
  },
  {
    title: "记录编号",
    dataIndex: "record",
    key: "record",
  },
  {
    title: "状态",
    dataIndex: "state",
    key: "state",
  },
  {
    title: "开始时间",
    dataIndex: "start_time",
    key: "start_time",
    sorter: true,
  },
  // {
  //   title: "结束时间",
  //   dataIndex: "end_time",
  //   key: "end_time",
  //   sorter: true
  // },
  {
    title: "记录是否删除",
    dataIndex: "is_delete",
    key: "is_delete",
    align: "center",
    sorter: true,
  },
];
const chaptersOrigin = [
  "expression",
  "correlation",
  "PCA",
  "diffExp",
  "diffStats",
  "volcano",
  "TRStaticHeatmap",
  "trend",
  "venn",
  "genomeCircos",
  "PPI",
  "goEnrichment",
  "keggEnrichment",
  "diffExpTf",
];
export default class IntelligentAnalysis extends Component {
  state = {
    analysisState: false,
    reload: false,
    activeKey: "1",
    treat: "",
    jmap: {},
    smap: [],
    paramsCollapse: true,
    chapters: ["diffExp", "diffStats"],
    newPlan: true,
    resultArr: [],
    path_list: [],
    visible: false,
    isUpdateModal: false,
    compare_name: "",
    compareDetailSelect: [],
    compare_detail: [],
    compareDetailAll: [],
    recordValue: "",
    submitRecord: "",
    checkedKeys: ["diffExp", "diffStats"],
    expandedKeys: ["0-0", "0-1", "0-2"],
    project_id:
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id,

    method: "DESeq",
    FC: "2",
    sigMethod: "pvalue",
    sigLevel: "0.05",

    recordsArr: [],
    treat_params: [],
    jmap_params: {},
    chapters_params: [],
    method_params: "",
    compare_detail_params: [],
    FC_params: "",
    sigMethod_params: "",
    sigLevel_params: "",
    dataSource: [],
    fields: "start_time",
    order: "descend",
    delRecord: "",
    delVisible: false,
    intelligentRefresh:
      sessionStorage.getItem("intelligentRefresh") === "false" ? false : true,

    submitState: false,
    recordState: false,
  };

  componentDidMount() {
    this.records("origin");
    this.intelligentPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      let index = this.state.dataSource.findIndex(
        item => item.key === data.name
      );
      if (index !== -1) {
        this.analysisList(this.state.recordValue);
      }
    });

    this.intelligentAnalysisPubSub = PubSub.subscribe(
      "analysisTaskState",
      (type, data) => {
        if (data.type === "intelligent") {
          let arr = this.state.dataSource.filter(
            item => !(item.status === "successful" || item.status === "failed")
          );
          if (arr.length && this.state.intelligentRefresh) {
            this.analysisList(this.state.recordValue, "intelligent");
          }
        }
      }
    );

    this.guidePage();

    // $(window).on("scroll", () => {
    //   console.log($(document).scrollTop());
    // });
  }
  componentWillUnmount() {
    clearTimeout(intelligentMainTimer);
    PubSub.unsubscribe(this.intelligentPubSub);
    PubSub.unsubscribe(this.intelligentAnalysisPubSub);
  }

  // 提交分析
  submit = () => {
    let {
      project_id,
      treat,
      smap,
      method,
      FC,
      sigMethod,
      sigLevel,
      compare_name,
      compare_detail,
      chapters,
      resultArr,
      submit,
    } = this.state;
    if (submit) return;
    if (!compare_detail.length) {
      message.warning("请创建比较方案！");
      return;
    }
    let chaptersSort = [];
    let compareArr = [];
    let groupArr = [];
    let compareBool = false;
    let sampleBool = false;
    compare_detail.forEach(item => {
      item.split("_vs_").forEach(val => {
        compareArr.push(val);
      });
    });
    compareArr = Array.from(new Set(compareArr));
    let arr = resultArr.filter(item => item.status === true);
    arr.forEach(item => {
      groupArr.push(item.group);
      let subGroupArr = item.list.filter(val => val.status === true);
      if (subGroupArr.length < 2) {
        sampleBool = true;
      }
    });
    compareArr.forEach(item => {
      if (groupArr.indexOf(item) === -1) {
        compareBool = true;
      }
    });
    if (compareBool) {
      message.warning(
        "比较方案中有对应分组中未选中的分组，请重新选择对应分组，或者创建新的比较方案！"
      );
      return;
    } else if (method === "DESeq2") {
      if (groupArr.length >= 2 && sampleBool) {
        message.warning("样品分组需大于等于2，各组样本需大于等于2！");
        return;
      }
    } else if (!sigLevel) {
      message.warning("显著性水平不能为空！");
      return;
    } else if (!FC) {
      message.warning("差异倍数不能为空！");
      return;
    }
    this.setState({
      submit: true,
    });
    chaptersOrigin.forEach(item => {
      if (chapters.indexOf(item) !== -1) {
        chaptersSort.push(item);
      }
    });
    handleFetchPostJson(api.submit, {
      project_id,
      treat,
      smap,
      method,
      FC,
      sigMethod,
      sigLevel: sigLevel === "0." ? "0" : sigLevel,
      compare_name,
      compare_detail,
      chapters: chaptersSort,
      jmap: {
        arr: resultArr,
        treat,
        method,
        FC,
        sigMethod,
        sigLevel: sigLevel === "0." ? "0" : sigLevel,
      },
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.autoguide();
          message.success(
            <span
              style={{
                display: "inline-block",
                textAlign: "left",
                verticalAlign: "top",
              }}
            >
              提交成功 <br />
              <span style={{ marginLeft: -25 }}>
                分析记录号为：{data.record}
              </span>
            </span>
          );
          this.setState({
            // activeKey: "2",
            submitRecord: data.record,
          });
          this.records();
          PubSub.publish("intelligentRecord", {
            type: "intelligentSubmit",
            record: data.record,
          });
        } else {
          message.error(data.message);
        }
        this.setState({
          submit: false,
        });
      })
      .catch(err => {
        this.setState({
          submit: false,
        });
      });
  };

  // 删除一键分析记录
  recordInfoDel = type => {
    let { chapters_params, dataSource, recordsArr, recordValue, delRecord } =
      this.state;
    // if (chapters_params.length !== dataSource.length) {
    //   message.warning("分析进行中，无法删除，请稍后重试！");
    //   return;
    // }
    this.setState({
      delVisible: false,
    });
    if (type === "onCancel") return;
    handleFetchDelete(api.record_info + "?record=" + delRecord)
      .then(({ data }) => {
        if (data.code === 2000) {
          message.success("删除成功！");
          let arr = recordsArr.filter(item => item !== delRecord);
          if (arr.length && arr[0] !== recordValue) {
            this.record_info(arr[0]);
            this.analysisList(arr[0]);
          }
          this.setState({
            recordsArr: arr,
            recordValue: arr.length ? arr[0] : "",
          });
          PubSub.publish("intelligentRecord", {
            type: "intelligentTotalDel",
            record: delRecord,
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 记录列表
  records = type => {
    let { submitRecord } = this.state;
    handleFetchGet(api.records + "?project_id=" + this.state.project_id)
      .then(({ data }) => {
        if (data.code === 2000) {
          let record = data.record_list.length
            ? submitRecord
              ? submitRecord
              : data.record_list[0]
            : "";
          this.setState({
            recordsArr: data.record_list,
            recordValue: record,
          });
          if (type && data.record_list.length) {
            PubSub.publish("intelligentRecord", {
              type: "intelligentTotalValue",
              record: record,
            });
          }
          if (data.record_list.length) {
            this.record_info(record);
            this.analysisList(record);
          }
        }
      })
      .catch(err => {});
  };

  // 参数内容
  record_info = record => {
    handleFetchGet(api.record_info + "?record=" + record)
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            jmap_params: data.record_info.map_detail,
            treat_params: data.record_info.map,
            method_params: data.record_info.method,
            FC_params: data.record_info.FC,
            sigMethod_params: data.record_info.sigMethod,
            sigLevel_params: data.record_info.sigLevel,
            compare_detail_params: data.record_info.compare_detail || [],
            compare_name_params: data.record_info.compare_name,
            chapters_params: data.record_info.chapters,
          });
        }
      })
      .catch(err => {});
  };

  // 任务列表
  analysisList = (record, type) => {
    let { fields, order } = this.state;
    handleFetchGet(
      api.analysis_list +
        `?record=${record}&fields=${fields}&order=${sorterObj[order]}`
    )
      .then(({ data }) => {
        let waitingArr = [];
        let runningArr = [];
        let finishArr = [];
        let dataSource = [];
        if (data.code === 2000 && data.analysis_list.length) {
          data.analysis_list.forEach((item, index) => {
            dataSource.push({
              key: item.rnumber || index.toString(),
              chapter: intelligentChapter[item.chapter].title,
              record: (
                <span
                  onClick={() => this.tableRoute(item)}
                  className={`${
                    item.is_delete
                      ? " iapctvb-table-td"
                      : item.rnumber && item.state === "successful"
                      ? " iapctvb-table-rnumber"
                      : item.rnumber && item.state === "failed"
                      ? " iapctvb-table-failed"
                      : ""
                  }`}
                >
                  {item.rnumber || "--"}
                </span>
              ),
              status: item.state,
              state: (
                <span className={`${stateClass[item.state]}`}>
                  {stateObj[item.state]}
                </span>
              ),
              start_time: item.start_time
                ? item.start_time.split(".")[0].replace(/T/, " ")
                : "--",
              end_time: item.end_time
                ? item.end_time.split(".")[0].replace(/T/, " ")
                : "--",
              is_delete: (
                <span
                  className={`${item.is_delete ? " iapctvb-table-td" : ""}`}
                >
                  {item.is_delete ? "是" : "否"}
                </span>
              ),
            });
            if (item.state === "successful" || item.state === "failed") {
              finishArr.push(item);
            } else if (item.state === "running") {
              runningArr.push(item);
            } else {
              waitingArr.push(item);
            }
          });

          this.setState(
            {
              dataSource,
              reload: false,
              analysisState: !!(dataSource.length === finishArr.length),
            },
            () => {
              if (!type || (waitingArr.length && !runningArr.length)) {
                intelligentMainTimer = setTimeout(() => {
                  clearTimeout(intelligentMainTimer);
                  PubSub.publish("delRecordAnalysis", {
                    analysisType: "transcriptome",
                  });
                }, 3000);
              }
            }
          );
        }
      })
      .catch(err => {
        this.setState({
          reload: false,
        });
      });
  };

  // 一键分析提交页引导
  guidePage = () => {
    handleFetchPostJson(api.guide_page, {
      page: "auto_trans",
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            submitState: !!data.tag,
          });
        }
      })
      .catch(err => {});
  };

  // 一键分析记录页引导
  autoguide = () => {
    handleFetchGet(api.auto_guide)
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            activeKey: "2",
            // paramsCollapse: false,
            // recordState: true,
            paramsCollapse: !data.tag,
            recordState: !!data.tag,
          });
        }
      })
      .catch(err => {});
  };

  // 提交分析、分析记录切换
  tabsChange = key => {
    let { dataSource, chapters_params, recordValue } = this.state;
    this.setState({
      activeKey: key,
    });

    // if (key === "2") {
    //   if (
    //     recordValue &&
    //     chapters_params.length &&
    //     dataSource.length !== chapters_params.length
    //   ) {
    //     this.analysisList(recordValue);
    //   }
    // }
  };

  // 分析内容选择
  onCheck = checkedKeys => {
    let { expandedKeys } = this.state;
    let chapters = checkedKeys.filter(
      item => expandedKeys.indexOf(item) === -1
    );
    this.setState({ chapters, checkedKeys });
  };

  // 分析内容树结构
  renderTreeNodes = data =>
    data.map(item => {
      if (item.children) {
        return (
          <TreeNode title={item.title} key={item.key} dataRef={item}>
            {this.renderTreeNodes(item.children)}
          </TreeNode>
        );
      }
      return <TreeNode key={item.key} {...item} />;
    });

  // 新建分组方案
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true,
    }));
  };

  // 保存并更新分组方案
  saveAnalysisSet = params => {
    if (!params) return;
    let smap = [];
    let { arr, ...other } = params;
    let { compareDetailAll } = this.state;
    arr.forEach(item => {
      if (item.status) {
        item.list.forEach(val => {
          if (val.status) {
            smap.push(val.value);
          }
        });
      }
    });
    this.setState({
      smap,
      resultArr: arr,
    });
    // if (compareDetailAll.length) {
    //   this.switchCompareDetail(params.treat);
    // } else {
    this.getCompareDetail(params.treat);
    // }
  };

  // 获取比较方案数据
  getCompareDetail = (treat, subTreat) => {
    handleFetchPostJson("trans/compare_detail/", {
      project_id: this.state.project_id,
    }).then(res => {
      if (res && res.data.code === 2000) {
        this.setState(
          {
            treat,
            compareDetailAll: res.data.res || [],
          },
          () => {
            this.switchCompareDetail(treat, subTreat);
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 比较方案方法
  switchCompareDetail = (treat, subTreat) => {
    let obj = {};
    const { compareDetailAll } = this.state;
    let curCompare = compareDetailAll.find(item => item.tname === treat);
    this.pathList(curCompare.compare_list);
    if (subTreat) {
      let compareObj = curCompare.compare_list.find(
        item => item.compare_name === subTreat
      );
      obj = {
        compare_name: subTreat,
        compare_detail: compareObj.compare_detail,
      };
    } else {
      obj = {
        compare_name: curCompare.compare_list[0]
          ? curCompare.compare_list[0].compare_name
          : "请创建比较方案",
        compare_detail: curCompare.compare_list[0]
          ? curCompare.compare_list[0].compare_detail
          : [],
      };
    }
    this.setState({
      ...obj,
      compareDetailSelect: curCompare.compare_list,
    });
  };

  pathList = arr => {
    let path_list = [{ name: "请选择", value: "none", data: [] }];
    arr.forEach(item => {
      let obj = {};
      obj["name"] = item.compare_name;
      obj["value"] = item.compare_name;
      obj["data"] = item.compare_detail;
      path_list.push(obj);
    });
    this.setState({
      path_list,
    });
  };

  // 选择比较方案
  alternativeChange = value => {
    let { compareDetailSelect } = this.state;
    let curCompare = compareDetailSelect.find(
      item => item.compare_name === value
    );
    this.setState({
      compare_name: value,
      compare_detail: compareDetailSelect.length
        ? curCompare.compare_detail
        : [],
    });
  };

  // 新建比较方案弹框
  showNewGroup = () => {
    this.setState(
      {
        visible: true,
        isUpdateModal: true,
      },
      () => {
        this.setState({
          isUpdateModal: false,
        });
      }
    );
  };

  // 隐藏比较方案弹框
  cancelNewGroup = () => {
    this.setState({
      visible: false,
    });
  };

  // 创建比较方案接口
  createComparison = obj => {
    handleFetchPostJson("trans/new_compare/", obj).then(res => {
      if (res && res.data.code === 2000) {
        message.success(res.data.message);
        this.getCompareDetail(obj.map_name, obj.compare_name);
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 分析方法、显著性检验、一键分析记录号
  selectChange = (value, name) => {
    this.setState({
      [name]: value,
    });
    if (name === "recordValue") {
      PubSub.publish("intelligentRecord", {
        type: "intelligentTotalValue",
        record: value,
      });
      this.record_info(value);
      this.analysisList(value);
    }
  };

  inputFilter = (re, value, name) => {
    if (re.test(value)) {
      this.setState({
        [name]: value,
      });
    }
  };

  // 显著性水平、差异倍数
  inputChange = (e, name) => {
    let value = e.target.value;
    if (name === "FC") {
      this.inputFilter(fcRe, value, name);
    } else {
      this.inputFilter(lRe, value, name);
    }
  };

  // 参数内容
  paramsCollapseFn = () => {
    this.setState(state => ({
      paramsCollapse: !state.paramsCollapse,
    }));
  };

  // 路由跳转
  tableRoute = obj => {
    if (
      obj.is_delete ||
      !(obj.state === "successful" || obj.state === "failed")
    )
      return;

    PubSub.publish("intelligentRecord", {
      type: "intelligentTotalValue",
      record: this.state.recordValue,
    });
    history.push({
      pathname: intelligentChapter[obj.chapter].route,
      state: {
        record: obj.rnumber,
        state: obj.state,
      },
    });
  };

  // 刷新
  reloadChange = () => {
    let { recordValue, analysisState } = this.state;
    if (analysisState) return;
    this.setState({
      reload: true,
    });
    this.analysisList(recordValue);
  };

  // 表格排序
  tableChange = (pagination, filters, sorter) => {
    let { recordValue } = this.state;
    this.setState(
      {
        fields: sorter.field ? sorter.field : "start_time",
        order: sorter.field ? sorterObj[sorter.order] : "desc",
      },
      () => {
        this.analysisList(recordValue);
      }
    );
  };

  recordInfoModal = record => {
    this.setState({
      delRecord: record,
      delVisible: true,
    });
  };

  // 自动刷新
  intelligentCheckbox = checked => {
    let { dataSource } = this.state;
    this.setState(
      state => ({
        intelligentRefresh: checked,
      }),
      () => {
        sessionStorage.setItem("intelligentRefresh", checked);
        let index = dataSource.findIndex(
          item => !(item.status === "successful" || item.status === "failed")
        );
        if (checked && index !== -1) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "transcriptome",
          });
        }
      }
    );
  };

  scrollGuide = value => {
    $("html, body").animate({ scrollTop: value || 0 }, 100);
  };

  render() {
    const {
      expandedKeys,
      checkedKeys,
      newPlan,
      recordValue,
      project_id,
      compare_name,
      compareDetailSelect,
      compare_detail,
      path_list,
      isUpdateModal,
      treat,
      visible,
      resultArr,
      method,
      FC,
      sigMethod,
      sigLevel,
      recordsArr,
      jmap_params,
      treat_params,
      chapters_params,
      method_params,
      FC_params,
      sigMethod_params,
      sigLevel_params,
      compare_detail_params,
      compare_name_params,
      dataSource,
      activeKey,
      paramsCollapse,
      submit,
      reload,
      delVisible,
      analysisState,
      intelligentRefresh,
      submitState,
      recordState,
    } = this.state;
    return (
      <div className="intelligent-analysis-page">
        <IntelligentGuideMask
          submit={submitState}
          record={recordState}
          scroll={this.scrollGuide}
        />
        <TranscriptomeHeaderComponent firstTitle="一键分析" />
        <div className="ia-page-content">
          <Tabs
            activeKey={activeKey}
            onChange={this.tabsChange}
            className="iap-content-tab"
          >
            <TabPane
              tab={
                <span>
                  <IconFont icon="icon-g_tijiao" style={{ marginRight: 5 }} />
                  提交分析
                </span>
              }
              key="1"
              className="iapc-tab-submit"
            >
              <ul className="iapct-submit-ul">
                <li className="iapcts-ul-li1">
                  <div className="iapctsu-li1-title">分析内容</div>
                  <Tree
                    checkable
                    defaultExpandedKeys={expandedKeys}
                    onCheck={this.onCheck}
                    checkedKeys={checkedKeys}
                  >
                    {this.renderTreeNodes(treeData)}
                  </Tree>
                </li>
                <li className="iapcts-ul-li2">
                  <div className="iapctsu-li2-title">样品分组</div>
                  <AnalysisSetComponent
                    {...{
                      app_type: "trans",
                      newPlan: newPlan,
                      // chapter: chapter,
                      delHide: true,
                      intelligent: true,
                      createPlan: this.createPlan,
                      // long_chapter: long_chapter,
                      project_id: project_id,
                      recordValue: "origin",
                      saveAnalysisSet: this.saveAnalysisSet,
                      diff_exp: true,
                    }}
                  />
                  <IntelligenteAlternativeScheme
                    labelName="比较方案"
                    labelNameStyle={{marginRight: 4}}
                    showNewGroup={this.showNewGroup}
                    selectValue={compare_name}
                    selectArr={compareDetailSelect}
                    displayArr={compare_detail}
                    alternativeContainer={{marginTop: 10}}
                    alternativeChange={this.alternativeChange}
                  />
                  <NewComparisonScheme
                    {...{
                      visible: visible,
                      cancelClick: this.cancelNewGroup,
                      treat: treat,
                      resultArr: resultArr,
                      createComparison: this.createComparison,
                      methodArr: path_list,
                      isUpdateModal: isUpdateModal,
                      project_id: project_id,
                    }}
                  />
                </li>
                <li className="iapcts-ul-li3">
                  <div className="iapctsu-li3-title">分析参数</div>
                  <SelectOwnComponent
                    labelName="分析方法"
                    selectValue={method}
                    selectArr={["DESeq", "DESeq2", "edgeR"]}
                    selectStyle={{ width: 242, marginLeft: 54 }}
                    selectBoxStyle={{ marginTop: 21 }}
                    selectChange={value => this.selectChange(value, "method")}
                  />
                  <SelectOwnComponent
                    labelName="显著性检验"
                    selectValue={sigMethod}
                    selectArr={["pvalue", "padjust"]}
                    selectBoxStyle={{ marginTop: 20, marginBottom: 20 }}
                    selectStyle={{ width: 242, marginLeft: 40 }}
                    selectChange={value =>
                      this.selectChange(value, "sigMethod")
                    }
                  />
                  <InputAddonComponent
                    labelName="显著性水平"
                    inputValue={sigLevel}
                    placeholder="[0, 1] 最多三位小数"
                    inputAddonStyle={{ marginTop: 20 }}
                    inputStyle={{ width: 242, marginLeft: 40 }}
                    onChange={e => this.inputChange(e, "sigLevel")}
                  />
                  <InputAddonComponent
                    labelName="差异倍数"
                    inputValue={FC}
                    placeholder="范围上下限制1-100"
                    inputAddonStyle={{ marginTop: 20 }}
                    inputStyle={{ width: 242, marginLeft: 54 }}
                    onChange={e => this.inputChange(e, "FC")}
                  />
                </li>
              </ul>
              <div className="iapct-submit-btn">
                <div className="iapcts-btn-txt" onClick={this.submit}>
                  {submit ? (
                    <span>
                      正在分析
                      <Icon type="loading" style={{ marginLeft: 5 }} />
                    </span>
                  ) : (
                    "提交分析"
                  )}
                </div>
              </div>
            </TabPane>
            <TabPane
              tab={
                <span>
                  <IconFont icon="icon-g_fenxi" style={{ marginRight: 5 }} />
                  分析记录
                </span>
              }
              key="2"
              className="iapc-tab-view"
            >
              <div
                className={`iapct-view-box ${recordsArr.length ? "" : " hide"}`}
              >
                <div className="iapctv-box-intelligent">
                  <SelectDelIconComponent
                    isDelete={true}
                    value={recordValue}
                    selectArr={recordsArr}
                    labelName="一键分析记录号"
                    selectDel={this.recordInfoModal}
                    selectChange={value =>
                      this.selectChange(value, "recordValue")
                    }
                    dropdownMatchSelectWidth={false}
                  />
                  <Modal
                    width={650}
                    cancelText="取消"
                    okText="确定"
                    title="删除分析记录"
                    className="iapctvb-intelligent-modal"
                    visible={delVisible}
                    onOk={() => this.recordInfoDel("onOk")}
                    onCancel={() => this.recordInfoDel("onCancel")}
                  >
                    <div className="iapctvbi-modal-title">
                      <IconFontSymbol
                        icon="icon-warning"
                        style={{ fontSize: 21, marginRight: 10 }}
                      />
                      您确定要删除这条记录？
                    </div>
                  </Modal>
                </div>
                <div className="iapctv-box-param">
                  <div
                    style={{ display: "inline-block", cursor: "pointer" }}
                    onClick={this.paramsCollapseFn}
                  >
                    <IconFontSymbol
                      icon="icon-canshu"
                      style={{
                        marginRight: 7,
                        fontSize: 15,
                      }}
                    />
                    参数内容
                    <Icon
                      type="down"
                      className={`iapctvb-param-icon ${
                        paramsCollapse ? " iapctvb-param-icon--rotate" : ""
                      }`}
                    />
                  </div>
                </div>
                <ul
                  className={`iapctv-box-ul ${
                    paramsCollapse ? " iapctv-box-ul--rotate" : ""
                  }`}
                >
                  <li className="iapctvb-ul-li1">
                    <div className="iapctvbu-li1-title">分析内容</div>
                    <div className="iapctvbu-li1-checkbox">
                      {chapters_params.map(item => (
                        <div key={item}>
                          <Checkbox checked={true} disabled>
                            {intelligentChapter[item] &&
                              intelligentChapter[item].title}
                          </Checkbox>
                        </div>
                      ))}
                    </div>
                  </li>
                  <li className="iapctvb-ul-li2">
                    <div className="iapctvbu-li2-title">样品分组</div>
                    <SelectOwnComponent
                      labelName="分组方案"
                      selectValue={treat_params}
                      selectArr={[]}
                      disabled={true}
                      selectStyle={{ width: 242, marginLeft: 40 }}
                      selectBoxStyle={{ marginTop: 21, marginBottom: 24 }}
                    />
                    <CorrespondGroup
                      intelligentDisabled={true}
                      groupArr={jmap_params.arr || []}
                    />
                    <IntelligenteAlternativeScheme
                      disabled={true}
                      labelName="比较方案"
                      selectValue={compare_name_params}
                      selectArr={[]}
                      displayArr={compare_detail_params}
                    />
                  </li>
                  <li className="iapctvb-ul-li3">
                    <div className="iapctvbu-li3-title">分析参数</div>
                    <SelectOwnComponent
                      disabled={true}
                      labelName="分析方法"
                      selectValue={method_params}
                      selectArr={["DESeq", "DESeq2", "edgeR"]}
                      selectStyle={{ width: 242, marginLeft: 54 }}
                      selectBoxStyle={{ marginTop: 21 }}
                    />
                    <SelectOwnComponent
                      disabled={true}
                      labelName="显著性检验"
                      selectValue={sigMethod_params}
                      selectArr={["pvalue", "padjust"]}
                      selectBoxStyle={{ marginTop: 20, marginBottom: 20 }}
                      selectStyle={{ width: 242, marginLeft: 40 }}
                    />
                    <InputAddonComponent
                      disabled={true}
                      labelName="显著性水平"
                      inputValue={sigLevel_params}
                      placeholder="[0, 1] 最多三位小数"
                      inputAddonStyle={{ marginTop: 20 }}
                      inputStyle={{ width: 242, marginLeft: 40 }}
                    />
                    <InputAddonComponent
                      disabled={true}
                      labelName="差异倍数"
                      inputValue={FC_params}
                      placeholder="范围上下限制1-100"
                      inputAddonStyle={{ marginTop: 20 }}
                      inputStyle={{ width: 242, marginLeft: 54 }}
                    />
                  </li>
                </ul>
                <div className="iapctv-box-record">
                  <span>
                    <IconFontSymbol
                      icon="icon-neirong"
                      style={{
                        marginRight: 7,
                        fontSize: 15,
                      }}
                    />
                    结果记录
                  </span>
                  <span style={{ marginRight: 18 }}>
                    <span
                      style={{
                        marginRight: 5,
                        fontSize: 12,
                        color: "rgba(0, 0, 0, 0.6)",
                      }}
                    >
                      自动更新列表
                    </span>
                    <Switch
                      size="small"
                      checked={intelligentRefresh}
                      onChange={this.intelligentCheckbox}
                    />
                  </span>
                </div>
                <div className="iapctv-box-footer">
                  <div className="iapctv-box-progress">
                    {/* <span className="iapctvb-progress">当前进度</span>
                    <Progress
                      strokeLinecap="square"
                      showInfo={false}
                      percent={
                        (dataSource.length / chapters_params.length) * 100
                      }
                      className="iapctvb-progress-value"
                    />
                    <span className="iapctvb-progress-finish">
                      已完成
                      <span className="iapctvbp-finish-percent">
                        {dataSource.length}/{chapters_params.length}
                      </span>
                    </span> */}
                    <div
                      className={`iapctvb-progress-reload ${
                        analysisState ? " iapctvb-progress-reload--finish" : ""
                      }`}
                      onClick={this.reloadChange}
                    >
                      <Icon
                        type="redo"
                        className={`iapctvbp-reload-icon ${
                          reload ? " hide" : ""
                        }`}
                      />
                      <Icon
                        type="sync"
                        spin
                        className={`iapctvbp-reload-icon ${
                          reload ? "" : " hide"
                        }`}
                      />
                      刷新表格
                    </div>
                    {/* <div
                      className="iapctvb-progress-auto"
                      onClick={this.intelligentCheckbox}
                    >
                      <Checkbox
                        checked={intelligentRefresh}
                        className="iapctvbp-auto-checkbox"
                      />
                      自动更新列表
                    </div> */}
                  </div>
                  <Table
                    bordered
                    pagination={false}
                    columns={tableColumns}
                    dataSource={dataSource}
                    className="iapctv-box-table"
                    onChange={this.tableChange}
                  />
                </div>
              </div>
              <div
                className={`iapct-view-nodata ${
                  recordsArr.length ? " hide" : ""
                }`}
              >
                <div className="iapctv-nodata-inner">
                  <IconFontSymbol
                    icon="icon-fenxikong"
                    style={{ fontSize: 230 }}
                  />
                  <span className="iapctvn-inner-txt">暂无分析记录</span>
                </div>
              </div>
            </TabPane>
          </Tabs>
        </div>
      </div>
    );
  }
}
