import React, { Component, Fragment } from "react";
import { history } from "../../App";
import api from "../../fetch/fetch";
import { handleFetchGet } from "../../request/request";
import "../../style/overviewInfo";

const routeObj = {
  微生物群落多样性组成谱分析: "/analysis/diversityAnalysis",
  真核有参转录组分析: "/analysis/transcriptome"
};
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
                className={`pr-li-label${
                  props.type && index <= 2 ? "" : " hide"
                }`}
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
        {props.arr.length !== 0 &&
          props.arr.map((val, index) => (
            <li
              className={`analysis-recommend-li${
                val.analysis_apply_name === "真核有参转录组分析" ||
                val.name === "val.name"
                  ? " hide"
                  : ""
              }`}
              onClick={() => props.fn(val.analysis_apply_name || val.name)}
              key={val.analysis_apply_name + index}
            >
              <div className="ar-li-block">
                <div className="arl-block-img">
                  <img
                    className="arlb-img-item"
                    src={
                      val.applysis_apply_pngpath
                        ? val.applysis_apply_pngpath
                        : val.pngpath
                    }
                  />
                  {/* <div className="arlb-img-item"></div> */}
                </div>
                <div className="arl-block-content">
                  <div className="arlb-content-title">
                    <span className="arlbc-title-item1">
                      {val.analysis_apply_name
                        ? val.analysis_apply_name
                        : val.name}
                    </span>
                    <span className="arlbc-title-item2">
                      {val.analysis_apply_createtime
                        ? val.analysis_apply_createtime
                        : val.time}
                    </span>
                  </div>
                  <div className="arlb-content-feature">
                    {val.analysis_apply_description
                      ? val.analysis_apply_description
                      : val.description}
                  </div>
                </div>
              </div>
              <img
                src={require("../../image/label.png")}
                className={`ar-li-label${
                  props.type && index <= 2 ? "" : " hide"
                }`}
              />
            </li>
          ))}
      </ul>
    </Fragment>
  );
};
// 状态转换
const stateTranform = state => {
  let status;
  if (state === "待运行") {
    status = "waiting";
  } else if (state === "失败") {
    status = "failed";
  } else if (state === "运行中") {
    status = "ongoing";
  } else if (state === "完成") {
    status = "successed";
  } else {
    status = state;
  }
  return status;
};

const judgeProcess = (type, state) => {
  let obj;
  state = stateTranform(state);
  switch (state) {
    case "successed":
      obj = {
        success: {
          class: " pplbpf-txt-success",
          icon: " pplbp-finish-succes",
          txt: "完成"
        },
        analysis: {
          class: "",
          icon: " pplbp-analyze-icon",
          txt: "分析"
        },
        fund: {
          class: "",
          icon: " pplbp-fund-icon",
          txt: "创建"
        }
      };
      break;
    case "failed":
      obj = {
        success: {
          class: " pplbpf-txt-fail",
          icon: " pplbp-finish-fail",
          txt: "失败"
        },
        analysis: {
          class: "",
          icon: " pplbp-analyze-icon",
          txt: "分析"
        },
        fund: {
          class: "",
          icon: " pplbp-fund-icon",
          txt: "创建"
        }
      };
      break;
    case "ongoing":
      obj = {
        success: {
          class: "",
          icon: " pplbp-finish-unsuccess",
          txt: "完成"
        },
        analysis: {
          class: " applbpa-box-txting",
          icon: " pplbp-analyze-iconing",
          txt: "分析"
        },
        fund: {
          class: "",
          icon: " pplbp-fund-icon",
          txt: "创建"
        }
      };
      break;
    case "waiting":
      obj = {
        success: {
          class: "",
          icon: " pplbp-finish-unsuccess",
          txt: "完成"
        },
        analysis: {
          class: "",
          icon: " pplbp-analyze-icon",
          txt: "分析"
        },
        fund: {
          class: " pplbp-fund-txting",
          icon: " pplbp-fund-iconing",
          txt: "创建"
        }
      };
      break;
  }
  return obj;
};

// 转为技术状态
const supportState = state => {
  let obj = {};
  if (state === "待运行") {
    obj.status = "待拷贝";
  } else if (state === "失败") {
    obj.status = "拷贝失败";
  } else if (state === "运行中") {
    obj.status = "拷贝中";
  } else if (state === "完成") {
    obj.status = "拷贝成功";
  }
  return obj;
};

