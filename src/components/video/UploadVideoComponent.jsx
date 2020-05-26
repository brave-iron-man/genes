import React, { PureComponent, Component } from "react";
import { Input, Tag, Icon, Tooltip, Select } from "antd";
import {
  VideoInput,
  VideoInputUpload,
  VideoTextArea,
  VideoCharge,
  VideoRadioGroup,
  VideoCover,
  AddTags
} from "./VideoComponent";
import UploadCover from "../common/UploadCover";
import { history } from "../../App";
import "../../style/uploadVideo";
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
    value: true
  },
  {
    name: "单个视频",
    value: false
  }
];

export default class UploadVideo extends Component {
  state = {
    nameValue: "", // 视频名称
    nameErr: "",
    introduce: "", // 视频介绍
    isFree: false, // 是否免费
    charge: "0", // 视频费用
    type: false, // 视频类型
    subject: "", // 专题类别
    title: "", // 一级标题
    subTitle: "", // 二级标题
    tagsArr: [
      {
        checked: false,
        value: "1213",
        disabled: false
      },
      {
        checked: false,
        value: "1213",
        disabled: false
      }
    ],
    tagValue: "",
    inputErr: "",
    newTag: false,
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

  // 单选框类
  radioFn = (name, value) => {
    console.log(value);
    this.setState({
      [name]: value
    });
  };

  // 选择框类
  selectFn = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  // 新建专题
  newSubject = () => {
    history.push({
      pathname: "/video/project"
    });
  };

  // 输入框类
  inputFn = (name, value) => {
    console.log(name);
    console.log(value);
    let { nameErr } = this.state;
    if (name === "nameValue") {
      if (value.length <= 12 && value.length >= 5) {
        nameErr = "";
      } else {
        nameErr = "请输入正确的视频名称";
      }
    } else if (name === "introduce") {
      if (value.length > 100) return;
    } else if (name === "charge") {
    }
    this.setState({
      nameErr,
      [name]: value
    });
  };

  // 选中标签
  selectTags = index => {
    let { tagsArr } = this.state;
    tagsArr[index].checked = tagsArr[index].checked ? false : true;
    this.setState({
      tagsArr
    });
  };

  // 删除标签
  delTags = (e, index) => {
    e.stopPropagation();
    let { tagsArr } = this.state;
    tagsArr.splice(index, 1);
    this.setState({
      tagsArr
    });
  };

  // 添加标签
  addClick = params => {
    this.setState(
      {
        newTag: true
      },
      () => {
        params.input.focus();
      }
    );
  };

  // 标签名
  tagChange = e => {
    this.setState({
      tagValue: e.target.value
    });
  };

  // 保存标签
  pressEnter = () => {
    let { tagsArr, tagValue, newTag, inputErr } = this.state;
    if (inputErr) return;
    tagsArr.push({
      value: tagValue,
      checked: false,
      disabled: false
    });
    this.setState({
      tagsArr,
      tagValue: "",
      newTag: false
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
    const { type } = this.props;
    const {
      isFree,
      charge,
      subject,
      title,
      subTitle,
      nameErr,
      nameValue,
      introduce,
      tagsArr,
      tagValue,
      newTag,
      inputErr,
      coverArr,
      coverValue
    } = this.state;
    return (
      <div className="upload-video-wrap">
        <div className="uv-wrap-top"></div>
        <div className="uv-wrap-title">{type ? "编辑视频" : "上传视频"}</div>
        <div className="uv-wrap-content">
          <div style={{ display: "flex", alignItems: "center" }}>
            <VideoInput
              labelName="视频名称"
              placeholder="请输入5~12个字符长度的视频名称"
              videoStyle={{ marginTop: 20, marginBottom: 20 }}
              value={nameValue}
              onChange={e => this.inputFn("nameValue", e.target.value)}
            />
            <div style={{ marginLeft: 10 }} className="fail-color">
              {nameErr}
            </div>
          </div>
          <VideoTextArea
            value={introduce}
            labelName="视频介绍"
            placeholder="请输入专题描述内容"
            onChange={e => this.inputFn("introduce", e.target.value)}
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
          <VideoRadioGroup
            labelName="视频类型"
            radioArr={videoType}
            value={this.state.type}
            onChange={e => this.radioFn("type", e.target.value)}
          />
          <div className={`uvw-content-type${this.state.type ? "" : " hide"}`}>
            <div className="uvwc-type-title">专题类别</div>
            <div className="uvwc-type-select">
              <Select
                value={subject}
                onChange={value => this.selectFn("subject", value)}
                className="uvwct-select-left"
                placeholder="暂无专题类别"
              >
                <Option value="jack">Jack</Option>
              </Select>
              <div className="uvwct-select-right" onClick={this.newSubject}>
                <Icon type="plus" className="uvwcts-right-icon" />
                <span className="uvwcts-right-txt">新建专题</span>
              </div>
            </div>
            <div className="uvwc-type-classify">
              <div className="uvwct-classify-first">
                <div className="uvwctc-first-title">一级分类</div>
                <Select
                  value={title}
                  onChange={value => this.selectFn("title", value)}
                  className="uvwctc-first-select"
                  placeholder="暂无类别"
                >
                  <Option value="jack">Jack</Option>
                </Select>
              </div>
              <div className="uvwct-classify-second">
                <div className="uvwctc-second-title">二级分类</div>
                <Select
                  value={subTitle}
                  onChange={value => this.selectFn("subTitle", value)}
                  className="uvwctc-second-select"
                  placeholder="暂无类别"
                >
                  <Option value="jack">Jack</Option>
                </Select>
              </div>
            </div>
          </div>

          <div className="uvw-content-file">
            <VideoInputUpload labelName="文件上传" disabled={true} />
          </div>

          <AddTags
            labelName="视频标签"
            tagsArr={tagsArr}
            value={tagValue}
            newTag={newTag}
            selectTags={this.selectTags}
            delTags={this.delTags}
            addClick={this.addClick}
            tagChange={this.tagChange}
            pressEnter={this.pressEnter}
            inputErr={inputErr}
          />
          <VideoCover
            coverArr={coverArr}
            value={coverValue}
            labelName="视频封面"
            onChange={e => this.coverChange("coverValue", e.target.value)}
          />
          {/* <UploadCover /> */}
          <div className="uvw-content-btn">立即上传</div>
        </div>
      </div>
    );
  }
}
