import React, { PureComponent, Component } from "react";
import {
  Select,
  Input,
  Modal,
  Dropdown,
  Menu,
  Icon,
  message,
  Popover,
  Tooltip
} from "antd";
import PubSub from "pubsub-js";
import { IconFont, IconFontSymbol } from "./IconFontComponent";
import processApi from "../../fetch/processApi";
import { handleFetchPostJson } from "../../request/request";
const style = {
  flex: {
    display: "flex"
  },
  alignCenter: {
    alignItems: "center"
  },
  justifyCenter: {
    justifyContent: "center"
  },
  box: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  justifyEnd: {
    justifyContent: "flex-end"
  },
  analysisTitle: {
    fontSize: 15,
    color: "rgba(0,0,0,0.6)",
    fontFamily: "PingFangSC-Regular, PingFang SC"
  },
  analysisSelect: {
    width: 145,
    marginLeft: 0
  },
  syncIcon: {
    fontSize: 18,
    marginRight: 20,
    cursor: "pointer",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    width: 32,
    height: 32,
    borderRadius: 2,
    background: "#f0f0f0"
  },
  icon: {
    display: "flex",
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    borderRadius: 2,
    background: "#f0f0f0"
  },
  sampleId: {
    width: 262,
    marginLeft: 32
  },
  sampleName: {
    width: 262,
    marginLeft: 48
  },
  sampleTitle: {
    fontSize: 14,
    color: "rgba(0,0,0,0.6)",
    fontWeight: "bold",
    fontFamily: "PingFang-SC-Bold,PingFang-SC"
  },
  error: {
    marginLeft: 103,
    color: "#ff5050"
  }
};

// 截取字符长度
const splitParams = str => {
  if (!str) return;
  let index = str.lastIndexOf("-");
  return str.substr(0, index + 4);
};
export default class AnalysisSetComponent extends Component {
  state = {
    recordArr: ["origin"],
    recordValue: "origin",
    newPlan: true,
    // renameValue: "",
    // selectValue: "",
    spin: false,
    modifyNameArr: [],
    copyBool: false
  };

