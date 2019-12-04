import React, { Component, Fragment } from "react";
import { history } from "../../App";
import api from "../../fetch/fetch";
import { GETSERIALIZE } from "../../request/request";
import "../../style/overviewInfo";
// 绘图推荐、记录
const PlotRecommend = props => {
  return (
    <Fragment>
      <div className="batch-title">{props.title}</div>
      <ul className="plot-recommend clear">
        {props.arr.length !== 0 &&
          props.arr.map((val, index) => (
            <li
              key={val.icon_tag}
              onClick={() => props.fn(val.icon_tag)}
              className="fl plot-recommend-li"
            >
              <div className="pr-li-block">
                <div className="prl-block-img">
                  <div className={"prlb-img-item " + val.icon_tag}></div>
                </div>
                <div className="prlb-content">
                  <div className="prlb-content-title">
                    <div className="prlbc-title-item1">{val.plot_name}</div>
                    <div className="prlbc-title-item2">{val.plot_ctime}</div>
                  </div>
                  <div className="clear prlb-content-tag">
                    <div className="fl prlbc-tag-item1">
                      {val.plot_func_class}
                    </div>
                    <div className="fl prlbc-tag-item2">{val.plot_class}</div>
                  </div>
                  <div className="prl-block-feature">{val.plot_instro}</div>
                </div>
              </div>
              <img
                src={require("../../image/label.png")}
                alt=""
                className={`pr-li-label${props.type ? "" : " hide"}`}
              />
            </li>
          ))}
      </ul>
    </Fragment>
  );
};
// 云分析推荐、记录
const AnalysisRecommend = props => {
  return (
    <Fragment>
      <div className="batch-title">{props.title}</div>
      <ul className="analysis-recommend clear">
        <li className="analysis-recommend-li">
          <div className="ar-li-block">
            <div className="arl-block-img">
              <div className="arlb-img-item"></div>
            </div>
            <div className="arl-block-content">
              <div className="arlb-content-title">
                <span className="arlbc-title-item1">微生物多样性分析</span>
                <span className="arlbc-title-item2">2019/05/08</span>
              </div>
              <div className="arlb-content-feature">
                用于反映原始数据分布的特征。
              </div>
            </div>
          </div>
          <img
            src={require("../../image/label.png")}
            className={`ar-li-label${props.type ? "" : " hide"}`}
          />
        </li>
      </ul>
    </Fragment>
  );
};
export default class OverviewInfo extends Component {
  constructor(props) {
    super(props);
    // console.log(props);
    this.state = {
      tab: 1, //推荐、应用、进展切换
      plotCommend: [], //推荐
      plotApply: [], //应用
      plotProcess: [], //进展
      analysisCommend: [], //推荐
      analysisApply: [], //应用
      analysisProcess: [] //进展
    };
  }

  componentDidMount() {
    this.plotrecommonFn();
    this.plotapplyFn();
    this.plotprocessFn();
    this.storageSpace();
  }

