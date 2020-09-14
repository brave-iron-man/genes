import React, { Component } from "react";
import { Dropdown, Menu, Select } from "antd";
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
    spin: false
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
            <Dropdown overlay={menu} placement="bottomCenter">
              <div style={style.icon} className="picrust-other">
                <IconFont icon="icon-download" />
              </div>
            </Dropdown>
          </div>
        </div>
      </div>
    );
  }
}
