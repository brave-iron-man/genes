import React, { Component } from "react";
class ChartTitleComponent extends Component {
  tabFn = value => {
    this.props.tabFn(value);
  };
  render() {
    return (
      <div>
        <div className="chart-title chart-title-modify">
          <div
            onClick={() => {
              this.tabFn(0);
            }}
            className={`chart-title-item1${!this.props.tab ? " active" : ""}`}
          >
            图表数据
          </div>
          <div
            onClick={() => {
              this.tabFn(1);
            }}
            className={`chart-title-item2${
              this.props.tab === 1 ? " active" : ""
            }`}
          >
            图表调整
          </div>
        </div>
        <div className="chart-title">
          <div></div>
          <div></div>
        </div>
      </div>
    );
  }
}
export default ChartTitleComponent;
