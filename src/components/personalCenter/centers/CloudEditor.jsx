import React, { Component } from "react";
import { Input, message, Select } from "antd";
import MarkdownIt from "markdown-it";
import MdEditor from "react-markdown-editor-lite";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import {
  handleFetchGet,
  handleFetchPost,
  handleFetchPostJson
} from "../../../request/request";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import "../../../style/cloudEditor";
let timer;
let mdParser = new MarkdownIt();
let format = "image/jpg,image/jpeg,image/png,image/gif,image/bmp";
const Title = props => {
  return (
    <div style={props.style ? props.style : {}} className="cloud-editor-title">
      <span className="ce-title-requrie">*</span>
      <span className="ce-title-txt">{props.txt}</span>
    </div>
  );
};

const tagFn = param => {
  let tag;
  if (param === "云图汇") {
    tag = "plot";
  } else if (param === "云分析") {
    tag = "analysis";
  } else {
    tag = "school";
  }
  return tag;
};
export default class CloudEditor extends Component {
  constructor(props) {
    super(props);
    this.state = {
      title: "",
      tag: "",
      title: "",
      tag: "",
      select: [],
      error: "",
      md: ""
    };
  }

  componentDidMount() {
    const { state } = this.props.location;
    this.setState(PreState => ({
      title: state.title ? state.title : PreState.title,
      tag: state.tag ? state.tag : PreState.tag
    }));
    this.subClass();
    if (state.type === "editor") {
      this.getMd();
    }
  }
  componentWillUnmount() {
    clearTimeout(timer);
  }
  // 获取标签
  subClass = () => {
    handleFetchPost(api.sub_class, {
      parent: tagFn(this.props.location.state.page)
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            select: res.data.sub_list
          });
        }
      })
      .catch(err => {});
  };
  // 获取markdown文件内容
  getMd = () => {
    handleFetchGet(this.props.location.state.url)
      .then(res => {
        console.log(res.data);
        this.setState({
          md: res.data.toString()
        });
      })
      .catch(err => {});
  };

  titleChange = e => {
    e.persist();
    let params = {};
    if (this.props.location.state.type === "editor") {
      params.id = this.props.location.state.id;
    }
    if (e.target.value.length <= 30) {
      this.setState({
        title: e.target.value
      });
      clearTimeout(timer);
      timer = setTimeout(() => {
        handleFetchPost(
          this.props.location.state.type === "add"
            ? api.new_unique
            : api.update_unique,
          {
            title: e.target.value,
            ...params
          }
        )
          .then(res => {
            if (res.data.code === 2000) {
              this.setState({
                error: res.data.exist ? "标题不能重复！" : ""
              });
            }
          })
          .catch(err => {
            this.setState({
              error: ""
            });
          });
      }, 500);
    }
  };
  tagChange = value => {
    this.setState({
      tag: value
    });
  };
  handleEditorChange = ({ html, text }) => {
    // console.log(html);
    // console.log(text);
    this.setState({
      md: text
    });
  };
  handleImageUpload = (file, callback) => {
    if (format.indexOf(file.type) === -1) {
      message.error(
        "图片格式不正确，请重新上传png、jpg、jpeg、gif、bm格式图片！"
      );
      return;
    } else if (file.size / 1024 / 1024 > 2) {
      message.error("上传图片最大不超过2M！");
      return;
    } else {
      let data = new FormData();
      data.append("image", file);
      data.append("doc_id", this.props.location.state.id);
      handleFetchPostJson(api.doc_images, data)
        .then(res => {
          if (res.data.code === 2000) {
            callback(res.data.info);
          }
        })
        .catch(err => {});
    }
  };
  goBack = () => {
    history.push(this.props.location.state.route);
  };
  publish = () => {
    const { type, id, page, route, is_public } = this.props.location.state;
    if (!this.state.title) {
      message.error("标题不能为空！");
    } else if (this.state.error) {
      message.error("标题不能重复！");
    } else if (!this.state.tag) {
      message.error("标签不能为空！");
    } else if (!this.state.md) {
      message.error("内容不能为空！");
    } else {
      console.log(this.state.md);
      // let params = {};
      // if (type === "editor") {
      //   params.id = id;
      // }
      handleFetchPost(api.update_doc, {
        // handleFetchPost(type === "add" ? api.document : api.update_doc, {
        // ...params,
        id: id,
        content: this.state.md.replace(/↵/g, "\n"),
        title: this.state.title,
        parent_class: page,
        sub_class: this.state.tag
      })
        .then(res => {
          if (res.data.code === 2000) {
            message.success(
              `${type === "editor" && is_public ? "更新成功！" : "保存成功！"}`,
              0.5,
              () => {
                history.push({
                  pathname: route
                });
              }
            );
          } else {
            message.error(res.data.message);
          }
        })
        .catch(err => {});
    }
  };
  render() {
    const { type, is_public } = this.props.location.state;
    return (
      <div className="cloud-editor">
        <div className="cloud-editor-bread">
          <BreadcrumbOwn
            breadcrumb={this.props.location.state.bread}
            goBack={this.goBack}
          />
        </div>
        <div className="cloud-editor-main">
          <div className="ce-main-header">
            <div className="cem-header-title">
              <Title txt="标题" />
              <Input
                value={this.state.title}
                className="cemh-title-input"
                placeholder="标题限制在30个字以内"
                onChange={this.titleChange}
              />
            </div>
            <div className="cem-header-tag">
              <Title txt="标签" />
              <Select
                showSearch
                value={this.state.tag}
                onChange={this.tagChange}
                disabled={this.props.location.state.tag ? true : false}
                className="cemh-tag-select"
              >
                {this.state.select.map((val, index) => (
                  <Select.Option value={val} key={val}>
                    {val}
                  </Select.Option>
                ))}
              </Select>
              {/* <TreeSelect
                placeholder="请选择"
                value={tree}
                treeData={treeData}
                dropdownStyle={{ maxHeight: 200, overflow: "auto" }}
                onChange={treeChange}
                className="cemh-tag-select"
                dropdownClassName="cemh-tag-dropdown"
              /> */}
            </div>
          </div>
          <div className="ce-main-error">{this.state.error}</div>
          <div className="ce-main-section">
            <Title txt="内容" />
            <div className="cem-section-markdown">
              <MdEditor
                value={this.state.md}
                renderHTML={text => mdParser.render(text)}
                onChange={this.handleEditorChange}
                onImageUpload={this.handleImageUpload}
              />
            </div>
          </div>
          <div
            onClick={this.publish}
            className="ce-main-btn linear-gradient-btn-hover"
          >
            {type === "editor" && is_public ? "更新" : "保存"}
          </div>
        </div>
      </div>
    );
  }
}
