import React, { Component } from "react";
import { Link } from "react-router-dom";
import { Menu } from "antd";
import { IconFont, IconFontSymbol } from "./IconFontComponent";
import "../../style/leftNav";

const { SubMenu } = Menu;
const icon = {
  overviewInfo: {
    icon: "icon-home",
    style: {
      fontSize: 14,
      marginRight: 10,
      marginLeft: -3
    }
  },
  personWrap: {
    icon: "icon-personal_centrality1",
    style: {
      fontSize: 14,
      marginRight: 10
    }
  },
  itemWrap: {
    icon: "icon-project",
    style: {
      fontSize: 14,
      marginRight: 10
    }
  },
  applyWrap: {
    icon: "icon-application",
    style: {
      fontSize: 14,
      marginRight: 10
    }
  },
  mailWrap: {
    icon: "icon-information",
    style: {
      fontSize: 14,
      marginRight: 10
    }
  },
  center: {
    icon: "icon-documentation",
    style: {
      fontSize: 16,
      marginRight: 8
    }
  },
  source: {
    icon: "icon-sucai",
    style: {
      fontSize: 16,
      marginRight: 8
    }
  },
  yunbei: {
    icon: "icon-yunbei_center",
    style: {
      fontSize: 16,
      marginRight: 8
    }
  }
};
export default class LeftNav extends Component {
  constructor(props) {
    super(props);
    this.state = {
      backendRoutes: props.backendRoutes,
      defaultOpenKeys:
        props.openKeysArr && props.openKeysArr.length ? props.openKeysArr : [],
      openKeys: props.navType,
      openMenus: "menuChange" + props.navType
    };
  }

  componentWillUnmount() {
    sessionStorage.removeItem(this.state.openKeys);
    sessionStorage.removeItem(this.state.openMenus);
  }

  //左侧跳转
  menuFn = obj => {
    let path = "";
    if (obj.keyPath[1]) {
      path = `/${obj.keyPath[1]}/${obj.keyPath[0]}`;
    } else {
      path = `/${obj.keyPath[0]}`;
    }
    sessionStorage.setItem(this.state.openKeys, JSON.stringify([obj.key]));
  };

  openChange = arr => {
    this.setState({
      defaultOpenKeys: arr
    });
    sessionStorage.setItem(this.state.openMenus, JSON.stringify(arr));
  };

  render() {
    const { defaultOpenKeys } = this.state;
    const { defaultOpenKeysBool } = this.props;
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
            defaultOpenKeysBool
              ? defaultOpenKeys
              : sessionStorage.getItem(this.state.openMenus)
              ? JSON.parse(sessionStorage.getItem(this.state.openMenus))
              : []
          }
          onClick={this.menuFn}
          onOpenChange={this.openChange}
        >
          {this.props.backendRoutes.map(val =>
            !val.childRoutes ? (
              <Menu.Item key={val.key}>
                <div style={{ marginLeft: -4 }}>
                  <Link
                    to={`/${this.props.navType}${val.path}`}
                    style={{ color: "#fff", display: "block" }}
                  >
                    {this.props.navType === "backend" && (
                      <IconFont
                        icon={icon[val.key].icon}
                        style={icon[val.key].style}
                      />
                    )}
                    <span>
                      {this.props.navType !== "backend" &&
                        (val.icon_symbol ? (
                          <IconFontSymbol
                            icon={val.icon_symbol}
                            style={{ marginRight: "7px", fontSize: "15px" }}
                          />
                        ) : (
                          <IconFont
                            icon={val.icon}
                            style={{ marginRight: "7px" }}
                          />
                        ))}
                      {val.name}
                    </span>
                    {val.icon2 && (
                      <IconFontSymbol
                        icon={val.icon2}
                        style={{
                          marginLeft: "7px",
                          position: "absolute",
                          top: "6px",
                          fontSize: "40px"
                        }}
                      />
                    )}
                  </Link>
                </div>
              </Menu.Item>
            ) : (
              <SubMenu
                key={val.key}
                title={
                  <span>
                    {this.props.navType === "backend" &&
                      (icon[val.key].icon == "icon-yunbei_center" ? (
                        <IconFontSymbol
                          icon={icon[val.key].icon}
                          style={icon[val.key].style}
                        />
                      ) : (
                        <IconFont
                          icon={icon[val.key].icon}
                          style={icon[val.key].style}
                        />
                      ))}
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
                      <Link
                        to={`/${this.props.navType}${val.path}${value.path}`}
                        style={{ color: "#fff", display: "block" }}
                      >
                        <span className="menu-span">{value.name}</span>
                      </Link>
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
