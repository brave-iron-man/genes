import React, { Component, Fragment } from "react";
import { history } from "../../App";
import api from "../../fetch/fetch";
import { handleFetchGet } from "../../request/request";
import { getToolIconUrl, getLocalStorage } from "@util/commonMethod";
import "../../style/overviewInfo";

// const PlotRecommend = props => {
//   return (
//     <Fragment>
//       <div className="batch-title">{props.title}</div>
//       <ul className="plot-recommend clear">
//         {props.arr.length !== 0 &&
//           props.arr.map((val, index) => (
//             <li
//               key={val.icon_tag}
//               onClick={() => props.fn(val.icon_tag)}
//               className="fl plot-recommend-li"
//             >
//               <div className="pr-li-block">
//                 <div className="prl-block-img">
//                   <div
//                     className="prlb-img-item"
//                     style={{
//                       background: `url(${getToolIconUrl(
//                         val.icon_tag
//                       )}) no-repeat center`,
//                       backgroundSize: "cover"
//                     }}
//                   ></div>
//                 </div>
//                 <div className="prlb-content">
//                   <div className="prlb-content-title">
//                     <div className="prlbc-title-item1">{val.plot_name}</div>
//                     <div className="prlbc-title-item2">{val.plot_ctime}</div>
//                   </div>
//                   <div className="clear prlb-content-tag">
//                     <div className="fl prlbc-tag-item1">
//                       {val.plot_func_class}
//                     </div>
//                     <div className="fl prlbc-tag-item2">{val.plot_class}</div>
//                   </div>
//                   <div className="prl-block-feature">{val.plot_instro}</div>
//                 </div>
//               </div>
//               <img
//                 src={require("../../image/label.png")}
//                 className={`pr-li-label${
//                   props.type && index <= 2 ? "" : " hide"
//                 }`}
//               />
//             </li>
//           ))}
//       </ul>
//     </Fragment>
//   );
// };

// const AnalysisRecommend = props => {
//   return (
//     <Fragment>
//       <div className="batch-title">{props.title}</div>
//       <ul className="analysis-recommend clear">
//         {props.arr.length !== 0 &&
//           props.arr.map((val, index) => (
//             <li
//               className="analysis-recommend-li"
//               onClick={() => props.fn(val.analysis_apply_name || val.name)}
//               key={val.analysis_apply_name + index}
//             >
//               <div className="ar-li-block">
//                 <div className="arl-block-img">
//                   <img
//                     className="arlb-img-item"
//                     src={
//                       val.applysis_apply_pngpath
//                         ? val.applysis_apply_pngpath
//                         : val.pngpath
//                     }
//                   />
//                 </div>
//                 <div className="arl-block-content">
//                   <div className="arlb-content-title">
//                     <span className="arlbc-title-item1">
//                       {val.analysis_apply_name
//                         ? val.analysis_apply_name
//                         : val.name}
//                     </span>
//                     <span className="arlbc-title-item2">
//                       {val.analysis_apply_createtime
//                         ? val.analysis_apply_createtime
//                         : val.time}
//                     </span>
//                   </div>
//                   <div className="arlb-content-feature">
//                     {val.analysis_apply_description
//                       ? val.analysis_apply_description
//                       : val.description}
//                   </div>
//                 </div>
//               </div>
//               <img
//                 src={require("../../image/label.png")}
//                 className={`ar-li-label${
//                   props.type && index <= 2 ? "" : " hide"
//                 }`}
//               />
//             </li>
//           ))}
//       </ul>
//     </Fragment>
//   );
// };

const plotAnalysis = [
  {
    name: "plotCommend",
    api: api.plotrecommon
  },
  {
    name: "plotApply",
    api: api.plotapply
  },
  {
    name: "analysisCommend",
    api: api.recommon
  },
  {
    name: "analysisApply",
    api: api.record
  }
];

