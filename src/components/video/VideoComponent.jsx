import React, { PureComponent, Component } from "react";
import { Input, Upload } from "antd";
import "../../style/videoComponent";

class VideoInput extends Component {
  render() {
    const {
      labelName,
      value,
      defaultBool,
      videoStyle,
      labelStyle,
      inputStyle,
      ...other
    } = this.props;
    const valueObj = defaultBool ? { defaultValue: value } : { value: value };
    return (
      <div className="video-input-component" style={{ ...videoStyle }}>
        <span className="vi-component-label" style={{ ...labelStyle }}>
          {labelName}
        </span>
        <Input
          className="vi-component-input"
          {...valueObj}
          {...other}
          style={{ ...inputStyle }}
        />
      </div>
    );
  }
}
class VideoInputUpload extends Component {
  render() {
    const {
      labelName,
      value,
      defaultBool,
      videoStyle,
      labelStyle,
      inputStyle,
      inputUploadStyle,
      ...other
    } = this.props;
    const valueObj = defaultBool ? { defaultValue: value } : { value: value };
    return (
      <div className="video-input-upload" style={{ ...videoStyle }}>
        <span className="vi-upload-label" style={{ ...labelStyle }}>
          {labelName}
        </span>
        <div className="vi-upload-area" style={{ ...inputUploadStyle }}>
          <Input
            className="viu-area-input"
            {...valueObj}
            {...other}
            style={{ ...inputStyle }}
          />
          <div className="viu-area-file">
            <div className="viua-file-top">
              <Upload>
                <div className="viuaf-top-left">
                  <img
                    src={require("../../image/local_upload.png")}
                    alt="local"
                    className="viuaft-left-img"
                  />
                  <div className="viuaft-left-txt">本地上传</div>
                </div>
              </Upload>
              <div className="viuaf-top-right">
                <img
                  src={require("../../image/cloud_upload.png")}
                  alt="cloud"
                  className="viuaft-right-img"
                />
                <div className="viuaft-right-txt">云端上传</div>
              </div>
            </div>
            <div className="viua-file-bottom">
              <span>
                文件类型：仅支持<b>mp4</b>;
              </span>
              <span>
                视频大小：不超<b>10G</b>
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export { VideoInput, VideoInputUpload };
