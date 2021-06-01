import React, { PureComponent } from "react";
import { Select, Popover, message, Icon, Tooltip, Modal } from "antd";
import PubSub from "pubsub-js";
import { IconFont } from "./IconFontComponent";
import {
  GroupScheme,
  CorrespondGroup
} from "../common/AnalysisSetCommonComponent";
import NewGroup from "./NewGroup";
import { DelGroupModal } from "../common/analysisCommon/FormComponent";
import processApi from "../../fetch/processApi";
import { handleFetchPostJson } from "../../request/request";
import { groupTranform } from "../../utils/utils";
import "../../style/analysisSetComponent";
export default class AnalysisSetComponent extends PureComponent {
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
    this.recordValue = "origin";
  }

  componentDidMount() {
    this.treatLink();
    if (this.props.recordValue === "origin") {
      this.groupDetail("origin", {
        project_id: this.props.project_id
      });
    }
  }
  componentDidUpdate(prevProps, prevState) {
    let value = this.state.recordValue;
    let { recordValue, newPlan, planArr } = this.props;
    if (recordValue === "origin" && value !== recordValue) {
      this.groupDetail("origin", {
        project_id: this.props.project_id
      });
    } else if (value !== recordValue) {
      if (!this.state.planOrigin.length) {
        this.groupDetailPlan();
      }
      this.groupDetail("record", {
        chapter: this.props.chapter,
        record_id: this.props.recordValue,
        project_id: this.props.project_id
      });
    }
    if (newPlan !== prevProps.newPlan) {
      this.groupDetail("create", {
        project_id: this.props.project_id
      });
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
  // 获取分区详情列表
  groupDetailPlan = () => {
    let appType = this.props.app_type ? { app_type: this.props.app_type } : {};
    handleFetchPostJson(processApi.group_detail, {
      ...appType,
      project_id: this.props.project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let arr = [];
        res.data.detail.forEach((item, index) => {
          arr.push(Object.keys(item)[0]);
        });
        this.setState({
          planArr: arr.reverse(),
          planOrigin: res.data.detail,
          recordValue: this.props.recordValue
        });
      } else {
        message.error(res.data.message);
      }
    });
  };
  // 获取分组详情
  groupDetail = (type, params) => {
    let appType = this.props.app_type ? { app_type: this.props.app_type } : {};
    handleFetchPostJson(processApi.group_detail, {
      ...params,
      ...appType
    }).then(res => {
      let obj = {};
      if (
        res.data &&
        res.data.code === 2000 &&
        typeof res.data.detail === "object"
      ) {
        if (type === "record") {
          obj = {
            planValue: res.data.detail.treat,
            groupArr: res.data.detail.arr
          };
          this.props.saveAnalysisSet(res.data.detail);
        } else {
          let arr = [];
          res.data.detail.forEach((item, index) => {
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
    // if (value !== "newgroup" && value !== "download") {
    let obj = this.state.planOrigin.filter(
      (item, index) => Object.keys(item)[0] === value
    );
    let arr = groupTranform(obj[0]);
    this.setState({
      planValue: value,
      groupArr: arr
    });

    if (this.props.diff_exp) {
      this.props.saveAnalysisSet({
        diff_exp: true,
        set: "none",
        treat: value,
        arr
      });
    } else {
      this.props.saveAnalysisSet({
        set: "none",
        treat: value,
        arr
      });
    }
    // }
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
      set: "none",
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
      set: "none",
      treat: this.state.planValue
    });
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

  render() {
    let {
      link,
      groupArr,
      planArr,
      planValue,
      visible,
      planOrigin,
      groupVisible,
      recordCount
    } = this.state;
    const { delHide, intelligent } = this.props;
    return (
      <div className="analysis-set-component">
        {/* 分组方案 */}
        <GroupScheme
          intelligent={intelligent}
          planValue={planValue}
          planSelect={this.planSelect}
          planArr={planArr}
          delHide={delHide}
          statisticsGroup={this.statisticsGroup}
          showNewGroup={this.showNewGroup}
          link={link}
        />
        {/* 对应分组 */}
        <CorrespondGroup
          intelligent={intelligent}
          groupArr={groupArr}
          groupFn={this.groupFn}
          groupSubset={this.groupSubset}
        />
        {/* 新建分组方案 */}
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
          <DelGroupModal groupVisible={groupVisible} delGroup={this.delGroup}>
            该分组方案已进行过{recordCount}项分析
            {recordCount
              ? `，删除该分组方案将删除所有相关分析记录数据！`
              : `！`}
          </DelGroupModal>
        ) : (
          ""
        )}
      </div>
    );
  }
}
