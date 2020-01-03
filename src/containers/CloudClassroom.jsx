import React, { Component, Fragment } from "react";
import { history } from "../App";
import { Tabs, Icon } from "antd";
import $ from "jquery";
import HomeNav from "../components/home/HomeNav";
import {
  IconFontSymbol,
  IconFont
} from "./../components/common/IconFontComponent";
import "../style/cloudClassroom";
const { TabPane } = Tabs;
const tabArr = [
  {
    title: "云文档",
    txt: "帮助用户，寻找产品",
    icon: "icon-g_file",
    activeIcon: "icon-file1",
    class: "clb-render-one"
  },
  {
    title: "云课程",
    txt: "快速上手，分析绘图",
    icon: "icon-g_TV",
    activeIcon: "icon-tv",
    class: "clb-render-two"
  },
  {
    title: "云图书",
    txt: "海量图书，免费看",
    icon: "icon-g_book1",
    activeIcon: "icon-book",
    class: "clb-render-three"
  }
];
const DocList = props => {
  return (
    <Fragment>
      <div className="clbt-doc-icon">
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
      {props.arr.length ? (
        <ul className="clbt-doc-ul clear">
          {props.arr.map((val, index) => (
            <li className="clbtd-ul-li fl" key={val}>
              {val}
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
      <ul className="clb-tab-course clear">
        {props.arr.map((item, index) => (
          <li className="clbt-course-li fl" key={item.title + index}>
            <div className="clbtc-li-type">
              <img
                src={require("./../image/banner_two_shadow.png")}
                alt="图片"
                className="clbtcl-type-img"
              />
              <div className="clbtcl-type-star">
                <img
                  src={require("./../image/celebrity.png")}
                  className="clbtclt-star-icon"
                  alt="图片"
                />
                <span className="clbtclt-star-txt">明星视频</span>
              </div>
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
                  <img
                    src={require("./../image/chart_pie.png")}
                    alt="图片"
                    className="clbtclt-gradient-icon"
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
          arr: [
            "盒形图",
            "热图",
            "花瓣图",
            "树状图",
            "柱状图",
            "饼状图",
            "韦恩图",
            "和弦图"
          ]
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

  componentDidMount() {}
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
                src={require("../image/cloud_college.png")}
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
                  className={`clb-tab-doc${
                    this.state.docArr[0].arr.length ||
                    this.state.docArr[1].arr.length ||
                    this.state.docArr[2].arr.length
                      ? ""
                      : " hide"
                  }`}
                >
                  {this.state.docArr.map((item, index) => (
                    <DocList {...item} key={item.txt + index} />
                  ))}
                </div>
                <div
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
                      src={require("../image/develop.png")}
                      className="clbt-nodata-icon"
                      alt="图片"
                    />
                    <div className="clbt-nodata-txt">正在开发中…</div>
                  </div>
                </div>
              </TabPane>
              <TabPane key="1">
                {this.state.courseArr.map((item, idnex) => (
                  <CourseList {...item} key={item.title} />
                ))}
                {/* <div className="clbt-doc-icon" style={{ marginLeft: 12 }}>
                  云图汇
                </div>
                <ul className="clb-tab-course clear">
                  <li className="clbt-course-li fl">
                    <div className="clbtc-li-type">
                      <img
                        src={require("./../image/banner_two_shadow.png")}
                        alt="图片"
                        className="clbtcl-type-img"
                      />
                      <div className="clbtcl-type-star">
                        <img
                          src={require("./../image/celebrity.png")}
                          className="clbtclt-star-icon"
                          alt="图片"
                        />
                        <span className="clbtclt-star-txt">明星视频</span>
                      </div>
                      <div className="clbtcl-type-gradient">
                        <div
                          style={{
                            display: "inline-block",
                            position: "relative",
                            left: "50%",
                            top: "50%",
                            transform: "translate(-50%, -50%)"
                          }}
                        >
                          <img
                            src={require("./../image/chart_pie.png")}
                            alt="图片"
                            className="clbtclt-gradient-icon"
                          />
                          <div className="clbtclt-gradient-txt">30:23:45</div>
                        </div>
                      </div>
                    </div>
                    <div className="clbtc-li-title">箱线图图表使用教程</div>
                    <div className="clbtc-li-condition">
                      <div className="clbtcl-condition-item1">
                        已有141人学习过
                      </div>
                      <div className="clbtcl-condition-item2">免费观看</div>
                    </div>
                  </li>
                </ul> */}
              </TabPane>
              <TabPane key="2">
                <div className="clb-tab-nodata">
                  <div style={{ textAlign: "center" }}>
                    <img
                      src={require("../image/develop.png")}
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
