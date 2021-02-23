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
class CourseDetails extends Component {
  state = {
    subject_name: "",
    introduce: "",
    is_free: true,
    price: 0,
    click: 0,
    surface: "",
    specialArr: [],
    recommendArr: [],
    activeKey: []
  };
  componentDidMount() {
    const { params } = this.props.match;
    if (params && params.subjectname) {
      this.subDetailFn(params.subjectname);
      this.videoList();
    } else {
      history.push("/sportContainer");
    }
  }
  goPlay = id => {
    window.open(`/cloudClassroom/video/subject/${id}`, "_blank");
  };

  // 专题详情
  subDetailFn = name => {
    handleFetchPostJson(api.sub_detail, {
      subject_name: name
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          let activeKey = [];
          let detailArr = [];
          let title = "";
          let subTitle = "";
          let curIndex = 0;
          let subCurIndex = 0;
          let repeat = false;
          data.video_list.forEach((item, index) => {
            repeat = false;
            if (!title) {
              title = item.first_class;
              detailArr[curIndex] = {
                title,
                arr: []
              };
              activeKey.push(item.first_class);
            }
            if (title === item.first_class) {
              if (item.second_class === "null") {
                detailArr[curIndex].arr.push({
                  id: item.id,
                  video_id: item.video_id,
                  video_time: item.video_time,
                  videName: item.video_name,
                  subArr: []
                });
                ++subCurIndex;
              } else {
                for (let i = 0; i < detailArr.length; i++) {
                  for (let j = 0; j < detailArr[i].arr.length; j++) {
                    if (
                      detailArr[i].arr[j].subArr.length &&
                      detailArr[i].arr[j].videName === item.second_class
                    ) {
                      repeat = true;
                      detailArr[i].arr[j].subArr.push({
                        id: item.id,
                        video_id: item.video_id,
                        video_time: item.video_time,
                        subVideoName: item.video_name
                      });
                      break;
                    }
                  }
                }
                if (repeat) return;
                if (!subTitle) {
                  subTitle = item.second_class;
                  detailArr[curIndex].arr.push({
                    videName: subTitle,
                    subArr: []
                  });
                }
                if (subTitle === item.second_class) {
                  detailArr[curIndex].arr[subCurIndex].subArr.push({
                    id: item.id,
                    video_id: item.video_id,
                    video_time: item.video_time,
                    subVideoName: item.video_name
                  });
                } else {
                  subTitle = item.second_class;
                  detailArr[curIndex].arr.push({
                    videName: subTitle,
                    subArr: []
                  });
                  ++subCurIndex;
                  detailArr[curIndex].arr[subCurIndex].subArr.push({
                    id: item.id,
                    video_id: item.video_id,
                    video_time: item.video_time,
                    subVideoName: item.video_name
                  });
                }
              }
            } else {
              activeKey.push(item.first_class);
              ++curIndex;
              subCurIndex = 0;
              title = item.first_class;
              if (item.second_class === "null") {
                subTitle = "";
                detailArr[curIndex] = {
                  title,
                  arr: [
                    {
                      id: item.id,
                      video_id: item.video_id,
                      video_time: item.video_time,
                      videName: item.video_name,
                      subArr: []
                    }
                  ]
                };
              } else {
                subTitle = item.second_class;
                detailArr[curIndex] = {
                  title,
                  arr: [
                    {
                      videName: subTitle,
                      subArr: [
                        {
                          id: item.id,
                          video_id: item.video_id,
                          video_time: item.video_time,
                          subVideoName: item.video_name
                        }
                      ]
                    }
                  ]
                };
              }
            }
          });
          detailArr.forEach((item, index) => {
            item.arr.forEach((val, i) => {
              detailArr[index].arr[i].subArr.sort((a, b) => {
                if (a.subVideoName > b.subVideoName) {
                  return 1;
                } else if (a.subVideoName < b.subVideoName) {
                  return -1;
                } else {
                  return 0;
                }
              });
            });
          });
          console.log(detailArr);
          detailArr.sort((a, b) => {
            return parseFloat(a.title) - parseFloat(b.title);
          });
          detailArr.forEach((item, index) => {
            detailArr[index].arr.sort((a, b) => {
              return parseFloat(a.videoName) - parseFloat(b.videoName);
            });
          });

          detailArr.forEach((item, i) => {
            detailArr[i].arr.forEach((subItem, j) => {
              detailArr[i].arr[j].subArr.sort((a, b) => {
                return a.id - b.id;
              });
            });
          });

          this.setState({
            subject_name: data.subject_info.subject_name,
            introduce: data.subject_info.introduce,
            is_free: data.subject_info.is_free,
            price: data.subject_info.price,
            surface: data.subject_info.surface,
            click: data.subject_info.click,
            specialArr: detailArr,
            activeKey
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 推荐列表
  videoList = () => {
    handleFetchPostJson(api.video_list)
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
    const {
      specialArr,
      recommendArr,
      subject_name,
      introduce,
      is_free,
      price,
      surface,
      click,
      activeKey
    } = this.state;
    return (
      <div className="course-details">
        <HomeNav class="class-home" isClassroom={true} isColor={true} />
        <div className="course-details-wrap">
          <div className="cd-wrap-header">
            <div className="cdw-header-properity">
              <img
                src={surface}
                alt="图片"
                className={`cdw-header-img${surface ? "" : " hide"}`}
              />
            </div>
            <div className="cdw-header-introduce">
              <div className="cdwh-introduce-title">{subject_name}</div>
              <div className="cdwh-introduce-content">
                <span className="cdwhi-content-item1">主要内容：</span>
                <span className="cdwhi-content-item2">{introduce}</span>
              </div>
              {/* <div className="cdwh-introduce-lesson">
                <span className="cdwhi-lesson-item1">35课时</span>
                <span className="cdwhi-lesson-item2">100人学习过</span>
              </div> */}
              <div className="cdwh-introduce-price">
                <span className="cdwhi-price-item1">价格：</span>
                <span className="cdwhi-price-item2">
                  {is_free ? "限时免费" : "¥ " + price}
                </span>
              </div>
              <div
                className={`${
                  specialArr.length
                    ? " cdwh-introduce-btn"
                    : " cdwh-introduce-btn-gray"
                }`}
                onClick={() => {
                  if (!specialArr.length) return;
                  if (specialArr[0].arr[0].video_id) {
                    window.open(
                      `/cloudClassroom/video/subject/${specialArr[0].arr[0].video_id}`,
                      "_blank"
                    );
                  } else {
                    window.open(
                      `/cloudClassroom/video/subject/${specialArr[0].arr[0].subArr[0].video_id}`,
                      "_blank"
                    );
                  }
                }}
              >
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
                      <p className="cdwclu-li-p">{introduce}</p>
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
                      defaultActiveKey={activeKey}
                    >
                      {specialArr.map((item, index) => (
                        <Panel
                          header={
                            <span className="cdwclw-collapse-title">
                              <span className="cdwclwc-title-item1">
                                {item.title}
                              </span>
                              {/* <span className="cdwclwc-title-item2">
                                图表绘制
                              </span> */}
                            </span>
                          }
                          key={item.title}
                        >
                          <ul className="cdwcl-wrap-ul">
                            {item.arr.map((firstItem, findex) =>
                              firstItem.subArr.length ? (
                                <li key={findex}>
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
                                          {firstItem.videName}
                                        </span>
                                      }
                                      key="11"
                                    >
                                      <ul className="cdwcl-wrap-ul">
                                        {firstItem.subArr.map(
                                          (secondItem, sindex) => (
                                            <li
                                              className="cdwclw-ul-li"
                                              onClick={() =>
                                                this.goPlay(secondItem.video_id)
                                              }
                                              key={sindex}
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
                                                  {secondItem.subVideoName}
                                                </span>
                                                {/* <span className="cdwclwul-title-item3">
                                                  如何快速绘制图表？
                                                </span> */}
                                              </div>
                                              <div className="cdwclwu-li-time">
                                                {secondItem.video_time}
                                              </div>
                                            </li>
                                          )
                                        )}
                                      </ul>
                                    </Panel>
                                  </Collapse>
                                </li>
                              ) : (
                                <li
                                  className="cdwclw-ul-li cdwclw-ul-li-margin"
                                  key={findex}
                                  onClick={() =>
                                    this.goPlay(firstItem.video_id)
                                  }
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
                                      {firstItem.videName}
                                    </span>
                                    {/* <span className="cdwclwul-title-item3">
                                      如何快速绘制图表？
                                    </span> */}
                                  </div>
                                  <div className="cdwclwu-li-time">
                                    {firstItem.video_time}
                                  </div>
                                </li>
                              )
                            )}
                          </ul>
                        </Panel>
                      ))}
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
