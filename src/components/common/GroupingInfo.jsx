import React, { Component, Fragment } from "react";
import { Icon, Radio, Checkbox, Input, message } from "antd";
import { sort, sampleRe } from "../../utils/utils";
import "../../style/groupingInfo";

export default class GroupingInfo extends Component {
  // 分类index
  count = 1;
  state = {
    tab: 0,
    namespace: true, // 命名规则
    radio: ["radio0radio0"], // 选中当前radio
    typeArr: ["treat1"], // 类型
    groupingArr: [
      // 分组
      {
        header: ["Group1"],
        content: [[]],
        err: [true]
      }
    ],
    sampleArr: [],
    sampleArrAll: [[]]
    // sampleArr: ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8"], // 原始样品
    // sampleArrAll: [["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8"]] // 所有样品
  };
  async componentDidMount() {
    this.dataFn();
  }
  // 数据处理
  dataFn = () => {
    let err = [];
    let header = [];
    let content = [];
    let radio = [];
    let typeArr = [];
    let groupingArr = [];
    let sampleArrAll = [];
    this.props.data.res &&
      this.props.data.res.forEach((item, index) => {
        sampleArrAll.push([...this.props.data.sample_id_list]);
        for (let i in item) {
          err = [];
          header = [];
          content = [];
          for (let j in item[i]) {
            err.push(true);
            header.push(j);
            content.push([...item[i][j]]);
            for (let k = 0; k < sampleArrAll[index].length; k++) {
              if (item[i][j].indexOf(sampleArrAll[index][k]) !== -1) {
                sampleArrAll[index].splice(k, 1);
                --k;
              }
            }
          }
          typeArr.push(i);
          radio.push(`radio${index}radio0`);
          groupingArr.push({
            header: [...header],
            content: [...content],
            err: [...err]
          });
        }
      });

    this.setState(state => ({
      radio:
        this.props.data.res && this.props.data.res.length ? radio : state.radio,
      typeArr:
        this.props.data.res && this.props.data.res.length
          ? typeArr
          : state.typeArr,
      groupingArr:
        this.props.data.res && this.props.data.res.length
          ? groupingArr
          : state.groupingArr,
      sampleArrAll:
        this.props.data.res && this.props.data.res.length ? sampleArrAll : [[]],
      sampleArr:
        this.props.data.res && this.props.data.res.length
          ? [...this.props.data.sample_id_list]
          : []
    }));
  };
  // 分组头部切换
  tabFn = index => {
    this.setState(() => ({
      tab: index
    }));
  };

  // 复制参数
  copyState = () => {
    let tab = this.state.tab;
    let len = this.state.typeArr.length;
    let type = [...this.state.typeArr];
    let sample = [...this.state.sampleArrAll];
    let grouping = [...this.state.groupingArr];
    let radio = [...this.state.radio];
    return {
      tab,
      len,
      type,
      sample,
      grouping,
      radio
    };
  };

  // 判断每组是否为空
  groupingEmpty = () => {
    let { grouping } = this.copyState();
    let empty = false;
    for (let i = 0; i < grouping.length; i++) {
      for (let j = 0; j < grouping[i].content.length; j++) {
        if (!grouping[i].content[j].length) {
          empty = true;
          message.warning("每组内容不能为空！");
          break;
        }
      }
    }
    return empty;
  };
  // 添加分类
  addType = () => {
    if (this.state.typeArr.length > 5 || this.groupingEmpty()) return;
    let { len, type, sample, grouping, radio } = this.copyState();
    ++this.count;
    type.push("treat" + this.count);
    sample.push([...this.state.sampleArr]);
    grouping.push({
      header: ["Group1"],
      content: [[]],
      err: [true]
    });
    radio.push("radio" + len + "radio" + 0);
    this.setState({
      typeArr: type,
      sampleArrAll: sample,
      groupingArr: grouping,
      radio: radio,
      tab: len
    });
  };

  // 删除分类
  deleteType = (e, index) => {
    e.stopPropagation();
    if (this.state.typeArr.length <= 1) return;
    let { tab, radio, type, sample, grouping } = this.copyState();
    radio.splice(index, 1);
    radio.forEach((item, index) => {
      radio[index] = "radio" + index + "radio" + radio[index].split("radio")[2];
    });

    type.splice(index, 1);
    sample.splice(index, 1);
    grouping.splice(index, 1);
    if (tab === type.length) {
      tab = tab - 1;
    }
    this.setState(() => ({
      tab: tab,
      radio: radio,
      typeArr: type,
      sampleArrAll: sample,
      groupingArr: grouping
    }));
  };

