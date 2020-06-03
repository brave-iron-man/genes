import React, { Component } from "react";
import BackendNav from "../components/common/BackendNav";
import LeftNavBack from "../components/common/LeftNavBack";
import ProjectManageRouter from "../routers/ProjectManageRouter";
import {
  projectManageRoutes,
  projectManageOperateRoutes,
  projectManageTecRoutes
} from "../utils/routes-config.js";
import { backendContext } from "./methodsContext";
import { handleFetchGet } from "../request/request";
import "../style/backendContainer";

export default class ProjectManageContainer extends Component {
  render() {
    return (
      <div className="backend-container">
        {/* 头部导航栏 */}
        <div className="backend-nav-wrap">
          <BackendNav isShow={true} />
        </div>
        {/* 左侧导航栏 */}
        <div className="left-nav-box">
          <LeftNavBack
            props={this.props}
            backendRoutes={
              sessionStorage.getItem("role") === "support"
                ? projectManageTecRoutes
                : sessionStorage.getItem("role") === "operator"
                ? projectManageOperateRoutes
                : projectManageRoutes
            }
            navType="project"
            defaultOpenKeysBool={true}
            openKeysArr={["projectList", "projectData", "projectManage"]}
          />
        </div>
        <div className="backend-center">
          <ProjectManageRouter />
        </div>
      </div>
    );
  }
}
