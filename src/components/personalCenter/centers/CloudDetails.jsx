import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import BreaddcrumbOwn from "../../common/BreadcrumbOwn";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import "../../../style/cloudDetails";

const CloudDetails = props => {
  const [md, setMd] = useState("");
  const goEditor = () => {
    history.push({
      pathname: "/backend/center/cloudeditor",
      state: {
        bread: props.location.state.editorBread,
        route: props.location.state.route,
        page: props.location.state.page,
        id: props.location.state.id,
        tag: props.location.state.tag,
        title: props.location.state.title,
        url: props.location.state.url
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
          <ReactMarkdown
            source={
              "# dddd g\ndfadf \n![](https://genescloud.oss-cn-shanghai.aliyuncs.com/web/doc/images/add.png)\n![](https://genescloud.oss-cn-shanghai.aliyuncs.com/web/doc/images/404.png)"
            }
            escapeHtml={false}
          />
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
