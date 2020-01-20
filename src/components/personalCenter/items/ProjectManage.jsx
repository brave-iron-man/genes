import React, { useState } from "react";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import ProjectNodata from "../../common/ProjectNodata";
import OperateMange from "./OperateManage";
import TecManage from "./TecManage";
import api from "../../../fetch/manageApi";
import { handleFetchGet, handleFetchPost } from "../../../request/request";
import "../../../style/itemWrapCommon";
import "../../../style/analyseProject";
const bread = ["项目中心", "项目管理"];
const ProjectManage = () => {
  return (
    <div className="analyse-project item-wrap-common" style={{ padding: 0 }}>
      <div
        style={{
          margin: "0 30px",
          padding: "30px 0",
          borderBottom: "1px solid rgba(0, 0, 0, 0.1)"
        }}
      >
        <BreadcrumbOwn breadcrumb={bread} />
      </div>
      <ProjectNodata />
      {/* <OperateMange /> */}
      {/* <TecManage /> */}
    </div>
  );
};
export default ProjectManage;
