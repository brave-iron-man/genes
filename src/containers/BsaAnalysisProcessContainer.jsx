import React, { Component } from "react";
import HeaderNavBar from "@/components/common/HeaderNavBar";
import LeftNavBack from "../components/common/LeftNavBack";
import LeftFloatBox from "./../components/common/LeftFloatBox";
import { HomeConsult } from "../components/common/plotCommon/PlotComponent";
import BsaAnalysisProcessRouter from "../routers/BsaAnalysisProcessRouter";
import { BsaAnalysisProcessRouters } from "../utils/routes-config.js";
import { storageFn } from "../utils/utils";
import "../style/colpick.less";
import "jquery-colpick";
import "../style/analysisCommon";
import "../style/introduceCommon";
import "../style/projectOverview";
import "../style/SNPindexStyle.less";

class BsaAnalysisProcessContainer extends Component {
  constructor(props) {
    super(props);
    this.timeOut = null;
  }

  componentDidMount() {
    let url = `wss://${
      window.location.origin.split("//")[1] == "localhost:3000"
        ? "develop.genescloud.cn"
        : window.location.origin.split("//")[1]
    }/ws/bsa/connect`;
    React.prototype = {};
    React.prototype.requestid = storageFn("token").split(".")[2];
    React.prototype.webSocket = new WebSocket(url);
    React.prototype.webSocket.οnerrοr = () => {
      React.prototype.webSocket = new WebSocket(url);
      this.timeOut = setTimeout(() => {
        React.prototype.webSocket.send(
          '{"requestid":' + '"' + storageFn("token").split(".")[2] + '"' + "}"
        );
      }, 500);
    };
    this.timeOut = setTimeout(() => {
      React.prototype.webSocket.send(
        '{"requestid":' + '"' + storageFn("token").split(".")[2] + '"' + "}"
      );
    }, 500);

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

  componentWillUnmount() {
    React.prototype.webSocket.close();
  }

  render() {
    return (
      <div className="backend-container analysisProcess-container">
        {/* 头部导航栏 */}
        <div className="backend-nav-wrap">
          <HeaderNavBar background="black" width="100%" />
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
          <BsaAnalysisProcessRouter webSocket={this.webSocket} />
        </div>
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

export default BsaAnalysisProcessContainer;
