import React, { Component } from "react";
import BackendNav from "../components/common/BackendNav";
import LeftNavBack from "../components/common/LeftNavBack";
import TranscriptomeProcessRouter from "../routers/TranscriptomeProcessRouter";
import { TranscriptomeProcessRoutes } from "../utils/routes-config.js";
import "../style/colpick.less";
import "jquery-colpick";
import "../style/analysisCommon";
import "../style/introduceCommon";
import "../style/projectOverview";

class TranscriptomeProcessContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    return (
      <div className="backend-container analysisProcess-container">
        {/* 头部导航栏 */}
        <div className="backend-nav-wrap">
          <BackendNav isShow={true} />
        </div>
        {/* 左侧导航栏 */}
        <div className="left-nav-box">
          <LeftNavBack
            props={this.props}
            backendRoutes={TranscriptomeProcessRoutes}
            navType="transcriptomeProcess"
          />
        </div>
        {/* 中间内容 */}
        <div
          className="backend-center analysis-process-container"
          style={{ background: "rgba(245, 245, 245, 1" }}
        >
          <TranscriptomeProcessRouter />
        </div>
      </div>
    );
  }
}

export default TranscriptomeProcessContainer;
