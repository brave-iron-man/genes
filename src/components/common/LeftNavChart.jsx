import React, { Component } from "react";
import { Menu } from "antd";
import { history } from "../../App";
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

  componentDidUpdate() {}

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
          onClick={this.menuFn}
        >
          {this.state.chartArr.map((val, index) => (
            <Menu.Item
              key={"/chart/" + (!index ? "" : val.plot_en_name)}
              className="nopadding"
            >
              <div className="padding">
                <div className={`chart-img ${val.plot_en_name}`}></div>
                <span className="chart-txt">{val.plot_name}</span>
              </div>
            </Menu.Item>
          ))}
        </Menu>
      </div>
    );
  }
}

export default LeftNav;
