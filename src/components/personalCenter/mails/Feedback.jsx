import React, { Component } from "react";
import axios from "axios";
import E from "wangeditor";
import { Input, Select, Upload, Icon, Button } from "antd";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import { sRe } from "../../../utils/utils";
import "../../../style/feedback";
const title = ["消息中心", "反馈"];
// 过滤所有标签及属性
let reEle = /<.*?>|(&lt;.*?&gt;)/gi;
let reHtml = /(&lt;|<(?!img|p|\/p|h1|h2|h3|h4|h5|h6|\/h1|\/h2|\/h3|\/h4|\/h5|\/h6|span|\/span|br).*?>|&gt;)/gi;
// let reHtml = /(&lt;|<(?!img|p|\/p|(h[123456])|\/(h[123456])|span|\/span|br).*?>|&gt;)$/gi;
export default class Feedback extends Component {
  state = {
    title: "", // 标题
    titleErr: false, // 标题error
    textarea: "", // 编辑器
    tag: "微生物分析入口-上传文件", // 标签
    upload: "" // 上传
  };
  async componentDidMount() {
    let editor = new E("#wangEditor");
    editor.customConfig.menus = [
      "undo", // 撤销
      "redo", // 重复
      "head", // 标题
      "bold", // 粗体
      "fontSize", // 字号
      "fontName", // 字体
      "italic", // 斜体
      "underline", // 下划线
      "strikeThrough", // 删除线
      "foreColor", // 文字颜色
      "backColor", // 背景颜色
      "list", // 列表
      "justify", // 对齐方式
      "emoticon", // 表情
      "image" // 插入图片
    ];
    // 去掉插入网络图片
    editor.customConfig.showLinkImg = false;
    // 配置服务器端地址 上传图片
    editor.customConfig.uploadImgServer = "/upload";
    // 监控变化，同步更新到 textarea
    editor.customConfig.onchange = html => {
      this.setState({
        textarea: html
      });
    };
    // 粘贴时去掉标签
    editor.customConfig.pasteTextHandle = content => {
      content = content.replace(/[\r\n]/g, "");
      content = content.replace(/\'/g, '"');
      content = content.replace(reHtml, "");
      return content;
    };
    editor.customConfig.zIndex = 1;
    editor.create();
  }

  // 标题
  titleChange = e => {
    if (e.target.value.length <= 16) {
      this.setState({
        titleErr: false,
        title: e.target.value
      });
    }
  };

  // 标签
  selectChange = value => {
    this.setState({
      tag: value
    });
  };

  // 提交
  submit = () => {};
  render() {
    const uploadProps = {
      showUploadList: false,
      accept: ".png, .jpg, .jpeg, .txt, .tsv, .csv",
      beforeUpload: file => {
        console.log(file);
      },
      customRequest: obj => {}
    };
    return (
      <div className="feedback">
        <div className="title">
          <BreadcrumbOwn breadcrumb={title} />
        </div>
        <div className="feedback-content">
          <div className="editor-title">
            <span className="editor-title-item1">
              <span className="fail-color">*</span>标题
            </span>
            <Input
              value={this.state.title}
              placeholder="标题限制在16个字以内"
              className={`editor-title-item2${
                this.state.titleErr ? " fail-border fail-color" : ""
              }`}
              onChange={this.titleChange}
            />
          </div>
          <div className="editor-area">
            <div className="editor-area-item1">内容</div>
            <div id="wangEditor" className="editor-area-item2"></div>
          </div>
          <div className="editor-tag">
            <div className="editor-tag-item1">
              <span className="fail-color">*</span>标签
            </div>
            <Select
              className="editor-tag-item2"
              value={this.state.tag}
              onChange={this.selectChange}
            >
              <Select.Option value="lucy">
                微生物分析入口-上传文件
              </Select.Option>
            </Select>
          </div>
          <div className="editor-upload">
            <div className="editor-upload-left">上传附件</div>
            <div className="editor-upload-right">
              <Upload {...uploadProps}>
                <Button className="editor-upload-right-button">
                  <Icon type="to-top" className="editor-upload-right-icon" />
                  上传
                </Button>
              </Upload>
              <div className="editor-upload-right-rule">
                允许的文件类型：png、 jpg、jpeg 、txt、tsv、csv，且不超过5MB。
              </div>
              <div
                onClick={this.submit}
                className="editor-upload-right-submit linear-gradient-btn-hover"
              >
                提交
              </div>
            </div>
          </div>
          {/* <div id="wangEditor" style={{ width: "90%" }}></div>
          <div className="nodata-wrap">
            <div className="nodata">
              <img
                alt=""
                src={require("../../../image/feedback.png")}
                className="nodata-img"
              />
              <div className="nodata-txt">敬请期待</div>
            </div>
          </div> */}
        </div>
      </div>
    );
  }
}
