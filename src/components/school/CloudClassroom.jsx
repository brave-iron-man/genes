import React, { Component, Fragment } from "react";
import { Tabs, Icon, message, Carousel } from "antd";
import $ from "jquery";
import { history } from "../../App";
import api from "../../fetch/fetch";
import apiCloud from "../../fetch/cloudClass";
import HomeNav from "../../components/home/HomeNav";
import LeftFloatBox from "./../common/LeftFloatBox";
import { HomeConsult } from "../common/plotCommon/PlotComponent";
import {
  IconFontSymbol,
  IconFont
} from "../../components/common/IconFontComponent";
import {
  SingleVideo,
  SubjectVideo,
  TitleIconMore,
  VideoNodataComponent
} from "../common/VideosComponent";
import { handleFetchGet, handleFetchPostJson } from "../../request/request";
import "../../style/cloudClassroom";
const { TabPane } = Tabs;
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
const DocList = (props) => {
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
          className={`clbt-doc-more${
            props.arr && props.arr.length ? "" : " hide"
          }`}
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
          查看更多&gt;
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

const videoType = {
  recent: {
    arrName: "recentArr",
    stateName: "recentBool"
  },
  hot: {
    arrName: "hotArr",
    stateName: "hotBool"
  }
};
class CloudClassroom extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeKey: "1",
      img: "",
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
      banner_list: [],
      recentArr: [],
      subjectArr: [],
      hotArr: [],
      recentBool: true,
      subjectBool: true,
      hotBool: true,
      sortTab: 0,
      isWhite: true,
      backTop: false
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
    this.carmap();
    let backTop = false;
    let isWhite = true;
    $(window).scroll(() => {
      var scroH = $(document).scrollTop();
      if (scroH > 393) {
        isWhite = false;
      } else {
        isWhite = true;
      }
      if (scroH >= 650) {
        backTop = true;
      } else {
        backTop = false;
      }
      this.setState({
        isWhite,
        backTop
      });
    });
    const { hash } = this.props.location;
    this.showList();
    this.videoListFn(
      {
        order_fileds: "launch_time",
        order_regulation: "desc",
        page: 1
      },
      "recent"
    );

    this.setState({
      activeKey: hash === "#key" ? "0" : "1"
    });
  }

  // 获取帮乐乐
  carmap = () => {
    handleFetchGet(api.carmap + "?type=college")
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            banner_list: data.banner_list
          });
        }
      })
      .catch((err) => {});
  };

  // 云文档
  showList = () => {
    handleFetchGet(api.show_doc)
      .then((res) => {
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
      .catch((err) => {});
  };

  // 单个视频列表
  videoListFn = (params, type) => {
    handleFetchPostJson(`${apiCloud.video_list}`, { ...params })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            [videoType[type].stateName]: data.video_list.length ? true : false,
            [videoType[type].arrName]: data.video_list.slice(0, 8)
          });
        } else {
          this.setState({
            [videoType[type].stateName]: false
          });
        }
        if (type === "recent") {
          this.subjectsFn();
        }
      })
      .catch((err) => {
        this.setState({
          [videoType[type].stateName]: false
        });
      });
  };

  // 专题视频列表
  subjectsFn = () => {
    handleFetchPostJson(apiCloud.subjects)
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            subjectBool: data.subject_list.length ? true : false,
            subjectArr: data.subject_list.slice(0, 8)
          });
        } else {
          this.setState({
            subjectBool: false
          });
        }
        this.videoListFn(
          {
            order_fileds: "page_view",
            order_regulation: "desc",
            page: 1
          },
          "hot"
        );
      })
      .catch((err) => {
        this.setState({
          subjectBool: false
        });
      });
  };

  // 累加专题点击量
  clicksFn = (name) => {
    handleFetchPostJson(apiCloud.clicks, {
      special_name: name
    })
      .then((res) => {})
      .catch((err) => {});
  };

  // 去云文档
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

  // 热门视频筛选、专题视频筛选
  videoScreenFn = (route) => {
    if (!localStorage.getItem("token")) {
      message.error("你还没有登录，请先登录！");
      return;
    }
    history.push(route);
  };
  goBanner(item) {
    if (item.link_type === "video") {
      window.open(`/cloudClassroom/video/single/${item.link}`, "_blank");
    } else {
      window.open(`/cloudClassroom/courseDetails/${item.title}}`, "_blank");
    }
  }

  render() {
    let {
      recentArr,
      subjectArr,
      hotArr,
      recentBool,
      subjectBool,
      hotBool,
      activeKey,
      isWhite,
      banner_list,
      backTop
    } = this.state;
    return (
      <div className="cloud-classroom-container">
        <HomeNav class=" class-home" isClassroom={true} isWhite={isWhite} />
        <div className="cloud-classroom">
          <div className="cloud-classroom-top">
            <Carousel autoplay>
              {/* <div className="cc-top-img cc-top-img-first"></div>
              <div className="cc-top-img cc-top-img-second"></div> */}
              {banner_list.map((item) => (
                <div
                  key={item.id}
                  className="cc-top-img"
                  onClick={() => this.goBanner(item)}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "536px",
                      background: `url(${item.banner_link}) no-repeat center`,
                      backgroundSize: "cover"
                    }}
                  ></div>
                </div>
              ))}
            </Carousel>
          </div>
          <div className="cloud-classroom-bottom--wrap">
            <div className="cloud-classroom-bottom--bg"></div>
            <div
              className={`cloud-classroom-bottom ${
                activeKey === "2"
                  ? " cloud-classroom-bottom--height"
                  : activeKey === "1"
                  ? !recentBool && !subjectBool && !hotBool
                    ? " cloud-classroom-bottom--height"
                    : ""
                  : ""
              }`}
            >
              <Tabs
                activeKey={activeKey}
                renderTabBar={() => (
                  <div className="cl-bottom-render">
                    {tabArr.map((item, index) => (
                      <div
                        className={`${item.class} ${
                          this.state.activeKey === index.toString()
                            ? " clb-render-active"
                            : ""
                        }`}
                        key={item.txt}
                        onClick={() => {
                          this.setState({
                            activeKey: index.toString()
                          });
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            cursor: "pointer",
                            alignItems: "center"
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
                {/* 云图书 */}
                <TabPane key="0">
                  <div className="clb-tab-doc">
                    {this.state.docArr.map((item, index) => (
                      <DocList
                        {...item}
                        goDetail={this.goDetail}
                        key={item.txt + index}
                      />
                    ))}
                  </div>
                </TabPane>
                {/* 云课堂 */}
                <TabPane key="1">
                  <TitleIconMore
                    title="近期好课"
                    icon="icon-haoke"
                    iconBool={true}
                    iconType="symbol"
                    titleBoxBool={!!recentArr.length}
                    moreBool={true}
                    moreFn={this.videoScreenFn}
                    route="/cloudClassroom/videoScreen"
                    iconStyle={{ fontSize: 33, marginRight: 9 }}
                    titleBoxStyle={{
                      marginTop: 40,
                      marginBottom: 22
                    }}
                  />
                  <SingleVideo arr={recentArr} />
                  <TitleIconMore
                    title="精选专题"
                    icon="icon-jingxuan"
                    iconBool={true}
                    iconType="symbol"
                    titleBoxBool={!!subjectArr.length}
                    moreBool={true}
                    moreFn={this.videoScreenFn}
                    route="/cloudClassroom/subjectVideoScreen"
                    iconStyle={{ fontSize: 33, marginRight: 9 }}
                    titleBoxStyle={{
                      marginTop: 64,
                      marginBottom: 13
                    }}
                  />
                  <SubjectVideo arr={subjectArr} clicksFn={this.clicksFn} />
                  <TitleIconMore
                    title="热门视频"
                    icon="icon-remen"
                    iconBool={true}
                    iconType="symbol"
                    titleBoxBool={!!hotArr.length}
                    moreBool={true}
                    moreFn={this.videoScreenFn}
                    route="/cloudClassroom/videoScreen"
                    iconStyle={{ fontSize: 33, marginRight: 9 }}
                    titleBoxStyle={{
                      marginTop: 40,
                      marginBottom: 22
                    }}
                  />
                  <SingleVideo arr={hotArr} />
                  <div
                    className={`clb-tab-nodata${
                      !recentBool && !subjectBool && !hotBool ? "" : " hide"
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
                {/* 云图书 */}
                <TabPane key="2">
                  <div className="clb-tab-nodata">
                    <VideoNodataComponent
                      img={require("../../image/develop.png")}
                      txt="正在开发中…"
                    />
                  </div>
                </TabPane>
              </Tabs>
            </div>
          </div>
        </div>
        {/* <LeftFloatBox
          backTopScroll={backTop}
          boxStyle={{ right: 10, bottom: 250 }}
        /> */}
        <HomeConsult />
      </div>
    );
  }
}

export default CloudClassroom;
