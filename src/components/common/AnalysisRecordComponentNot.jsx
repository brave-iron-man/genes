import React, { Component } from "react";
import { Dropdown, Menu, Select, Tooltip, Modal, Input } from "antd";
import { IconFont } from "./IconFontComponent";
import { renderOptionMethod } from "../../utils/tableMethods";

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

export default class AnalysisRecordComponentNot extends Component {
  state = {
    spin: false,
    modifyNameArr: [],
    copyBool: false
  };

  componentDidMount() {}

  componentWillUnmount() {
    clearTimeout(this.timer);
  }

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
    this.props.reload && this.props.reload();
  };

  renameChange = (value, index) => {
    let { modifyNameArr, copyBool } = this.state;
    const { renameArr } = this.props;
    if (!copyBool) {
      modifyNameArr = JSON.parse(JSON.stringify(renameArr));
    }
    if (typeof modifyNameArr[index] === "object") {
      modifyNameArr[index].value = value.replace(/\s+/, "");
    } else {
      modifyNameArr[index] = value.replace(/\s+/, "");
    }
    this.setState({
      copyBool: true,
      modifyNameArr
    });
  };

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

    this.props.showHideRename({
      renameVisible: false,
      renameArr: modifyNameArr.length ? modifyNameArr : renameArr
    });
    this.setState({
      copyBool: false,
      modifyNameArr: []
    });
  };

  render() {
    const menu = (
      <Menu>
        {this.props.exportArr.map(item => (
          <Menu.Item key={item.value}>
            <a onClick={() => this.props.exportFile(item.type)}>{item.value}</a>
          </Menu.Item>
        ))}
      </Menu>
    );

    const { rename, showHideRename, renameVisible, renameArr } = this.props;
    const { modifyNameArr } = this.state;
    const modifyName =
      (modifyNameArr.length && modifyNameArr) ||
      (renameArr && renameArr.length && renameArr) ||
      [];

    return (
      <div className="analysis-record-component">
        <div style={style.box}>
          <div>
            <span style={style.analysisTitle}>样本列表：</span>
            <Select
              value={this.props.selectValue}
              onChange={value => this.props.groupSelectMethod(value)}
              style={style.analysisSelect}
            >
              {renderOptionMethod(this.props.selectArr)}
            </Select>
          </div>
          <div
            style={{
              ...style.flex,
              ...style.alignCenter
            }}
          >
            <div style={{ display: "flex" }}>
              {rename ? (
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
        </Modal>
      </div>
    );
  }
}
