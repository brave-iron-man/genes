import React, { PureComponent, Component } from "react";
import { Input } from "antd";
import { VideoInput, VideoInputUpload } from "./VideoComponent";
import "../../style/uploadVideo";

export default class UploadVideo extends Component {
  render() {
    return (
      <div className="upload-video-wrap">
        <div className="uv-wrap-content">
          <div className="uvw-content-title">上传视频</div>
          <div className="uvw-content-file">
            <VideoInputUpload labelName="文件上传" />
          </div>
          {/* <VideoInput labelName="视频名称"/> */}
        </div>
      </div>
    );
  }
}
