import React, { Component } from "react";
import { Tabs, message, Table, Icon, Tree, Checkbox, Progress } from "antd";
import store from "../../redux/config/Store";
import { IconFont } from "./../common/IconFontComponent";
import NewComparisonScheme from "./../transcriptomeProcess/diffExpAnalysis/NewComparisonScheme";
import AnalysisSetComponent from "./../common/AnalysisSetComponent";
import { handleFetchPostJson, handleFetchGet } from "./../../request/request";
import {
  SelectOwnComponent,
  InputAddonComponent,
  SelectDelIconComponent,
  IntelligenteAlternativeScheme
} from "./../common/analysisCommon/FormComponent";
import TranscriptomeHeaderComponent from "../common/analysisCommon/TranscriptomeHeaderComponent";
import "./../../style/intelligentAnalysis";
const { TabPane } = Tabs;
const { TreeNode } = Tree;

const treeData = [
  {
    title: "表达量分析",
    key: "0-0",
    children: [
      {
        title: "表达量分析",
        key: "0-0-0"
      },
      {
        title: "相关性分析",
        key: "0-0-1"
      },
      {
        title: "PCA分析",
        key: "0-0-2"
      }
    ]
  },
  {
    title: "差异分析",
    key: "0-1",
    children: [
      {
        title: "差异分析",
        key: "0-1-0",
        disabled: true
      },
      {
        title: "差异表达分析",
        key: "0-1-1",
        disabled: true
      },
      { title: "差异表达结果统计", key: "0-1-2" },
      { title: "火山图", key: "0-1-3" },
      { title: "聚类分析", key: "0-1-4" },
      { title: "差异基因韦恩图", key: "0-1-5" },
      { title: "基因组圈图", key: "0-1-6" },
      { title: "蛋白网络互作分析", key: "0-1-7" },
      { title: "差异表达转录因子分布", key: "0-1-8" }
    ]
  },
  {
    title: "富集分析",
    key: "0-2",
    children: [
      { title: "GO富集分析", key: "0-2-0" },
      { title: "KEGG富集分析", key: "0-2-1" }
    ]
  }
];

const lRe = /^((0(\.[0-9]{0,3})?)?|1)$/;
const fcRe = /^(([1-9][0-9]?)?|100)$/;

const tableColumns = [
  {
    title: "章节名称",
    dataIndex: "chapter_name",
    key: "chapter_name"
  },
  {
    title: "记录编号",
    dataIndex: "record_num",
    key: "record_num"
  },
  {
    title: "创建时间",
    dataIndex: "create_time",
    key: "create_time"
  }
];
const dataSource = [
  {
    chapter_name: 1,
    record_num: 2,
    create_time: 3
  }
];
export default class IntelligentAnalysis extends Component {
  state = {
    treat: "",
    newPlan: true,
    resultArr: [],
    path_list: [],
    visible: false,
    isUpdateModal: false,
    compareDetailValue: "",
    compareDetailSelect: [],
    compareDetailList: [],
    compareDetailAll: [],
    recordValue: "origin",
    checkedKeys: ["0-1-0", "0-1-1"],
    expandedKeys: ["0-0", "0-1", "0-2"],
    project_id:
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id,

    method: "DESeq",
    FC: "2",
    sigMethod: "pvalue",
    sigLevel: "0.05"
  };

  componentDidMount() {}

  onCheck = checkedKeys => {
    console.log("onCheck", checkedKeys);
    this.setState({ checkedKeys });
  };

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

  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  saveAnalysisSet = params => {
    if (!params) return;
    console.log(params);
    let { arr, ...other } = params;
    let { compareDetailAll } = this.state;
    this.setState({
      resultArr: arr
    });
    // if (compareDetailAll.length) {
    //   this.switchCompareDetail(params.treat);
    // } else {
    this.getCompareDetail(params.treat);
    // }
  };

