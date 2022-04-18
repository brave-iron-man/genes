import React, { Component, Fragment } from "react";
import { Tabs } from "antd";
import { history } from "../../App";
import api from "../../fetch/fetch";
import { handleFetchGet } from "../../request/request";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import "../../style/overviewInfo";
const { TabPane } = Tabs;
const breadcrumb = ["项目中心", "项目概况"];
const plotAnalysis = [
  {
    name: "plotProcess",
    api: api.plotprocess
  },
  {
    name: "analysisProcess",
    api: api.process
  }
];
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
          icon: "icon-success",
          // icon: " pplbp-finish-succes",
          txt: "完成"
        },
        analysis: {
          class: "",
          icon: "icon-g_analyzing",
          // icon: " pplbp-analyze-icon",
          txt: "分析"
        },
        fund: {
          class: "",
          icon: "icon-g_form",
          // icon: " pplbp-fund-icon",
          txt: "创建"
        }
      };
      break;
    case "failed":
      obj = {
        success: {
          class: " pplbpf-txt-fail",
          icon: "icon-fail",
          // icon: " pplbp-finish-fail",
          txt: "失败"
        },
        analysis: {
          class: "",
          icon: "icon-g_analyzing",
          // icon: " pplbp-analyze-icon",
          txt: "分析"
        },
        fund: {
          class: "",
          icon: "icon-g_form",
          // icon: " pplbp-fund-icon",
          txt: "创建"
        }
      };
      break;
    case "ongoing":
      obj = {
        success: {
          class: "",
          icon: "icon-g_undone",
          // icon: " pplbp-finish-unsuccess",
          txt: "未完成"
        },
        analysis: {
          class: " applbpa-box-txting",
          icon: "icon-analyzing",
          // icon: " pplbp-analyze-iconing",
          txt: "分析中"
        },
        fund: {
          class: "",
          icon: "icon-g_form",
          // icon: " pplbp-fund-icon",
          txt: "创建"
        }
      };
      break;
    case "waiting":
      obj = {
        success: {
          class: "",
          icon: "icon-g_undone",
          // icon: " pplbp-finish-unsuccess",
          txt: "未完成"
        },
        analysis: {
          class: "",
          icon: "icon-g_analyzing",
          // icon: " pplbp-analyze-icon",
          txt: "分析"
        },
        fund: {
          class: " pplbp-fund-txting",
          icon: "icon-g_form",
          // icon: " pplbp-fund-iconing",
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

const Process = props => {
  return (
    <Fragment>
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
                    props.type === "inner" ? " pp-li-number-analysis" : ""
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
                          <IconFontSymbol
                            icon={result && result.fund && result.fund.icon}
                            style={{
                              position: "relative",
                              zIndex: 1,
                              display: "block",
                              fontSize: 20,
                              background: "#fff",
                              marginLeft: "auto",
                              marginRight: "auto"
                            }}
                          />
                          {/* <div className={`${result.fund.icon}`}></div> */}
                          <div
                            className={`pplbp-fund-txt ${
                              result && result.fund && result.fund.class
                            }`}
                          >
                            {result && result.fund && result.fund.txt}
                          </div>
                        </div>
                        <div className="pplb-progress-analyze">
                          <IconFontSymbol
                            icon={
                              result && result.analysis && result.analysis.icon
                            }
                            style={{
                              position: "relative",
                              zIndex: 1,
                              display: "block",
                              fontSize: 20,
                              background: "#fff",
                              marginLeft: "auto",
                              marginRight: "auto"
                            }}
                          />
                          {/* <div className={`${result.analysis.icon}`}></div> */}
                          <div
                            className={`pplbp-analyze-txt ${
                              result && result.analysis && result.analysis.class
                            }`}
                          >
                            {result && result.analysis && result.analysis.txt}
                          </div>
                        </div>
                        <div className="pplb-progress-finish">
                          <IconFontSymbol
                            icon={
                              result && result.success && result.success.icon
                            }
                            style={{
                              position: "relative",
                              zIndex: 1,
                              display: "block",
                              fontSize: 20,
                              background: "#fff",
                              marginLeft: "auto",
                              marginRight: "auto"
                            }}
                          />
                          {/* <div className={`${result.success.icon}`}></div> */}
                          <div
                            className={`pplbp-finish-txt ${
                              result && result.success && result.success.class
                            }`}
                          >
                            {result && result.success && result.success.txt}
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
      </ul>
    </Fragment>
  );
};
export default class ProjectOverview extends Component {
  state = {
    tab: "1",
    plotBool: true,
    plotProcess: [],
    analysisProcess: []
  };
  componentDidMount() {
    plotAnalysis.forEach((item, index) => {
      this.projectProcessFn(item);
    });
  }
  // 获取数据
  projectProcessFn = obj => {
    handleFetchGet(obj.api)
      .then(res => {
        if (res.data.code === 2000) {
          let plotObj =
            obj.name === "plotProcess"
              ? {
                  plotBool: res.data && res.data.data_list.length ? true : false
                }
              : {};
          // if (
          //   obj.name === "analysisProcess" &&
          //   localStorage.getItem("role") !== "support"
          // ) {
          //   this.setState({
          //     ...plotObj,
          //     [obj.name]: res.data.data_list.filter(
          //       (item, index) => item.datasource !== "未知"
          //     )
          //   });
          // } else {
          this.setState({
            ...plotObj,
            [obj.name]: res.data.data_list
          });
          // }
        }
      })
      .catch(err => {});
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
      pathname: "/project/projectList/detail",
      state: {
        status:
          type !== "plot"
            ? supportState(val.analysis_project_state).status
            : "",
        type:
          type === "plot"
            ? type
            : val.analysis_project_id.substr(0, 2) === "TR"
            ? "transcriptome"
            : val.analysis_project_id.substr(0, 2) === "BS"
            ? "bsaAnalysis"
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
  render() {
    const { tab, plotProcess, analysisProcess, plotBool } = this.state;
    return (
      <div
        className="overview"
        style={{ background: "#F2F2F2", height: "100%" }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: 48,
            paddingLeft: 20,
            marginBottom: 8,
            background: "#ffff"
          }}
        >
          <BreadcrumbOwn breadcrumb={breadcrumb} />
        </div>
        <div style={{ position: "relative", height: "calc(100% - 56px)" }}>
          <Tabs
            style={{ height: "100%" }}
            className="overview-tab"
            onChange={key => {
              this.setState({
                tab: key
              });
            }}
            defaultActiveKey={tab}
          >
            <TabPane
              key="1"
              tab={
                <span>
                  <IconFontSymbol
                    icon={tab === "1" ? "icon-drawing1" : "icon-drawing"}
                    style={{ marginRight: "5px", fontSize: 16 }}
                  />
                  云图汇项目进展
                </span>
              }
              style={{ height: "100%" }}
            >
              <div
                className="plot-project-container"
                style={{ height: "100%" }}
              >
                <div className={`${plotProcess.length ? "" : "hide"}`}>
                  <Process
                    {...{
                      type: "plot",
                      txt: "云图汇项目进展",
                      fn: this.goProjectDetail,
                      arr: plotProcess
                    }}
                  />
                </div>
                <div
                  className={`plot-project-nodata${
                    !plotBool && !plotProcess.length ? "" : " hide"
                  }`}
                  style={{ background: "#fff" }}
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
            </TabPane>
            <TabPane
              key="2"
              tab={
                <span>
                  <IconFontSymbol
                    icon={tab === "2" ? "icon-analysis3" : "icon-analysis"}
                    style={{ marginRight: "5px", fontSize: 16 }}
                  />
                  云分析项目进展
                </span>
              }
              style={{ height: "100%" }}
            >
              <div
                className="plot-project-container"
                style={{ height: "100%" }}
              >
                <div className={`${analysisProcess.length ? "" : " hide"}`}>
                  <Process
                    {...{
                      type: "inner",
                      txt: "云分析项目进展",
                      fn: this.goProjectDetail,
                      arr: analysisProcess
                    }}
                  />
                </div>
                <div
                  className={`plot-project-nodata${
                    !analysisProcess.length ? "" : " hide"
                  }`}
                  style={{ background: "#fff" }}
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
            </TabPane>
          </Tabs>
        </div>
      </div>
    );
  }
}
