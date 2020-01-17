import React, { Component } from "react";
import BackendNav from "../components/common/BackendNav";
import LeftNavBack from "../components/common/LeftNavBack";
import AnalysisRouter from "../routers/AnalysisRouter";
import { AnalysisRoutes } from "../utils/routes-config.js";

class AnalysisContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    return (
      <div className="backend-container">
        {/* 头部导航栏 */}
        <div className="backend-nav-wrap">
          <BackendNav isShow={true} />
        </div>
        {/* 左侧导航栏 */}
        <div className="left-nav-box">
          <LeftNavBack
            props={this.props}
            backendRoutes={AnalysisRoutes}
            navType="analysis"
          />
        </div>
        {/* 中间内容 */}
        <div className="backend-center">
          <AnalysisRouter />
        </div>
      </div>
    );
  }
}

export default AnalysisContainer;