  // 添加分组
  addGrouping = () => {
    let { tab, radio, grouping } = this.copyState();
    let radioVal = Number(radio[tab].split("radio")[2]);
    let len = grouping[tab].header.length;
    radio[tab] = "radio" + tab + "radio" + (radioVal + 1);
    grouping[tab].header.unshift("Group" + (len + 1));
    grouping[tab].content.unshift([]);
    grouping[tab].err.unshift(true);
    this.setState({
      radio: radio,
      groupingArr: grouping
    });
  };

  // 删除分组
  deleteGrouping = () => {
    if (this.state.groupingArr[this.state.tab].header.length <= 1) return;
    let { tab, radio, sample, grouping } = this.copyState();
    let radioVal = Number(radio[tab].split("radio")[2]);
    let item = grouping[tab].content[0].splice(0);
    sample[tab].push(...item);
    sort(sample[tab]);
    if (radioVal <= 0) {
      radio[tab] = "radio" + tab + "radio" + 0;
    } else {
      radio[tab] = "radio" + tab + "radio" + (radioVal - 1);
    }
    grouping[tab].header.shift();
    grouping[tab].content.shift();
    grouping[tab].err.shift();
    this.setState({
      radio: radio,
      groupingArr: grouping,
      sampleArrAll: sample
    });
  };

  // 选择radio
  radioChange = e => {
    let { tab, radio } = this.copyState();
    radio[tab] = e.target.value;
    this.setState({
      radio: radio
    });
  };

  // 聚焦分组的输入框切换radio
  inputClick = index => {
    let { tab, radio } = this.copyState();
    radio[tab] = "radio" + tab + "radio" + index;
    this.setState({
      radio: radio
    });
  };

  // 修改分组名
  inputChange = (e, index) => {
    let { tab, grouping } = this.copyState();
    let namespace = [];
    let header = [...grouping[tab].header];
    grouping[tab].header[index] = e.target.value;

    // 判断命名是否符合规则
    if (
      sampleRe.test(e.target.value) &&
      header.indexOf(e.target.value) === -1
    ) {
      grouping[tab].err[index] = true;
    } else {
      grouping[tab].err[index] = false;
    }
    // 所有命名真假值集合
    grouping.forEach((item, index) => {
      namespace.push(...item.err);
    });
    this.setState({
      groupingArr: grouping,
      namespace: namespace.indexOf(false) === -1 ? true : false
    });
  };

  // 删除样品
  delGroupingChild = (index, i) => {
    let { tab, sample, grouping } = this.copyState();
    let item = grouping[tab].content[index].splice(i, 1);
    sample[tab].push(...item);
    sort(sample[tab]);
    this.setState({
      groupingArr: grouping,
      sampleArrAll: sample
    });
  };

  // 选择样品
  selectSample = (bool, index) => {
    let { tab, radio, sample, grouping } = this.copyState();
    let radioVal = Number(radio[tab].split("radio")[2]);
    let item;
    if (bool) {
      item = sample[tab].splice(index, 1);
    } else {
      item = sample[tab].splice(0);
    }
    grouping[tab].content[radioVal].push(...item);
    this.setState({
      sampleArrAll: sample,
      groupingArr: grouping
    });
  };

  // 全选样品
  selectSampleAll = () => {
    let { tab, radio, sample, grouping } = this.copyState();
    let item = sample[tab].splice(0);
    let radioVal = Number(radio[tab].substr(("radio" + tab).length));
    grouping[tab].content[radioVal].push(...item);
    this.setState({
      sampleArrAll: sample,
      groupingArr: grouping
    });
  };

  // 保存
  save = () => {
    if (!this.state.namespace) {
      message.warning("分组池中的组名命名不符合规范！");
    } else {
      let groupingData = [];
      this.state.typeArr.forEach((item, index) => {
        groupingData.push({
          [item]: {}
        });
        this.state.groupingArr[index].header.forEach((val, key) => {
          groupingData[index][item][val] = [
            ...this.state.groupingArr[index].content[key]
          ];
        });
      });
      this.props.cloudFile({
        bool: false,
        name: this.props.name,
        tag: this.props.tag,
        data: groupingData
      });
    }
  };

