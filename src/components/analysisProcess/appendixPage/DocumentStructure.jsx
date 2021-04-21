import React from "react";
import { message } from "antd";
import { storageFn } from "../../../utils/utils";
import { history } from "../../../App";

if (!storageFn("token")) {
  message.error("请先登录!");
  history.push({
    pathname: "/login"
  });
}
const DocumentStructure = () => {
  return (
    <div className="appendix-container">
      <div className="details-content">
        <div className="content-body">
          <div className="top-title">文档结构</div>
          <div className="content-body-details">
            <p className="article-container">暂无 </p>
            <div className="content-list"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default DocumentStructure;
