import React, { Component, PureComponent, Fragment } from "react";
import { message, ConfigProvider, Pagination, Icon, Input } from "antd";
import { Link } from "react-router-dom";
import zhCN from "antd/es/locale/zh_CN";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import { unitConversion } from "../../utils/utils";
import "../../style/videosComponent";

// 单个视频
class SingleVideo extends Component {
  render() {
    const {
      videoBoxStyle,
      arr,
      total,
      pageSize,
      paginationChange,
      paginationBool
    } = this.props;
    return (
      <Fragment>
        <ul
          className="single-video-component-style"
          style={{ ...videoBoxStyle }}
        >
          {!!arr.length &&
            arr.map((item, index) => (
              <li className="sv-component-style-li" key={item.video_id}>
                <Link
                  to={{
                    pathname: `/cloudClassroom/video/single/${item.video_id}`
                  }}
                  target="_blank"
                  onClick={e => {
                    if (!localStorage.getItem("token")) {
                      message.error("你还没有登录，请先登录！");
                      e.preventDefault();
                      return;
                    }
                  }}
                >
                  <div className="svc-style-li-type">
                    <img
                      src={item.surface}
                      alt="图片"
                      className="svcs-li-type-img"
                    />
                    {/* <div className="svcs-li-type-star">
                <IconFont icon="icon-celebrity" iconClass="svcsl-type-star-icon" />
                <span className="svcsl-type-star-txt">明星视频</span>
              </div> */}
                    <div className="svcs-li-type-mask"></div>
                    <div className="svcs-li-type-gradient">
                      <div
                        style={{
                          display: "inline-block",
                          position: "relative",
                          left: "50%",
                          top: "50%",
                          transform: "translate(-50%, -50%)",
                          textAlign: "center"
                        }}
                      >
                        <IconFont
                          icon="icon-video"
                          iconClass="svcsl-type-gradient-icon"
                        />
                        <div className="svcsl-type-gradient-txt">
                          {item.video_time}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
                <Link
                  to={{
                    pathname: `/cloudClassroom/video/single/${item.video_id}`
                  }}
                  target="_blank"
                  onClick={e => {
                    if (!localStorage.getItem("token")) {
                      message.error("你还没有登录，请先登录！");
                      e.preventDefault();
                      return;
                    }
                  }}
                >
                  <div className="svc-style-li-title">{item.video_name}</div>
                </Link>
                <div className="svc-style-li-condition">
                  <div className="svcs-li-condition-item1">
                    <IconFont
                      icon="icon-watch_video"
                      style={{ fontSize: 14 }}
                    />
                    <span style={{ marginLeft: 5 }}>
                      {`${unitConversion(item.play_times)}人观看过`}
                    </span>
                  </div>
                  <div className="svcs-li-condition-item2">
                    {item.is_free ? "免费观看" : `¥${item.price}`}
                  </div>
                </div>
              </li>
            ))}
        </ul>
        <div
          className={`video-list-pagination-style ${
            paginationBool ? "" : " hide"
          }`}
        >
          <ConfigProvider locale={zhCN}>
            <Pagination
              total={total}
              showQuickJumper
              pageSize={pageSize ? pageSize : 0}
              onChange={paginationChange}
              showTotal={(total, range) => {
                // return "共有 " + total + " 条，每页 " + pageSize + " 条";
                return "每页 " + pageSize + " 条";
              }}
            />
          </ConfigProvider>
        </div>
      </Fragment>
    );
  }
}

// 专题视频组件
class SubjectVideo extends Component {
  render() {
    const {
      videoBoxStyle,
      arr,
      pageSize,
      total,
      paginationChange,
      paginationBool,
      clicksFn
    } = this.props;
    return (
      <Fragment>
        <ul
          className="single-video-component-style"
          style={{ ...videoBoxStyle }}
        >
          {!!arr.length &&
            arr.map((item, index) => (
              <li
                className="sv-component-style-li"
                key={item.special_name + index}
              >
                <Link
                  to={{
                    pathname: `/cloudClassroom/courseDetails/${item.special_name}`
                  }}
                  target="_blank"
                  onClick={e => {
                    if (!localStorage.getItem("token")) {
                      message.error("你还没有登录，请先登录！");
                      e.preventDefault();
                      return;
                    }
                    clicksFn(item.special_name);
                  }}
                >
                  <div className="svc-style-li-type">
                    <img
                      src={item.surface}
                      alt="图片"
                      className="svcs-li-type-img"
                    />
                    <div className="svcs-li-type-mask"></div>
                    {/* <div className="svcs-li-type-star">
                <IconFont icon="icon-celebrity" iconClass="svcsl-type-star-icon" />
                <span className="svcsl-type-star-txt">明星视频</span>
              </div> */}
                  </div>
                </Link>
                <Link
                  to={{
                    pathname: `/cloudClassroom/courseDetails/${item.special_name}`
                  }}
                  target="_blank"
                  onClick={e => {
                    if (!localStorage.getItem("token")) {
                      message.error("你还没有登录，请先登录！");
                      e.preventDefault();
                      return;
                    }
                    clicksFn(item.special_name);
                  }}
                >
                  <div className="svc-style-li-title">{item.special_name}</div>
                </Link>
                <div className="svc-style-li-condition">
                  <div className="svcs-li-condition-item1">
                    <IconFont icon="icon-click_tv" style={{ fontSize: 14 }} />
                    <span style={{ marginLeft: 5 }}>
                      {`点击量 ${unitConversion(item.click)}`}
                    </span>
                  </div>
                  <div className="svcs-li-condition-item2">
                    {item.is_free ? "免费观看" : `¥${item.price}`}
                  </div>
                </div>
              </li>
            ))}
        </ul>
        <div
          className={`video-list-pagination-style ${
            paginationBool ? "" : " hide"
          }`}
        >
          <ConfigProvider locale={zhCN}>
            <Pagination
              total={total}
              showQuickJumper
              pageSize={pageSize ? pageSize : 0}
              onChange={paginationChange}
              showTotal={(total, range) => {
                // return "共有 " + total + " 条，每页 " + pageSize + " 条";
                return "每页 " + pageSize + " 条";
              }}
            />
          </ConfigProvider>
        </div>
      </Fragment>
    );
  }
}