  render() {
    return (
      <div
        className={`grouping-info-container${
          this.props.visible ? " show" : " hide"
        }`}
        // onClick={() => this.props.groupingFn(false)}
      >
        <div className="grouping-info">
          {/* 头部 */}
          <header className="gi-header">
            <div className="gi-header-item1">分组信息</div>
            <Icon
              type="close"
              className="gi-header-item2"
              onClick={() =>
                this.props.cloudFile({
                  bool: false,
                  name: this.props.name
                })
              }
            />
          </header>
          {/* section */}
          <section className="gi-section">
            {/* nav */}
            <nav className="gis-nav">
              <ul className="gis-nav-ul">
                {this.state.typeArr.map((item, index) => (
                  <li
                    key={"type" + index}
                    onClick={() => this.tabFn(index)}
                    className={`gis-nav-ul-li${
                      this.state.tab === index ? " gisnu-li-active" : ""
                    }`}
                  >
                    <div className="gisnu-li-close">
                      <span
                        className={`gisnu-li-close-txt${
                          this.state.tab === index
                            ? " gisnu-li-close-active"
                            : ""
                        }`}
                      >
                        {item}
                      </span>
                      <Icon
                        type="close"
                        onClick={e => this.deleteType(e, index)}
                        className={`gisnu-li-close-icon${
                          this.state.typeArr.length > 1 &&
                          this.state.tab === index
                            ? " inline-show"
                            : ""
                        }`}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <div
                onClick={this.addType}
                className={`gis-nav-icon${
                  this.state.typeArr.length >= 6 ? " gis-nav-icon-active" : ""
                }`}
              >
                +
              </div>
            </nav>
            {/* 分组池 */}
            <div className="gis-area">
              <div className="gisa-left">
                <div className="gisa-left-title">
                  <div className="gisal-title-item1">分组池</div>
                  <div className="gisal-title-item2">
                    <span
                      onClick={this.addGrouping}
                      className="gisal-title-item2-icon1 gisal-title-item2-active"
                    >
                      +
                    </span>
                    <span
                      onClick={this.deleteGrouping}
                      className={`gisal-title-item2-icon2${
                        this.state.groupingArr[this.state.tab] &&
                        this.state.groupingArr[this.state.tab].header &&
                        this.state.groupingArr[this.state.tab].header.length > 1
                          ? " gisal-title-item2-active"
                          : ""
                      }`}
                    >
                      -
                    </span>
                  </div>
                </div>
                <div className="gisa-left-content">
                  {this.state.groupingArr.map((item, index) => (
                    <div
                      key={index}
                      className={`${this.state.tab === index ? "" : "hide"}`}
                    >
                      <Radio.Group
                        value={this.state.radio[this.state.tab]}
                        onChange={this.radioChange}
                      >
                        {item.header.map((val, key) => (
                          <Fragment key={"grouping" + index + key}>
                            <div className="gisl-content-radio">
                              <Radio
                                value={"radio" + index + "radio" + key}
                                index={key}
                              >
                                {/* <span className="gisl-content-radio-txt">Group1</span> */}
                                <Input
                                  value={val}
                                  onChange={e => this.inputChange(e, key)}
                                  onClick={() => this.inputClick(key)}
                                  className={`gisl-content-radio-in${
                                    item.err[key]
                                      ? this.state.radio[this.state.tab] ===
                                        `radio${index}radio${key}`
                                        ? " gisl-content-radio-active"
                                        : ""
                                      : " fail-border"
                                  }`}
                                />
                              </Radio>
                            </div>
                            <ul className="gisl-content-ul">
                              {item.content[key].map((value, i) => (
                                <li
                                  key={"groupingchild" + i + index}
                                  className="gislc-ul-li"
                                >
                                  <span className="gislc-ul-li-item1">
                                    {value}
                                  </span>
                                  <Icon
                                    type="close"
                                    onClick={() =>
                                      this.delGroupingChild(key, i)
                                    }
                                    className="gislc-ul-li-item2"
                                  />
                                </li>
                              ))}
                            </ul>
                          </Fragment>
                        ))}
                      </Radio.Group>
                    </div>
                  ))}
                </div>
              </div>
              <div className="gisa-right">
                <div className="gisa-right-title">
                  <div className="gisa-right-title-txt">样品池</div>
                  <div
                    onClick={() => this.selectSample(false)}
                    className="gisa-right-title-btn"
                  >
                    全选
                  </div>
                </div>
                <div className="gisa-right-content">
                  {/* <Checkbox className="gisar-content-checkbox">
                    <span className="gisar-content-checkbox-txt">全选</span>
                  </Checkbox> */}
                  {this.state.sampleArrAll.map((item, index) => (
                    <div
                      key={"sampleGrouping" + index}
                      className={`${this.state.tab === index ? "" : "hide"}`}
                    >
                      <ul className="gisar-content-ul">
                        {item.map((val, key) => (
                          <li
                            key={"sample" + index + val}
                            onClick={() => this.selectSample(true, key)}
                            className="gisarc-ul-li"
                          >
                            {val}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
          <footer className="gi-footer">
            <div
              className={`gi-footer-item1${
                !this.state.namespace ? " gi-footer-active" : ""
              }`}
            >
              *&nbsp;只能由字母、数字、下划线，且必须以字母开头
              <br />
              *&nbsp;同一分组下组名不同（长度不超过12个字符）
            </div>
            <div
              onClick={this.save}
              className="gi-footer-item2 linear-gradient-btn-hover"
            >
              保存
            </div>
          </footer>
        </div>
      </div>
    );
  }
}
