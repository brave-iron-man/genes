import React, { Component, Fragment } from "react";
import {
  message,
  Icon,
  Input,
  Tooltip,
  Pagination,
  ConfigProvider,
} from "antd";
import { Link } from "react-router-dom";
import zhCN from "antd/es/locale/zh_CN";
import { getToolIconUrl } from "@util/commonMethod";
import { unitConversion, storageFn } from "../../utils/utils";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
const yunbeiImg = require("../../image/not_signed.png");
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
      paginationBool,
    } = this.props;
    return (
      <Fragment>
        <ul
          className="single-video-component-style"
          style={{ ...videoBoxStyle }}
        >
          {!!arr.length &&
            arr.map((item) => (
              <li
                className="sv-component-style-li"
                key={item.video_id}
              >
                <Link
                  to={{
                    pathname: `/cloudClassroom/video/single/${item.video_id}`,
                  }}
                  target="_blank"
                  onClick={(e) => {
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
                    <div className="svcs-li-type-mask"></div>
                    <div className="svcs-li-type-gradient">
                      <div
                        style={{
                          display: "inline-block",
                          position: "relative",
                          left: "50%",
                          top: "50%",
                          transform: "translate(-50%, -50%)",
                          textAlign: "center",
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
                    pathname: `/cloudClassroom/video/single/${item.video_id}`,
                  }}
                  target="_blank"
                  onClick={(e) => {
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
              showTotal={() => {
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
      clicksFn,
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
                    pathname: `/cloudClassroom/courseDetails/${item.special_name}`,
                  }}
                  target="_blank"
                  onClick={(e) => {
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
                  </div>
                </Link>
                <Link
                  to={{
                    pathname: `/cloudClassroom/courseDetails/${item.special_name}`,
                  }}
                  target="_blank"
                  onClick={(e) => {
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
                    <IconFont
                      icon="icon-click_tv"
                      style={{ fontSize: 14 }}
                    />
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
              showTotal={() => {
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
const ScreenComponent = (props) => {
  const { title, arr, type, fn, liStyle } = props;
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
              style={{ ...liStyle }}
              key={index}
              onClick={() => fn(type, index, item.value, item.checked)}
            >
              {item.value}
            </li>
          ))}
      </ul>
    </div>
  );
};

// 二级筛选
const SecondScreenComponent = (props) => {
  const { arr = [], fn, new_count, screenUlBoxStyle } = props;
  return (
    <ul
      className="second-screen-component-style "
      style={screenUlBoxStyle}
    >
      {arr.map((item, index) => (
        <li
          key={index}
          className="ss-component-style-li"
          onClick={() => fn(index, item.type, item.checked)}
        >
          <IconFontSymbol
            icon={item.icon}
            style={{ fontSize: 16 }}
          />
          <span
            className={`${item.class} ${item.checked ? item.activeClass : ""}`}
          >
            <span>{item.title}</span>
            {new_count && item.title === "最近更新" ? (
              <span style={{ color: "#FF5C50" }}>({new_count}款)</span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
};

// 视频暂无数据组件
const VideoNodataComponent = (props) => {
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
const TitleIconMore = (props) => {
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
    route,
  } = props;
  return (
    <div
      className={`title-icon-more-style ${titleBoxBool ? "" : " hide"}`}
      style={{ ...titleBoxStyle }}
    >
      <div className="ti-more-style-left">
        <span className={`tim-style-icon ${iconBool ? "" : " hide"}`}>
          {iconType === "single" ? (
            <IconFont
              icon={icon}
              style={iconStyle}
            />
          ) : iconType === "symbol" ? (
            <IconFontSymbol
              icon={icon}
              style={iconStyle}
            />
          ) : iconType === "antd" ? (
            <Icon
              type={icon}
              style={iconStyle}
            />
          ) : (
            ""
          )}
        </span>
        <span
          className="tim-style-txt"
          style={{ ...titleStyle }}
        >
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
const VideoSearchComponent = (props) => {
  const valueObj = props.dynamicBool
    ? {
        value: props.inputValue,
      }
    : {};
  return (
    <div className="video-search-component-style">
      <div className="title-group">
        <IconFontSymbol
          icon={"icon-video2"}
          iconClass={"title-icon"}
        />
        <span className="vs-component-style-title">{props.title}</span>
      </div>
      <Input
        {...valueObj}
        prefix={
          <Icon
            type="search"
            style={{
              color: "#D8D8D8",
              fontSize: 18,
            }}
          />
        }
        suffix={<div className="vs-search-icon">搜索</div>}
        placeholder={props.placeholder}
        onChange={props.searchChange}
        className="vs-component-style-input"
      />
    </div>
  );
};

// 云图汇列表
const ChartListComponent = (props) => {
  let {
    data = [],
    goChart,
    thumbsUp,
    showPopup,
    searchValue,
    funClassValue,
    productValue,
    hotRecentValue,
    countIconStatus,
  } = props;
  return (
    <ul className={`chart-list-ul clear ${data.length ? "" : " hide"}`}>
      {data.map((val, index) => (
        <li
          className="fl"
          key={val.plot_en_name || val.icon_tag}
          onClick={() => goChart(val.plot_en_name || val.icon_tag)}
        >
          <div
            className="flex"
            style={{ position: "relative" }}
          >
            {val.is_new && hotRecentValue === "ctime" ? (
              <div
                style={{
                  position: "absolute",
                  top: "-10px",
                  right: "-1px",
                }}
              >
                <img src={require("../../image/new_plot_img.png")} />
              </div>
            ) : null}
            <div className="left">
              <div
                className="left-item"
                style={{
                  backgroundImage: `url(${getToolIconUrl(val.plot_en_name)})`,
                }}
              ></div>
            </div>
            <div className="right">
              <div className="right-item1">
                {val.plot_name}
                {val.activity_name && val.yunbei != 0 && (
                  <span
                    style={{
                      fontWeight: "500",
                      marginLeft: "10px",
                      padding: "3px 6px",
                      background: "#FFF2ED",
                      color: "#FA6400",
                      borderRadius: "5px",
                      fontSize: "10px",
                    }}
                  >
                    {val.activity_name}
                  </span>
                )}
                <span className="right-item1-time">{val.plot_ctime}</span>
              </div>
              <div className="right-item2">{val.plot_instro}</div>
              <div className={`right-item3 ${countIconStatus ? "" : " hide"}`}>
                <Tooltip
                  title="使用次数"
                  placement="bottom"
                >
                  <div
                    className={`right-item3-use${
                      val.plot_count ? " right-item3-use-active" : ""
                    }`}
                  >
                    <IconFont
                      icon="icon-statistics"
                      iconClass="ri-use-icon"
                    />
                    <span className="ri-use-txt">{val.plot_count}</span>
                  </div>
                </Tooltip>
                <Tooltip
                  title="点赞人数"
                  placement="bottom"
                >
                  <div
                    className={`right-item3-thumbs${
                      val.favor_state ? " right-item3-thumbs-active" : ""
                    }`}
                    onClick={(e) => {
                      let search;
                      e.stopPropagation();
                      if (!storageFn("token")) {
                        showPopup(1);
                        return;
                      }
                      if (searchValue) {
                        search = `name=${searchValue}&order=${hotRecentValue}`;
                      } else {
                        search = `tool_type${
                          funClassValue === "全部" ? "=" : "=" + funClassValue
                        }&product${
                          productValue === "全部" ? "=" : "=" + productValue
                        }&order=${hotRecentValue}`;
                      }
                      thumbsUp(
                        {
                          tool: val.plot_name,
                        },
                        search,
                        val,
                        index
                      );
                    }}
                  >
                    <IconFont
                      icon="icon-like"
                      iconClass="ri-thumbs-icon"
                    />
                    <span className="ri-thumbs-txt">{val.favor_count}</span>
                  </div>
                </Tooltip>
                <Tooltip
                  title="消耗云贝数"
                  placement="bottom"
                >
                  <div
                    className="right-item3-thumbs"
                    style={{ display: "flex", alignItems: "center" }}
                  >
                    <img
                      src={yunbeiImg}
                      style={{ width: "19px", height: "16px" }}
                    />
                    {val.discounted !== undefined && val.yunbei != 0 ? (
                      <span>
                        <span
                          style={{
                            marginLeft: "2px",
                            textDecoration: "line-through",
                            fontWeight: 600,
                            color: "#999999",
                          }}
                        >
                          &nbsp;{val.yunbei}&nbsp;
                        </span>
                      </span>
                    ) : (
                      <span className="ri-use-txt">{val.yunbei}</span>
                    )}
                  </div>
                </Tooltip>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
};

// 暂无数据
const NodataComponent = (props) => {
  let { img, txt, icon, type, visible, boxStyle, iconStyle } = props;
  return (
    <div
      style={{ ...boxStyle }}
      className={`chart-overview-nodata${visible ? "" : " hide"}`}
    >
      <div className="co-nodata-inner">
        {type === "img" ? (
          <img
            src={img}
            alt="暂无数据"
            className="cod-inner-img"
          />
        ) : (
          <IconFontSymbol
            icon={icon}
            style={{ ...iconStyle }}
          />
        )}
        <div className="cod-innner-txt">{txt || "没有搜索到相关图表"}</div>
      </div>
    </div>
  );
};

export {
  SingleVideo,
  SubjectVideo,
  TitleIconMore,
  ScreenComponent,
  NodataComponent,
  ChartListComponent,
  SecondScreenComponent,
  VideoNodataComponent,
  VideoSearchComponent,
};
