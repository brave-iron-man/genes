import React from "react";
import { message } from "antd";
import { handleFetchPostJson } from "../../../request/request";

const storageRequest = params => {
  params["project_info"]["user_name"] = localStorage.getItem("userName");
  if (params.args_info !== null) {
    if (params.args_info && params.args_info.source) {
      params["args_info"]["type"] = "png";
    }
  }

  handleFetchPostJson("reports/", params).then(res => {
    if (res.data.code === 2000) {
      message.success(res.data.messages ? res.data.messages : "存入成功");
    } else {
      message.error(res.data.messages ? res.data.messages : "存入失败");
    }
  });
};

const StorageReport = props => {
  const storageClick = () => {
    props.storageButton();
  };

  return (
    <div className="storage-report-container">
      <div onClick={storageClick} className="storage-button">
        存入报告
      </div>
    </div>
  );
};

export { StorageReport, storageRequest };
