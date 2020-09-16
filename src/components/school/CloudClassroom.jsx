import React, { Component, Fragment } from "react";
import { Tabs, Icon, message } from "antd";
// import { Link } from "react-router-dom";
import { history } from "../../App";
import api from "../../fetch/fetch";
import apiCloud from "../../fetch/cloudClass";
import HomeNav from "../../components/home/HomeNav";
import {
  IconFontSymbol,
  IconFont
} from "../../components/common/IconFontComponent";
import {
  SingleVideo,
  SubjectVideo,
  TitleIconMore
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

// 标题
// const TitleComponent = props => {
//   return (
//     <div>
//       <div
//         className={`clbt-doc-icon${props.arr.length ? "" : " hide"}`}
//         style={{ marginLeft: 12 }}
//       >
//         {props.title}
//       </div>
//       <div>查看更多</div>
//     </div>
//   );
// };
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
      sortTab: 0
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
    this.videoListFn();
    this.subjectsFn();
  }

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

  // 热门视频
  hotVideo = () => {
    history.push("/cloudClassroom/videoScreen");
  };

  // 专题视频
  subjectVideo = () => {
    history.push("/cloudClassroom/subjectVideoScreen");
  };

  render() {
    let {
      courseArr,
      subjectArr,
      courseBool,
      subjectBool,
      activeKey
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
                <TitleIconMore
                  title="热门视频"
                  titleBoxBool={!!courseArr.length}
                  moreBool={true}
                  moreFn={this.hotVideo}
                  titleBoxStyle={{
                    marginTop: 64,
                    marginBottom: 13,
                    paddingRight: 32
                  }}
                />
                <SingleVideo
                  arr={courseArr}
                  videoBoxStyle={{ marginLeft: 25 }}
                />
                <TitleIconMore
                  title="专题视频"
                  titleBoxBool={!!subjectArr.length}
                  moreBool={true}
                  moreFn={this.subjectVideo}
                  titleBoxStyle={{
                    marginTop: 64,
                    marginBottom: 13,
                    paddingRight: 32
                  }}
                />
                <SubjectVideo
                  arr={subjectArr}
                  videoBoxStyle={{ marginLeft: 25 }}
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
