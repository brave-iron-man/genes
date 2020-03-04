import React, { Component } from "react";
import { Select, Input, Modal, Dropdown, Menu } from "antd";
import { IconFont } from "./IconFontComponent";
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
    width: 210,
    marginLeft: 10
  },
  icon: {
    display: "flex",
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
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
  }
};
export default class AnalysisSetComponent extends Component {
  render() {
    const menu = (
      <Menu>
        <Menu.Item>
          <a>下载 png</a>
        </Menu.Item>
        <Menu.Item>
          <a>下载 pdf</a>
        </Menu.Item>
      </Menu>
    );
    return (
      <div>
        <div style={style.box}>
          <div>
            <span style={style.analysisTitle}>分析设置：</span>
            <Select value="dd" style={style.analysisSelect}>
              <Select.Option value="dd">11</Select.Option>
            </Select>
          </div>
          <div style={{ ...style.flex, ...style.alignCenter }}>
            <div onClick={this.props.showRenameAlert}>
              <IconFont
                icon="icon-edit"
                style={{ ...style.icon, marginRight: 20 }}
              />
            </div>
            <Dropdown overlay={menu} placement="bottomCenter">
              <div style={style.icon}>
                <IconFont icon="icon-download" />
              </div>
            </Dropdown>
          </div>
        </div>
        <Modal
          visible={this.props.visible}
          okText="确认"
          cancelText="取消"
          title="修改样品名称"
          onCancel={this.props.showRenameAlert}
        >
          <div>
            <span style={style.sampleTitle}>选择样品ID</span>
            <Select style={style.sampleId}>
              <Select.Option value="dd">dd</Select.Option>
            </Select>
          </div>
          <div style={{ marginTop: 20 }}>
            <span style={style.sampleTitle}>显示名称</span>
            <Input style={style.sampleName} />
          </div>
        </Modal>
      </div>
    );
  }
}
