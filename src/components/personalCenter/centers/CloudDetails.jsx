import React, { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import BreaddcrumbOwn from "../../common/BreadcrumbOwn";
import { history } from "../../../App";
import { handleFetchGet } from "../../../request/request";
import "../../../style/cloudDetails";

const CloudDetails = props => {
  const [md, setMd] = useState("");
  useEffect(() => {
    handleFetchGet(props.location.state.url + "?token=" + new Date().getTime())
      .then(res => {
        setMd(res.data);
      })
      .catch(err => {});
  }, []);
  const goEditor = () => {
    history.push({
      pathname: "/backend/center/cloudeditor",
      state: {
        ...props.location.state,
        type: "editor"
      }
    });
  };
  return (
    <div className="cloud-details">
      <div className="cloud-details-bread">
        <BreaddcrumbOwn breadcrumb={props.location.state.detailBread} />
      </div>
      <div className="cloud-details-main">
        <div className="cd-main-markdown">
          <ReactMarkdown source={md} escapeHtml={false} />
        </div>
        <div
          onClick={goEditor}
          className="cd-main-btn linear-gradient-btn-hover"
        >
          编辑
        </div>
      </div>
    </div>
  );
};
export default CloudDetails;
