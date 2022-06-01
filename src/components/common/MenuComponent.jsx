import React, { Component } from "react";
import { Menu, Icon } from "antd";
import { VideoNodataComponent } from "../common/VideosComponent";
import { IconFontSymbol } from "./IconFontComponent";
import $ from "jquery";
import "../../style/menuComponent";
const { SubMenu } = Menu;
const img = require("../../image/listeningtask-nodata.png");
// 监听任务组件
class ListeningTaskMenu extends Component {
  componentDidMount() {
    // 显示隐藏错误信息
    $(".listening-task-component-style")
      .on("mouseenter", ".ltcsm-first-second-submenu-wrap", function () {
        $(this)
          .children(".ltcsmf-second-submenu-error")
          .stop(true, false)
          .slideDown(150);
      })
      .on("mouseleave", ".ltcsm-first-second-submenu-wrap", function () {
        $(this)
          .children(".ltcsmf-second-submenu-error")
          .stop(true, false)
          .slideUp(150);
      });
  }
  render() {
    const { arr, status, route, deleteFn, isBsa } = this.props;
    return (
      <div className="listening-task-component-style">
        <Menu
          mode="inline"
          className={`lt-component-style-menu ${arr.length ? "" : " hide"}`}
        >
          {arr.map((item, index) => (
            <SubMenu
              key={item.chapter}
              title={item.name}
              className="ltc-style-menu-first"
            >
              {item.children.map((child, i) => (
                <SubMenu
                  key={isBsa ? child.name_key : child.name}
                  title={child.name}
                  className="ltcs-menu-first-second"
                >
                  {child.children.map((val, j) => (
                    <Menu.Item
                      key={val.name}
                      className="ltcsm-first-second-submenu"
                    >
                      <div className="ltcsm-first-second-submenu-wrap">
                        <div
                          className={`ltcsmf-second-submenu-record ${
                            status === "failed"
                              ? " ltcsmf-second-submenu-record--failed"
                              : ""
                          }`}
                        >
                          <span
                            className="ltcsmfs-submenu-record-txt"
                            onClick={() => route(val, status)}
                          >
                            {val.name}
                          </span>
                          <Icon
                            type="delete"
                            className={`ltcsmfs-submenu-record-icon ${
                              status !== "running" ? "" : " hide"
                            }`}
                            onClick={() => deleteFn(val, status)}
                          />
                        </div>
                        <div
                          className={`ltcsmf-second-submenu-error ${
                            status === "failed" && val.error_reason
                              ? " "
                              : " hide"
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
                      </div>
                    </Menu.Item>
                  ))}
                </SubMenu>
              ))}
            </SubMenu>
          ))}
        </Menu>
        <div
          className={`lt-component-style-nodata ${arr.length ? " hide" : ""}`}
        >
          <VideoNodataComponent img={img} txt="暂无分析记录哦" />
        </div>
      </div>
    );
  }
}

export { ListeningTaskMenu };
