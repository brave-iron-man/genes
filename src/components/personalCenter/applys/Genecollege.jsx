import React, { Component } from "react";
import "../../../style/analysisProcess";

export default class GeneCollege extends Component {
  render() {
    return (
      <div className="gene-college">
        <div className="title">
          <span className="title-item1">应用中心</span>
          <span className="title-item2">/</span>
          <span className="title-item3">基因学院</span>
        </div>
        <div className="content">
          <div className="nodata">
            <img
              alt=""
              src={require("../../../image/gene-college.png")}
              className="nodata-item1"
            />
            <div className="nodata-item2">暂无记录</div>
          </div>
        </div>
      </div>
    );
  }
}
