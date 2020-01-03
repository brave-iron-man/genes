import React, { useState, useEffect } from "react";
import { Input, TreeSelect, message, Select } from "antd";
import MdEditor from "react-markdown-editor-lite";
import MarkdownIt from "markdown-it";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import {
  handleFetchGet,
  handleFetchPost,
  handleFetchPostJson
} from "../../../request/request";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import "../../../style/cloudEditor";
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
const treeData = [
  {
    title: "Node1",
    value: "Node1",
    key: "0-0",
    disabled: true,
    children: [
      {
        title: "Child Node1",
        value: "Child Node1",
        key: "0-0-1"
      },
      {
        title: "Child Node2",
        value: "Child Node2",
        key: "0-0-2"
      }
    ]
  },
  {
    title: "Node2",
    value: "Node2",
    key: "1-0",
    disabled: true,
    children: [
      {
        title: "Child Node10",
        value: "Child Node11",
        key: "1-0-1"
      },
      {
        title: "Child Node20",
        value: "Child Node21",
        key: "1-0-2"
      }
    ]
  }
];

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
const CloudEditor = props => {
  const [title, setTitle] = useState(props.location.state.title);
  const [tag, setTag] = useState(props.location.state.tag);
  const [select, setSelect] = useState([]);
  const [error, setError] = useState("");
  const [md, setMd] = useState("");

  useEffect(() => {
    handleFetchPost(api.sub_class, {
      parent: tagFn(props.location.state.page)
    })
      .then(res => {
        if (res.data.code === 2000) {
          setSelect(res.data.sub_list);
        }
      })
      .catch(err => {});
    // axios.get("http://192.168.0.162:9090/doc/demo.md").then(res => {
    //   console.log(res);
    // });
    if (props.location.state.type === "editor") {
      handleFetchGet(props.location.state.url)
        .then(res => {
          setMd(res.data);
        })
        .catch(err => {});
    }
  }, []);

  const titleChange = e => {
    let value = e.target.value;
    let params = {};
    if (props.location.state.type === "editor") {
      params.id = props.location.state.id;
    }
    if (value.length <= 30) {
      handleFetchPost(
        props.location.state.type === "add"
          ? api.new_unique
          : api.update_unique,
        {
          title: value,
          ...params
        }
      )
        .then(res => {
          if (res.data.code === 2000) {
            setTitle(value);
            setError(res.data.exist ? "标题不能重复！" : "");
          }
        })
        .catch(err => {});
    }
  };
  const tagChange = value => {
    setTag(value);
  };
  const handleEditorChange = ({ html, text }) => {
    // console.log(html);
    // console.log(text);
    setMd(text);
  };
  const handleImageUpload = (file, callback) => {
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
      handleFetchPostJson(api.doc_images, data)
        .then(res => {
          if (res.data.code === 2000) {
            callback(res.data.info);
          }
        })
        .catch(err => {});
    }
  };
  const goBack = () => {
    history.push(props.location.state.route);
  };
  const publish = () => {
    if (!title) {
      message.error("标题不能为空！");
    } else if (error) {
      message.error("标题不能重复！");
    } else if (!tag) {
      message.error("标签不能为空！");
    } else if (!md) {
      message.error("内容不能为空！");
    } else {
      let params = {};
      if (props.location.state.type === "editor") {
        params.id = props.location.state.id;
      }
      handleFetchPost(
        props.location.state.type === "add" ? api.document : api.update_doc,
        {
          ...params,
          content: md,
          title: title,
          parent_class: props.location.state.page,
          sub_class: tag
        }
      )
        .then(res => {
          if (res.data.code === 2000) {
            history.push({
              pathname: props.location.state.route
            });
          }
        })
        .catch(err => {});
    }
  };
  return (
    <div className="cloud-editor">
      <div className="cloud-editor-bread">
        <BreadcrumbOwn
          breadcrumb={props.location.state.bread}
          goBack={{ 1: goBack }}
        />
      </div>
      <div className="cloud-editor-main">
        <div className="ce-main-header">
          <div className="cem-header-title">
            <Title txt="标题" />
            <Input
              value={title}
              className="cemh-title-input"
              placeholder="标题限制在30个字以内"
              onChange={titleChange}
            />
          </div>
          <div className="cem-header-tag">
            <Title txt="标签" />
            <Select
              value={tag}
              onChange={tagChange}
              disabled={props.location.state.tag ? true : false}
              className="cemh-tag-select"
            >
              {select.map((val, index) => (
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
        <div className="ce-main-error">{error}</div>
        <div className="ce-main-section">
          <Title txt="内容" />
          <div className="cem-section-markdown">
            <MdEditor
              value={md}
              renderHTML={text => mdParser.render(text)}
              onChange={handleEditorChange}
              onImageUpload={handleImageUpload}
            />
          </div>
        </div>
        <div
          onClick={publish}
          className="ce-main-btn linear-gradient-btn-hover"
        >
          发布
        </div>
      </div>
    </div>
  );
};
export default CloudEditor;