export default class OverviewInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tab: 1,
      plotCommend: [],
      plotApply: [],
      analysisCommend: [],
      analysisApply: [],
      userInfo: {}
    };
  }

  componentDidMount() {
    let userInfo = getLocalStorage("user_info", true);
    this.setState({
      userInfo
    });
    this.storageSpace();
    plotAnalysis.forEach(item => {
      this.plotrecommonFn(item);
    });
  }

  // 存储空间
  storageSpace = () => {
    handleFetchGet(api.storage).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          storage: res.data
        });
      }
    });
  };

  // 推荐、记录、进展tab
  tabTitle = index => {
    this.setState({
      tab: index
    });
  };

  //最新推荐
  plotrecommonFn = obj => {
    handleFetchGet(obj.api).then(res => {
      if (res.data.code === 2000) {
        if (
          obj.name === "analysisProcess" &&
          localStorage.getItem("role") !== "support"
        ) {
          this.setState({
            [obj.name]: res.data.data_list.filter(
              item => item.datasource !== "未知"
            )
          });
        } else {
          this.setState({
            [obj.name]: res.data.data_list
          });
        }
      }
    });
  };

  //跳转到对应的图形案例
  plotFn = val => {
    history.push({
      pathname: "/chart/" + val
    });
  };

  // 前往绘图/分析
  forward = route => {
    history.push(route);
  };

  // 项目进展查看更多
  more = () => {};

  render() {
    let {
      userInfo,
      storage
      // tab,
      // plotCommend,
      // analysisCommend,
      // plotApply,
      // analysisApply
    } = this.state;
    return (
      <div className="overview">
        <div className="title">信息总览</div>
        {/* 信息总览 */}
        <div className="info">
          {/* 用户信息 */}
          <div className="user">
            {/* 头像 */}
            <div className="user-item1">
              <img alt="avatar" src={userInfo.user_avatar} className="avatar" />
            </div>
            <div className="user-item2">
              <div className="name">{userInfo.username}</div>
            </div>
            <div className="user-item3">
              <div>
                <div className="all">累计签到</div>
                <div style={{ height: "27px" }}>
                  <span className="time inline-show">
                    {userInfo.user_sign_count}
                  </span>
                  <span className="day">天</span>
                </div>
              </div>
            </div>
            <div className="user-item4">
              <div className="get">已获得云贝</div>
              <div style={{ height: "27px" }}>
                <span className="amount show">{userInfo.user_yunbei}</span>
              </div>
            </div>
          </div>
          {/* 存储空间 */}
          <div className="storage">
            <div className="space">
              <div className="space-padding">
                <div className="title">存储空间</div>
                <div className="size">
                  <span className="size-item1">
                    {storage ? storage.storage.replace(/M/, "MB") : "0MB"}
                  </span>
                  <span style={{ margin: "0 5px" }}>/</span>
                  <span className="size-item3">
                    {storage ? storage.total_storage.replace(/G/, "GB") : "0GB"}
                  </span>
                </div>

                <div className="progress">
                  <div className="progress-item1">
                    <div className="progress-bottom"></div>
                    <div
                      className={`progress-start${
                        storage &&
                        parseInt(storage.percent.replace(/%/, "")) >= 100
                          ? " progress-end"
                          : ""
                      }`}
                      style={{
                        width:
                          storage &&
                          storage.percent &&
                          parseInt(storage.percent.replace(/%/, "")) >= 100
                            ? "100%"
                            : storage
                            ? storage.percent
                            : "0%"
                      }}
                    ></div>
                  </div>
                  <div className="progress-item2">
                    {storage
                      ? parseInt(storage.percent.replace(/%/, "")) >= 100
                        ? "100%"
                        : storage.percent
                      : "0.00%"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* 推荐、记录、进展tab */}
        {/* <div className="tab-title">
          <div
            onClick={() => this.tabTitle(1)}
            className={`recommend-box${tab === 1 ? " active" : ""}`}
          >
            <div
              className={`recommend${tab === 1 ? " recommend-active" : ""}`}
            ></div>
            <div className="recommend-txt">最新推荐</div>
          </div>
          <div
            onClick={() => this.tabTitle(2)}
            className={`record-box${tab === 2 ? " active" : ""}`}
          >
            <div className={`record${tab === 2 ? " record-active" : ""}`}></div>
            <div className="record-txt">应用记录</div>
          </div>
        </div> */}
        {/* 推荐/记录 */}
        {/* <div className={`${tab === 1 ? "" : "hide"}`}>
          <div className={`${plotCommend.length ? "" : "hide"}`}>
            <PlotRecommend
              {...{
                type: true,
                title: "云图汇推荐",
                fn: this.plotFn,
                arr: plotCommend
              }}
            />
          </div>
          <div
            className={`batch-title-margin ${
              analysisCommend.length ? "" : " hide"
            }`}
          >
            <AnalysisRecommend
              {...{
                type: true,
                title: "云分析推荐",
                fn: this.more,
                arr: analysisCommend
              }}
            />
          </div>
        </div> */}
        {/* 推荐/记录 */}
        {/* <div
          className={`${
            tab === 2
              ? !plotApply.length && !analysisApply.length
                ? "record-process-height"
                : ""
              : " hide"
          }`}
        >
          <div className={`${plotApply.length ? "" : "hide"}`}>
            <PlotRecommend
              {...{
                type: false,
                title: "云图汇记录",
                fn: this.plotFn,
                arr: plotApply
              }}
            />
          </div>
          <div
            className={`batch-title-margin${
              analysisApply.length ? "" : " hide"
            }`}
          >
            <AnalysisRecommend
              {...{
                type: false,
                title: "云分析记录",
                fn: this.more,
                arr: analysisApply
              }}
            />
          </div>
          <div
            className={`plot-recommend-nodata${
              !plotApply.length && !analysisApply.length ? "" : " hide"
            }`}
          >
            <div className="pr-nodata-block">
              <img
                src={require("../../image/nodata_record.png")}
                className="prn-block-img"
              />
              <div className="prn-block-content">
                <div
                  onClick={() => this.forward("/chart/ChartOverview")}
                  className="prnb-content-item1"
                >
                  前往云图汇
                </div>
                <div
                  onClick={() => this.forward("/analysis/overView")}
                  className="prnb-content-item2"
                >
                  前往云分析
                </div>
              </div>
            </div>
          </div>
        </div> */}
      </div>
    );
  }
}
