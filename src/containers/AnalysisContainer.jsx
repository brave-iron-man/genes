import React, { Component } from "react";
import LeftNavBack from "../components/common/LeftNavBack";
import HeaderNavBar from "@component/common/HeaderNavBar";
import AnalysisRouter from "../routers/AnalysisRouter";
import { handleFetchGet } from "../request/request";
import { AnalysisRoutes } from "../utils/routes-config.js";
import "../style/diversityAnalysis";

class AnalysisContainer extends Component {
  state = {
    new_AnalysisRoutes: []
  };

  componentDidMount() {
    this.getSample();
  }

  getSample = () => {
    handleFetchGet("common/analysis/app_index/all").then(res => {
      if (res.data.code === 2000) {
        let arr = [];
        arr.push(AnalysisRoutes[0]);
        res.data.apps_list.forEach((item, index) => {
          if (
            item.app_name.slice(0, 3) ==
            AnalysisRoutes[index + 1].name.slice(0, 3)
          ) {
            arr.push(AnalysisRoutes[index + 1]);
          }
        });
        this.setState({
          new_AnalysisRoutes: arr
        });
      } else {
        message.error("暂无数据！");
      }
    });
  };

  render() {
    return (
      <div className="backend-container">
        {/* 头部导航栏 */}
        <div className="backend-nav-wrap">
          <HeaderNavBar background="black" width="100%" />
        </div>
        {/* 左侧导航栏 */}
        <div className="left-nav-box">
          <LeftNavBack
            props={this.props}
            backendRoutes={this.state.new_AnalysisRoutes}
            navType="analysis"
          />
        </div>
        {/* 中间内容 */}
        <div className="backend-center">
          <AnalysisRouter />
        </div>
      </div>
    );
  }
}

export default AnalysisContainer;
