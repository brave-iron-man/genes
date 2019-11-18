import React, { Component } from "react";
import {
  Input,
  Select,
  Collapse,
  Tabs,
  Radio,
  Icon,
  Tooltip,
  InputNumber,
  message
} from "antd";
import $ from "jquery";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import GroupingInfo from "../common/GroupingInfo";
import SampleInfo from "../common/SampleInfo";
import SelectModal from "../common/SelectModal";
import api from "../../fetch/fetch";
import AnalysisCloudFile from "../common/AnalysisCloudFile";
import OtherCloudFile from "../common/OtherCloudFile";
import { handleFetchGet, handleFetchPost } from "../../request/request";
import "../../style/analysisSet";
const breadcrumb = ["微生物基因组分析", "微生物多样化分析", "分析设置"];
const { Option } = Select;
const { TextArea } = Input;
const { Panel } = Collapse;
const { TabPane } = Tabs;
// 正反向
const dot = /^[0-9]{1,2}$/;
// 嵌合体
const chimera = /^[1-9]([0-6]?)(\.([0-9]?))?$/;
// 相似性
const similar = /^[0-1](\.[0-9]{0,2})?$/;
// 正方向正则
const posRev = /^([ATCGRYMKSWHBVDN]{5,30}|default)$/;
// 流程版本
const versions = ["v1"];
// 序列类型
const sequenceTypes = [
  {
    key: "single",
    value: "单端",
    class: "analysis-set-radio analysis-set-marginleft"
  },
  {
    key: "double",
    value: "双端",
    class: "analysis-set-radio"
  }
];

// 测试区域
const testZones = [
  "16S_V3V4_bacteria",
  "16S_V4_bacteria",
  "16S_V4V5_bacteria",
  "16S_V4V5_archaea",
  "18S_V4_fungi",
  "ITS_V1_fungi"
];

// 数据库
const databases = [
  "greengenes",
  "silva",
  "unite",
  "nt",
  "nt_archaea",
  "nt_bacteria",
  "nt_fungi",
  "nt_plants",
  "nt_protists",
  "nt_16S",
  "nt_18S",
  "nt_ITS"
];

// 数据库选择
const databaseSelect = {
  "16S_V3V4_bacteria": [
    "greengenes",
    "silva",
    "nt_16S",
    "nt",
    "nt_bacteria",
    "nt_archaea"
  ],
  "16S_V4_bacteria": [
    "greengenes",
    "silva",
    "nt_16S",
    "nt",
    "nt_bacteria",
    "nt_archaea"
  ],
  "16S_V4V5_bacteria": [
    "greengenes",
    "silva",
    "nt_16S",
    "nt",
    "nt_bacteria",
    "nt_archaea"
  ],
  "16S_V4V5_archaea": ["greengenes", "silva", "nt_16S", "nt_archaea", "nt"],
  "18S_V4_fungi": [
    "silva",
    "nt_18S",
    "nt_fungi",
    "nt",
    "nt_protists",
    "nt_plants"
  ],
  ITS_V1_fungi: ["unite", "nt_ITS", "nt_fungi", "nt", "nt_plants"],
  Others_: [
    "nt_bacteria",
    "nt_archaea",
    "nt_fungi",
    "nt_protists",
    "nt_plants",
    "nt"
  ]
};
// 主要方法
const mainWays = [
  {
    key: "dada2",
    value: "去噪（dada2）"
  },
  {
    key: "vesearch",
    value: "聚类（vesearch）"
  }
];
// Input框title
const Title = props => {
  return (
    <span style={{ whiteSpace: "nowrap" }}>
      <span
        style={props.required ? {} : { opacity: 0 }}
        className="analysis-set-rquire"
      >
        *
      </span>
      <span className="analysis-set-txt">{props.txt}</span>
    </span>
  );
};

// 错误组件
const ErrorComponent = props => {
  return (
    <div
      style={props.style}
      className={`fail-color ${props.class ? props.class : ""}`}
    >
      {props.children}
    </div>
  );
};

