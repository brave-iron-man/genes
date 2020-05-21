import React, { Component } from "react";
import BackendNav from "../components/common/BackendNav";
import LeftNavVideo from "../components/common/LeftNavVideo";
import VideoRouter from "../routers/VideoRouter";
import { videoRoutes } from "../utils/routes-config.js";
import "../style/backendContainer";

class VideoContainer extends Component {
  state = {};

  render() {
    return (
      <div className="video-container">
        {/* 头部导航栏 */}
        <div className="video-nav-wrap">
          <BackendNav isShow={true} />
        </div>
        {/* 中间内容 */}
        <div className="video-center">
          <div className="video-center-left">
            <LeftNavVideo props={this.props} backendRoutes={videoRoutes} />
          </div>
          <div className="video-center-content">
            <VideoRouter />
          </div>
        </div>
      </div>
    );
  }
}

export default VideoContainer;
