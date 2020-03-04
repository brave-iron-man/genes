import React, { Component } from "react";
import { Modal, Input, Select, Icon, Popover } from "antd";
import { IconFont } from "./IconFontComponent";
import "../../style/newGroup";
const style = {
  input: {
    width: 180,
    height: 36
  },
  error: {
    height: 20,
    lineHeigh: "20px",
    color: "#ff5050"
  },
  btnBox: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },
  cancel: {
    fontSize: 12,
    width: 65,
    height: 28,
    color: "#5A5E66",
    cursor: "pointer",
    borderRadius: 2,
    border: "1px solid #DCDFE6"
  },
  sure: {
    marginLeft: 20,
    color: "#fff",
    border: "none",
    background:
      "linear-gradient(270deg, rgba(0,92,255,1) 0%,rgba(20, 191, 255, 1) 100%)"
  }
};
export default class NewGroup extends Component {
  render() {
    return (
      <Modal
        visible={this.props.visible}
        okText="确认"
        cancelText="取消"
        title="新建分组"
        onCancel={this.props.showNewGroup}
        className="new-group"
      >
        <div className="new-group-title">
          <div className="ng-title-left">
            <span className="ngt-left-span">分组方案名称</span>
            <Input value="Treat1" className="gnt-left-input" />
          </div>
          <div className="ng-title-right">
            <span className="ngt-right-span">基于分组调整</span>
            <Select value="自定义" className="ngt-right-select">
              <Select.Option value="自定义">自定义</Select.Option>
              <Select.Option value="S1">S1</Select.Option>
            </Select>
          </div>
        </div>
        <div className="new-group-pool">
          <div className="ng-pool-left">
            <div className="ngp-left-title">
              <span className="ngpl-title-txt">分组池</span>
              <IconFont
                icon="icon-add_group"
                style={{ cursor: "pointer", color: "#53A9FF", marginRight: 10 }}
              />
              <IconFont
                icon="icon-cut"
                style={{ cursor: "pointer", color: "#979797" }}
              />
            </div>
            <div className="ngp-left-content">
              <div className="ngpl-content-name">
                <ul className="ngplc-name-ul">
                  <li className="ngplcn-ul-li ngplcn-ul-li-active">
                    <span className="ngplcnu-li-txt">group1</span>
                    <Popover
                      placement="right"
                      content={
                        <div>
                          <Input style={style.input} />
                          <div style={style.error}></div>
                          <div style={style.btnBox}>
                            <div style={{ ...style.btnBox, ...style.cancel }}>
                              取消
                            </div>
                            <div
                              style={{
                                ...style.btnBox,
                                ...style.cancel,
                                ...style.sure
                              }}
                            >
                              保存
                            </div>
                          </div>
                        </div>
                      }
                      overlayStyle={{ marginLeft: 20 }}
                    >
                      <Icon type="edit" className="ngplcnu-li-icon" />
                    </Popover>
                  </li>
                  <li className="ngplcn-ul-li">
                    <span className="ngplcnu-li-txt">group1</span>
                    <Icon type="edit" className="ngplcnu-li-icon" />
                  </li>
                </ul>
              </div>
              <div className="ngpl-content-detail">
                <ul className="ngplc-detail-ul">
                  <li className="ngplcd-ul-li">
                    <span className="ngpcdu-li-txt">111</span>
                    <Icon type="close-circle" className="ngplcdu-li-icon" />
                  </li>
                  <li className="ngplcd-ul-li">
                    <span className="ngpcdu-li-txt">111</span>
                    <Icon type="close-circle" className="ngplcdu-li-icon" />
                  </li>
                  <li className="ngplcd-ul-li">
                    <span className="ngpcdu-li-txt">111</span>
                    <Icon type="close-circle" className="ngplcdu-li-icon" />
                  </li>
                  <li className="ngplcd-ul-li">
                    <span className="ngpcdu-li-txt">111</span>
                    <Icon type="close-circle" className="ngplcdu-li-icon" />
                  </li>
                  <li className="ngplcd-ul-li">
                    <span className="ngpcdu-li-txt">111</span>
                    <Icon type="close-circle" className="ngplcdu-li-icon" />
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="ng-pool-right">
            <div className="ngp-right-title">
              <span className="ngpr-title-txt">样品池</span>
              <span className="ngpr-title-check">全选</span>
              <IconFont icon="icon-select1" style={{ cursor: "pointer" }} />
            </div>
            <div className="ngp-right-content">
              <ul className="ngpr-content-ul">
                <li className="ngprc-ul-li">CO1</li>
                <li className="ngprc-ul-li">CO1</li>
                <li className="ngprc-ul-li">CO1</li>
                <li className="ngprc-ul-li">CO1</li>
              </ul>
            </div>
          </div>
        </div>
      </Modal>
    );
  }
}
