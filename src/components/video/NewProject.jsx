import React, { PureComponent, Component } from "react";
import { Input, Tag, Icon, Tooltip, Select } from "antd";
import {
  VideoInput,
  VideoInputUpload,
  VideoTextArea,
  VideoCharge,
  VideoRadioGroup,
  VideoCover
} from "./VideoComponent";
import "../../style/uploadVideo";
const radioArr = [
  {
    name: "是",
    value: true
  },
  {
    name: "否",
    value: false
  }
];
const videoType = [
  {
    name: "专题视频",
    value: "1"
  },
  {
    name: "单个视频",
    value: "2"
  }
];
export default class UploadVideo extends Component {
  state = {
    subject: "", // 新建专题
    introduce: "", // 专题介绍
    isFree: false, // 是否免费
    charge: "0", // 视频费用
    coverValue: "1",
    coverArr: [
      {
        value: "1",
        url: require("../../image/chart.png")
      },
      {
        value: "2",
        url: require("../../image/chart.png")
      },
      {
        value: "3",
        url: require("../../image/chart.png")
      }
    ],
    uploadImg: null,
    defaultImg: ""
  };

  // 新建专题、专题介绍
  inputFn = (name, value) => {
    if (name === "subject") {
    } else if (name === "introduce") {
      if (value.length > 100) return;
    }
    this.setState({
      [name]: value
    });
  };

  // 单选框类
  radioFn = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  // 封面选择
  coverChange = (name, value) => {
    let { defaultImg, coverArr } = this.state;
    this.setState({
      [name]: value,
      defaultImg
    });
  };

  render() {
    const {
      subject,
      introduce,
      isFree,
      charge,
      coverArr,
      coverValue
    } = this.state;
    return (
      <div className="upload-video-wrap">
        <div className="uv-wrap-top"></div>
        <div className="uv-wrap-title">新建专题</div>
        <div className="uv-wrap-content">
          {/* <div className="uvw-content-title">新建专题</div> */}
          <VideoInput
            labelName="专题名称"
            value={subject}
            onChange={e => this.inputFn("subject", e.target.value)}
            videoStyle={{ marginTop: 20, marginBottom: 20 }}
          />
          <VideoTextArea
            labelName="专题介绍"
            value={introduce}
            onChange={e => this.inputFn("introduce", e.target.value)}
            placeholder="请输入专题描述内容"
          />
          <VideoCharge
            labelName="是否免费"
            addonBefore="视频费用"
            radioArr={radioArr}
            radioValue={isFree}
            inputValue={charge}
            onChange={e => this.radioFn("isFree", e.target.value)}
            inputOnChange={e => this.inputFn("charge", e.target.value)}
          />
          <VideoCover
            coverArr={coverArr}
            value={coverValue}
            labelName="视频封面"
            onChange={e => this.coverChange("coverValue", e.target.value)}
          />
          <div className="uvw-content-btn">保存</div>
        </div>
      </div>
    );
  }
}