class AnalysisSet extends Component {
  state = {
    collapse: [], // 判断表格数据是否展开
    data_source: "raw", // 原始数据、otu表格
    clouding: false, // 云端文件
    otherCloud: false, // 其他云端文件
    grouping: false, //分组信息
    editTable: false, //编辑序列文件和分组文件
    project_name: "", //项目名称
    project_nameErr: "", // 项目名称是否填写
    version: "v1", //版本号
    project_description: "", //项目描述
    sequenceUrl: "", // 生成序列文件url
    sequenceType: "single", //序列类型
    sequenceFile: "", //序列文件
    sequenceFileErr: "", // 序列文件报错
    sequenceData: [], // 序列数据
    groupingData: {}, // 保存分组数据
    groupFile: "", //分组文件
    groupFileErr: "", // 分组错误
    positive: "default", //正向
    positiveErr: false, // 正向错误
    reverse: "default", //方向
    reverseErr: false, // 方向错误
    testZone: "16S_V3V4_bacteria", //测试区域
    others: "480", // 数据库others字段
    database: "", //数据库
    mainWay: "dada2", //主要方法
    mainPositive: 2, //主要方法的正向
    mainReverse: 4, //主要方法的方向
    denoisethreshold: 8.0, //去噪阀值
    denoiseSingleton: true, //去噪的去除singleton
    similarThreshold: 0.97, //序列相似性阈值
    vesearchThreshold: 0, //聚类阈值
    vesearchSingleton: true, //聚类的去除singleton
    otuTable: "", //OTU表格
    otuFile: "", //OTU分组文件
    otuTreeFile: "", //OTU树文件
    otuTableErr: "",
    otuFileErr: "",
    otuTreeFileErr: "",
    otuSingleton: true, //OTU去除singleton
    sequenceModal: false,
    packetModal: false,
    tranchingModal: false,
    otuModal: false,
    treeModal: false,
    groupingInfo: false, // 分组组件
    sampleInfo: false // 样品信息组件
  };

  async componentDidMount() {
    $(document).mouseup(e => {
      let sequenceIn = $(".ascu-li2-sequence-in");
      let packetIn = $(".ascu-li3-group-in");
      let otuIn = $(".asct-li1-in");
      let tranchingIn = $(".asct-li2-in");
      let treeIn = $(".asct-li3-in");
      if (
        (!sequenceIn.is(e.target) && sequenceIn.has(e.target).length === 0) ||
        (!packetIn.is(e.target) && packetIn.has(e.target).length === 0) ||
        (!otuIn.is(e.target) && otuIn.has(e.target).length === 0) ||
        (!tranchingIn.is(e.target) && tranchingIn.has(e.target).length === 0) ||
        (!treeIn.is(e.target) && treeIn.has(e.target).length === 0)
      ) {
        this.setState({
          sequenceModal: false,
          packetModal: false,
          tranchingModal: false,
          otuModal: false,
          treeModal: false
        });
      }
    });
  }
  // 项目名称
  projectNameFn = e => {
    let name = e.target.name;
    let value = e.target.value;
    switch (name) {
      case "project_name":
        this.setStateFn("", "project_nameErr");
        this.setStateFn(value, name);
        break;
      case "project_description":
        if (value.length <= 50) {
          this.setStateFn(value, name);
        }
        break;
      case "positive":
        if (!value.length || posRev.test(value)) {
          this.setStateFn(false, "positiveErr");
        } else {
          this.setStateFn(true, "positiveErr");
        }
        this.setStateFn(value, name);
        break;
      case "reverse":
        if (!value.length || posRev.test(value)) {
          this.setStateFn(false, "reverseErr");
        } else {
          this.setStateFn(true, "reverseErr");
        }
        this.setStateFn(value, name);
        break;
      case "others":
        this.setStateFn(value, name);
        break;
    }
  };

  //所有的输入框值的设置
  setStateFn = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  // 显示云端文件
  cloudFile = obj => {
    let { bool, path, name, tag, data } = obj;
    this.setState(() => ({
      [name]: bool
    }));

    if (path && tag === "sequence") {
      // 样品信息
      this.setTabl(path);
    } else if (path && tag === "grouping") {
      // 选择分组文件
      this.groupTable(path);
    } else if (tag === "groupingInfo") {
      // 保存分组信息
      this.saveGroup(data);
    }
  };

