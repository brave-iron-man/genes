import React, { Component } from "react";
import BackendNav from "../components/common/BackendNav";
import LeftNavBack from "../components/common/LeftNavBack";
import LeftFloatBox from "./../components/common/LeftFloatBox";
import TranscriptomeProcessRouter from "../routers/TranscriptomeProcessRouter";
import { TranscriptomeProcessRoutes } from "../utils/routes-config.js";
import { GlobalIntelligentAnalysis } from "./../components/common/containerComponents/StateComponent";
import "../style/colpick.less";
import "jquery-colpick";
import "../style/analysisCommon";
import "../style/introduceCommon";
import "../style/projectOverview";
import "../style/goEnrichmentPlot";

class TranscriptomeProcessContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentDidMount() {
    const hiddenProperty =
      "hidden" in document
        ? "hidden"
        : "webkitHidden" in document
        ? "webkitHidden"
        : "mozHidden" in document
        ? "mozHidden"
        : null;

    const visibilityChangeEvent = hiddenProperty.replace(
      /hidden/i,
      "visibilitychange"
    );
    const onVisibilityChange = () => {
      if (!document[hiddenProperty]) {
        localStorage.setItem("documentHiddenTrans", false);
      }
    };
    document.addEventListener(visibilityChangeEvent, onVisibilityChange);
  }

  render() {
    return (
      <div className="backend-container transcriptome-process-container">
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
        {/* <div className="tp-container-center"> */}
        <div
          className="backend-center analysis-process-container"
          // className="tpc-center-content analysis-process-container"
          style={{ background: "rgba(245, 245, 245, 1" }}
        >
          <TranscriptomeProcessRouter />
        </div>
        {/* </div> */}
        <GlobalIntelligentAnalysis
          project_id={
            this.props.location.state && this.props.location.state.project_id
          }
        />
        <LeftFloatBox
          qrcode={true}
          telphone={true}
          backTop={true}
          boxStyle={{ right: 20, bottom: 50 }}
          feedbackStyle={{
            width: 40,
            height: 40,
          }}
          subFeedbackStyle={{ fontSize: 24 }}
          fdTooltipStyle={{
            right: 44,
          }}
        />
      </div>
    );
  }
}

export default TranscriptomeProcessContainer;
