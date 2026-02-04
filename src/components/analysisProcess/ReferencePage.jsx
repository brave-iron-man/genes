import React, { Component } from "react";
import { message } from "antd";
import { storageFn } from "../../utils/utils";
import { history } from "../../App";
import { referenceList } from "./printPreviewData";
import "../../style/referencePage";

if (!storageFn("token")) {
  message.error("请先登录!");
  history.push({
    pathname: "/login"
  });
}
class ReferencePage extends Component {
  render() {
    return (
      <div className="reference-container">
        <div className="details-content">
          <div className="top-title">参考文献</div>
          <div className="body-contents">
            {referenceList.map(item => {
              return <p key={item.key}>{item.detail}</p>;
            })}
          </div>
        </div>
      </div>
    );
  }
}

export default ReferencePage;
