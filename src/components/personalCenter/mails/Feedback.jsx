import React, { Component } from "react";
import E from "wangeditor";
import { Input, Select, Upload, Icon, Button, message, Radio } from "antd";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import { IconFontSymbol } from "../../common/IconFontComponent";
import {
  handleFetchGet,
  handleFetchPost,
  handleFetchPostJson
} from "../../../request/request";
import { getFileSuffix, userLenRe, reD } from "../../../utils/utils";
import "../../../style/feedback";
let timer;
// 上传附件个数
let count = 0;
const re = /\s+/;
const title = {
  mail: ["消息中心", "发布信息"],
  reply: ["消息中心", "回复"],
  feedback: ["消息中心", "反馈"]
};

const radioArr = [
  {
    value: "all",
    name: "所有用户"
  },
  {
    value: "person",
    name: "个人"
  }
];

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
let reHtml =
  /(&lt;|<(?!img|p|\/p|h1|h2|h3|h4|h5|h6|\/h1|\/h2|\/h3|\/h4|\/h5|\/h6|span|\/span|br).*?>|&gt;)/gi;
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
// 编辑器配置
const editorConfig = [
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
// 用户标签
const userTags = [
  "首页",
  "注册登入",
  "验证码",
  "短信",
  "云图汇",
  "云图汇-数据上传",
  "云图汇-参数调整",
  "云分析",
  "云分析-数据上传",
  "云分析-分析参数",
  "云分析-绘图参数",
  "个人中心",
  "个人中心-信息总览",
  "基本信息",
  "安全设置",
  "项目中心-绘图项目",
  "项目中心-分析项目",
  "项目中心-项目数据",
  // "应用中心-绘图工具",
  // "应用中心-分析流程",
  // "应用中心-基因学院",
  "消息中心-站内信",
  "消息中心-反馈"
];
// 管理员标签
const adminTags = ["新品上线", "活动通知", "功能更新", "反馈回复", "系统服务"];

// 附件icon
const fileIcon = {
  ".txt": "icon-compression",
  ".tsv": "icon-compression",
  ".csv": "icon-compression",
  ".xls": "icon-excl",
  ".xlsx": "icon-excl",
  ".zip": "icon-zip",
  ".rar": "icon-zip",
  ".tre": "icon-unknown"
};

const placeholder =
  "<div style='color: #333'>为了更加快速的定位查找问题，请您按照如下方式反馈相关信息：<br/>  # 云分析请提供项目编号、章节名称、问题描述；<br/># 云分析请提供分析参数和提示信息截图；<br/> # 云图汇工具 请描述问题，附上相关作图数据；</div>";
export default class Feedback extends Component {
  state = {
    admin: JSON.parse(localStorage.getItem("admin")),
    recipients: "", // 收件人
    recipientsRadio: "all",
    recipientsErr: "", //
    title: "", // 标题
    titleErr: false, // 标题error
    textarea: "", // 编辑器
    tag: "", // 标签
    upload: "", // 上传
    attach: [], // 附件
    attachUrl: [], // 附件url
    tagsArr: []
  };
  async componentDidMount() {
    this.setState({
      tag: this.state.admin ? adminTags[0] : userTags[0],
      tagsArr: this.state.admin ? adminTags : userTags
    });
    const { state } = this.props.location;
    if (state.status === "reply") {
      this.setState({
        // recipients: "目前写死",
        tag: state.tag,
        recipients: state.recipients,
        title: `回复：${state.title}`
      });
    }
    let editor = new E("#wangEditor");
    editor.config.menus = editorConfig;
    editor.config.placeholder = state.status === "feedback" ? placeholder : "";
    // 去掉插入网络图片
    editor.config.showLinkImg = false;
    editor.config.pasteFilterStyle = true;
    // 监控变化，同步更新到 textarea
    editor.config.onchange = html => {
      this.setState({
        textarea: html
      });
    };
    // 粘贴时去掉标签
    editor.config.pasteTextHandle = content => {
      content = content.replace(/[\r\n]/g, "");
      content = content.replace(/\'/g, '"');
      content = content.replace(reHtml, "");
      return content;
    };
    editor.config.zIndex = 1;
    editor.config.customUploadImg = function (files, insert) {
      if (files[0].size / 1024 / 1024 > 2) {
        message.error("上传图片最大不超过2M！");
        return;
      }
      let formData = new FormData();
      formData.append("image", files[0]);
      handleFetchPostJson(api.mess_pic, formData)
        .then(res => {
          if (res.data.code === 2000) {
            let time = new Date().getTime();
            insert(res.data.info + "?time=" + time);
          } else {
            message.error("上传失败，请重新上传！");
          }
        })
        .catch(err => {});
    };
    editor.create();
  }

  componentWillUnmount() {
    clearTimeout(timer);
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

  // 选择用户
  radioChange = e => {
    this.setState({
      recipientsRadio: e.target.value
    });
  };

  // 输入用户名
  inputChagne = e => {
    let value = e.target.value;
    if (re.test(value)) return;
    this.setState({
      recipients: value
    });
    clearTimeout(timer);
    if (userLenRe.test(value) && !reD.test(value)) {
      timer = setTimeout(() => {
        this.useruniqueFn(value);
      }, 500);
    } else {
      this.setState({
        recipientsErr: value.length ? "请输入正确的用户名！" : ""
      });
    }
  };

  useruniqueFn = value => {
    handleFetchGet(api.userunique + value)
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            recipientsErr: data.user_count ? "" : "该用户不存在！"
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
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
  submit = () => {
    const { state } = this.props.location;
    const {
      tag,
      admin,
      title,
      attach,
      textarea,
      attachUrl,
      recipients,
      recipientsErr,
      recipientsRadio
    } = this.state;
    if (!title) {
      message.error("标题不能为空！");
      return;
    }

    if (!tag) {
      message.error("标签不能为空！");
      return;
    }

    let params = {
      title: title,
      type: tag
    };

    if (admin) {
      if (!textarea) {
        message.error("内容不能为空！");
        return;
      }
      params.content = textarea;
    } else {
      if (textarea) {
        params.content = textarea;
      }
    }

    if (attach.length) {
      params.accessory = JSON.stringify(attachUrl);
    }

    if (state.status === "reply") {
      if (!recipients) {
        message.error("收件人不能为空！");
        return;
      }
      params.rec_user = recipients;
      params.feed_id = state.id;
    }

    if (
      state.status === "mail" &&
      recipientsRadio !== "all" &&
      recipients &&
      !recipientsErr
    ) {
      params.rec_user = recipients;
    }

    let submit;
    if (state.status === "reply") {
      // 管理员回复
      submit = api.reply;
    } else if (state.status === "mail") {
      // 管理员发送信息
      submit = api.sys_mess;
    } else {
      // 用户提交
      submit = api.feedback;
    }
    handleFetchPost(submit, params)
      .then(res => {
        if (res.data.code === 2000) {
          if (state.status === "reply") {
            history.push("/backend/mailWrap/feedbackList");
          } else if (state.status === "mail") {
            history.push("/backend/mailWrap/mail");
          } else {
            history.push("/backend/mailWrap/feedbackList");
          }
        } else {
          message.error("提交失败，请重新提交！");
        }
      })
      .catch(err => {});
  };
  render() {
    const { recipientsRadio, recipientsErr, recipients } = this.state;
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
        handleFetchGet(api.storage)
          .then(res => {
            if (res.data.code === 2000) {
              let storage =
                res.data.storage.indexOf("M") !== -1
                  ? res.data.storage.replace(/M/, "") / 1024
                  : Number(res.data.storage.replace(/G/, ""));
              let storageAll = Number(res.data.total_storage.replace(/G/, ""));
              if (
                storage + 0.2 + obj.file.size / 1024 / 1024 / 1024 <=
                storageAll
              ) {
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
                          attach: [...state.attach, obj.file.name],
                          attachUrl: [...state.attachUrl, res.data.info]
                        }));
                      }
                    } else {
                      --count;
                      message.error("上传失败！");
                    }
                  })
                  .catch(err => {});
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch(err => {});
      }
    };

    const { state } = this.props.location;
    return (
      <div className="feedback">
        <div className="title">
          <BreadcrumbOwn breadcrumb={title[state.status]} />
        </div>
        <div className="feedback-content">
          <div
            className={`editor-recipients${
              state.status === "reply" ? " show" : " hide"
            }`}
          >
            <span className="editor-recipients-item1">
              <span className="fail-color">*</span>收件人
            </span>
            <Input
              disabled={true}
              value={this.state.recipients}
              placeholder="收件人"
              className="editor-recipients-item2"
              // className={`editor-recipients-item2${
              //   this.state.recipientsErr ? " fail-border fail-color" : ""
              // }`}
            />
          </div>
          <div
            className={`recipients ${state.status === "mail" ? "" : " hide"}`}
          >
            <span className="recipients-title">
              <span className="fail-color">*</span>收件人
            </span>
            <div className="recipients-radio">
              <Radio.Group value={recipientsRadio} onChange={this.radioChange}>
                {radioArr.map((item, index) => (
                  <Radio value={item.value} key={item.value}>
                    {item.name}
                  </Radio>
                ))}
              </Radio.Group>
              <Input
                value={recipients}
                placeholder="请输入用户名"
                onChange={this.inputChagne}
                className="recipients-radio-input"
                disabled={recipientsRadio === "person" ? false : true}
              />
              <div className="fail-color recipients-radio-error">
                {recipientsErr}
              </div>
            </div>
          </div>
          <div className="editor-title">
            <span className="editor-title-item1">
              <span className="fail-color">*</span>标题
            </span>
            <Input
              disabled={state.status === "reply" ? true : false}
              value={this.state.title}
              placeholder="标题限制在16个字以内"
              className={`editor-title-item2${
                this.state.titleErr ? " fail-border fail-color" : ""
              }`}
              onChange={this.titleChange}
            />
          </div>
          <div className="editor-area">
            <div className="editor-area-item1">
              <span className={`fail-color${this.state.admin ? "" : " hide"}`}>
                *
              </span>
              内容
            </div>
            <div
              className={`editor-area-wangEditor ${
                this.state.admin ? " editor-area-admin" : ""
              }`}
            >
              <div id="wangEditor" className="editor-area-item2"></div>
            </div>
          </div>
          <div className="editor-tag">
            <div className="editor-tag-item1">
              <span className="fail-color">*</span>标签
            </div>
            <Select
              className="editor-tag-item2"
              disabled={state.status === "reply" ? true : false}
              value={this.state.tag}
              onChange={this.selectChange}
            >
              {this.state.tagsArr.map((val, index) => (
                <Select.Option value={val} key={val}>
                  {val}
                </Select.Option>
              ))}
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
                      <IconFontSymbol
                        icon={fileIcon[getFileSuffix(val)]}
                        style={{ fontSize: 25 }}
                      />
                      {/* <div className="eual-left-icon"></div> */}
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
