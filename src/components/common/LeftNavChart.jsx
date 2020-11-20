import React, { Component } from "react";
import { Link } from "react-router-dom";
import { Menu } from "antd";
import { history } from "../../App";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import { fontTransform, fontIconSymbolArr } from "../../utils/utils";
import "../../style/leftNav";

class LeftNav extends Component {
  constructor(props) {
    super(props);
    this.state = {
      chartArr: [
        //图表工具总览
        { plot_en_name: "chartOverview", plot_name: "图表总览" }
      ]
    };
  }
  componentDidMount() {
    // 合并图表
    this.setState({
      chartArr: [...this.state.chartArr, ...this.props.data]
    });
  }

  componentDidUpdate() {
    if (
      this.props.data &&
      this.props.data.length &&
      this.state.chartArr.length <= 1
    ) {
      this.setState({
        chartArr: [...this.state.chartArr, ...this.props.data]
      });
    }
  }

  //图表切换
  menuFn = value => {
    history.replace(value.key);
  };

  render() {
    return (
      <div className="left-nav">
        {/* 图表工具总览 */}
        <Menu
          mode="inline"
          theme="dark"
          selectedKeys={[this.props.props.location.pathname]}
          // onClick={this.menuFn}
        >
          {this.state.chartArr.map((val, index) => (
            <Menu.Item
              key={"/chart/" + (!index ? "" : val.plot_en_name)}
              className="nopadding"
            >
              {/* <div className="padding" style={{ display: "flex" }}> */}
              <Link
                to={`/chart/${!index ? "" : val.plot_en_name}`}
                style={{
                  color: "#fff",
                  display: "flex",
                  paddingLeft: "20px"
                }}
              >
                {fontIconSymbolArr.indexOf(val.plot_en_name) === -1 ? (
                  <IconFont
                    icon={fontTransform[val.plot_en_name]}
                    style={{ fontSize: 26, marginRight: 10 }}
                  />
                ) : (
                  <IconFontSymbol
                    icon={fontTransform[val.plot_en_name]}
                    style={{ fontSize: 26, marginTop: 11, marginRight: 10 }}
                  />
                )}

                <span className="chart-txt">{val.plot_name}</span>
              </Link>
              {/* </div> */}
            </Menu.Item>
          ))}
        </Menu>
      </div>
    );
  }
}

export default LeftNav;
