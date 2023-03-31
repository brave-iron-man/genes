import React, { Component } from "react";
import HeaderNavBar from "@/components/common/HeaderNavBar";
import LeftNavBack from "../components/common/LeftNavBack";
import LeftFloatBox from "./../components/common/LeftFloatBox";
import { HomeConsult } from "../components/common/plotCommon/PlotComponent";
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
        localStorage.setItem("documentHidden", false);
      }
    };
    document.addEventListener(visibilityChangeEvent, onVisibilityChange);
  }

  render() {
    return (
      <div className="backend-container transcriptome-process-container">
        {/* 头部导航栏 */}
        <div className="backend-nav-wrap">
          <HeaderNavBar background="black" width="100%" />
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
        <GlobalIntelligentAnalysis
          project_id={
            this.props.location.state && this.props.location.state.project_id
          }
        />
        {/* <LeftFloatBox
          qrcode={true}
          telphone={true}
          backTop={true}
          boxStyle={{ right: 20, bottom: 50 }}
          feedbackStyle={{
            width: 40,
            height: 40
          }}
          subFeedbackStyle={{ fontSize: 24 }}
          fdTooltipStyle={{
            right: 44
          }}
        /> */}
        <HomeConsult
          consultBox={{ right: 0, zIndex: 11, top: true ? "85%" : "70%" }}
          qrcode={true}
          telphone={true}
        />
      </div>
    );
  }
}

export default TranscriptomeProcessContainer;
