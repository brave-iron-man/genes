import React, { Component } from "react";
import { Menu, Icon } from "antd";
import { history } from "../../App";
import "../../style/menuComponent";
import { IconFontSymbol } from "./IconFontComponent";
const { SubMenu } = Menu;

// 监听任务组件
class ListeningTaskMenu extends Component {
  render() {
    const { arr, status, route } = this.props;
    return (
      <div className="listening-task-component-style">
        <Menu mode="inline" className="lt-component-style-menu">
          {arr.map((item, index) => (
            <SubMenu
              key={item.name}
              title={item.name}
              className="ltc-style-menu-first"
            >
              {item.children.map((child, i) => (
                <SubMenu
                  key={child.name}
                  title={child.name}
                  className="ltcs-menu-first-second"
                >
                  {child.children.map((val, j) => (
                    <Menu.Item
                      key={val.name}
                      className="ltcsm-first-second-submenu"
                    >
                      <div className="ltcsmf-second-submenu-record">
                        <span
                          className="ltcsmfs-submenu-record-txt"
                          onClick={() => this.route(val, status)}
                        >
                          {val.name}
                        </span>
                        <Icon
                          type="delete"
                          className={`ltcsmfs-submenu-record-icon ${
                            status !== "running" ? "" : " hide"
                          }`}
                        />
                      </div>
                      <div
                        className={`ltcsmf-second-submenu-error ${
                          status === "failed" && val.error_reason ? "" : " hide"
                        }`}
                      >
                        <IconFontSymbol
                          icon="icon-warning"
                          style={{ fontSize: 10 }}
                        />
                        <span className="ltcsmfs-submenu-error-txt">
                          {val.error_reason}
                        </span>
                      </div>
                    </Menu.Item>
                  ))}
                </SubMenu>
              ))}
            </SubMenu>
          ))}
        </Menu>
      </div>
    );
  }
}

export { ListeningTaskMenu };
