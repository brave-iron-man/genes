import React, { Component } from "react";
import { Link } from "react-router-dom";
import { Menu } from "antd";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import {
  fontTransform,
  fontFatherArr,
  fontFamilyImgArr,
  fontFamilyImgObj,
  fontIconSymbolArr
} from "../../utils/utils";
import "../../style/leftNav";

const { SubMenu } = Menu;

const menuOrder = [
  "热图",
  "降维分析",
  "箱线图",
  "关系图",
  "韦恩图",
  "密度图",
  "富集分析",
  "柱状图",
  "散点图",
  "面积图",
  "饼状图",
  "折线图",
  "树状图",
  "桑基图",
  "词云图",
  "注释类",
  "Circos图",
  "差异分析"
];

class LeftNav extends Component {
  constructor(props) {
    super(props);
    let open = "",
      defaultOpenKeys;
    let keys =
      props.props.location.pathname.split("/")[
        props.props.location.pathname.split("/").length - 1
      ];
    props.data.forEach((item) => {
      if (keys == item.plot_en_name) {
        open = item.tool_type;
      }
    });
    if (open === "undefiend") {
      defaultOpenKeys = ["chartOverview"];
    } else {
      defaultOpenKeys = [open];
    }
    this.state = {
      chartArr: [],
      routerContainer: [],
      openKeysArr: defaultOpenKeys
    };
  }
  componentDidMount() {
    this.setState(
      {
        chartArr: this.props.data
      },
      () => {
        this.getTool();
      }
    );
  }

  componentDidUpdate() {
    if (
      this.props.data &&
      this.props.data.length &&
      this.state.chartArr.length <= 1
    ) {
      this.setState(
        {
          chartArr: this.props.data
        },
        () => {
          this.getTool();
        }
      );
    }
  }

  componentWillReceiveProps(props) {
    let { chartArr } = this.state;
    let path_key =
      props.props.location.pathname.split("/")[
        props.props.location.pathname.split("/").length - 1
      ];
    if (path_key == "chartOverview") {
      this.setState({
        openKeysArr: []
      });
    } else {
      let open = "";
      chartArr.forEach((item) => {
        if (item.plot_en_name == path_key) {
          open = item.tool_type;
        }
      });
      this.setState({
        openKeysArr: [open]
      });
    }
  }

  getTool = () => {
    const chartArr = this.state.chartArr;
    let routerContainer = [];
    menuOrder.forEach((item) => {
      let obj = {};
      obj.key = item;
      obj.name = item;
      obj.icon = "";
      routerContainer.push(obj);
    });
    routerContainer.forEach((item) => {
      item.childRoutes = [];
      chartArr.forEach((data) => {
        let obj = {};
        obj.key = data.plot_en_name;
        obj.name = data.plot_name;
        obj.path = data.plot_en_name;
        obj.icon = fontTransform[data.plot_en_name];
        if (data.tool_type == item.key) {
          item.childRoutes.push(obj);
        }
      });
    });
    routerContainer.unshift({
      key: "chartOverview",
      name: "图表总览",
      icon: "icon-chart"
    });
    routerContainer.forEach((item) => {
      if (item.childRoutes) {
        let arr = [];
        item.childRoutes.forEach((data) => {
          arr.push(data.name);
        });
        item.arr = arr;
        item.arr.sort((a, b) => {
          return a.localeCompare(b);
        });
      }
    });
    routerContainer.forEach((item) => {
      if (item.childRoutes) {
        item.childRoutes.forEach((data) => {
          data.index = item.arr.indexOf(data.name);
        });
      }
    });
    routerContainer.forEach((item) => {
      if (item.childRoutes) {
        item.childRoutes.sort((prev, next) => {
          return prev.index - next.index;
        });
      }
    });
    this.setState({
      routerContainer: routerContainer
    });
  };

  openChange = (arr) => {
    let new_arr = [arr[arr.length - 1]];
    this.setState({
      openKeysArr: new_arr
    });
  };

  render() {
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
          openKeys={this.state.openKeysArr}
          onOpenChange={this.openChange}
        >
          {this.state.routerContainer.map((val) =>
            !val.childRoutes ? (
              <Menu.Item key={val.key}>
                <div style={{ marginLeft: -4 }}>
                  <Link
                    to="/chart/ChartOverview"
                    style={{
                      color: "#fff",
                      display: "flex"
                    }}
                  >
                    <span>
                      <IconFont
                        icon={val.icon}
                        style={{ marginRight: "7px", fontSize: 26 }}
                      />
                    </span>
                    <span className="chart-txt">{val.name}</span>
                  </Link>
                </div>
              </Menu.Item>
            ) : (
              <SubMenu
                key={val.key}
                title={
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      color: "#fff"
                    }}
                  >
                    {fontFamilyImgArr.indexOf(val.key) !== -1 ? (
                      <img
                        src={fontFamilyImgObj[val.key]}
                        style={{ width: 25, marginRight: 10 }}
                      />
                    ) : fontIconSymbolArr.indexOf(val.key) !== -1 ? (
                      <IconFontSymbol
                        icon={fontFatherArr[val.key]}
                        style={{
                          fontSize: 26,
                          marginRight: 10
                        }}
                      />
                    ) : (
                      <IconFont
                        icon={fontFatherArr[val.key]}
                        style={{
                          fontSize: 26,
                          marginRight: 10
                        }}
                      />
                    )}
                    {val.name}
                  </div>
                }
                inlineCollapsed={true}
              >
                {val.childRoutes.map((value) => (
                  <Menu.Item key={value.key} style={{ paddingLeft: "40px" }}>
                    <div className={`sub-menu-item`}>
                      <Link
                        to={`/chart/${value.path}`}
                        style={{
                          color: "#fff",
                          display: "flex",
                          alignItems: "center"
                        }}
                      >
                        <small style={{ fontSize: 12 }}>{value.name}</small>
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

export default LeftNav;
