import React, { useState, useEffect, useLayoutEffect } from "react";
import { Icon } from "antd";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import { handleFetchGet, handleFetchPost } from "../../../request/request";
import "../../../style/mailDetail.less";
const breadcrumb = ["消息中心", "站内信", "详情"];
// const breadcrumb = ["消息中心", "反馈列表", "反馈详情"];
const AttachComponent = props => {
  return (
    <li className="attach-ul-li">
      <div className="au-li-item1"></div>
      <div className="au-li-item2">{props.name}</div>
      <div className="au-li-item3">{props.txt}</div>
    </li>
  );
};
const MailDetail = props => {
  // 用户反馈详情
  const [feed, setFeed] = useState({});
  const feedContent = () => {
    handleFetchPost(api.feed_content, {
      mess_id: props.location.state.id
    })
      .then(res => {
        if (res.data.code === 2000) {
          setFeed(res.data.res);
        }
      })
      .catch(err => {});
  };
  useEffect(() => {
    if (props.location.state.from === "feedbackList") {
      feedContent();
    } else {
    }
  }, []);
  return (
    <div className="mail-detail">
      <div className="mail-detail-header">
        <BreadcrumbOwn breadcrumb={breadcrumb} />
        {/* <div className="mdh-pagination">
          <div className="mdh-pagination-left">
            <Icon type="left" className="mdh-pagination-left-icon" />
            <span className="mdh-pagination-left-txt">上一条</span>
          </div>
          <div className="mdh-pagination-right">
            <span className="mdh-pagination-right-txt">下一条</span>
            <Icon type="right" className="mdh-pagination-right-icon" />
          </div>
        </div> */}
      </div>
      <div className="mail-detail-section">
        <div className="mds-title">
          <div className="mds-title-item1">{feed.titie}</div>
          <div
            onClick={() => {
              history.push({
                pathname: "/backend/mailWrap/feedback"
              });
            }}
            className={`mds-title-item2 linear-gradient-btn-hover${
              props.location.state.reply ? " show-flex" : " hide"
            }`}
          >
            回复
          </div>
        </div>
        <div className="mds-time">发布于{feed.send_time}</div>
        <div className="mds-paragraph">
          <div dangerouslySetInnerHTML={{ __html: feed.content }}></div>
        </div>
        {/* <img
          src={require("../../../image/analysis_statistics.png")}
          className="mds-img"
        /> */}
        <div
          className={`attach${
            feed.accessory && feed.accessory.length ? "" : " hide"
          }`}
        >
          <div className="attach-title">
            <img
              src={require("../../../image/annex.png")}
              className="attach-title-item1"
            />
            附件
            {/* <span className="attach-title-item2">下载全部</span> */}
          </div>
          <ul className="attach-ul">
            <AttachComponent
              {...{
                name: "01.zip",
                txt: "下载文件"
              }}
            />
          </ul>
        </div>
      </div>
    </div>
  );
};
export default MailDetail;