  componentDidMount() {
    if (!this.props.recordBool) {
      if (this.props.recordValue) {
        this.recordList("record");
      } else {
        this.recordList("origin");
      }
    }
    this.reloadRecordPubSub = PubSub.subscribe("reloadRecord", (type, data) => {
      if (
        this.state.recordValue === "origin"
        // &&
        // data.analysisType === "diversity"
      ) {
        this.recordList();
      }
    });
  }
  componentDidUpdate(prevProps, prevState) {
    let { newPlan, recordValue, recordBool, delGroup } = this.props;
    // if (newPlan !== prevProps.newPlan) {
    //   this.recordList("create");
    // } else
    if (!recordBool && delGroup && prevProps.delGroup !== delGroup) {
      this.recordList("delete");
    } else if (!recordBool && prevProps.recordValue !== recordValue) {
      this.recordList("record");
    }
  }
  componentWillUnmount() {
    clearTimeout(this.timer);
    PubSub.unsubscribe(this.reloadRecordPubSub);
  }
  // 获取分析记录
  recordList = type => {
    handleFetchPostJson(processApi.record_list, {
      project_id: this.props.project_id,
      long_chapter: this.props.long_chapter
    }).then(res => {
      let params = {};
      if (res.data.code === 2000) {
        if (type !== "origin") {
          params = {
            recordValue: type === "delete" ? "origin" : this.props.recordValue
          };
        }
        this.setState({
          ...params,
          recordArr: ["origin", ...res.data.record]
          // newPlan: this.props.newPlan
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 删除分析记录接口
  delRecord = value => {
    handleFetchPostJson(processApi.del_record, {
      project_id: this.props.project_id,
      record: value,
      chapter: this.props.chapter,
      long_chapter: this.props.long_chapter
    }).then(res => {
      if (res && res.data.code === 2000) {
        this.props.recordSelect("origin", "delete");
        message.success(res.data.message);
        // if (this.props.analysisType === "diversity") {
        PubSub.publish("delRecordAnalysis", {
          analysisType: this.props.analysisType
        });
        PubSub.publish("delRecordTask", {
          route: location.pathname,
          operateType: "recordDelete",
          analysisType: this.props.analysisType
        });
        // }
      } else {
        message.error(res.data.message);
      }
    });
  };
  // 分析记录
  recordSelect = value => {
    this.setState({
      recordValue: value
    });
    this.props.recordSelect(value);
  };

  // 删除当前分析记录
  delete = value => {
    let arr = [...this.state.recordArr];
    arr = arr.filter((val, index) => val !== value);
    this.delRecord(value);
    this.setState({
      recordArr: arr,
      recordValue: arr[0]
    });
  };

  // 旋转时间
  spinTimeFn = () => {
    const { spinTime } = this.props;
    clearTimeout(this.timer);
    this.setState({
      spin: true
    });
    this.timer = setTimeout(
      () => {
        this.setState({
          spin: false
        });
        clearTimeout(this.timer);
      },
      spinTime ? spinTime : 3000
    );
  };
  // 重载
  reload = () => {
    let { spin } = this.state;
    if (spin) return;
    this.spinTimeFn();
    if (!this.props.recordswitch) {
      this.recordList();
    }
    this.props.reload && this.props.reload();
  };

  // 样品选择
  // renameSelect = value => {
  //   this.setState({
  //     selectValue: value,
  //     renameValue: value
  //   });
  // };
  // 样品重命名
  renameChange = (value, index) => {
    let { modifyNameArr, copyBool } = this.state;
    const { renameArr } = this.props;
    if (!copyBool) {
      modifyNameArr = JSON.parse(JSON.stringify(renameArr));
    }
    // if (value.length <= 10) {
    if (typeof modifyNameArr[index] === "object") {
      modifyNameArr[index].value = value.replace(/\s+/, "");
    } else {
      modifyNameArr[index] = value.replace(/\s+/, "");
    }
    this.setState({
      copyBool: true,
      modifyNameArr
    });
    // }

    // let value = e.target.value;
    // if (value.length <= 16) {
    //   this.setState({
    //     renameValue: value.replace(/\s+/g, "")
    //   });
    // }
  };

  // 样品确定
  renameOk = () => {
    const { renameArr } = this.props;
    const { modifyNameArr } = this.state;
    let index = modifyNameArr.findIndex((item, index) => {
      return typeof item === "object" ? !item.value : !item;
    });
    if (!renameArr && !renameArr.length && !modifyNameArr.length) {
      message.error("样品不存在！");
      return;
    } else if (index !== -1) {
      message.error("样品名称不能为空！");
      return;
    }
    // let arr = [...this.props.renameArr];
    // let { selectValue, renameValue } = this.state;
    // if (!selectValue) {
    //   message.warn("请先选择样品名称！");
    //   return;
    // } else if (!renameValue) {
    //   message.warn("请输入修改后名称！");
    //   return;
    // } else if (arr.findIndex((item, index) => item === renameValue) !== -1) {
    //   message.warn("该名称已经存在！");
    //   return;
    // }
    // let index = arr.findIndex((val, i) => val === selectValue);
    // arr[index] = renameValue;
    // this.props.showHideRename({
    //   renameVisible: false,
    //   renameArr: arr,
    //   renameValue: ""
    // });
    if (this.props.isNewRename) {
      this.props.showHideRename(
        {
          renameVisible: false,
          renameArr: modifyNameArr.length ? modifyNameArr : renameArr
          // renameValue: ""
        },
        this.props.lineType
      );
    } else {
      this.props.showHideRename({
        renameVisible: false,
        renameArr: modifyNameArr.length ? modifyNameArr : renameArr
        // renameValue: ""
      });
    }

    this.setState({
      // renameValue: "",
      // selectValue: "",
      copyBool: false,
      modifyNameArr: []
    });
  };
  render() {
    const menu = (
      <Menu>
        {this.props.exportArr.map((item, index) => (
          <Menu.Item key={item.value}>
            <a onClick={() => this.props.exportFile(item.type)}>{item.value}</a>
          </Menu.Item>
        ))}
      </Menu>
    );
    const {
      rename,
      showHideRename,
      renameVisible,
      renameArr,
      qzv,
      refresh,
      recordBool
    } = this.props;
    const {
      recordArr,
      recordValue,
      // renameValue,
      spin,
      modifyNameArr
    } = this.state;
    const modifyName =
      (modifyNameArr.length && modifyNameArr) ||
      (renameArr && renameArr.length && renameArr) ||
      [];

    return (
      <div className="analysis-record-component">
        <div
          style={recordBool ? { ...style.box, ...style.justifyEnd } : style.box}
        >
          <div className={`${recordBool ? "hide" : ""}`}>
            <span style={style.analysisTitle}>分析记录：</span>
            <Select
              value={recordValue}
              style={style.analysisSelect}
              onChange={this.recordSelect}
              dropdownMatchSelectWidth={false}
            >
              {recordArr.map((value, index) => (
                <Select.Option value={value} key={value}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center"
                    }}
                  >
                    <span>
                      {value === "origin" ? value : splitParams(value)}
                    </span>
                    {!this.props.isDelete ? (
                      <Icon
                        type="delete"
                        onClick={e => {
                          e.stopPropagation();
                          this.delete(value);
                        }}
                        className="ar-component-delete"
                        style={{
                          display: value === "origin" ? "none" : "inline",
                          color: "#53A9FF",
                          marginLeft: 20
                        }}
                      />
                    ) : null}
                  </div>
                </Select.Option>
              ))}
            </Select>
          </div>
          <div style={{ ...style.flex, ...style.alignCenter }}>
            <div
              style={
                this.props.isFpkmDensity
                  ? { display: "flex", visibility: "initial" }
                  : { display: "flex" }
              }
            >
              <Tooltip placement="top" title="重新加载">
                <Icon
                  type="sync"
                  spin={spin}
                  onClick={this.reload}
                  style={
                    refresh
                      ? style.syncIcon
                      : { ...style.syncIcon, display: "none" }
                  }
                />
              </Tooltip>
              {qzv ? (
                <Popover
                  content={
                    <div style={{ width: "200px" }}>
                      <a onClick={() => this.props.qzvClick()}>
                        点击下载qzv文件
                      </a>
                      ，将文件拖入
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href=" https://view.qiime2.cn/"
                      >
                        https://view.qiime2.cn/
                      </a>
                      ,可实现可视化
                    </div>
                  }
                  placement="bottom"
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      width: 32,
                      height: 32,
                      marginRight: 20,
                      background: "#f0f0f0",
                      borderRadius: 2
                    }}
                  >
                    <IconFont
                      icon="icon-qzv"
                      style={{
                        fontSize: 18,
                        color: "#53A9FF"
                        // fontSize: "32px",
                        // cursor: "pointer",
                        // marginRight: 20
                      }}
                    />
                  </div>
                </Popover>
              ) : null}

              {this.props.isNewRename ? (
                <div style={{ display: "flex" }}>
                  <Tooltip placement="top" title="修改X轴名称">
                    <div
                      onClick={() =>
                        showHideRename &&
                        showHideRename(
                          {
                            renameVisible: true
                          },
                          "xline"
                        )
                      }
                      style={{ marginRight: 20 }}
                    >
                      <IconFont icon="icon-edit" style={{ ...style.icon }} />
                    </div>
                  </Tooltip>

                  <Tooltip placement="top" title="修改Y轴名称">
                    <div
                      onClick={() =>
                        showHideRename &&
                        showHideRename(
                          {
                            renameVisible: true
                          },
                          "yline"
                        )
                      }
                      style={{ marginRight: 20 }}
                    >
                      <IconFont icon="icon-edit" style={{ ...style.icon }} />
                    </div>
                  </Tooltip>
                </div>
              ) : rename ? (
                <Tooltip placement="top" title="修改名称">
                  <div
                    onClick={() =>
                      showHideRename &&
                      showHideRename({
                        renameVisible: true
                      })
                    }
                    style={{ marginRight: 20 }}
                  >
                    <IconFont icon="icon-edit" style={{ ...style.icon }} />
                  </div>
                </Tooltip>
              ) : null}
            </div>

            <Dropdown overlay={menu} placement="bottomCenter">
              <div style={style.icon} className="picrust-other">
                <IconFont icon="icon-download" />
              </div>
            </Dropdown>
          </div>
        </div>
        <Modal
          visible={renameVisible}
          okText="确认"
          cancelText="取消"
          title="修改样品名称"
          onOk={this.renameOk}
          forceRender={true}
          destroyOnClose={true}
          onCancel={() => {
            showHideRename({
              renameVisible: false
            });
            this.setState({
              copyBool: false,
              modifyNameArr: []
            });
          }}
          className="analysis-record-modal-container"
        >
          <div>
            {/* <span style={style.sampleTitle}>选择样品ID</span>
            <Select
              style={style.sampleId}
              onChange={this.renameSelect}
              placeholder="请选择"
            >
              {renameArr &&
                !!renameArr.length &&
                renameArr.map((val, index) => (
                  <Select.Option value={val} key={val}>
                    {val}
                  </Select.Option>
                ))}
            </Select> */}
            <div style={{ display: "flex" }}>
              <div style={{ marginRight: 40 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontFamily: "PingFang",
                    fontWeight: "bold",
                    color: "rgba(0, 0, 0, 0.6)"
                  }}
                >
                  样品ID
                </div>
                {renameArr &&
                  !!renameArr.length &&
                  renameArr.map((item, index) => (
                    <Input
                      value={typeof item === "object" ? item.value : item}
                      key={index}
                      disabled={true}
                      style={{ display: "block", width: 262, marginTop: 20 }}
                    />
                  ))}
              </div>
              <div>
                <div
                  style={{
                    fontSize: 14,
                    fontFamily: "PingFang",
                    fontWeight: "bold",
                    color: "rgba(0, 0, 0, 0.6)"
                  }}
                >
                  显示修改名称
                </div>
                {!!modifyName.length &&
                  modifyName.map((item, index) => (
                    <Input
                      className={`${item ? "" : "ar-modal-container-input"}`}
                      value={typeof item === "object" ? item.value : item}
                      key={index}
                      disabled={
                        typeof item === "object" ? item.disabled : false
                      }
                      placeholder={
                        item && item.placeholder
                          ? item.placeholder
                          : "请输入样品名称"
                      }
                      style={{ display: "block", width: 262, marginTop: 20 }}
                      onChange={e => this.renameChange(e.target.value, index)}
                    />
                  ))}
              </div>
            </div>
          </div>
          {/* <div style={{ marginTop: 20 }}>
            <span style={style.sampleTitle}>显示名称</span>
            <Input
              value={renameValue}
              style={style.sampleName}
              onChange={this.renameChange}
              placeholder="样品名称(1~16个字符)"
            />
          </div> */}
        </Modal>
      </div>
    );
  }
}
