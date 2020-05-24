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
          <div className="uvw-content-title">上传视频</div>
          <div className="uvw-content-file">
            <VideoInputUpload labelName="文件上传" />
          </div>
          <VideoInput
            labelName="视频名称"
            videoStyle={{ marginTop: 20, marginBottom: 20 }}
          />
          <VideoTextArea
            labelName="视频介绍"
            placeholder="请输入专题描述内容"
          />
          <VideoCharge
            labelName="是否免费"
            addonBefore="视频费用"
            radioArr={radioArr}
          />
          <VideoRadioGroup labelName="视频类型" radioArr={videoType} />
          <div className="uvw-content-type">
            <div className="uvwc-type-title">专题类别</div>
            <div className="uvwc-type-select">
              <Select className="uvwct-select-left" placeholder="暂无专题类别">
                <Option value="jack">Jack</Option>
              </Select>
              <div className="uvwct-select-right">
                <Icon type="plus" className="uvwcts-right-icon" />
                <span className="uvwcts-right-txt">新建专题</span>
              </div>
            </div>
            <div className="uvwc-type-classify">
              <div className="uvwct-classify-first">
                <div className="uvwctc-first-title">一级分类</div>
                <Select className="uvwctc-first-select" placeholder="暂无类别">
                  <Option value="jack">Jack</Option>
                </Select>
              </div>
              <div className="uvwct-classify-second">
                <div className="uvwctc-second-title">二级分类</div>
                <Select className="uvwctc-second-select" placeholder="暂无类别">
                  <Option value="jack">Jack</Option>
                </Select>
              </div>
            </div>
          </div>
          <div className="uvw-content-tag">
            <div className="uvwc-tag-label">视频标签</div>
            <div className="uvwc-tag-add">
              {tags.map((tag, index) => {
                const isLongTag = tag.length > 20;
                const tagElem = (
                  <Tag
                    key={tag}
                    closable={index !== 0}
                    onClose={() => this.handleClose(tag)}
                  >
                    {isLongTag ? `${tag.slice(0, 20)}...` : tag}
                  </Tag>
                );
                return isLongTag ? (
                  <Tooltip title={tag} key={tag}>
                    {tagElem}
                  </Tooltip>
                ) : (
                  tagElem
                );
              })}
              {inputVisible && (
                <Input
                  ref={this.saveInputRef}
                  type="text"
                  size="small"
                  style={{ width: 78 }}
                  value={inputValue}
                  onChange={this.handleInputChange}
                  onBlur={this.handleInputConfirm}
                  onPressEnter={this.handleInputConfirm}
                />
              )}
              {!inputVisible && (
                <Tag
                  onClick={this.showInput}
                  style={{ background: "#fff", borderStyle: "dashed" }}
                >
                  <Icon type="plus" /> New Tag
                </Tag>
              )}
            </div>
          </div>
          <VideoCover labelName="视频封面" />
          <div className="uvw-content-btn">立即上传</div>
        </div>
      </div>
    );
  }
}
