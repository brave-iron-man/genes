import React, { Component } from "react";
// import E from "wangeditor";
// import FroalaEditor from "froala-editor";
// import "froala-editor/js/plugins/align.min.js";
import { sRe } from "../../../utils/utils";
import "../../../style/feedback";
// 过滤所有标签及属性
let reEle = /<.*?>|(&lt;.*?&gt;)/gi;
let reHtml = /(&lt;|<(?!img|p|\/p|h1|h2|h3|h4|h5|h6|\/h1|\/h2|\/h3|\/h4|\/h5|\/h6|span|\/span|br).*?>|&gt;)/gi;
// let reHtml = /(&lt;|<(?!img|p|\/p|(h[123456])|\/(h[123456])|span|\/span|br).*?>|&gt;)$/gi;
export default class Feedback extends Component {
  async componentDidMount() {
    // let editor = new E("#wangEditor");
    // editor.customConfig.menus = [
    //   "undo", // 撤销
    //   "redo", // 重复
    //   "head", // 标题
    //   "bold", // 粗体
    //   "fontSize", // 字号
    //   "fontName", // 字体
    //   "italic", // 斜体
    //   "underline", // 下划线
    //   "strikeThrough", // 删除线
    //   "foreColor", // 文字颜色
    //   "backColor", // 背景颜色
    //   "list", // 列表
    //   "justify", // 对齐方式
    //   "emoticon", // 表情
    //   "image" // 插入图片
    // ];
    // 去掉插入网络图片
    // editor.customConfig.showLinkImg = false;
    // 配置服务器端地址 上传图片
    // editor.customConfig.uploadImgServer = "/upload";
    // 监听文本框
    // editor.customConfig.onchange = html => {
    // console.log(html);
    // 把空格去掉
    // html = html.replace(sRe, "");
    // console.log(html);
    // html = html.replace(reHtml, "");
    // console.log(html);
    // 去掉所有标签及属性
    // html = html.replace(reEle, "");
    // html 即变化之后的内容
    // console.log(html);
    // editor.txt.html(html);
    // console.log(editor.txt.text());
    // };
    // 粘贴时去掉标签
    // editor.customConfig.pasteTextHandle = content => {
    //   content = content.replace(/[\r\n]/g, "");
    //   content = content.replace(/\'/g, '"');
    // console.log(content);
    // content = content.replace(reHtml, "");
    // console.log(content);
    // console.log(reHtml.test(content));
    // if (reHtml.test(content)) {
    //   console.log(11);
    //   if (reEle.test(content)) {
    //     console.log(22);
    //   } else {
    //     console.log(33);
    //   }
    //   // content = content.replace(sRe, "");
    // } else {
    //   console.log(44);
    // }
    // return content;
    // if (re.test(content)) {
    //   console.log(111);
    //   content = content.replace(re, "");
    //   return content;
    // } else {
    //   console.log(22);
    //   return content;
    // }
    // 把空格去掉
    // content = content.replace(sRe, "");
    // // 去掉所有标签及属性
    // content = content.replace(reEle, "");
    // };
    // editor.customConfig.onchange = html => {
    //   console.log(html);
    // };
    // editor.customConfig.pasteTextHandle = content => {
    //   console.log(content);
    //   return content;
    // };
    // editor.create();
  }
  render() {
    return (
      <div className="feedback">
        <div className="title">
          <div className="title-item1">
            <span className="title-granson1">消息中心</span>
            <span className="title-granson2">/</span>
            <span className="title-granson3">反馈</span>
          </div>
        </div>
        <div className="feedback-content">
          <div id="wangEditor" style={{ width: "90%" }}></div>
          <div className="nodata-wrap">
            <div className="nodata">
              <img
                alt=""
                src={require("../../../image/feedback.png")}
                className="nodata-img"
              />
              <div className="nodata-txt">敬请期待</div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