// 项目进展
const Process = props => {
  return (
    <Fragment>
      <div className="plot-project-more">
        <div className="batch-title">{props.txt}</div>
        <div onClick={props.more}>查看更多></div>
      </div>
      <ul className="plot-project clear">
        {props.arr.length &&
          props.arr.map((val, index) => {
            let state = val.plot_project_state
              ? val.plot_project_state
              : val.analysis_project_state;
            let result = judgeProcess(props.type, state);
            return (
              <li
                key={val.project_id ? val.project_id : val.analysis_project_id}
                onClick={() => props.fn(props.type, val)}
                className="fl plot-project-li"
              >
                <div
                  className={`pp-li-number ${
                    props.type === "analysis" ? " pp-li-number-analysis" : ""
                  }`}
                >
                  编号：
                  <span>
                    {val.project_id ? val.project_id : val.analysis_project_id}
                  </span>
                </div>
                <div className="pp-li-block">
                  <div className="ppl-block-img">
                    <div
                      className={`pplb-img-item ${
                        val.icon_type ? val.icon_type : " hide"
                      }`}
                    ></div>
                    <img
                      src={val.icon}
                      className={`pplb-img-analysis${
                        val.icon_type ? " hide" : ""
                      }`}
                      alt=""
                    />
                  </div>
                  <div className="ppl-block-content">
                    <div className="pplb-content-time">
                      <div
                        className={`pplbc-time-item1${
                          val.tool_name ? "" : " hide"
                        }`}
                      >
                        {val.tool_name
                          ? val.tool_name
                          : val.analysis_project_name}
                      </div>
                      <div className="pplbc-time-item2">
                        {val.plot_project_starttime
                          ? val.plot_project_starttime
                          : val.analysis_project_createtime}
                      </div>
                    </div>
                    <div style={{ position: "relative", width: "83%" }}>
                      <div
                        className="ppl-block-progress"
                        style={{ justifyContent: "space-between" }}
                      >
                        <div className="pplb-progress-fund">
                          <div className={`${result.fund.icon}`}></div>
                          <div
                            className={`pplbp-fund-txt ${result.fund.class}`}
                          >
                            {result.fund.txt}
                          </div>
                        </div>
                        <div className="pplb-progress-analyze">
                          <div className={`${result.analysis.icon}`}></div>
                          <div
                            className={`pplbp-analyze-txt ${result.analysis.class}`}
                          >
                            {result.analysis.txt}
                          </div>
                        </div>
                        <div className="pplb-progress-finish">
                          <div className={`${result.success.icon}`}></div>
                          <div
                            className={`pplbp-finish-txt ${result.success.class}`}
                          >
                            {result.success.txt}
                          </div>
                        </div>
                      </div>
                      <div className="process-border"></div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        {/* <li className="fl new-add-box">
            <div className="new-add">
                <div>
                    <img src={require('../../image/new_ project.png')}  className="new-add-item1" alt=""/>
                    <div className="new-add-item2">新建项目</div>
                </div>
            </div>
        </li> */}
      </ul>
    </Fragment>
  );
};
const plotAnalysis = [
  {
    name: "plotCommend",
    api: api.plotrecommon
  },
  {
    name: "plotApply",
    api: api.plotapply
  },
  // {
  //   name: "plotProcess",
  //   api: api.plotprocess
  // },
  {
    name: "analysisCommend",
    api: api.recommon
  },
  {
    name: "analysisApply",
    api: api.record
  }
  // {
  //   name: "analysisProcess",
  //   api: api.process
  // }
];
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
    this.storageSpace();
    plotAnalysis.forEach((item, index) => {
      this.plotrecommonFn(item);
    });
  }

  // 存储空间
  storageSpace = () => {
    handleFetchGet(api.storage)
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
  plotrecommonFn = obj => {
    handleFetchGet(obj.api)
      .then(res => {
        if (res.data.code === 2000) {
          if (
            obj.name === "analysisProcess" &&
            sessionStorage.getItem("role") !== "support"
          ) {
            this.setState({
              [obj.name]: res.data.data_list.filter(
                (item, index) => item.datasource !== "未知"
              )
            });
          } else {
            this.setState({
              [obj.name]: res.data.data_list
            });
          }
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
  goProjectDetail = (type, val) => {
    let params;
    if (type === "plot") {
      params = {
        en_name: val.icon_type
      };
    } else {
      params = {
        dataSource: val.datasource,
        img: val.icon
      };
    }
    history.push({
      pathname: "/backend/itemWrap/drawProjectWrap/projectDetail",
      state: {
        status:
          type !== "plot"
            ? supportState(val.analysis_project_state).status
            : "",
        type:
          type === "plot"
            ? type
            : val.datasource === "未知"
            ? "technique"
            : type,
        project_id: type === "plot" ? val.project_id : val.analysis_project_id,
        project_state:
          type === "plot"
            ? val.plot_project_state
            : stateTranform(val.analysis_project_state),
        ...params
      }
    });
  };

  // 前往绘图/分析
  forward = route => {
    history.push(route);
  };

  // 项目进展查看更多
  more = route => {
    history.push(routeObj[route]);
    // history.push(route);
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
                      className={`progress-start${
                        this.state.storage &&
                        parseInt(this.state.storage.percent.replace(/%/, "")) >=
                          100
                          ? " progress-end"
                          : ""
                      }`}
                      style={{
                        width:
                          this.state.storage &&
                          this.state.storage.percent &&
                          parseInt(
                            this.state.storage.percent.replace(/%/, "")
                          ) >= 100
                            ? "100%"
                            : this.state.storage
                            ? this.state.storage.percent
                            : "0%"
                      }}
                    ></div>

                    {/* <div className=""></div> */}
                    {/* <div className="progress-start"></div> */}
                  </div>
                  <div className="progress-item2">
                    {this.state.storage
                      ? parseInt(this.state.storage.percent.replace(/%/, "")) >=
                        100
                        ? "100%"
                        : this.state.storage.percent
                      : "0.00%"}
                  </div>
                </div>
              </div>
            </div>
            {/* <div className="flow">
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
                    <div className="progress-end"></div>
                  </div>
                  <div className="progress-item2">0%</div>
                </div>
              </div>
            </div> */}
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
          {/* <div
            onClick={() => this.tabTitle(3)}
            className={`project-box${this.state.tab === 3 ? " active" : ""}`}
          >
            <div
              className={`project${
                this.state.tab === 3 ? " project-active" : ""
              }`}
            ></div>
            <div className="project-txt">项目进展</div>
          </div> */}
        </div>
        {/* 推荐/记录 */}
        <div className={`${this.state.tab === 1 ? "" : "hide"}`}>
          <div className={`${this.state.plotCommend.length ? "" : "hide"}`}>
            <PlotRecommend
              {...{
                type: true,
                title: "云图汇推荐",
                fn: this.plotFn,
                arr: this.state.plotCommend
              }}
            />
          </div>
          <div
            className={`batch-title-margin ${
              this.state.analysisCommend.length ? "" : " hide"
            }`}
          >
            <AnalysisRecommend
              {...{
                type: true,
                title: "云分析推荐",
                fn: this.more,
                // fn: () => {
                //   this.more("/analysis/diversityAnalysis");
                // },
                arr: this.state.analysisCommend
              }}
            />
          </div>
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
          <div
            className={`batch-title-margin${
              this.state.analysisApply.length ? "" : " hide"
            }`}
          >
            <AnalysisRecommend
              {...{
                type: false,
                title: "云分析记录",
                fn: this.more,
                // fn: () => {
                //   this.more("/analysis/diversityAnalysis");
                // },
                arr: this.state.analysisApply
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
                  前往云图汇
                </div>
                <div
                  onClick={() => this.forward("/analysis/diversityAnalysis")}
                  className="prnb-content-item2"
                >
                  前往云分析
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* 项目进展
        {/* <div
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
            <Process
              {...{
                type: "plot",
                txt: "云图汇项目进展",
                more: () => {
                  this.more("/backend/itemWrap/drawProjectWrap");
                },
                fn: this.goProjectDetail,
                arr: this.state.plotProcess
              }}
            />
          </div>
          <div
            className={`batch-title-margin${
              this.state.analysisProcess.length ? "" : " hide"
            }`}
          >
            <Process
              {...{
                type: "analysis",
                txt: "云分析项目进展",
                more: () => {
                  this.more("/backend/itemWrap/analyseProject");
                },
                fn: this.goProjectDetail,
                arr: this.state.analysisProcess
              }}
            />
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
        </div> */}
      </div>
    );
  }
}
