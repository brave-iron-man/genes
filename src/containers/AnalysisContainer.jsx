import React, { Component } from "react";
import BackendNav from "../components/common/BackendNav";
import LeftNavBack from "../components/common/LeftNavBack";
import AnalysisRouter from "../routers/AnalysisRouter";
import { handleFetchGet } from "../request/request";
import { AnalysisRoutes } from "../utils/routes-config.js";

const menu_list = [
  "微生物多样性分析",
  "真核有参转录组分析",
  "BSA性状定位分析",
  "单细胞浏览器"
];

class AnalysisContainer extends Component {
  state = {
    list_data: [],
    AnalysisRoutes_right: []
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
          if (item.app_name.slice(0, 3) == menu_list[index].slice(0, 3)) {
            arr.push(AnalysisRoutes[index + 1]);
          }
        });
        this.setState({
          AnalysisRoutes_right: arr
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
          <BackendNav isShow={true} />
        </div>
        {/* 左侧导航栏 */}
        <div className="left-nav-box">
          <LeftNavBack
            props={this.props}
            backendRoutes={this.state.AnalysisRoutes_right}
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
