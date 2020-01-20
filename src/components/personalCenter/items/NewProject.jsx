import React, { useState, Fragment, useEffect, useCallback } from "react";
import { Select, Input } from "antd";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import api from "../../../fetch/manageApi";
import { handleFetchGet, handleFetchPost } from "../../../request/request";
import "../../../style/newProject";
const bread = ["项目中心", "项目管理", "新建项目"];
const { Option } = Select;
const { TextArea } = Input;
const SelectComponent = props => {
  return (
    <Fragment>
      <div className="npu-li-title">{props.txt}</div>
      <Select className="npu-li-select">
        <Option key="0">11</Option>
      </Select>
    </Fragment>
  );
};
const InputComponent = props => {
  return (
    <Fragment>
      <div className="npu-li-title">
        <span className="npul-title-require">*</span>
        {props.txt}
      </div>
      <Input className="npu-li-input" />
    </Fragment>
  );
};
const TextAreaComponent = props => {
  return (
    <Fragment>
      <div className="npu-li-title">{props.txt}</div>
      <div style={{ position: "relative" }}>
        <TextArea className="npu-li-textarea" />
        <div className="npu-li-number">0 / 32</div>
      </div>
    </Fragment>
  );
};
const arr = [
  {
    txt: "选择产品类别",
    type: "select",
    class: "np-ul-li",
    arr: []
  },
  {
    txt: "项目名称",
    type: "input",
    class: "np-ul-li"
  },
  {
    txt: "项目描述",
    type: "textarea",
    class: "np-ul-li--textarea"
  },
  {
    txt: "平台用户名",
    type: "input",
    class: "np-ul-li"
  },
  {
    txt: " 邮箱",
    type: "input",
    class: "np-ul-li"
  },
  {
    txt: "合同编号",
    type: "input",
    class: "np-ul-li"
  },
  {
    txt: "开题单号",
    type: "input",
    class: "np-ul-li"
  },
  {
    txt: "技术支持",
    type: "select",
    class: "np-ul-li",
    arr: []
  },
  {
    txt: "运营审核人",
    type: "select",
    class: "np-ul-li",
    arr: [{}]
  },
  {
    txt: "备注信息",
    type: "textarea",
    class: "np-ul-li--textarea"
  }
];
const NewProject = () => {
  const [list, setList] = useState([...arr]);
  const [product, setProduct] = useState("");
  const [operating, setOperating] = useState("");
  const techSupport = useCallback(() => {
    handleFetchPost(api.tech_support, { group: "MD" })
      .then(res => {
        console.log(res);
      })
      .catch(err => {});
  }, [product]);
  useEffect(() => {
    handleFetchGet(api.analysis_app)
      .then(res => {
        if (res.data.code === 2000) {
          techSupport();
          setProduct(res.data.content[0].name);
        }
      })
      .catch(err => {});
  }, []);

  return (
    <div className="new-project">
      <div className="new-project-bread">
        <BreadcrumbOwn breadcrumb={bread} />
      </div>
      <div className="new-project-title">新建项目</div>
      <ul className="new-project-ul">
        {arr.map((item, index) => (
          <Fragment key={item.txt}>
            <li
              className={`${item.class} ${
                item.type !== "input" ? " np-ul-magin" : ""
              }`}
            >
              {item.type === "select" ? (
                <SelectComponent txt={item.txt} />
              ) : item.type === "input" ? (
                <InputComponent txt={item.txt} />
              ) : (
                <TextAreaComponent txt={item.txt} />
              )}
            </li>
            {item.type === "input" ? <li className="np-ul-error">dddd</li> : ""}
          </Fragment>
        ))}
      </ul>
      <div className="new-project-btn">
        <div className="np-btn-cancel">取消</div>
        <div className="np-btn-sure linear-gradient-btn-hover">确定</div>
      </div>
    </div>
  );
};
export default NewProject;