  // 存储空间
  storageSpace = () => {
    GETSERIALIZE(api.storage)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            storage: res.data
          });
        }
      })
      .catch(err => {});
  };

  // 推荐、记录、进展tab
  tabTitle = index => {
    this.setState({
      tab: index
    });
  };

  //最新推荐
  plotrecommonFn = () => {
    GETSERIALIZE(api.plotrecommon)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            plotCommend: res.data.data_list
          });
        }
      })
      .catch(err => {});
  };

  //项目记录
  plotapplyFn = () => {
    GETSERIALIZE(api.plotapply).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          plotApply: res.data.data_list
        });
      }
    });
  };

  // 项目进展
  plotprocessFn = () => {
    GETSERIALIZE(api.plotprocess)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            plotProcess: res.data.data_list
          });
        }
      })
      .catch(err => {});
  };

  //跳转到对应的图形案例
  plotFn = val => {
    history.push({
      pathname: "/chart/" + val
    });
  };
  //去項目详情
  goProjectDetail = val => {
    history.push({
      pathname: "/backend/itemWrap/drawProjectWrap/projectDetail",
      state: {
        type: "plot",
        project_id: val.project_id,
        project_state: val.plot_project_state,
        en_name: val.icon_type
      }
    });
  };

  // 前往绘图/分析
  forward = route => {
    history.push(route);
  };

  // 项目进展查看更多
  more = route => {
    history.push(route);
  };
  render() {
    return (
      <div className="overview">
        <div className="title">信息总览</div>
        {/* 信息总览 */}
        <div className="info">
          {/* 用户信息 */}
          <div className="user">
            {/* 头像 */}
            <div className="user-item1">
              <img
                alt=""
                src={this.props.args.avatar}
                className={`avatar${
                  this.props.args.avatar ? " inline-show" : " hide"
                }`}
              />
            </div>
            <div className="user-item2">
              <div className="name">{this.props.args.username}</div>
              <div
                className={`unsign${
                  this.props.args.start
                    ? this.props.args.sign
                      ? " sign show"
                      : " show"
                    : " hide"
                }`}
                onClick={this.props.args.signFn}
              >
                {this.props.args.sign ? "已签到" : "签到"}
              </div>
            </div>
            <div className="user-item3">
              <div>
                <div className="all">累计签到</div>
                <div style={{ height: "27px" }}>
                  <span className="time inline-show">
                    {this.props.args.day}
                  </span>
                  <span className="day">天</span>
                </div>
              </div>
            </div>
            <div className="user-item4">
              <div className="get">已获得云贝</div>
              <div style={{ height: "27px" }}>
                <span className="amount show">{this.props.args.money}</span>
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
                    {this.state.storage
                      ? this.state.storage.storage.replace(/M/, "MB")
                      : "0MB"}
                  </span>
                  <span style={{ margin: "0 5px" }}>/</span>
                  <span className="size-item3">
                    {this.state.storage
                      ? this.state.storage.total_storage.replace(/G/, "GB")
                      : "0GB"}
                  </span>
                </div>

                <div className="progress">
                  <div className="progress-item1">
                    <div className="progress-bottom"></div>
                    <div
                      className="progress-start"
                      style={{
                        width: this.state.storage && this.state.storage.percent
                      }}
                    ></div>

                    {/* <div className=""></div> */}
                    {/* <div className="progress-start"></div> */}
                  </div>
                  <div className="progress-item2">
                    {this.state.storage ? this.state.storage.percent : "0.00%"}
                  </div>
                </div>
              </div>
            </div>
            <div className="flow">
              <div className="flow-padding">
                <div className="title">数据流量</div>
                <div className="size">
                  <span className="size-item1">0</span>
                  <span className="size-item2">MB</span>/
                  <span className="size-item3">10GB</span>
                </div>
                <div className="progress">
                  <div className="progress-item1">
                    <div className="progress-bottom"></div>
                    <div className=""></div>
                    {/* <div className="progress-end"></div> */}
                  </div>
                  <div className="progress-item2">0%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* 推荐、记录、进展tab */}
        <div className="tab-title">
          <div
            onClick={() => this.tabTitle(1)}
            className={`recommend-box${this.state.tab === 1 ? " active" : ""}`}
          >
            <div
              className={`recommend${
                this.state.tab === 1 ? " recommend-active" : ""
              }`}
            ></div>
            <div className="recommend-txt">最新推荐</div>
          </div>
          <div
            onClick={() => this.tabTitle(2)}
            className={`record-box${this.state.tab === 2 ? " active" : ""}`}
          >
            <div
              className={`record${
                this.state.tab === 2 ? " record-active" : ""
              }`}
            ></div>
            <div className="record-txt">应用记录</div>
          </div>
          <div
            onClick={() => this.tabTitle(3)}
            className={`project-box${this.state.tab === 3 ? " active" : ""}`}
          >
            <div
              className={`project${
                this.state.tab === 3 ? " project-active" : ""
              }`}
            ></div>
            <div className="project-txt">项目进展</div>
          </div>
        </div>
        {/* 推荐/记录 */}
        <div className={`${this.state.tab === 1 ? "" : "hide"}`}>
          <PlotRecommend
            {...{
              type: true,
              title: "云图汇推荐",
              fn: this.plotFn,
              arr: this.state.plotCommend
            }}
          />
          <AnalysisRecommend
            {...{
              type: true,
              title: "云分析推荐"
            }}
          />
        </div>
        {/* 推荐/记录 */}
        <div
          className={`${
            this.state.tab === 2
              ? !this.state.plotApply.length && !this.state.analysisApply.length
                ? "record-process-height"
                : ""
              : " hide"
          }`}
        >
          <div className={`${this.state.plotApply.length ? "" : "hide"}`}>
            <PlotRecommend
              {...{
                type: false,
                title: "云图汇记录",
                fn: this.plotFn,
                arr: this.state.plotApply
              }}
            />
          </div>
          <div className={`${this.state.analysisApply.length ? "" : "hide"}`}>
            <AnalysisRecommend
              {...{
                type: false,
                title: "云分析记录"
              }}
            />
          </div>
          <div
            className={`plot-recommend-nodata${
              !this.state.plotApply.length && !this.state.analysisApply.length
                ? ""
                : " hide"
            }`}
          >
            <div className="pr-nodata-block">
              <img
                src={require("../../image/nodata_record.png")}
                className="prn-block-img"
              />
              <div className="prn-block-content">
                <div
                  onClick={() => this.forward("/chart/")}
                  className="prnb-content-item1"
                >
                  前往云图绘
                </div>
                <div
                  onClick={() =>
                    this.forward(
                      "/analysis/microbiologicalAnalysis/diversityAnalysis"
                    )
                  }
                  className="prnb-content-item2"
                >
                  前往云分析
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* 项目进展 */}
        <div
          className={`plot-project-container${
            this.state.tab === 3
              ? !this.state.plotProcess.length &&
                !this.state.analysisProcess.length
                ? " record-process-height"
                : ""
              : " hide"
          }`}
        >
          <div className={`${this.state.plotProcess.length ? "" : "hide"}`}>
            <div className="plot-project-more">
              <div className="batch-title">云图绘项目进展</div>
              <div
                onClick={() => this.more("/backend/itemWrap/drawProjectWrap")}
              >
                查看更多>
              </div>
            </div>
            <ul className="plot-project clear">
              {this.state.plotProcess.length !== 0 &&
                this.state.plotProcess.map((val, index) => (
                  <li
                    key={val.project_id}
                    onClick={() => this.goProjectDetail(val)}
                    className="fl plot-project-li"
                  >
                    <div className="pp-li-number">
                      编号：<span>{val.project_id}</span>
                    </div>
                    <div className="pp-li-block">
                      <div className="ppl-block-img">
                        <div className={"pplb-img-item " + val.icon_type}></div>
                      </div>
                      <div className="ppl-block-content">
                        <div className="pplb-content-time">
                          <div className="pplbc-time-item1">
                            {val.tool_name}
                          </div>
                          <div className="pplbc-time-item2">
                            {val.plot_project_starttime}
                          </div>
                        </div>
                        <div style={{ position: "relative", width: "83%" }}>
                          <div
                            className="ppl-block-progress"
                            style={{ justifyContent: "space-between" }}
                          >
                            <div className="pplb-progress-fund">
                              <div className="pplbp-fund-icon"></div>
                              <div className="pplbp-fund-txt">创建</div>
                            </div>
                            <div className="pplb-progress-analyze">
                              <div className="pplbp-analyze-icon"></div>
                              <div className="pplbp-analyze-txt">分析</div>
                            </div>
                            <div className="pplb-progress-finish">
                              <div
                                className={`pplbp-finish-succes${
                                  val.plot_project_state === "failed"
                                    ? " pplbp-finish-fail"
                                    : ""
                                }`}
                              ></div>
                              <div
                                className={` pplbp-finish-txt${
                                  val.plot_project_state === "successed"
                                    ? " pplbpf-txt-success"
                                    : val.plot_project_state === "failed"
                                    ? " pplbpf-txt-fail"
                                    : ""
                                }`}
                              >
                                {val.plot_project_state === "successed"
                                  ? "完成"
                                  : val.plot_project_state === "failed"
                                  ? "失败"
                                  : ""}
                              </div>
                            </div>
                          </div>
                          <div className="process-border"></div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              {/* <li className="fl new-add-box">
                  <div className="new-add">
                      <div>
                          <img src={require('../../image/new_ project.png')}  className="new-add-item1" alt=""/>
                          <div className="new-add-item2">新建项目</div>
                      </div>
                  </div>
              </li> */}
            </ul>
          </div>
          <div className={`${this.state.analysisProcess.length ? "" : "hide"}`}>
            <div className="plot-project-more">
              <div className="batch-title">云分析项目进展</div>
              <div
                onClick={() => this.more("/backend/itemWrap/analyseProject")}
              >
                查看更多>
              </div>
            </div>
            <ul className="plot-project clear">
              <li className="fl plot-project-li">
                <div className="pp-li-number">
                  编号：<span>2019120411DRMJ</span>
                </div>
                <div className="pp-li-block">
                  <div className="ppl-block-img">
                    <img
                      src={require("../../image/microbial_diversity.png")}
                      style={{ display: "block", margin: "0 auto" }}
                    />
                    {/* <div className="pplb-img-item"></div> */}
                  </div>
                  <div className="ppl-block-content">
                    <div className="pplb-content-time">
                      <div className="pplbc-time-item1">微生物多样性</div>
                      <div className="pplbc-time-item2">
                        2019/12/04 14:41:20
                      </div>
                    </div>
                    <div style={{ position: "relative", width: "83%" }}>
                      <div
                        className="ppl-block-progress"
                        style={{ justifyContent: "space-between" }}
                      >
                        <div className="pplb-progress-fund">
                          <div className="pplbp-fund-icon"></div>
                          <div className="pplbp-fund-txt">创建</div>
                        </div>
                        <div className="pplb-progress-analyze">
                          <div className="pplbp-analyze-icon"></div>
                          <div className="pplbp-analyze-txt">分析</div>
                        </div>
                        <div className="pplb-progress-finish">
                          <div className="pplbp-finish-succes"></div>
                          <div className="pplbpf-txt-success">完成</div>
                        </div>
                      </div>
                      <div className="process-border"></div>
                    </div>
                  </div>
                </div>
              </li>
              {/* <li className="fl new-add-box">
                  <div className="new-add">
                      <div>
                          <img src={require('../../image/new_ project.png')}  className="new-add-item1" alt=""/>
                          <div className="new-add-item2">新建项目</div>
                      </div>
                  </div>
              </li> */}
            </ul>
          </div>
          <div
            className={`plot-project-nodata${
              !this.state.plotProcess.length &&
              !this.state.analysisProcess.length
                ? " "
                : " hide"
            }`}
          >
            <div className="pp-nodata-img">
              <img
                src={require("../../image/nodata_progress.png")}
                className="ppn-img-item1"
              />
              <div className="ppn-img-item2">暂无数据</div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