// 筛选条件组件
const ScreenComponent = props => {
  const { title, arr, type, fn } = props;
  return (
    <div className="condition-component-style">
      <div className="condition-component-style-title">{title}:</div>
      <ul className="cc-style-title-type">
        {!!arr.length &&
          arr.map((item, index) => (
            <li
              className={`ccs-title-type-li ${
                item.checked ? " ccst-type-li-active" : ""
              }`}
              key={index}
              onClick={() =>
                fn(type, index, item && item.checked, item && item.value)
              }
            >
              {item.value}
            </li>
          ))}
      </ul>
    </div>
  );
};

// 二级筛选
const SecondScreenComponent = props => {
  const { arr, fn, new_count } = props;
  return (
    <ul className="second-screen-component-style ">
      {!!arr.length &&
        arr.map((item, index) => (
          <li
            className="ss-component-style-li"
            key={index}
            onClick={() => fn(index, item.checked, item.type)}
          >
            <IconFontSymbol icon={item.icon} style={{ fontSize: 16 }} />
            <span
              className={`${item.class} ${
                item.checked ? item.activeClass : ""
              }`}
            >
              {new_count && item.title === "最近更新" ? (
                <span>
                  <span>{item.title}</span>
                  <span style={{ color: "#FF5C50" }}>({new_count}款)</span>
                </span>
              ) : (
                <span>{item.title}</span>
              )}
            </span>
          </li>
        ))}
    </ul>
  );
};

// 视频暂无数据组件
const VideoNodataComponent = props => {
  const { img, txt } = props;
  return (
    <div className="video-nodata-component-style">
      <img
        src={img ? img : require("../../image/screen_nodata.png")}
        className="vn-component-style-img"
        alt="图片"
      />
      <span className="vn-component-style-txt">
        {txt ? txt : "抱歉，没有相关内容"}
      </span>
    </div>
  );
};

// 单个标题（可选icon、查看更多）
const TitleIconMore = props => {
  const {
    titleBoxBool,
    titleBoxStyle,
    icon,
    iconBool,
    iconType,
    iconStyle,
    title,
    titleStyle,
    moreTxt,
    moreBool,
    moreStyle,
    moreFn,
    route
  } = props;
  return (
    <div
      className={`title-icon-more-style ${titleBoxBool ? "" : " hide"}`}
      style={{ ...titleBoxStyle }}
    >
      <div className="ti-more-style-left">
        <span className={`tim-style-icon ${iconBool ? "" : " hide"}`}>
          {iconType === "single" ? (
            <IconFont icon={icon} style={iconStyle} />
          ) : iconType === "symbol" ? (
            <IconFontSymbol icon={icon} style={iconStyle} />
          ) : iconType === "antd" ? (
            <Icon type={icon} style={iconStyle} />
          ) : (
            ""
          )}
        </span>
        <span className="tim-style-txt" style={{ ...titleStyle }}>
          {title}
        </span>
      </div>
      <div
        onClick={() => moreFn(route)}
        className={`ti-more-style-right ${moreBool ? "" : " hide"}`}
        style={{ ...moreStyle }}
      >
        {moreTxt ? moreTxt : "查看更多"}&gt;
      </div>
    </div>
  );
};

// 视频搜索
const VideoSearchComponent = props => {
  const valueObj = props.dynamicBool
    ? {
        value: props.inputValue
      }
    : {};
  return (
    <div className="video-search-component-style">
      <span className="vs-component-style-title">{props.title}</span>
      <Input
        {...valueObj}
        prefix={
          <Icon
            type="search"
            style={{
              color: "#D8D8D8",
              fontSize: 18
            }}
          />
        }
        placeholder={props.placeholder}
        onChange={props.searchChange}
        className="vs-component-style-input"
      />
    </div>
  );
};

export {
  SingleVideo,
  SubjectVideo,
  ScreenComponent,
  SecondScreenComponent,
  VideoNodataComponent,
  TitleIconMore,
  VideoSearchComponent
};
