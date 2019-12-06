import React, { Component } from "react";
import E from "wangeditor";
import { Input, Select, Upload, Icon, Button, message } from "antd";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import {
  handleFetchGet,
  handleFetchPost,
  handleFetchPostJson
} from "../../../request/request";
import { sRe } from "../../../utils/utils";
import "../../../style/feedback";
// 上传附件个数
let count = 0;
const title = ["消息中心", "反馈"];
const accept = [
  ".txt",
  ".tsv",
  ".csv",
  ".xls",
  ".xlsx",
  ".tre",
  ".rar",
  ".zip"
];
// 过滤所有标签及属性
let reEle = /<.*?>|(&lt;.*?&gt;)/gi;
let reHtml = /(&lt;|<(?!img|p|\/p|h1|h2|h3|h4|h5|h6|\/h1|\/h2|\/h3|\/h4|\/h5|\/h6|span|\/span|br).*?>|&gt;)/gi;
// let reHtml = /(&lt;|<(?!img|p|\/p|(h[123456])|\/(h[123456])|span|\/span|br).*?>|&gt;)$/gi;
// 判断文件格式是否正确
const fileFormatFn = (file, arr) => {
  let isCorrectFormat = false;
  for (let i = 0; i < arr.length; i++) {
    if (file.endsWith(arr[i])) {
      isCorrectFormat = true;
      break;
    }
  }
  return isCorrectFormat;
};
export default class Feedback extends Component {
  state = {
    title: "", // 标题
    titleErr: false, // 标题error
    textarea: "", // 编辑器
    tag: "微生物分析入口-上传文件", // 标签
    upload: "", // 上传
    attach: [] // 附件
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

  // 删除附件
  deleteFiles = value => {
    --count;
    let arr = [...this.state.attach];
    this.setState({
      attach: arr.filter(item => item !== value)
    });
  };

  // 提交
  submit = () => {};
  render() {
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .tsv, .csv, .xls, .xlsx, .tre, .rar, .zip",
      beforeUpload: file => {
        if (file.size / 1024 / 1024 > 5) {
          message.error("文件最大不超过5M!");
          return false;
        } else if (!fileFormatFn(file.name, accept)) {
          message.error("文件格式不正确!");
          return false;
        } else if (count >= 6) {
          message.error("最多只能上传6个文件!");
          return false;
        }
      },
      customRequest: obj => {
        if (this.state.attach.indexOf(obj.file.name) === -1) {
          ++count;
        }
        let data = new FormData();
        data.append("attach", obj.file);
        handleFetchPostJson(api.mess_attach, data)
          .then(res => {
            if (res.data.code === 2000) {
              if (this.state.attach.indexOf(obj.file.name) === -1) {
                this.setState(state => ({
                  attach: [...state.attach, obj.file.name]
                }));
              }
            } else {
              --count;
            }
          })
          .catch(err => {});
      }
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
                允许的文件类型：txt、tsv、csv、xls、xlsx、tre、rar、zip，且每个不超过5MB。
              </div>
              <ul className="editor-upload-attach">
                {this.state.attach.map((val, index) => (
                  <li className="eu-attach-li" key="val">
                    <div className="eua-li-left">
                      <div className="eual-left-icon"></div>
                      <div className="eual-left-txt">{val}</div>
                    </div>
                    <div
                      onClick={() => this.deleteFiles(val)}
                      className="eua-li-right"
                    >
                      <Icon type="close" className="eual-right-icon" />
                      <span className="eual-right-txt">删除</span>
                    </div>
                  </li>
                ))}
              </ul>
              <div
                onClick={this.submit}
                className="editor-upload-right-submit linear-gradient-btn-hover"
              >
                提交
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
