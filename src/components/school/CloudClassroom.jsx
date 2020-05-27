import React, { Component, Fragment } from "react";
import { Tabs, Icon } from "antd";
import { history } from "../../App";
import api from "../../fetch/fetch";
import HomeNav from "../../components/home/HomeNav";
import {
  IconFontSymbol,
  IconFont
} from "../../components/common/IconFontComponent";
import { handleFetchPost, handleFetchGet } from "../../request/request";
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
      <div className="clbt-doc-icon">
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
          onClick={() =>
            props.goDetail(props.txt, props.arr[0].doc_addr, props.arr[0].title)
          }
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
              onClick={() =>
                props.goDetail(props.txt, item.doc_addr, item.title)
              }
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
      <div className="clbt-doc-icon" style={{ marginLeft: 12 }}>
        {props.title}
      </div>
      <ul className="clb-tab-course">
        {props.arr.map((item, index) => (
          <li
            className="clbt-course-li"
            key={item.title + index}
            onClick={props.fn}
          >
            <div className="clbtc-li-type">
              <img
                src={require("./../../image/banner.png")}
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
                  {/* <img
                    src={require("./../../image/chart_pie.png")}
                    alt="图片"
                    className="clbtclt-gradient-icon"
                  /> */}
                  <IconFont
                    icon="icon-video"
                    iconClass="clbtclt-gradient-icon"
                  />
                  <div className="clbtclt-gradient-txt">{item.time}</div>
                </div>
              </div>
            </div>
            <div className="clbtc-li-title">{item.title}</div>
            <div className="clbtc-li-condition">
              <div className="clbtcl-condition-item1">
                已有{item.persons}人学习过
              </div>
              <div className="clbtcl-condition-item2">{item.free}</div>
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
      activeKey: "0",
      docArr: [
        {
          icon: "icon-drawing",
          txt: "云图绘",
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
      courseArr: [
        {
          title: "云图汇",
          arr: [
            {
              name: "云图汇",
              time: "30:23:45",
              title: "箱线图图表使用教程",
              persons: 141,
              free: "免费观看"
            },
            {
              name: "云图汇",
              time: "30:23:45",
              title: "箱线图图表使用教程",
              persons: 141,
              free: "免费观看"
            },
            {
              name: "云图汇",
              time: "30:23:45",
              title: "箱线图图表使用教程",
              persons: 141,
              free: "免费观看"
            },
            {
              name: "云图汇",
              time: "30:23:45",
              title: "箱线图图表使用教程",
              persons: 141,
              free: "免费观看"
            }
          ]
        },
        {
          title: "云分析",
          arr: [
            {
              name: "云分析",
              time: "30:23:45",
              title: "箱线图图表使用教程",
              persons: 141,
              free: "免费观看"
            },
            {
              name: "云分析",
              time: "30:23:45",
              title: "箱线图图表使用教程",
              persons: 141,
              free: "免费观看"
            },
            {
              name: "云分析",
              time: "30:23:45",
              title: "箱线图图表使用教程",
              persons: 141,
              free: "免费观看"
            },
            {
              name: "云分析",
              time: "30:23:45",
              title: "箱线图图表使用教程",
              persons: 141,
              free: "免费观看"
            }
          ]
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
  }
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
  goDetail = (type, url, title) => {
    let arr = [];
    if (type === "云图绘") {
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
  // 云课程
  goCourse = () => {
    history.push({
      pathname: "/cloudClassroom/courseDetails"
    });
  };
  render() {
    return (
      <div className="cloud-classroom-container">
        <HomeNav class=" class-home" isClassroom={true} />
        <div className="cloud-classroom">
          <div className="cloud-classroom-top">
            <div className="cl-top-content">
              <div className="clt-content-left">
                <div className="cltc-left-title">基因云学院</div>
                <div className="cltc-left-txt">
                  多样化的在线知识，让学识技能快速精进
                </div>
              </div>
              <img
                src={require("../../image/cloud_college.png")}
                className="clt-content-right"
              />
            </div>
          </div>
          <div className="cloud-classroom-bottom">
            <Tabs
              activeKey={this.state.activeKey}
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
              className="cl-bottom-tab"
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
                {this.state.courseArr.map((item, index) => (
                  <CourseList
                    key={index}
                    arr={item.arr}
                    title={item.title}
                    fn={this.goCourse}
                  />
                ))}
                {/* <div className="clb-tab-nodata"> */}
                {/* <div style={{ textAlign: "center" }}>
                    <img
                      src={require("../../image/watch_history.png")}
                      className="clbt-nodata-icon"
                      alt="图片"
                    />
                    <div className="clbt-nodata-txt">暂无视频</div>
                  </div> */}
                {/* </div> */}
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