  getCompareDetail = (treat, subTreat) => {
    handleFetchPostJson("trans/compare_detail/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res && res.data.code === 2000) {
        this.setState(
          {
            treat,
            compareDetailAll: res.data.res || []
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
        compareDetailValue: subTreat,
        compareDetailList: compareObj.compare_detail
      };
    } else {
      obj = {
        compareDetailValue: curCompare.compare_list[0]
          ? curCompare.compare_list[0].compare_name
          : "请创建比较方案",
        compareDetailList: curCompare.compare_list[0]
          ? curCompare.compare_list[0].compare_detail
          : []
      };
    }
    this.setState({
      ...obj,
      compareDetailSelect: curCompare.compare_list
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
      path_list
    });
  };

  alternativeChange = value => {
    let { compareDetailSelect } = this.state;
    let curCompare = compareDetailSelect.find(
      item => item.compare_name === value
    );
    this.setState({
      compareDetailValue: value,
      compareDetailList: compareDetailSelect.length
        ? curCompare.compare_detail
        : []
    });
  };

  showNewGroup = () => {
    this.setState(
      {
        visible: true,
        isUpdateModal: true
      },
      () => {
        this.setState({
          isUpdateModal: false
        });
      }
    );
  };
  cancelNewGroup = () => {
    this.setState({
      visible: false
    });
  };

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

  selectChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  inputFilter = (re, value, name) => {
    if (re.test(value)) {
      this.setState({
        [name]: value
      });
    }
  };
  inputChange = (e, name) => {
    let value = e.target.value;
    if (name === "FC") {
      this.inputFilter(fcRe, value, name);
    } else {
      this.inputFilter(lRe, value, name);
    }
  };

  render() {
    const {
      expandedKeys,
      checkedKeys,
      newPlan,
      recordValue,
      project_id,
      compareDetailValue,
      compareDetailSelect,
      compareDetailList,
      path_list,
      isUpdateModal,
      treat,
      visible,
      resultArr,
      method,
      FC,
      sigMethod,
      sigLevel
    } = this.state;
    return (
      <div className="intelligent-analysis-page">
        <TranscriptomeHeaderComponent firstTitle="一键分析" />
        <div className="ia-page-content">
          <Tabs defaultActiveKey="1" className="iap-content-tab">
            <TabPane
              tab={
                <span>
                  <Icon type="apple" />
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
                      recordValue: recordValue,
                      saveAnalysisSet: this.saveAnalysisSet,
                      diff_exp: true
                    }}
                  />
                  <IntelligenteAlternativeScheme
                    labelName="比较方案"
                    showNewGroup={this.showNewGroup}
                    selectValue={compareDetailValue}
                    selectArr={compareDetailSelect}
                    displayArr={compareDetailList}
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
                      project_id: project_id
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
                <div className="iapcts-btn-txt">提交分析</div>
              </div>
            </TabPane>
            <TabPane
              tab={
                <span>
                  <Icon type="android" />
                  分析记录
                </span>
              }
              key="2"
              className="iapc-tab-view"
            >
              <div className="iapct-view-box">
                <SelectDelIconComponent
                  isDelete={true}
                  selectArr={[1, 2, 3]}
                  labelName="一键分析记录号"
                />
                <div className="iapctv-box-param">
                  <IconFont icon="icon-set" style={{ marginRight: 7 }} />
                  参数内容
                </div>
                <ul className="iapctv-box-ul">
                  <li className="iapctvb-ul-li1">
                    <div className="iapctvbu-li1-title">分析内容</div>
                    <div className="iapctvbu-li1-checkbox">
                      <Checkbox checked={true} disabled>
                        表达量分析
                      </Checkbox>
                    </div>
                  </li>
                  <li className="iapctvb-ul-li2">
                    <div className="iapctvbu-li2-title">样品分组</div>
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
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet,
                        diff_exp: true
                      }}
                    />
                    <IntelligenteAlternativeScheme
                      labelName="比较方案"
                      showNewGroup={this.showNewGroup}
                      selectValue={compareDetailValue}
                      selectArr={compareDetailSelect}
                      displayArr={compareDetailList}
                      alternativeChange={this.alternativeChange}
                    />
                  </li>
                  <li className="iapctvb-ul-li3">
                    <div className="iapctvbu-li3-title">分析参数</div>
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
                <div className="iapctv-box-record">
                  <IconFont icon="icon-set" style={{ marginRight: 7 }} />
                  结果记录
                </div>
                <div className="iapctv-box-footer">
                  <div className="iapctv-box-progress">
                    <span className="iapctvb-progress">当前进度</span>
                    <Progress
                      strokeLinecap="square"
                      showInfo={false}
                      percent={75}
                      className="iapctvb-progress-value"
                    />
                    <span className="iapctvb-progress-finish">
                      已完成<span className="iapctvbp-finish-percent">3/4</span>
                    </span>
                  </div>
                  <Table
                    bordered
                    pagination={false}
                    columns={tableColumns}
                    dataSource={dataSource}
                    className="iapctv-box-table"
                  />
                </div>
              </div>
              {/* <div className="iapct-view-nodata">
                <div className="iapctv-nodata-inner">
                  <img
                    src={require("./../../image/no_data.png")}
                    className="iapctvn-inner-img"
                  />
                  <span className="iapctvn-inner-txt">暂无分析记录</span>
                </div>
              </div> */}
            </TabPane>
          </Tabs>
        </div>
      </div>
    );
  }
}
