import React, { Component } from "react";
import { history } from "../App";
import HomeNav from "../components/home/HomeNav";
import LeftNavVideo from "../components/common/LeftNavVideo";
import VideoRouter from "../routers/VideoRouter";
import { videoRoutes } from "../utils/routes-config.js";
import "../style/backendContainer";

class VideoContainer extends Component {
  state = {
    img: "",
    name: ""
  };
  componentDidMount() {
    if (
      (this.props.location.pathname === "/video/upload" ||
        this.props.location.pathname === "/video/manage") &&
      sessionStorage.getItem("role") !== "support" &&
        sessionStorage.getItem("admin") !== "true"
    ) {
      history.push("/cloudClassroom");
    }
  }
  getImg = (img, name) => {
    this.setState({
      name,
      img: img + "?random=" + new Date().getTime()
    });
  };
  render() {
    const { img, name } = this.state;
    return (
      <div className="video-container">
        {/* 头部导航栏 */}
        <div className="video-nav-wrap">
          <HomeNav
            class="class-home"
            isClassroom={true}
            isColor={true}
            getImg={this.getImg}
          />
        </div>
        {/* 中间内容 */}
        <div className="video-center">
          <div className="video-center-left">
            <LeftNavVideo
              props={this.props}
              backendRoutes={
                sessionStorage.getItem("role") === "support" ||
                sessionStorage.getItem("admin") === "true"
                  ? videoRoutes
                  : videoRoutes.slice(0, 2)
              }
              img={img}
              name={name}
            />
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
