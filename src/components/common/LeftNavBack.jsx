import React, { Component } from "react";
import { Menu } from "antd";
import { storageFn, storageDel } from "../../utils/utils";
import { history } from "../../App";
import { IconFont } from "./IconFontComponent";
import "../../style/leftNav";

const { SubMenu } = Menu;

export default class LeftNav extends Component {
  constructor(props) {
    super(props);
    this.state = {
      backendRoutes: props.backendRoutes,
      defaultOpenKeys: [],
      openKeys: props.navType,
      openMenus: "menuChange" + props.navType
    };
  }

  componentDidMount() {}

  componentWillUnmount() {
    storageDel(this.state.openKeys);
    storageDel(this.state.openMenus);
  }

  //左侧跳转
  menuFn = obj => {
    let path = "";
    // if (this.props.navType === "analysis") {
    //   path = `/${obj.keyPath[0]}`;
    // } else {
    if (obj.keyPath[1]) {
      path = `/${obj.keyPath[1]}/${obj.keyPath[0]}`;
    } else {
      path = `/${obj.keyPath[0]}`;
    }
    // }

    storageFn(this.state.openKeys, JSON.stringify([obj.key]));
    if (this.props.navType === "backend") {
      history.replace("/backend" + path);
    } else if (this.props.navType === "analysis") {
      history.replace("/analysis" + path);
    } else {
      history.replace("/analysisProcess" + path);
    }
  };

  openChange = arr => {
    this.setState({
      defaultOpenKeys: arr
    });
    storageFn(this.state.openMenus, JSON.stringify(arr));
  };

  render() {
    const { backendRoutes } = this.state;
    return (
      <div className="left-nav">
        <Menu
          mode="inline"
          theme="dark"
          selectedKeys={[
            this.props.props.location.pathname.split("/")[
              this.props.props.location.pathname.split("/").length - 1
            ]
          ]}
          defaultOpenKeys={
            storageFn(this.state.openMenus)
              ? JSON.parse(storageFn(this.state.openMenus))
              : []
          }
          onClick={this.menuFn}
          onOpenChange={this.openChange}
        >
          {backendRoutes.map(val =>
            !val.childRoutes ? (
              <Menu.Item key={val.key}>
                <div className="">
                  {this.props.navType === "backend" && (
                    <div className={`left-img ${val.key}`}></div>
                  )}
                  <span>
                    {this.props.navType !== "backend" && (
                      <IconFont
                        icon={val.icon}
                        style={{ marginRight: "7px" }}
                      />
                    )}
                    {val.name}
                  </span>
                </div>
              </Menu.Item>
            ) : (
              <SubMenu
                key={val.key}
                title={
                  <span>
                    {this.props.navType === "backend" && (
                      <div className={`left-img ${val.key}`}></div>
                    )}
                    <span>
                      {this.props.navType !== "backend" && (
                        <IconFont
                          icon={val.icon}
                          style={{ marginRight: "7px" }}
                        />
                      )}
                      {val.name}
                    </span>
                  </span>
                }
                inlineCollapsed={true}
              >
                {val.childRoutes.map((value, i) => (
                  <Menu.Item key={value.key}>
                    <div className={`sub-menu-item`}>
                      <span className="menu-span">{value.name}</span>
                    </div>
                  </Menu.Item>
                ))}
              </SubMenu>
            )
          )}
        </Menu>
      </div>
    );
  }
}
