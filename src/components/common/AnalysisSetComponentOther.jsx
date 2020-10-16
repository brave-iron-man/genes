import React, { PureComponent } from "react";
import { Select, Popover, message, Tooltip, Icon, Modal } from "antd";
import PubSub from "pubsub-js";
import { IconFont } from "./IconFontComponent";
import NewGroup from "./NewGroup";
import { DelGroupTitle } from "../common/analysisCommon/FormComponent";
import processApi from "../../fetch/processApi";
import { handleFetchPostJson } from "../../request/request";
import { groupTranform } from "../../utils/utils";
import "../../style/analysisSetComponent";

export default class AnalysisSetComponentOther extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      visible: false,
      link: "",
      planArr: [],
      planValue: "",
      planOrigin: [],
      groupArr: [],
      recordValue: "origin",
      newPlan: true,
      groupVisible: false,
      recordCount: 0,
      tname: ""
    };
  }

  componentDidMount() {
    this.treatLink();
    let { isFirst, isSecond } = this.props;
    this.state.isFirst = isFirst;
    this.state.isSecond = isSecond;

    if (this.props.recordValue === "origin") {
      if (this.props.tag) {
        this.groupDetail("origin", {
          project_id: this.props.project_id,
          tag: true
        });
      } else {
        this.groupDetail("origin", {
          project_id: this.props.project_id
        });
      }
    } else {
      if (this.props.tag) {
        this.groupDetail("record", {
          chapter: this.props.chapter,
          project_id: this.props.project_id,
          record_id: this.props.recordValue,
          tag: true
        });
      } else {
        this.groupDetail("record", {
          project_id: this.props.project_id,
          chapter: this.props.chapter,
          record_id: this.props.recordValue
        });
      }
    }
  }
  componentDidUpdate(prevProps) {
    let value = this.state.recordValue;
    let { recordValue, newPlan, tag, isFirst, isSecond } = this.props;
    this.state.isFirst = isFirst;
    this.state.isSecond = isSecond;
    if (recordValue === "origin" && value !== recordValue) {
      if (tag) {
        this.groupDetail("origin", {
          project_id: this.props.project_id,
          tag: true
        });
      } else {
        this.groupDetail("origin", {
          project_id: this.props.project_id
        });
      }
    } else if (value !== recordValue) {
      if (tag) {
        this.groupDetail("record", {
          chapter: this.props.chapter,
          record_id: this.props.recordValue,
          project_id: this.props.project_id,
          tag: true
        });
      } else {
        this.groupDetail("record", {
          chapter: this.props.chapter,
          record_id: this.props.recordValue,
          project_id: this.props.project_id
        });
      }
    }
    if (newPlan !== prevProps.newPlan) {
      if (tag) {
        this.groupDetail("create", {
          project_id: this.props.project_id,
          tag: true
        });
      } else {
        this.groupDetail("create", {
          project_id: this.props.project_id
        });
      }

      this.treatLink();
    }
  }

  // 下载分组文件
  treatLink = () => {
    handleFetchPostJson(processApi.treat_link, {
      project_id: this.props.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({
          link: res.data.link
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 获取分组详情
  groupDetail = (type, params) => {
    handleFetchPostJson(processApi.group_detail, params).then(res => {
      let obj = {};
      if (
        res.data &&
        res.data.code === 2000 &&
        typeof res.data.detail === "object"
      ) {
        if (type === "record") {
          if (this.state.isFirst) {
            obj = {
              planValue: res.data.detail.treat1 ? res.data.detail.treat1 : "",
              groupArr: res.data.detail.arr1 ? res.data.detail.arr1 : []
            };
          } else if (this.state.isSecond) {
            if (res.data.detail.treat2) {
              obj = {
                planValue: res.data.detail.treat2 ? res.data.detail.treat2 : "",
                groupArr: res.data.detail.arr2 ? res.data.detail.arr2 : []
              };
            } else {
              this.groupDetail("origin", {
                project_id: this.props.project_id
              });
            }
          }

          this.props.saveAnalysisSet(res.data.detail);
        } else {
          let arr = [];
          res.data.detail.forEach(item => {
            arr.push(Object.keys(item)[0]);
          });
          obj = {
            planArr: arr.reverse(),
            planValue: type === "origin" ? arr[arr.length - 1] : arr[0],
            planOrigin: res.data.detail,
            groupArr: groupTranform(
              type === "origin"
                ? res.data.detail[0]
                : res.data.detail[arr.length - 1]
            )
          };
          this.props.saveAnalysisSet({
            treat: obj.planValue,
            arr: obj.groupArr
          });
        }
      } else {
        message.error(
          res.data.code === 2000 ? res.data.detail : res.data.message
        );
      }
      this.setState({
        ...obj,
        newPlan: this.props.newPlan,
        recordValue: this.props.recordValue
      });
    });
  };

  // 选择分组方案
  planSelect = value => {
    let obj = this.state.planOrigin.filter(
      item => Object.keys(item)[0] === value
    );
    this.setState({
      planValue: value,
      groupArr: groupTranform(obj[0])
    });
    this.props.saveAnalysisSet({
      treat: value,
      arr: groupTranform(obj[0])
    });
  };
  // 显示隐藏新建分组
  showNewGroup = () => {
    this.setState(state => ({
      visible: state.visible ? false : true
    }));
  };

  // 分组
  groupFn = (bool, index) => {
    let arr = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    arr[index].status = !bool;
    arr[index].list.forEach((item, i) => {
      arr[index].list[i].status = !bool;
    });
    this.setState({
      groupArr: arr
    });
    this.props.saveAnalysisSet({
      arr: arr,
      treat: this.state.planValue
    });
  };
  // 每组下的子集
  groupSubset = (bool, i, j) => {
    let arr = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    arr[i].list[j].status = !bool;
    let index = arr[i].list.findIndex((item, index) => item.status === true);
    arr[i].status = index !== -1 ? true : false;
    this.setState({
      groupArr: arr
    });
    this.props.saveAnalysisSet({
      arr: arr,
      treat: this.state.planValue
    });
  };

  // 统计分组数量
  statisticsGroup = (tname, bool, index) => {
    if (bool) return;
    this.setState({
      tname
    });
    handleFetchPostJson(processApi.record_count, {
      project_id: this.props.project_id,
      tname
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            groupVisible: true,
            recordCount: data.del_record_count
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 删除分组
  delGroup = type => {
    let { tname } = this.state;
    if (type === "ok") {
      handleFetchPostJson(processApi.del_treat, {
        project_id: this.props.project_id,
        tname
      })
        .then(({ data }) => {
          if (data.code === 2000) {
            message.success("删除成功！");
            this.props.delGroupFn && this.props.delGroupFn(tname);
            this.groupDetail("origin", {
              project_id: this.props.project_id
            });
            this.treatLink();
            PubSub.publish("delRecordAnalysis", {
              analysisType: this.props.analysisType
            });
            PubSub.publish("delRecordTask", {
              route: location.pathname,
              operateType: "setDelete",
              analysisType: this.props.analysisType
            });
          } else {
            message.error(data.message);
          }
        })
        .catch(err => {});
    }
    this.setState({
      groupVisible: false
    });
  };

  render() {
    let {
      link,
      groupArr,
      planArr,
      planValue,
      visible,
      planOrigin,
      delHide,
      groupVisible,
      recordCount
    } = this.state;
    return (
      <div className="analysis-set-component">
        <div className="as-component-scheme">
          <span className="title">分组方案</span>
          <div className="asc-scheme-content">
            <Select
              value={planValue}
              onChange={this.planSelect}
              className="ascs-content-select"
            >
              {!!planArr.length &&
                planArr.map((value, index) => (
                  <Select.Option value={value} key={value}>
                    {/* {value} */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                    >
                      <span>{value}</span>

                      <Icon
                        type="delete"
                        className={`ascsc-select-del${delHide ? " hide" : ""}`}
                        onClick={e => {
                          e.stopPropagation();
                          this.statisticsGroup(
                            value,
                            index === planArr.length - 1,
                            index
                          );
                        }}
                        style={{
                          cursor: "pointer",
                          // color: "#ccc"
                          color:
                            index === planArr.length - 1 ? "#ccc" : "#53a9ff"
                        }}
                      />
                    </div>
                  </Select.Option>
                ))}
            </Select>
            <Tooltip title="新建分组方案">
              <div className="ascs-content-group" onClick={this.showNewGroup}>
                <IconFont icon="icon-add_group" />
              </div>
            </Tooltip>
            <Tooltip title="下载分组文件">
              <div
                className="ascs-content-download"
                onClick={() => {
                  if (link) {
                    location.href = link;
                  } else {
                    message.error("暂无分组文件！");
                  }
                }}
              >
                <IconFont icon="icon-line_download" />
              </div>
            </Tooltip>
          </div>
        </div>
        <div className={`as-component-group${groupArr.length ? "" : " hide"}`}>
          <span className="title">对应分组</span>
          <div>
            <ul
              className={`asc-group-ul${
                groupArr.length >= 12 ? " asc-group-ul-scroll" : " "
              }`}
            >
              {!!groupArr.length &&
                groupArr.map((item, i) => (
                  <Popover
                    key={item.group}
                    overlayClassName="analysis-set-overlay"
                    content={
                      <ul className="analysis-set-popover">
                        {item &&
                          !!item.list.length &&
                          item.list.map((child, j) => (
                            <li
                              className={`as-popover-li${
                                child.status ? " as-popover-li-active" : ""
                              }`}
                              onClick={() =>
                                this.groupSubset(child.status, i, j)
                              }
                              key={child.value}
                            >
                              {child.value}
                            </li>
                          ))}
                      </ul>
                    }
                    placement="bottom"
                  >
                    <li
                      className={`ascg-ul-li${
                        item.status ? " ascg-ul-li-active" : ""
                      }`}
                      onClick={() => this.groupFn(item.status, i)}
                    >
                      <div className="ascgu-li-txt">{item.group}</div>
                      <div
                        className={`ascgu-li-triangle${
                          item.status ? "" : " hide"
                        }`}
                      ></div>
                      <div
                        className={`ascgu-li-check${
                          item.status ? "" : " hide"
                        }`}
                      ></div>
                    </li>
                  </Popover>
                ))}
            </ul>
          </div>
        </div>
        {visible ? (
          <NewGroup
            {...{
              plan: planArr,
              visible: visible,
              planOrigin: planOrigin,
              createPlan: this.props.createPlan,
              long_chapter: this.props.long_chapter,
              project_id: this.props.project_id,
              showNewGroup: this.showNewGroup
            }}
          />
        ) : (
          ""
        )}
        {/* 删除分组 */}
        {groupVisible ? (
          <DelGroupTitle groupVisible={groupVisible} delGroup={this.delGroup}>
            {recordCount
              ? `该分组方案已进行过${recordCount}项分析，删除该分组方案将删除所有相关分析记录数据！`
              : `该分组方案已进行过${recordCount}项分析！`}
          </DelGroupTitle>
        ) : (
          ""
        )}
      </div>
    );
  }
}