  // 调取示例
  sampleFn = obj => {
    let { sample } = obj;
    switch (sample) {
      case "sequence":
        this.sampleSeq();
        break;
      case "grouping":
        this.sampleGroup();
        break;
    }
  };
  // 序列文件接口
  sampleSeq = () => {
    handleFetchGet(api.sample_seq)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            sequenceFileErr: "",
            sequenceFile: res.data.seq_sample_file
          });
          this.setTabl(res.data.seq_sample_file);
        } else {
          this.setState({
            sequenceFileErr: "获取示例文件失败"
          });
        }
      })
      .catch(err => {});
  };

  // 原始数据的分组序列
  sampleGroup = () => {
    handleFetchGet(api.sample_group)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            groupFileErr: "",
            groupFile: res.data.group_sample_file
          });
          this.groupTable(res.data.group_sample_file);
        } else {
          this.setState({
            groupFileErr: "获取示例文件失败！"
          });
        }
      })
      .catch(err => {});
  };
  // 样品信息
  setTabl = path => {
    handleFetchPost(api.seq_table, {
      seq_data_path: path
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            sequenceUrl: res.data.tsv_path,
            sequenceData: res.data.res_list,
            sequenceFile: path,
            sequenceFileErr: ""
          });
        } else {
          this.setState({
            sequenceFile: path,
            sequenceFileErr: "选择的文件有误，请重新选择！"
          });
        }
      })
      .catch(err => {});
  };

  // 分组信息
  groupTable = path => {
    handleFetchPost(api.group_table, {
      group_data_path: path
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.setState(
            {
              groupFileErr: "",
              groupFile: path,
              groupingData: res.data.res_list
            },
            () => {
              this.saveGroup(res.data.res_list.res);
            }
          );
        } else {
          this.setState({
            groupFile: path,
            groupFileErr: "分组文件选择有误，请重新选择！"
          });
        }
      })
      .catch(err => {});
  };

  // 保存分组信息
  saveGroup = data => {
    handleFetchPost(api.save_group, {
      group_edit_data: JSON.stringify(data),
      seq_data_path: this.state.sequenceFile
    })
      .then(res => {
        // if (res.data.code === 2000) {
        //   message.success("保存成功！");
        // } else {
        //   message.error("保存失败！");
        // }
      })
      .catch(err => {});
  };
  // 单选框
  radioFn = e => {
    let name = e.target.name;
    switch (name) {
      case "testZone":
        this.setStateFn("", "database");
        this.setStateFn(e.target.value, e.target.name);
        break;
      default:
        this.setStateFn(e.target.value, e.target.name);
        break;
    }
  };

  // 正反向
  formatterPR = (value, name) => {
    if (value >= "1" && value <= "10" && dot.test(value)) {
      return value;
    } else {
      return this.state[name];
    }
  };

  // 嵌合体比例
  ratio = (value, name) => {
    if (value >= 1 && value <= 16 && chimera.test(value)) {
      return value;
    } else {
      return this.state[name];
    }
  };
  // 相似性
  similarFn = (value, name) => {
    if (value >= 0 && value <= 1 && similar.test(value)) {
      return value;
    } else {
      return this.state[name];
    }
  };
  //number类型的input
  inputNumberFn = (value, name) => {
    switch (name) {
      case "mainPositive":
        if (value >= 1 && value <= 10 && dot.test(value.toString())) {
          this.setStateFn(value, name);
        }
        break;
      case "mainReverse":
        if (value >= 1 && value <= 10 && dot.test(value.toString())) {
          this.setStateFn(value, name);
        }
        break;
      case "denoisethreshold":
        if (value >= 1 && value <= 16 && chimera.test(value)) {
          this.setStateFn(value, name);
        }
        break;
      case "similarThreshold":
        if (value >= 0 && value <= 1 && similar.test(value)) {
          this.setStateFn(value, name);
        }
        break;
      case "vesearchThreshold":
        if (value >= 1 && value <= 16 && chimera.test(value)) {
          this.setStateFn(value, name);
        }
        break;
    }
  };

  // 运行、保存
  runSave = () => {
    if (!this.state.project_name) {
      this.setStateFn("项目名称不能为空！", "project_nameErr");
      return;
    } else {
      if (this.state.data_source === "raw") {
        if (!this.state.sequenceFile) {
          if (this.state.collapse.indexOf("table") === -1) {
            message.error("您还没选择序列文件！");
          }
          this.setState({
            sequenceFileErr: "您还没选择序列文件！"
          });
          return;
        } else if (this.state.sequenceFile) {
          if (this.state.collapse.indexOf("table") === -1) {
            message.error("序列文件选择有误，请重新选择！");
            return;
          }
        } else if (!this.state.groupFile) {
          if (this.state.collapse.indexOf("table") === -1) {
            message.error("您还没选择分组文件！");
          }
          this.setState({
            groupFileErr: "您还没选择分组文件！"
          });
          return;
        } else if (this.state.groupFileErr) {
          if (this.state.collapse.indexOf("table") === -1) {
            message.error("分组文件选择有误，请重新选择！");
            return;
          }
        } else if (
          this.state.positive.length &&
          !posRev.test(this.state.positive)
        ) {
          this.setState({
            positiveErr: "请输入正确的格式"
          });
          return;
        } else if (
          this.state.reverse.length &&
          !posRev.test(this.state.reverse)
        ) {
          this.setState({
            reverseErr: "请输入正确的格式"
          });
          return;
        } else if (!this.state.database) {
          message.error("请选择数据库！");
          return;
        } else {
          console.log(11);
        }
      } else {
        message.warning("OTU表格暂时不可以用！");
      }
    }
  };

  render() {
    return (
      <div className="analysis-set">
        {/* 序列云端文件 */}
        {this.state.clouding ? (
          <AnalysisCloudFile
            {...{
              cloudFile: this.cloudFile,
              api: {
                0: api.get_yun_seq
              },
              name: "clouding",
              tag: "sequence",
              folders: ["1_rawdata"],
              files: []
            }}
          />
        ) : (
          ""
        )}
        {/* 其他云端文件 */}
        {this.state.otherCloud ? (
          <OtherCloudFile
            {...{
              name: "otherCloud",
              tag: "grouping",
              cloudFile: this.cloudFile
            }}
          />
        ) : (
          ""
        )}
        {/* 样品信息 */}
        {this.state.sampleInfo ? (
          <SampleInfo
            {...{
              editFn: this.setStateFn,
              edit: this.state.editTable,
              data: this.state.sequenceData,
              path: this.state.sequenceFile
            }}
          />
        ) : (
          ""
        )}
        {/* 分组信息 */}
        {this.state.groupingInfo ? (
          <GroupingInfo
            name="grouping"
            tag="groupingInfo"
            data={this.state.groupingData}
            visible={this.state.grouping}
            cloudFile={this.cloudFile}
          />
        ) : (
          ""
        )}
        <header className="as-header">
          <BreadcrumbOwn breadcrumb={breadcrumb} />
        </header>
        <section>
          {/* 分析简洁 */}
          <div className="as-intro">
            <div className="as-intro-title">
              <img
                src={require("../../image/analysis_concise.png")}
                className="as-intro-title-item1"
              />
              <span className="as-intro-title-item2">分析简介</span>
            </div>
            <div style={{ display: "flex" }}>
              <img
                src={
                  this.props.location.state &&
                  this.props.location.state.app_image
                }
                className="as-intro-img"
              />
              <ul className="as-intro-ul">
                <li className="asi-ul-li1">
                  <span className="asi-ul-li1-title">
                    {this.props.location.state &&
                      this.props.location.state.app_name}
                  </span>
                  <img
                    src={require("../../image/new.png")}
                    className="asi-ul-li1-new"
                  />
                </li>
                <li className="asi-ul-li2">
                  {this.props.location.state &&
                    this.props.location.state.app_description}
                </li>
                <li className="asi-ul-li3">
                  <span className="asi-ul-li3-time">发布时间：</span>
                  <span className="asi-ul-li3-txt">
                    {this.props.location.state &&
                      this.props.location.state.app_createtime}
                  </span>
                </li>
                <li className="asi-ul-li4">
                  <span className="asi-ul-li4-version">最新版本：</span>
                  <span className="asi-ul-li4-txt">
                    {this.props.location.state &&
                      this.props.location.state.app_version}
                  </span>
                </li>
              </ul>
            </div>
          </div>
          {/* 项目信息 */}
          <div className="as-info">
            <div className="as-info-title">
              <img
                src={require("../../image/project_info.png")}
                className="as-info-title-item1"
              />
              <span className="as-info-title-item2">项目信息</span>
            </div>
            <div className="as-info-input analysis-set-flex">
              <div className="as-info-input-item1 ">
                <div className="asi-project-box analysis-set-flex analysis-set-flex-align">
                  <Title required={true} txt={"项目名称"} />
                  <Input
                    value={this.state.project_name}
                    name="project_name"
                    placeholder="请输入项目名称"
                    className={`asi-project${
                      this.state.project_nameErr ? " fail-border" : ""
                    }`}
                    onChange={this.projectNameFn}
                  />
                </div>
                <ErrorComponent
                  style={{ height: 24, lineHeight: "24px", marginLeft: 77 }}
                >
                  {this.state.project_nameErr}
                </ErrorComponent>
                <div className="analysis-set-flex analysis-set-flex-align">
                  <Title required={false} txt={"流程版本"} />
                  <Select
                    dropdownClassName="version"
                    className="asi-version"
                    defaultValue={this.state.version}
                    onChange={e => this.setStateFn(e, "version")}
                  >
                    {versions.map((item, index) => (
                      <Option key={item} value={item}>
                        {item}
                      </Option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="asi-describe-box as-info-input-item2 analysis-set-flex">
                <Title required={false} txt={"项目描述"} />
                <div style={{ position: "relative" }}>
                  <TextArea
                    name="project_description"
                    autosize={false}
                    placeholder="请简单的描述你的项目"
                    className="asi-describe"
                    value={this.state.project_description}
                    onChange={this.projectNameFn}
                  />
                  <div className="asi-describe-astrict">
                    {this.state.project_description.length}/50
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* 表格数据 */}
          <Collapse
            bordered={false}
            // defaultActiveKey="table"
            onChange={key => this.setStateFn(key, "collapse")}
            className="as-collapse-wrap"
          >
            <Panel
              header={
                <span className="as-collapse-panel">
                  <img
                    src={require("../../image/table_data.png")}
                    className="as-collapse-panel-icon"
                  />
                  <span className="as-collapse-panel-txt">表格数据</span>
                </span>
              }
              key="table"
            >
              <div className="as-collapse">
                <Tabs
                  defaultActiveKey="raw"
                  onChange={key => this.setStateFn(key, "data_source")}
                >
                  <TabPane tab="原始数据" key="raw">
                    <ul className="asc-ul">
                      <li className="asc-ul-li1">
                        <Title required={true} txt="序列类型" />
                        <Radio.Group
                          name="sequenceType"
                          value={this.state.sequenceType}
                          onChange={e => this.radioFn(e)}
                        >
                          {sequenceTypes.map(item => (
                            <Radio
                              className={item.class}
                              key={item.key}
                              value={item.key}
                            >
                              {item.value}
                            </Radio>
                          ))}
                        </Radio.Group>
                      </li>
                      <li className="asc-ul-li2">
                        <div className="analysis-set-flex analysis-set-flex-align ascu-li2-sequence">
                          <Title required={true} txt="序列文件" />
                          <div className="ascu-li2-sequence-input">
                            <Input
                              value={this.state.sequenceFile}
                              readOnly
                              onClick={() =>
                                this.setStateFn(true, "sequenceModal")
                              }
                              placeholder="点击上传分析文件"
                              className={`ascu-li2-sequence-in${
                                this.state.sequenceFileErr ? " fail-border" : ""
                              }`}
                            />
                            <SelectModal
                              name="clouding"
                              sample="sequence"
                              visible={this.state.sequenceModal}
                              sampleFile={this.sampleFn}
                              cloudFile={this.cloudFile}
                            />
                          </div>
                          <div
                            className={`ascu-li2-sequence-edit${
                              this.state.sequenceFile ? " show-flex" : " hide"
                            }`}
                            onClick={() => {
                              this.setStateFn(true, "editTable");
                              if (!this.state.sampleInfo) {
                                this.setStateFn(true, "sampleInfo");
                              }
                            }}
                          ></div>
                        </div>
                        <ErrorComponent
                          style={{
                            height: 24,
                            lineHeight: "24px",
                            marginLeft: 77
                          }}
                        >
                          {this.state.sequenceFileErr}
                        </ErrorComponent>
                      </li>
                      <li className="asc-ul-li3">
                        <div className="analysis-set-flex analysis-set-flex-align ascu-li3-group">
                          <Title required={true} txt="分组文件" />
                          <div className="ascu-li3-group-input">
                            <Input
                              value={this.state.groupFile}
                              readOnly
                              disabled={this.state.sequenceFile ? false : true}
                              onClick={() => {
                                if (!this.state.sequenceFile) return;
                                this.setStateFn(true, "packetModal");
                              }}
                              placeholder="点击上传分析文件"
                              className={`ascu-li3-group-in${
                                this.state.groupFileErr ? " fail-border" : ""
                              }`}
                            />
                            <SelectModal
                              name="otherCloud"
                              sample="grouping"
                              visible={this.state.packetModal}
                              sampleFile={this.sampleFn}
                              cloudFile={this.cloudFile}
                            />
                          </div>
                          <div
                            className={`ascu-li3-group-edit${
                              this.state.groupFile ? " show-flex" : " hide"
                            }`}
                            onClick={() => {
                              this.setStateFn(true, "grouping");
                              if (!this.state.groupingInfo) {
                                this.setStateFn(true, "groupingInfo");
                              }
                            }}
                          ></div>
                        </div>
                        <ErrorComponent
                          style={{
                            height: 24,
                            marginLeft: "24px",
                            marginLeft: 77
                          }}
                        >
                          {this.state.groupFileErr}
                        </ErrorComponent>
                      </li>
                      <li className="asc-ul-li4 analysis-set-flex">
                        <Title required={false} txt="测序引物" />
                        <div className="ascu-li4-inwrap analysis-set-marginleft">
                          <div className="analysis-set-flex analysis-set-flex-align">
                            <Input
                              value={this.state.positive}
                              name="positive"
                              addonBefore="正向"
                              placeholder="示例：GGATGGGACTACCCAGAGAAT"
                              className={`ascul-inwrap-positive-in${
                                this.state.positiveErr
                                  ? " ascul-inwrap-active"
                                  : ""
                              }`}
                              onChange={this.projectNameFn}
                            />
                            <Tooltip
                              placement="right"
                              title={
                                <div>
                                  <div>1、长度不超过5-30个字符；</div>
                                  <div>
                                    2、引物序列包含正向（Fprimer）、反向（Rprimer）两条序列，两个值必须都输入；
                                  </div>
                                  <div>
                                    <div>
                                      3、序列要求必须全部为大写字母、只能含有A、T、C、G、R、Y、M、K、S、W、H、B、V、D、N，不能含有其它字母。示例
                                    </div>
                                    <div>正向: GTGCCTGCMGCCGCGGTAA</div>
                                    <div>反向: CCGTGAATTCCTTTGAGTTT</div>
                                  </div>
                                  <div>
                                    4、若为本公司平台测序数据,
                                    默认值：default;若数据中不包含任何引物请删除默认引物，保持引物填写窗口为空。
                                  </div>
                                </div>
                              }
                            >
                              <Icon
                                type="question-circle"
                                className="ascul-inwrap-positive-icon"
                              />
                            </Tooltip>
                          </div>
                          <ErrorComponent
                            style={{ height: 18, lineHeight: "18px" }}
                          >
                            {this.state.positiveErr ? "请输入正确的格式" : ""}
                          </ErrorComponent>
                          <div className="ascul-inwrap-reverse">
                            <Input
                              value={this.state.reverse}
                              name="reverse"
                              addonBefore="反向"
                              placeholder="示例：GGATGGGACTACCCAGAGAAT"
                              className={`ascul-inwrap-reverse-in${
                                this.state.reverseErr
                                  ? " ascul-inwrap-active"
                                  : ""
                              }`}
                              onChange={this.projectNameFn}
                            />
                          </div>
                          <ErrorComponent
                            style={{ height: 18, lineHeight: "18px" }}
                          >
                            {this.state.reverseErr ? "请输入正确的格式" : ""}
                          </ErrorComponent>
                        </div>
                      </li>
                      <li className="asc-ul-li5 analysis-set-flex">
                        <Title required={true} txt="测序区域" />
                        <div className="ascu-li5 analysis-set-marginleft">
                          <Radio.Group
                            name="testZone"
                            value={this.state.testZone}
                            onChange={this.radioFn}
                          >
                            {testZones.map((item, index) => (
                              <Radio
                                key={item}
                                value={item}
                                className="analysis-set-radio analysis-set-radio-bottom analysis-set-radio-width"
                              >
                                {item}
                              </Radio>
                            ))}
                            <Radio
                              key="Others_"
                              value="Others_"
                              disabled={true}
                            >
                              Others_
                              <Tooltip
                                placement="right"
                                title={
                                  <div style={{ textAlign: "center" }}>
                                    <div>功能基因长度值</div>
                                    <div>PE250的数据，不要超过480</div>
                                    <div>PE300的数据，不要超过520</div>
                                  </div>
                                }
                              >
                                <Input
                                  name="others"
                                  value={this.state.others}
                                  onChange={this.projectNameFn}
                                  className="others"
                                />
                              </Tooltip>
                            </Radio>
                          </Radio.Group>
                        </div>
                      </li>
                      <li className="asc-ul-li6 analysis-set-flex">
                        <Title required={true} txt="数据库" />
                        <div className="ascu-li6 analysis-set-marginleft">
                          <Radio.Group
                            name="database"
                            value={this.state.database}
                            onChange={this.radioFn}
                          >
                            {databases.map((item, index) => (
                              <Radio
                                key={item}
                                value={item}
                                disabled={
                                  databaseSelect[this.state.testZone].indexOf(
                                    item
                                  ) !== -1
                                    ? true
                                    : false
                                }
                                className="analysis-set-radio analysis-set-radio-bottom analysis-set-radio-width"
                              >
                                {item}
                              </Radio>
                            ))}
                          </Radio.Group>
                        </div>
                      </li>
                      <li className="asc-ul-li7 analysis-set-flex">
                        <Title required={true} txt="主要方法" />
                        <div className="analysis-set-marginleft">
                          <Radio.Group
                            name="mainWay"
                            value={this.state.mainWay}
                            className="ascu-li7-radio analysis-set-radio-bottom"
                            onChange={this.radioFn}
                          >
                            {mainWays.map((item, index) => (
                              <Radio
                                key={item.key}
                                value={item.key}
                                className="ascu-li7-radio-margin analysis-set-radio analysis-set-radio-width"
                              >
                                {item.value}
                              </Radio>
                            ))}
                          </Radio.Group>
                          <div
                            className={`ascu-li7-radio${
                              this.state.mainWay === "vesearch" ? " hide" : ""
                            }`}
                          >
                            <div className="analysis-set-flex analysis-set-flex-align analysis-set-radio-bottom">
                              <span className="ascul-radio-title">
                                最大预期错误碱基数
                              </span>
                              <div>
                                <span className="ascul-radio-positive analysis-set-radio">
                                  正向
                                </span>
                                <InputNumber
                                  value={this.state.mainPositive}
                                  formatter={value =>
                                    this.formatterPR(value, "mainPositive")
                                  }
                                  onChange={value =>
                                    this.inputNumberFn(value, "mainPositive")
                                  }
                                  max={10}
                                  min={1}
                                  className="ascul-radio-positive-in"
                                />
                              </div>
                              <div>
                                <span className="ascul-radio-reverse analysis-set-radio">
                                  反向
                                </span>
                                <InputNumber
                                  value={this.state.mainReverse}
                                  formatter={value =>
                                    this.formatterPR(value, "mainReverse")
                                  }
                                  onChange={value =>
                                    this.inputNumberFn(value, "mainReverse")
                                  }
                                  max={10}
                                  min={1}
                                  className="ascul-radio-reverse-in"
                                />
                              </div>
                            </div>
                            <div className="analysis-set-flex analysis-set-flex-align analysis-set-radio-bottom">
                              <span className="ascul-radio-title ascul-radio-ratio">
                                嵌合体子序列与父母序列比例阈值
                              </span>
                              <InputNumber
                                value={this.state.denoisethreshold}
                                formatter={value =>
                                  this.ratio(value, "denoisethreshold")
                                }
                                onChange={value =>
                                  this.inputNumberFn(value, "denoisethreshold")
                                }
                                max={16}
                                min={1}
                                precision={1}
                                step="0.1"
                                className="ascul-radio-threshold-in"
                              />
                              <Tooltip
                                placement="right"
                                title="取值范围(1, 16]"
                              >
                                <Icon
                                  type="question-circle"
                                  className="ascul-radio-threshold-icon"
                                />
                              </Tooltip>
                            </div>
                            <div>
                              <span className="ascul-radio-title ascul-radio-singleton">
                                去除singleton
                              </span>
                              <Radio.Group
                                name="denoiseSingleton"
                                value={this.state.denoiseSingleton}
                                onChange={this.radioFn}
                                className="ascu-li7-radio"
                              >
                                <Radio
                                  key="1"
                                  value={true}
                                  className="analysis-set-radio"
                                >
                                  是
                                </Radio>
                                <Radio
                                  key="2"
                                  value={false}
                                  className="analysis-set-radio"
                                >
                                  否
                                </Radio>
                              </Radio.Group>
                            </div>
                          </div>
                          <div
                            className={`ascu-li7-radio${
                              this.state.mainWay === "dada2" ? " hide" : ""
                            }`}
                          >
                            <div className="analysis-set-flex analysis-set-flex-align analysis-set-radio-bottom">
                              <span className="ascul-radio-title ascul-radio-similar">
                                序列相似性阈值
                              </span>
                              <InputNumber
                                value={this.state.similarThreshold}
                                formatter={value =>
                                  this.similarFn(value, "similarThreshold")
                                }
                                onChange={value =>
                                  this.inputNumberFn(value, "similarThreshold")
                                }
                                min={0}
                                max={1}
                                precision={2}
                                step="0.01"
                                className="ascul-radio-threshold-in"
                              />
                            </div>
                            <div className="analysis-set-flex analysis-set-flex-align analysis-set-radio-bottom">
                              <span className="ascul-radio-title ascul-radio-ratio">
                                嵌合体子序列与父母序列比例阈值
                              </span>
                              <InputNumber
                                value={this.state.vesearchThreshold}
                                onChange={value =>
                                  this.inputNumberFn(value, "vesearchThreshold")
                                }
                                formatter={value =>
                                  this.ratio(value, "vesearchThreshold")
                                }
                                max={16}
                                min={1}
                                precision={1}
                                step="0.1"
                                className="ascul-radio-threshold-in"
                              />
                              <Tooltip
                                placement="right"
                                title="取值范围(1, 16]"
                              >
                                <Icon
                                  type="question-circle"
                                  className="ascul-radio-threshold-icon"
                                />
                              </Tooltip>
                            </div>
                            <div>
                              <span className="ascul-radio-title ascul-radio-singleton">
                                去除singleton
                              </span>
                              <Radio.Group
                                name="vesearchSingleton"
                                value={this.state.vesearchSingleton}
                                onChange={this.radioFn}
                                className="ascu-li7-radio"
                              >
                                <Radio
                                  key="1"
                                  value={true}
                                  className="analysis-set-radio"
                                >
                                  是
                                </Radio>
                                <Radio
                                  key="2"
                                  value={false}
                                  className="analysis-set-radio"
                                >
                                  否
                                </Radio>
                              </Radio.Group>
                            </div>
                          </div>
                        </div>
                      </li>
                    </ul>
                  </TabPane>
                  {/* OTU表格 */}
                  <TabPane tab="OTU表格" key="otu">
                    <ul className="asc-table">
                      <li className="asc-table-li1">
                        <div className="analysis-set-flex analysis-set-flex-align">
                          <Title required={true} txt="OTU表格" />
                          <div className="asct-li1-input">
                            <Input
                              readOnly
                              // onClick={() => this.setStateFn(true, "otuModal")}
                              value={this.state.otuTable}
                              placeholder="请上传tab分割符文件"
                              className={`asct-li1-in${
                                this.state.otuTableErr ? " fail-border" : ""
                              }`}
                            />
                            <SelectModal
                              visible={this.state.otuModal}
                              cloudFile={this.cloudFile}
                            />
                          </div>
                        </div>
                        <ErrorComponent
                          style={{
                            height: 24,
                            lineHeight: "24px",
                            marginLeft: 77
                          }}
                        >
                          {this.state.otuTableErr}
                        </ErrorComponent>
                      </li>
                      <li className="asc-table-li2">
                        <div className="analysis-set-flex analysis-set-flex-align">
                          <Title required={true} txt="分组文件" />
                          <div className="asct-li2-input">
                            <Input
                              readOnly
                              // onClick={() =>
                              //   this.setStateFn(true, "tranchingModal")
                              // }
                              value={this.state.otuFile}
                              placeholder="请上传分组文件"
                              className={`asct-li2-in${
                                this.state.otuFileErr ? " fail-border" : ""
                              }`}
                            />
                            <SelectModal
                              visible={this.state.tranchingModal}
                              cloudFile={this.cloudFile}
                            />
                          </div>
                          <div
                            className={`asct-li2-edit${
                              this.state.otuFile ? " show-flex" : " hide"
                            }`}
                            onClick={() => this.setStateFn(true, "grouping")}
                          ></div>
                        </div>
                        <ErrorComponent
                          style={{
                            height: 36,
                            lineHeight: "36px",
                            marginLeft: 77
                          }}
                        >
                          {this.state.otuFileErr}
                        </ErrorComponent>
                      </li>
                      <li className="asc-table-li3">
                        <div className="analysis-set-flex analysis-set-flex-align">
                          <Title required={false} txt="树文件" />
                          <div className="asct-li3-input">
                            <Input
                              readOnly
                              // onClick={() => this.setStateFn(true, "treeModal")}
                              value={this.state.otuTreeFile}
                              placeholder="请上传树形文件"
                              className={`asct-li3-in${
                                this.state.otuTreeFileErr ? " fail-border" : ""
                              }`}
                            />
                            <SelectModal
                              visible={this.state.treeModal}
                              cloudFile={this.cloudFile}
                            />
                          </div>
                        </div>
                        <ErrorComponent
                          style={{
                            height: 24,
                            lineHeight: "24px",
                            marginLeft: 64
                          }}
                        >
                          {this.state.otuTreeFileErr}
                        </ErrorComponent>
                      </li>
                      <li className="asc-table-li4">
                        <span className="analysis-set-txt">去除singleton</span>
                        <Radio.Group
                          name="otuSingleton"
                          value={this.state.otuSingleton}
                          onChange={this.radioFn}
                          className="analysis-set-marginleft"
                        >
                          <Radio
                            key="1"
                            value={true}
                            className="analysis-set-radio"
                          >
                            是
                          </Radio>
                          <Radio
                            key="2"
                            value={false}
                            className="analysis-set-radio"
                          >
                            否
                          </Radio>
                        </Radio.Group>
                      </li>
                    </ul>
                  </TabPane>
                </Tabs>
              </div>
            </Panel>
          </Collapse>
        </section>
        {/* footer */}
        <footer className="as-footer analysis-set-flex">
          <div
            onClick={this.runSave}
            className="as-footer-run linear-gradient-btn-hover"
          >
            运行
          </div>
          <div onClick={this.runSave} className="as-footer-save">
            保存
          </div>
        </footer>
      </div>
    );
  }
}

export default AnalysisSet;
