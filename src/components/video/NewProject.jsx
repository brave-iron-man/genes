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
const { CheckableTag } = Tag;
const { Option } = Select;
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
    tags: ["Unremovable", "Tag 2", "Tag 3"],
    inputVisible: false,
    inputValue: "",
    checked: true
  };

  handleClose = removedTag => {
    const tags = this.state.tags.filter(tag => tag !== removedTag);
    console.log(tags);
    this.setState({ tags });
  };

  showInput = () => {
    this.setState({ inputVisible: true }, () => this.input.focus());
  };

  handleInputChange = e => {
    this.setState({ inputValue: e.target.value });
  };

  handleInputConfirm = () => {
    const { inputValue } = this.state;
    let { tags } = this.state;
    if (inputValue && tags.indexOf(inputValue) === -1) {
      tags = [...tags, inputValue];
    }
    console.log(tags);
    this.setState({
      tags,
      inputVisible: false,
      inputValue: ""
    });
  };

  saveInputRef = input => (this.input = input);

  handleChange = checked => {
    this.setState({ checked });
  };
  render() {
    const { tags, inputVisible, inputValue } = this.state;
    return (
      <div className="upload-video-wrap">
        <div className="uv-wrap-content">
          <div className="uvw-content-title">新建专题</div>
          <VideoInput
            labelName="专题名称"
            videoStyle={{ marginTop: 20, marginBottom: 20 }}
          />
          <VideoTextArea
            labelName="专题介绍"
            placeholder="请输入专题描述内容"
          />
          <VideoCharge
            labelName="是否免费"
            addonBefore="视频费用"
            radioArr={radioArr}
          />
          <VideoCover labelName="视频封面" />
          <div className="uvw-content-btn">保存</div>
        </div>
      </div>
    );
  }
}
