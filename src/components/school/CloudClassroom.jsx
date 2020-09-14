import React, { Component, Fragment } from "react";
import { Tabs, Icon, message } from "antd";
import { Link } from "react-router-dom";
import { history } from "../../App";
import api from "../../fetch/fetch";
import apiCloud from "../../fetch/cloudClass";
import HomeNav from "../../components/home/HomeNav";
import {
  IconFontSymbol,
  IconFont
} from "../../components/common/IconFontComponent";
import {
  handleFetchPost,
  handleFetchGet,
  handleFetchPostJson
} from "../../request/request";
import "../../style/cloudClassroom";
const { TabPane } = Tabs;
const sortObj = {
  up: "icon-ascending",
  down: "icon-descending"
};
const playTimes = times => {
  // if (!times) return;
  let time = times;
  if (time >= 10000) {
    time = (time / 10000).toFixed(1) + "万";
    (time / 10000).toFixed;
  }
  return time;
};
const tabArr = [
  {
    title: "云文档",
    txt: "精品文档，解疑答惑",
    icon: "icon-g_file",
    activeIcon: "icon-file1",
    class: "clb-render-one"
  },
  {
    title: "云课程",
    txt: "专业课程，活学妙用",
    icon: "icon-g_TV",
    activeIcon: "icon-tv",
    class: "clb-render-two"
  },
  {
    title: "云图书",
    txt: "特色图书，无限畅阅",
    icon: "icon-g_book1",
    activeIcon: "icon-book",
    class: "clb-render-three"
  }
];
const DocList = props => {
  return (
    <Fragment>
      <div className="clbt-doc-icon clbt-doc-icon-container">
        <div style={{ display: "flex", alignItems: "center" }}>
          <IconFontSymbol
            icon={props.icon}
            style={{
              marginRight: 5,
              fontWeight: "normal",
              fontSize: 20
            }}
          />
          {props.txt}
        </div>
        <span
          className={`clbt-doc-more${props.arr.length ? "" : " hide"}`}
          onClick={() => {
            if (!localStorage.getItem("token")) {
              message.error("你还没有登录，请先登录！");
              return;
            }
            props.goDetail(
              props.txt,
              props.arr[0].doc_addr,
              props.arr[0].title
            );
          }}
        >
          查看更多>
        </span>
      </div>
      {props.arr.length ? (
        <ul className="clbt-doc-ul clear">
          {props.arr.slice(0, 30).map((item, index) => (
            <li
              className="clbtd-ul-li fl"
              key={item.title}
              onClick={() => {
                if (!localStorage.getItem("token")) {
                  message.error("你还没有登录，请先登录！");
                  return;
                }
                props.goDetail(props.txt, item.doc_addr, item.title);
              }}
            >
              {item.title}
            </li>
          ))}
        </ul>
      ) : (
        <div className="clbt-doc-nodata">
          <Icon type="exclamation-circle" className="clbtd-nodata-icon" />
          <span className="clbtd-nodata-txt">暂无内容</span>
        </div>
      )}
    </Fragment>
  );
};
const CourseList = props => {
  return (
    <Fragment>
      <div className={`clbt-doc-icon-wrap${props.arr.length ? "" : " hide"}`}>
        <div
          className={`clbt-doc-icon${props.arr.length ? "" : " hide"}`}
          style={{ marginLeft: 12 }}
        >
          {props.title}
        </div>
        <ul
          className={`clbt-doc-sort${props.type === "single" ? "" : " hide"}`}
        >
          {props.sortArr &&
            props.sortArr.length &&
            props.sortArr.map((item, index) => (
              <li
                className={`clbtd-sort-li${index + 1} ${
                  item.type !== "more" && item.select
                    ? " clbtd-sort-li-active"
                    : item.type === "more"
                    ? " hide"
                    : ""
                }`}
                key={item.txt}
                onClick={() => props.sort(index, item.status, item.type)}
              >
                {item.txt}
                {item.iconType === "complex" ? (
                  <IconFontSymbol
                    icon={
                      item.status === 0
                        ? item.iconUp
                        : item.status === 1
                        ? item.iconUpActive
                        : item.status === 2
                        ? item.iconBottomActive
                        : ""
                    }
                    iconClass={item.iconClass}
                  />
                ) : (
                  <Icon type={item.icon} className={item.iconClass} />
                )}
              </li>
            ))}
        </ul>
      </div>
      <ul className={`clb-tab-course${props.arr.length ? "" : " hide"}`}>
        {props.arr.map((item, index) => (
          <li
            className="clbt-course-li"
            key={
              props.type === "single"
                ? item.video_id
                : item.special_name + index
            }
          >
            <Link
              to={{
                pathname:
                  props.type === "single"
                    ? `/cloudClassroom/video/${props.type}/${item.video_id}`
                    : `/cloudClassroom/courseDetails/${item.special_name}`
              }}
              target="_blank"
              onClick={e => {
                if (!localStorage.getItem("token")) {
                  message.error("你还没有登录，请先登录！");
                  e.preventDefault();
                  return;
                }
                if (props.type === "subject") {
                  props.fn(item.special_name);
                }
              }}
            >
              <div className="clbtc-li-type">
                <img
                  src={item.surface}
                  alt="图片"
                  className="clbtcl-type-img"
                />
                {/* <div className="clbtcl-type-star">
                <IconFont icon="icon-celebrity" iconClass="clbtclt-star-icon" />
                <span className="clbtclt-star-txt">明星视频</span>
              </div> */}
                <div className="clbtcl-type-gradient">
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
                      iconClass={`clbtclt-gradient-icon${
                        props.type === "subject" ? " hide" : ""
                      }`}
                    />
                    <div
                      className={`clbtclt-gradient-txt${
                        props.type === "single" ? "" : " hide"
                      }`}
                    >
                      {item.video_time}
                    </div>
                  </div>
                </div>
              </div>
            </Link>
            <Link
              to={{
                pathname:
                  props.type === "single"
                    ? `/cloudClassroom/video/${props.type}/${item.video_id}`
                    : `/cloudClassroom/courseDetails/${item.special_name}`
              }}
              target="_blank"
              onClick={e => {
                if (!localStorage.getItem("token")) {
                  message.error("你还没有登录，请先登录！");
                  e.preventDefault();
                  return;
                }
                if (props.type === "subject") {
                  props.fn(item.special_name);
                }
              }}
            >
              <div className="clbtc-li-title">
                {props.type === "single" ? item.video_name : item.special_name}
              </div>
            </Link>
            <div className="clbtc-li-condition">
              <div className="clbtcl-condition-item1">
                <IconFont
                  icon={
                    props.type === "single"
                      ? "icon-watch_video"
                      : "icon-click_tv"
                  }
                  style={{ fontSize: 14 }}
                />
                <span style={{ marginLeft: 5 }}>
                  {/* {playTimes(
                    props.type === "single" ? item.play_times : item.click
                  )} */}
                  {props.type === "single"
                    ? `${playTimes(item.play_times)}人观看过`
                    : `点击量 ${playTimes(item.click)}`}
                </span>
              </div>
              <div className="clbtcl-condition-item2">
                {item.is_free ? "免费观看" : `¥${item.price}`}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Fragment>
  );
};
class CloudClassroom extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeKey: "1",
      docArr: [
        {
          icon: "icon-drawing",
          txt: "云图汇",
          arr: []
        },
        {
          icon: "icon-analysis",
          txt: "云分析",
          arr: []
        },
        {
          icon: "icon-classroom",
          txt: "云课堂",
          arr: []
        }
      ],
      courseArr: [],
      subjectArr: [],
      courseBool: true,
      subjectBool: true,
      sortTab: 0,
      sortArr: [
        {
          type: "page_view",
          txt: "按浏览量",
          status: 2,
          iconType: "complex",
          iconUp: "icon-ascending",
          iconUpActive: "icon-descending-copy",
          iconBottomActive: "icon-descending",
          select: true,
          iconClass: "clbtds-li-view"
        },
        {
          type: "video_name",
          txt: "按名称",
          status: 0,
          iconType: "complex",
          iconUp: "icon-ascending",
          iconUpActive: "icon-descending-copy",
          iconBottomActive: "icon-descending",
          select: false,
          iconClass: "clbtds-li-name"
        },
        {
          type: "launch_time",
          txt: "按时间",
          status: 0,
          iconType: "complex",
          iconUp: "icon-ascending",
          iconUpActive: "icon-descending-copy",
          iconBottomActive: "icon-descending",
          select: false,
          iconClass: "clbtds-li-name"
        },
        {
          type: "more",
          txt: "查看更多",
          iconType: "antd",
          icon: "right",
          status: 0,
          iconClass: "clbtds-li-more"
        }
      ]
    };
  }

  plotArr = [
    {
      title: "云图汇",
      key: "云图汇",
      selectable: false,
      children: [
        {
          title: "使用帮助",
          key: "使用帮助",
          selectable: false,
          children: []
        }
      ]
    }
  ];
  analysisArr = [
    {
      title: "云分析",
      key: "云分析",
      selectable: false,
      children: [
        {
          title: "使用帮助",
          key: "使用帮助",
          selectable: false,
          children: []
        }
      ]
    }
  ];
  schoolArr = [
    {
      title: "云课堂",
      key: "云课堂",
      selectable: false,
      children: [
        {
          title: "使用帮助",
          key: "使用帮助",
          selectable: false,
          children: []
        }
      ]
    }
  ];
  componentDidMount() {
    this.showList();
    this.videoListFn({
      order_fileds: "page_view",
      order_regulation: "desc"
    });
    this.subjectsFn();
  }

  goDetail = (type, url, title) => {
    if (!localStorage.getItem("token")) {
      message.error("你还没有登录，请先登录！");
      return;
    }
    let arr = [];
    if (type === "云图汇") {
      arr = this.plotArr;
    } else if (type === "云分析") {
      arr = this.analysisArr;
    } else if (type === "云课堂") {
      arr = this.schoolArr;
    }
    history.push({
      pathname: "/cloudClassroom/clouddoc",
      state: {
        arr,
        type: type,
        url: url,
        title: title,
        selectedKeys: [title],
        expandedKeys: [type, "使用帮助", title]
      }
    });
  };

  // 云文档
  showList = () => {
    handleFetchGet(api.show_doc)
      .then(res => {
        let docArr = [...this.state.docArr];
        docArr[0].arr = res.data.plot_list;
        docArr[1].arr = res.data.analysis_list;
        docArr[2].arr = res.data.school_list;
        this.setState({
          docArr: docArr
        });
        res.data.plot_list.map((item, index) => {
          this.plotArr[0].children[0].children.push({
            key: item.title,
            title: item.title,
            selectable: true,
            url: item.doc_addr
          });
        });
        res.data.analysis_list.map((item, index) => {
          this.analysisArr[0].children[0].children.push({
            key: item.title,
            title: item.title,
            selectable: true,
            url: item.doc_addr
          });
        });
        res.data.school_list.map((item, index) => {
          this.schoolArr[0].children[0].children.push({
            key: item.title,
            title: item.title,
            selectable: true,
            url: item.doc_addr
          });
        });
      })
      .catch(err => {});
  };

  // 单个视频列表
  videoListFn = params => {
    handleFetchPostJson(`${apiCloud.video_list}`, { ...params })
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            courseBool:
              res.data.video_list && res.data.video_list.length ? true : false,
            courseArr: res.data.video_list
          });
        } else {
          this.setState({
            courseBool: false
          });
        }
      })
      .catch(err => {
        this.setState({
          courseBool: false
        });
      });
  };

  // 专题视频列表
  subjectsFn = () => {
    handleFetchPostJson(apiCloud.subjects)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            subjectBool:
              res.data.subject_list && res.data.subject_list.length
                ? true
                : false,
            subjectArr: res.data.subject_list
          });
        } else {
          this.setState({
            subjectBool: false
          });
        }
      })
      .catch(err => {
        this.setState({
          subjectBool: false
        });
      });
  };

  // 累加专题点击量
  clicksFn = name => {
    handleFetchPostJson(apiCloud.clicks, {
      special_name: name
    })
      .then(res => {})
      .catch(err => {});
  };

  // 排序、查看更多（热门视频）
  sortFn = (index, status, type) => {
    let { sortArr, sortTab } = this.state;
    if (type === "more") {
      console.log("查看更多");
    } else {
      sortArr.forEach((item, i) => {
        sortArr[i].status = 0;
        sortArr[i].select = false;
      });
      sortArr[index].select = true;
      sortArr[index].status =
        status === 0
          ? 1
          : status === 1
          ? 2
          : status === 2 && sortTab === index
          ? 1
          : 0;
      sortTab = index;

      this.videoListFn({
        order_fileds: type,
        order_regulation: sortArr[index].status === 1 ? "asc" : "desc"
      });
    }
    this.setState({
      sortTab,
      sortArr
    });
  };
  render() {
    let {
      courseArr,
      subjectArr,
      courseBool,
      subjectBool,
      activeKey,
      sortArr
    } = this.state;
    return (
      <div className="cloud-classroom-container">
        <HomeNav class=" class-home" isClassroom={true} />
        <div className="cloud-classroom">
          <div className="cloud-classroom-top">
            <div className="cl-top-content">
              <img
                src={require("../../image/classroom.png")}
                alt="classroom.png"
                style={{ display: "block", marginBottom: "-20%" }}
              />
              <div className="clt-content-left">
                <div className="cltc-left-title">基因云学院</div>
                <div className="cltc-left-txt">
                  多样化的在线知识，让学识技能快速精进
                </div>
              </div>
              {/* <img
                src={require("../../image/cloud_college.png")}
                className="clt-content-right"
              /> */}
            </div>
          </div>
          <div className="cloud-classroom-bottom">
            <Tabs
              activeKey={activeKey}
              renderTabBar={() => (
                <div className="cl-bottom-render">
                  {tabArr.map((item, index) => (
                    <div className={`${item.class}`} key={item.txt}>
                      <div
                        style={{
                          display: "flex",
                          cursor: "pointer",
                          alignItems: "center"
                        }}
                        onClick={() => {
                          this.setState({
                            activeKey: index.toString()
                          });
                        }}
                      >
                        <IconFontSymbol
                          icon={`${
                            this.state.activeKey === index.toString()
                              ? item.activeIcon
                              : item.icon
                          }`}
                          style={{ marginRight: 10, fontSize: 36 }}
                        />
                        <div>
                          <div>{item.title}</div>
                          <div>{item.txt}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              className={`cl-bottom-tab${
                activeKey === "2" ? " cl-bottom-tab-book" : ""
              }`}
            >
              <TabPane key="0">
                <div
                  className="clb-tab-doc"
                  // className={`clb-tab-doc${
                  //   this.state.docArr[0].arr.length ||
                  //   this.state.docArr[1].arr.length ||
                  //   this.state.docArr[2].arr.length
                  //     ? ""
                  //     : " hide"
                  // }`}
                >
                  {this.state.docArr.map((item, index) => (
                    <DocList
                      {...item}
                      goDetail={this.goDetail}
                      key={item.txt + index}
                    />
                  ))}
                </div>
                {/* <div
                  className={`clb-tab-nodata${
                    !this.state.docArr[0].arr.length &&
                    !this.state.docArr[1].arr.length &&
                    !this.state.docArr[2].arr.length
                      ? ""
                      : " hide"
                  }`}
                >
                  <div style={{ textAlign: "center" }}>
                    <img
                      src={require("../../image/develop.png")}
                      className="clbt-nodata-icon"
                      alt="图片"
                    />
                    <div className="clbt-nodata-txt">正在开发中…</div>
                  </div>
                </div> */}
              </TabPane>
              <TabPane key="1">
                {/* {this.state.courseArr.map((item, index) => (
                  <CourseList
                    key={index}
                    arr={item.arr}
                    title={item.title}
                  />
                ))} */}
                <CourseList
                  type="single"
                  arr={courseArr}
                  title="热门视频"
                  sort={this.sortFn}
                  sortArr={sortArr}
                />
                <CourseList
                  type="subject"
                  arr={subjectArr}
                  title="专题视频"
                  fn={this.clicksFn}
                />
                <div
                  className={`clb-tab-nodata${
                    !courseBool && !subjectBool ? "" : " hide"
                  }`}
                >
                  <div style={{ textAlign: "center" }}>
                    <img
                      src={require("../../image/watch_history.png")}
                      className="clbt-nodata-icon"
                      alt="图片"
                    />
                    <div className="clbt-nodata-txt">暂无视频</div>
                  </div>
                </div>
              </TabPane>
              <TabPane key="2">
                <div className="clb-tab-nodata">
                  <div style={{ textAlign: "center" }}>
                    <img
                      src={require("../../image/develop.png")}
                      className="clbt-nodata-icon"
                      alt="图片"
                    />
                    <div className="clbt-nodata-txt">正在开发中…</div>
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}

export default CloudClassroom;
