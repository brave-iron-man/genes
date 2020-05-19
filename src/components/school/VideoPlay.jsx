import React, { PureComponent, Component } from "react";
import { message } from "antd";
import HomeNav from "../../components/home/HomeNav";
import "../../style/videoPlay";

export default class videoPlay extends Component {
  render() {
    return (
      <div className="video-play">
        <HomeNav class="class-home" isClassroom={true} />
        <div className="video-play-area"></div>
      </div>
    );
  }
}
