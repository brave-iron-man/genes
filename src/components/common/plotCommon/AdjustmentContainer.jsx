import React, { Component } from "react";
import { storageFn } from "../../../utils/utils";
import { Icon, Popover, Collapse } from "antd";

const { Panel } = Collapse;

class AdjustmentContainer extends Component {
  render() {
    const { tab, children } = this.props;
    return (
      <div
        className={`chart-adjust chart-tab-right${
          tab === 1 ? " show" : " hide"
        }`}
      >
        {children}
      </div>
    );
  }
}

class ItemListContainer extends Component {
  render() {
    const { tips, children } = this.props;
    return (
      <li className={`chart-content${tips ? " show" : " hide"}`}>{children}</li>
    );
  }
}

class AdjustmentListContainer extends Component {
  render() {
    const { children, tab } = this.props;
    return (
      <div
        className={`chart-adjust chart-tab-right${
          tab === 1 ? " show" : " hide"
        }`}
      >
        <ul className="tab-right-ul">{children}</ul>
      </div>
    );
  }
}

class CommonSetList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;
    const { commonState, name, children, common_name } = this.props;
    return (
      <div>
        <li
          onClick={() => this.diagramFn(common_name)}
          className="tagSet"
        >
          {visible ? (
            <Popover
              content={<div>{tips}</div>}
              placement="bottomLeft"
            >
              <div className="tagSet-item1">
                <Icon
                  type="caret-right"
                  className={`tagSet-icon${commonState ? " icon-active" : ""}`}
                />
                <div className="tagSet-txt">{name}</div>
              </div>
            </Popover>
          ) : (
            <div className="tagSet-item1">
              <Icon
                type="caret-right"
                className={`tagSet-icon${commonState ? " icon-active" : ""}`}
              />
              <div className="tagSet-txt">{name}</div>
            </div>
          )}
        </li>
        <li className={`chart-content${commonState ? " show" : " hide"}`}>
          {children}
        </li>
      </div>
    );
  }
}

class CollapseContainer extends Component {
  render() {
    const { children, activeKey } = this.props;
    return (
      <Collapse
        bordered={false}
        activeKey={activeKey}
        expandIcon={({ isActive }) => (
          <Icon
            type="caret-right"
            rotate={isActive ? 90 : 0}
          />
        )}
        onChange={(key) => this.props.collapseChange(key)}
        className="collapse-chart-container"
      >
        {children}
      </Collapse>
    );
  }
}

class PanelList extends Component {
  render() {
    return <div className="chart-content show">{this.props.children}</div>;
  }
}

class PanelPopover extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }
  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }
  render() {
    const { name } = this.props;
    const { tips, visible } = this.state;
    return (
      <div>
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div>{name}</div>
          </Popover>
        ) : (
          <div>{name}</div>
        )}
      </div>
    );
  }
}

const PanelContainer = (name, key, panelState, chartOpen, component) => {
  return (
    <Panel
      header={
        <PanelPopover
          name={name}
          chartOpen={chartOpen}
        />
      }
      key={key}
      disabled={panelState}
    >
      {component}
    </Panel>
  );
};

export {
  AdjustmentContainer,
  ItemListContainer,
  AdjustmentListContainer,
  CommonSetList,
  CollapseContainer,
  PanelList,
  PanelPopover,
  PanelContainer,
};
