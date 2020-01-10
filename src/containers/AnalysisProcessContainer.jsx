import React, { Component } from "react";
import BackendNav from "../components/common/BackendNav";
import LeftNavBack from "../components/common/LeftNavBack";
import AnalysisProcessRouter from "../routers/AnalysisProcessRouter";
import { AnalysisProcessRoutes } from "../utils/routes-config.js";
import "../style/colpick.less";
import "jquery-colpick";
import "../style/analysisCommon";
import "../style/introduceCommon";
import "../style/projectOverview";

class AnalysisProcessContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    return (
      <div className="backend-container analysisProcess-container">
        {/* 头部导航栏 */}
        <div className="backend-nav-wrap">
          <BackendNav />
        </div>
        {/* 左侧导航栏 */}
        <div className="left-nav-box">
          <LeftNavBack
            props={this.props}
            backendRoutes={AnalysisProcessRoutes}
            navType="analysisProcess"
          />
        </div>
        {/* 中间内容 */}
        <div className="backend-center analysis-process-container">
          <AnalysisProcessRouter />
        </div>
      </div>
    );
  }
}

export default AnalysisProcessContainer;
