import React, { useState, Fragment } from "react";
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
  const [operate, setOperate] = useState(0);
  const operateFn = state => {
    console.log(state);
    setOperate(state);
  };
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
      {sessionStorage.getItem("admin") === "false" &&
      sessionStorage.getItem("role") === "operator" ? (
        <Fragment>
          <div className={operate === 1 ? "" : " hide"}>
            <ProjectNodata />
          </div>
          <div className={operate === 2 ? "" : " hide"}>
            <OperateMange operateFn={operateFn} />
          </div>
        </Fragment>
      ) : sessionStorage.getItem("admin") === "false" &&
        sessionStorage.getItem("role") === "support" ? (
        <TecManage />
      ) : (
        ""
      )}
    </div>
  );
};
export default ProjectManage;
