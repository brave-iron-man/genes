import React, { Component } from "react";
import BackendNav from "../components/common/BackendNav";
import LeftNavBack from "../components/common/LeftNavBack";
import LeftFloatBox from "./../components/common/LeftFloatBox";
import BsaAnalysisProcessRouter from "../routers/BsaAnalysisProcessRouter";
import { BsaAnalysisProcessRouters } from "../utils/routes-config.js";
import "../style/colpick.less";
import "jquery-colpick";
import "../style/analysisCommon";
import "../style/introduceCommon";
import "../style/projectOverview";
import "../style/SNPindexStyle.less";

class BsaAnalysisProcessContainer extends Component {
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
        localStorage.setItem("documentHiddenBsa", false);
      }
    };
    document.addEventListener(visibilityChangeEvent, onVisibilityChange);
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
            backendRoutes={BsaAnalysisProcessRouters}
            navType="bsaAnalysisProcess"
          />
        </div>
        {/* 中间内容 */}

        <div
          className="backend-center analysis-process-container"
          style={{ background: "rgba(245, 245, 245, 1" }}
        >
          <BsaAnalysisProcessRouter />
        </div>
        <LeftFloatBox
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
        />
      </div>
    );
  }
}

export default BsaAnalysisProcessContainer;
