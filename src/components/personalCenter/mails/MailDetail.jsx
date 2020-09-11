import React, { useState, useEffect } from "react";
import { Icon } from "antd";
import PubSub from "pubsub-js";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import { IconFontSymbol } from "../../common/IconFontComponent";
import { handleFetchGet, handleFetchPost } from "../../../request/request";
import { getFileSuffix } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import "../../../style/mailDetail.less";
const breadcrumb = {
  mail: ["消息中心", "站内信", "详情"],
  feedbackList: ["消息中心", "反馈列表", "详情"]
};
// 附件icon
const fileIcon = {
  ".txt": "icon-compression",
  ".tsv": "icon-compression",
  ".csv": "icon-compression",
  ".xls": "icon-excl",
  ".xlsx": "icon-excl",
  ".zip": "icon-zip",
  ".rar": "icon-zip",
  ".tre": "icon-unknown"
};
const AttachComponent = props => {
  return (
    <li className="attach-ul-li">
      {/* <div className="au-li-item1"></div> */}
      <IconFontSymbol
        icon={fileIcon[getFileSuffix(props.name)]}
        style={{ fontSize: 70 }}
      />
      <div className="au-li-item2">{props.name}</div>
      <div className="au-li-item3">
        <a href={props.url}>{props.txt}</a>
      </div>
    </li>
  );
};

const MailDetail = props => {
  const { state } = props.location;
  const [admin, setAdmin] = useState(
    JSON.parse(sessionStorage.getItem("admin"))
  );
  // 用户反馈详情
  const [feed, setFeed] = useState({});
  const feedContent = () => {
    let feedApi;
    if (state.from === "mail") {
      feedApi = admin ? api.inmail_content : api.user_inmail_content;
    } else {
      feedApi = api.feed_content;
    }
    handleFetchPost(feedApi, {
      mess_id: state.id
    })
      .then(res => {
        if (res.data.code === 2000) {
          setFeed(res.data.res);
          if (
            sessionStorage.getItem("admin") !== "true" &&
            state &&
            state.from === "mail" &&
            (!state.readStatus || state.readStatus === "未读")
          ) {
            PubSub.publish("infoCenter", "消息中心");
          }
        }
      })
      .catch(err => {});
  };
  useEffect(() => {
    feedContent();
  }, []);
  return (
    <div className="mail-detail">
      <div className="mail-detail-header">
        <BreadcrumbOwn breadcrumb={breadcrumb[props.location.state.from]} />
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
                pathname: "/backend/mailWrap/feedback",
                state: {
                  id: props.location.state.id,
                  status: "reply",
                  tag: feed.type,
                  title: feed.titie,
                  recipients: feed.send_user
                }
              });
            }}
            className={`mds-title-item2 linear-gradient-btn-hover${
              props.location.state.reply ? " hide" : " show-flex"
            }`}
          >
            回复
          </div>
        </div>
        <div className="mds-time">
          发布于<span style={{ marginLeft: 5 }}>{feed.send_time}</span>
        </div>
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
            {feed.accessory &&
              feed.accessory.map((val, index) => (
                <AttachComponent
                  key={val.down_url}
                  {...{
                    name: val.file,
                    txt: "下载文件",
                    url: val.down_url
                  }}
                />
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
export default MailDetail;
