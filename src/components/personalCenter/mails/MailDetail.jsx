import React, { useState, useEffect, useLayoutEffect } from "react";
import { Icon } from "antd";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import { handleFetchGet, handleFetchPost } from "../../../request/request";
import "../../../style/mailDetail.less";
const breadcrumb = ["消息中心", "站内信", "详情"];
// const breadcrumb = ["消息中心", "反馈列表", "反馈详情"];
const MailDetail = props => {
  // 用户反馈详情
  const [mess, setMess] = useState({});
  const contentFn = () => {
    handleFetchPost(api.content, {
      mess_id: props.location.state.id
    })
      .then(res => {
        console.log(res);
      })
      .catch(err => {});
  };
  useEffect(() => {
    contentFn();
  }, [mess]);
  return (
    <div className="mail-detail">
      <div className="mail-detail-header">
        <BreadcrumbOwn breadcrumb={breadcrumb} />
        <div className="mdh-pagination">
          <div className="mdh-pagination-left">
            <Icon type="left" className="mdh-pagination-left-icon" />
            <span className="mdh-pagination-left-txt">上一条</span>
          </div>
          <div className="mdh-pagination-right">
            <span className="mdh-pagination-right-txt">下一条</span>
            <Icon type="right" className="mdh-pagination-right-icon" />
          </div>
        </div>
      </div>
      <div className="mail-detail-section">
        <div className="mds-title">基因云平台1.0正式上线啦</div>
        <div className="mds-time">发布于2019-01-05 16:25:12</div>
        <div className="mds-paragraph">
          基因云平台，主要是致力于数据分析，图表调整，微生物报告查询，导出等等，后续还有更多模块，欢迎大家使用。
        </div>
        <img
          src={require("../../../image/analysis_statistics.png")}
          className="mds-img"
        />
      </div>
    </div>
  );
};
export default MailDetail;
