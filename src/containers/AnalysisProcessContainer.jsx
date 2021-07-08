import React, { Component } from "react";
import LeftFloatBox from "./../components/common/LeftFloatBox";
import BackendNav from "../components/common/BackendNav";
import LeftNavBack from "../components/common/LeftNavBack";
import AnalysisProcessRouter from "../routers/AnalysisProcessRouter";
import { AnalysisProcessRoutes } from "../utils/routes-config.js";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { modifyModal } from "../redux/actions/modifyModal";
import "../style/colpick.less";
import "jquery-colpick";
import "../style/analysisCommon";
import "../style/introduceCommon";
import "../style/projectOverview";
import "../style/goEnrichmentPlot";

class AnalysisProcessContainer extends Component {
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
        localStorage.setItem("documentHidden", false);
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
            backendRoutes={AnalysisProcessRoutes}
            navType="analysisProcess"
          />
        </div>
        {/* 中间内容 */}

        <div
          className="backend-center analysis-process-container "
          style={{ background: "rgba(245, 245, 245, 1" }}
        >
          <div
            style={{
              position: "fixed",
              right: 195,
              top: 108,
              // height: "calc(100% - 108px)",
              zIndex: 9,
            }}
          ></div>
          <AnalysisProcessRouter />
        </div>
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

const mapStateToProps = state => {
  return {
    visible: state.modifyData.modify_data,
  };
};

const mapDispatchToProps = dispatch => {
  return {
    modifyModalAction: bindActionCreators(modifyModal, dispatch),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(AnalysisProcessContainer);
