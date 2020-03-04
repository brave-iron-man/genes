import React, { Component } from "react";
import { Select, Popover } from "antd";
import { IconFont } from "./IconFontComponent";
import NewGroup from "./NewGroup";
import "../../style/analysisSetComponent";

export default class AnalysisSetComponent extends Component {
  state = {
    visible: false
  };
  showNewGroup = () => {
    this.setState(state => ({
      groupVisible: state.groupVisible ? false : true
    }));
  };
  render() {
    return (
      <div className="analysis-set-component">
        <div className="as-component-scheme">
          <span className="title">分类方案</span>
          <Select value="dd" onChange={this.props.groupSelect}>
            <Select.Option value="dd">11</Select.Option>
            <Select.Option value="new">
              <div
                className="asc-scheme-icon"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                <span>新建分组方案</span>
                <IconFont icon="icon-add_group" style={{ color: "#1d6af2" }} />
              </div>
            </Select.Option>
            <Select.Option value="download">
              <div
                className="asc-scheme-icon"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                <span>下载分组文件</span>
                <IconFont
                  icon="icon-line_download"
                  style={{ color: "#1d6af2" }}
                />
              </div>
            </Select.Option>
          </Select>
        </div>
        <div className="as-component-group">
          <span className="title">对应分组</span>
          <div>
            <ul className="asc-group-ul">
              <Popover
                content={
                  <ul className="analysis-set-popover">
                    <li className="as-popover-li as-popover-li-active">11</li>
                    <li className="as-popover-li">11</li>
                    <li className="as-popover-li">11</li>
                    <li className="as-popover-li">11</li>
                    <li className="as-popover-li">11</li>
                    <li className="as-popover-li">11</li>
                    <li className="as-popover-li">11</li>
                    <li className="as-popover-li">11</li>
                    <li className="as-popover-li">11</li>
                    <li className="as-popover-li">11</li>
                    <li className="as-popover-li">11</li>
                  </ul>
                }
                placement="bottom"
              >
                <li className="ascg-ul-li">
                  <div className="ascgu-li-txt">G1</div>
                  {/* <div className="ascgu-li-triangle"></div>
                <div className="ascgu-li-check"></div> */}
                </li>
              </Popover>
              <li className="ascg-ul-li">
                <div className="ascgu-li-txt">G2</div>
                {/* <div className="ascgu-li-triangle"></div>
                <div className="ascgu-li-check"></div> */}
              </li>
              <li className="ascg-ul-li ascg-ul-li-active">
                <div className="ascgu-li-txt">G3</div>
                <div className="ascgu-li-triangle"></div>
                <div className="ascgu-li-check"></div>
              </li>
            </ul>
          </div>
        </div>
        <NewGroup
          {...{
            visible: this.props.groupVisible,
            showNewGroup: this.props.showNewGroup
          }}
        />
      </div>
    );
  }
}
