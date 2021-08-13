import React, { Component } from "react";
import { storageFn } from "../../../utils/utils";
import { Icon, Popover } from "antd";

class AdjustmentContainer extends Component {
  render() {
    return (
      <div
        className={`chart-adjust chart-tab-right${
          this.props.tab === 1 ? " show" : " hide"
        }`}
      >
        {this.props.children}
      </div>
    );
  }
}

class ItemListContainer extends Component {
  render() {
    return (
      <li className={`chart-content${this.props.tips ? " show" : " hide"}`}>
        {this.props.children}
      </li>
    );
  }
}

class AdjustmentListContainer extends Component {
  render() {
    return (
      <div
        className={`chart-adjust chart-tab-right${
          this.props.tab === 1 ? " show" : " hide"
        }`}
      >
        <ul className="tab-right-ul">{this.props.children}</ul>
      </div>
    );
  }
}

class CommonSetList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false
          };
        } else {
          return {
            visible: true,
            tips: "您还未提交绘图，不可点击！"
          };
        }
      } else {
        return {
          visible: false
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true
      };
    }
  }

  diagramFn = value => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;
    return (
      <div>
        <li onClick={() => this.diagramFn("common")} className="tagSet">
          {visible ? (
            <Popover content={<div>{tips}</div>} placement="bottomLeft">
              <div className="tagSet-item1">
                <Icon
                  type="caret-right"
                  className={`tagSet-icon${
                    this.props.commonState ? " icon-active" : ""
                  }`}
                />
                <div className="tagSet-txt">{this.props.name}</div>
              </div>
            </Popover>
          ) : (
            <div className="tagSet-item1">
              <Icon
                type="caret-right"
                className={`tagSet-icon${
                  this.props.commonState ? " icon-active" : ""
                }`}
              />
              <div className="tagSet-txt">{this.props.name}</div>
            </div>
          )}
        </li>
        <li
          className={`chart-content${
            this.props.commonState ? " show" : " hide"
          }`}
        >
          {this.props.children}
        </li>
      </div>
    );
  }
}

export {
  AdjustmentContainer,
  ItemListContainer,
  AdjustmentListContainer,
  CommonSetList
};
