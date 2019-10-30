import React, { Component } from "react";
import { history } from "../../App";
import { connect } from "react-redux";
import "../../style/chartOverview";

class ChartOverview extends Component {
  // 去图表
  goChart = val => {
    history.push({
      pathname: "/chart/" + val.plot_en_name
    });
  };

  render() {
    return (
      <div className="chart-overview">
        {/* title */}
        <div className="title">图表总览</div>
        {/* 图表列表 */}
        <ul className="list clear">
          {this.props.data &&
            this.props.data.map(val => (
              <li
                className="fl"
                key={val.plot_en_name}
                onClick={() => this.goChart(val)}
              >
                <div className="flex">
                  <div className="left">
                    <div className={`left-item ${val.plot_en_name}`}></div>
                  </div>
                  <div className="right">
                    <div className="right-item1">{val.plot_name}</div>
                    <div className="right-item2">{val.plot_instro}</div>
                  </div>
                </div>
              </li>
            ))}
        </ul>
      </div>
    );
  }
}

const mapStateToProps = state => {
  return {
    data: state.menuData.data || []
  };
};

export default connect(mapStateToProps)(ChartOverview);
