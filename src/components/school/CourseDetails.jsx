import React, { Component } from "react";
import { Link } from "react-router-dom";
import { Tabs, Collapse, Icon, message } from "antd";
import HomeNav from "../../components/home/HomeNav";
import { IconFont } from "../common/IconFontComponent";
import { history } from "../../App";
import api from "../../fetch/cloudClass";
import {
  handleFetchPost,
  handleFetchGet,
  handleFetchPostJson
} from "../../request/request";
import "../../style/courseDetails";
const { Panel } = Collapse;

const { TabPane } = Tabs;
const customPanelStyle = {
  background: "#f7f7f7",
  borderRadius: 4,
  marginBottom: 24,
  border: 0,
  overflow: "hidden"
};
class CourseDetails extends Component {
  state = {
    specialArr: [],
    recommendArr: []
  };
  componentDidMount() {
    const { params } = this.props.match;
    if (params && params.type === "subject") {
      this.subDetailFn(params.subjectname);
      this.videoList();
    } else {
      history.push("/sportContainer");
    }
  }
  goPlay = () => {
    // history.push({
    //   pathname: "/cloudClassroom/video"
    // });
  };

  // 专题详情
  subDetailFn = name => {
    handleFetchPostJson(api.sub_detail, {
      subject_name: name
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          let arr = [];
          data.video_list.forEach((item, index) => {});
          this.setState({
            specialArr: data.video_list
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 推荐列表
  videoList = () => {
    handleFetchGet(api.video_list)
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            recommendArr: data.video_list
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };
  render() {
    const { specialArr, recommendArr } = this.state;
    return (
      <div className="course-details">
        <HomeNav class="class-home" isClassroom={true} isColor={true} />
        <div className="course-details-wrap">
          <div className="cd-wrap-header">
            <img
              src={require("../../image/banner.png")}
              alt="图片"
              className="cdw-header-img"
            />
            <div className="cdw-header-introduce">
              <div className="cdwh-introduce-title">图表绘制入门</div>
              <div className="cdwh-introduce-content">
                <span className="cdwhi-content-item1">主要内容：</span>
                <span className="cdwhi-content-item2">
                  根据数据推荐合适的图表，以及图表的配色
                </span>
              </div>
              <div className="cdwh-introduce-lesson">
                <span className="cdwhi-lesson-item1">35课时</span>
                <span className="cdwhi-lesson-item2">100人学习过</span>
              </div>
              <div className="cdwh-introduce-price">
                <span className="cdwhi-price-item1">价格：</span>
                <span className="cdwhi-price-item2">限时免费</span>
              </div>
              <div className="cdwh-introduce-btn" onClick={this.goPlay}>
                免费学习
              </div>
            </div>
          </div>
          <div className="cd-wrap-content">
            <div className="cdw-content-left">
              <Tabs defaultActiveKey="1" className="cdwc-left-module">
                <TabPane
                  tab={<span style={{ fontSize: 16 }}>课程详情</span>}
                  key="1"
                >
                  <ul className="cdwc-left-ul">
                    <li className="cdwcl-ul-li">
                      <div className="cdwclu-li-title">课程介绍</div>
                      <p className="cdwclu-li-p">
                        Hadoop是一个由Apache基金会所开发的分布式系统基础架构，可以让开发者在不了解分布式底层细节的情况下，开发分布式程序，充分利用集群的威力进行高速运算和存储。
                      </p>
                    </li>
                  </ul>
                </TabPane>
                <TabPane
                  tab={<span style={{ fontSize: 16 }}>课程大纲</span>}
                  key="2"
                >
                  <div className="cdwc-left-wrap">
                    <Collapse
                      bordered={false}
                      expandIconPosition="right"
                      className="cdwcl-wrap-collapse"
                    >
                      <Panel
                        header={
                          <span className="cdwclw-collapse-title">
                            <span className="cdwclwc-title-item1">
                              第一章节
                            </span>
                            <span className="cdwclwc-title-item2">
                              图表绘制
                            </span>
                          </span>
                        }
                        key="1"
                      >
                        <ul className="cdwcl-wrap-ul">
                          <li className="cdwclw-ul-li" onClick={this.goPlay}>
                            <div className="cdwclwu-li-title">
                              <IconFont
                                icon="icon-video1"
                                style={{
                                  fontSize: 16,
                                  marginRight: 5
                                }}
                                className="cdwclwul-title-item1"
                              />
                              <span className="cdwclwul-title-item2">
                                课时1:
                              </span>
                              <span className="cdwclwul-title-item3">
                                如何快速绘制图表？
                              </span>
                            </div>
                            <div className="cdwclwu-li-time">12:32</div>
                          </li>
                          <li>
                            <Collapse
                              bordered={false}
                              className="cdwclwu-li-collapse"
                              expandIcon={({ isActive }) => (
                                <Icon
                                  type="caret-right"
                                  rotate={isActive ? 90 : 0}
                                />
                              )}
                            >
                              <Panel
                                header={
                                  <span className="cdwclwul-collapse-title">
                                    1.1序列处理分析
                                  </span>
                                }
                                key="11"
                                // style={customPanelStyle}
                              >
                                <ul className="cdwcl-wrap-ul">
                                  <li
                                    className="cdwclw-ul-li"
                                    onClick={this.goPlay}
                                  >
                                    <div className="cdwclwu-li-title">
                                      <IconFont
                                        icon="icon-video1"
                                        style={{
                                          fontSize: 16,
                                          marginRight: 5
                                        }}
                                        className="cdwclwul-title-item1"
                                      />
                                      <span className="cdwclwul-title-item2">
                                        课时1:
                                      </span>
                                      <span className="cdwclwul-title-item3">
                                        如何快速绘制图表？
                                      </span>
                                    </div>
                                    <div className="cdwclwu-li-time">12:32</div>
                                  </li>
                                </ul>
                              </Panel>
                            </Collapse>
                          </li>
                          <li className="cdwclw-ul-li" onClick={this.goPlay}>
                            <div className="cdwclwu-li-title">
                              <IconFont
                                icon="icon-video1"
                                style={{
                                  fontSize: 16,
                                  marginRight: 5
                                }}
                                className="cdwclwul-title-item1"
                              />
                              <span className="cdwclwul-title-item2">
                                课时1:
                              </span>
                              <span className="cdwclwul-title-item3">
                                如何快速绘制图表？
                              </span>
                            </div>
                            <div className="cdwclwu-li-time">12:32</div>
                          </li>
                        </ul>
                      </Panel>
                    </Collapse>
                  </div>
                </TabPane>
              </Tabs>
            </div>
            <div className="cdw-content-right">
              <div className="cdwc-right-title">相关推荐</div>
              <ul className="cdwc-right-ul">
                {recommendArr.slice(0, 4).map((item, index) => (
                  <li className="cdwcr-ul-li" key={item.video_id}>
                    <Link
                      to={`/cloudClassroom/video/single/${item.video_id}`}
                      target="_blank"
                    >
                      <img
                        src={item.surface}
                        alt="图片"
                        className="cdwcru-li-img"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
export default CourseDetails;
