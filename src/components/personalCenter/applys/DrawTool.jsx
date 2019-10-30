import React, { Component } from "react";
import "../../../style/analysisProcess";

export default class DrawTool extends Component {
  render() {
    return (
      <div className="draw-tool">
        <div className="title">
          <span className="title-item1">应用中心</span>
          <span className="title-item2">/</span>
          <span className="title-item3">绘图工具</span>
        </div>
        <div className="content">
          <div className="nodata">
            <img
              alt=""
              src={require("../../../image/draw-tool.png")}
              className="nodata-item1"
            />
            <div className="nodata-item2">暂无记录</div>
          </div>
        </div>
      </div>
    );
  }
}
