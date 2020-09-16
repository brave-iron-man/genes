import React, { PureComponent, Component } from "react";
import { message, Icon, Collapse, Tooltip } from "antd";
import Player from "aliplayer-react";
import $ from "jquery";
import { history } from "../../App";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import { IconFont } from "../common/IconFontComponent";
import HomeNav from "../../components/home/HomeNav";
import api from "../../fetch/cloudClass";
import "../../style/videoPlay";
const { Panel } = Collapse;
const config = {
  // width: "100%",
  // height: "100%",
  // videoWidth: "936px",
  // videoHeight: "100%",
  autoplay: false,
  isLive: false,
  rePlay: false,
  playsinline: true,
  preload: true,
  controlBarVisibility: "hover",
  useH5Prism: true,
  components: [
    {
      name: "RateComponent",
      type: Player.components.RateComponent
    }
  ]
};

// 收藏人数转换
const collectCountFn = num => {
  if (!num) return 0;
  if (num < 1000) {
    return num;
  } else if (num >= 1000 && num < 10000) {
    return (num / 1000).toFixed(1) + "k";
  } else {
    return (num / 10000).toFixed(1) + "w";
  }
};

export default class videoPlay extends Component {
  state = {
    show: true, // 推荐右侧显示隐藏
    instance: null, // 视频插件实例
    title: "", // 标题
    introduce: "", // 介绍
    recommend: [], // 推荐列表
    video_id: "", // 视频id
    collect_tag: true, // 是否收藏
    collect_count: 0, // 收藏人数
    collect_title: "",
    play_url: "", // 播放链接
    selectIndex: null,
    special_class: "",
    specialClass: [],
    activeKey: [],
    upBool: true
  };
  componentDidMount() {
    const { params } = this.props.match;
    if (sessionStorage.getItem("videoData")) {
      let videoData = JSON.parse(sessionStorage.getItem("videoData"));
      this.setState({
        play_url: videoData && videoData.play_url,
        video_id: videoData && videoData.video_id,
        title: videoData && videoData.video_name,
        introduce: videoData && videoData.video_intro,
        special_class: videoData && videoData.special_class
        // selectIndex: sessionStorage.getItem("selectIndex"),
        // collect_tag: JSON.parse(sessionStorage.getItem("collect_tag"))
      });
      if (params.type === "subject") {
        this.subDetailFn(videoData.special_class);
      }
    } else {
      this.videoInfo(params.id);
      this.timesFn(params.id);
      this.colStatus(params.id);
    }
    this.colStatus(params.id);
    if (params.type === "single") {
      this.videoList();
    } else if (params.type !== "subject") {
      history.push("/sportContainer");
    }

    $(document).bind("click", e => {
      // console.log($(e.target).hasClass("outter"));
      // console.log($(e.target).hasClass("prism-play-btn"));
      // console.log(JSON.parse(localStorage.getItem("status")));
      if (
        !JSON.parse(sessionStorage.getItem("status")) &&
        ($(e.target).hasClass("outter") ||
          $(e.target).hasClass("prism-play-btn"))
      ) {
        sessionStorage.setItem("status", true);
        this.historyFn();
      }
    });
  }

  componentWillUnmount() {
    $(document).unbind("click");
    sessionStorage.removeItem("status");
    // sessionStorage.removeItem("selectIndex");
    sessionStorage.removeItem("videoData");
    sessionStorage.removeItem("collect_tag");
  }

  // 折叠、展开
  collapseFn = () => {
    let { show } = this.state;
    this.setState({
      show: show ? false : true
    });
  };

  // 切换视频
  switchVideo = (params, type) => {
    if (type === "single") {
      history.replace({
        pathname: `/cloudClassroom/video/single/${params.video_id}`
      });
    } else {
      history.replace({
        pathname: `/cloudClassroom/video/subject/${params.video_id}`
      });
    }
    this.setState({
      play_url: params.play_url,
      video_id: params.video_id,
      title: params.video_name,
      introduce: params.video_intro
      // selectIndex: index
    });
    // sessionStorage.setItem("selectIndex", index);
    sessionStorage.setItem("status", false);
    sessionStorage.setItem("videoData", JSON.stringify(params));
    this.state.instance.loadByUrl(params.play_url);
    this.timesFn(params.video_id);
    this.colStatus(params.video_id);
  };

  // 获取视频信息
  videoInfo = id => {
    const { params } = this.props.match;
    handleFetchPostJson(api.video_info, {
      video_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            play_url: data.video_info.play_url,
            video_id: data.video_info.video_id,
            title: data.video_info.video_name,
            introduce: data.video_info.video_intro,
            special_class: data.video_info.special_class
          });
          if (params.type === "subject") {
            this.subDetailFn(data.video_info.special_class);
          }
          sessionStorage.setItem("status", false);
          sessionStorage.setItem("videoData", JSON.stringify(data.video_info));
        } else {
          history.push("/sportContainer");
        }
      })
      .catch(err => {
        history.push("/sportContainer");
      });
  };

  // 视频列表当推荐用
  videoList = () => {
    // const { params } = this.props.match;
    handleFetchPostJson(api.video_list)
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            recommend: data.video_list.slice(0, 10)
          });
        }
      })
      .catch(err => {});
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
                  video_name: item.video_name,
                  play_url: item.play_url,
                  video_intro: item.video_intro,
                  special_class: item.special_class,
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
                        subVideoName: item.video_name,
                        video_name: item.video_name,
                        play_url: item.play_url,
                        special_class: item.special_class,
                        video_intro: item.video_intro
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
                    subVideoName: item.video_name,
                    video_name: item.video_name,
                    play_url: item.play_url,
                    special_class: item.special_class,
                    video_intro: item.video_intro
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
                    subVideoName: item.video_name,
                    video_name: item.video_name,
                    play_url: item.play_url,
                    special_class: item.special_class,
                    video_intro: item.video_intro
                  });
                }
              }
            } else {
              ++curIndex;
              subCurIndex = 0;
              title = item.first_class;
              activeKey.push(item.first_class);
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
                      video_name: item.video_name,
                      play_url: item.play_url,
                      special_class: item.special_class,
                      video_intro: item.video_intro,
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
                          subVideoName: item.video_name,
                          video_name: item.video_name,
                          play_url: item.play_url,
                          special_class: item.special_class,
                          video_intro: item.video_intro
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
          // console.log(detailArr);
          // console.log(activeKey);
          this.setState({
            activeKey,
            specialClass: detailArr
          });
        }
      })
      .catch(err => {});
  };

  // 记录播放次数
  timesFn = id => {
    handleFetchPostJson(api.times, {
      video_id: id
    })
      .then(res => {})
      .catch(err => {});
  };

  // 更新播放历史
  historyFn = () => {
    let { video_id } = this.state;
    handleFetchPostJson(api.history, {
      video_id
    })
      .then(res => {})
      .catch(err => {});
  };

  // 收藏状态
  colStatus = id => {
    handleFetchPostJson(api.col_status, {
      video_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState(
            {
              collect_tag: data.collect_tag
            },
            () => {
              this.collectionsFn("get");
            }
          );
          sessionStorage.setItem("collect_tag", data.collect_tag);
        }
      })
      .catch(err => {});
  };

  // 收藏、取消
  collectionsFn = type => {
    const { params } = this.props.match;
    let { collect_tag, video_id, upBool } = this.state;
    if (type === "click") {
      collect_tag = !collect_tag;
      upBool = collect_tag;
    }
    handleFetchPostJson(api.collections, {
      video_id: video_id || params.id,
      tag: collect_tag
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            collect_title: collect_tag ? "收藏" : "取消收藏",
            collect_count: res.data.collect_count,
            collect_tag,
            upBool
          });
          sessionStorage.setItem("collect_tag", collect_tag);
        } else {
          message.error(`${collect_tag ? "取消收藏失败！" : "收藏失败！"}`);
        }
      })
      .catch(err => {});
  };

  render() {
    const {
      show,
      title,
      introduce,
      recommend,
      collect_tag,
      play_url,
      // selectIndex,
      specialClass,
      video_id,
      activeKey,
      collect_count,
      collect_title,
      upBool
    } = this.state;
    const { params } = this.props.match;
    return (
      <div className="video-play">
        <HomeNav class="class-home" isClassroom={true} isColor={true} />
        <div className="video-play-empty"></div>
        <div className="video-play-area">
          <div className={`vp-area-left${show ? "" : " vp-area-left-center"}`}>
            <div className="vpa-left-top">{title}</div>
            <div className="vpa-left-center" id="vpa-left-center">
              {play_url ? (
                <Player
                  config={{
                    ...config,
                    source: play_url
                    // cover: state.surface,
                    // source: JSON.parse(sessionStorage.getItem("videoData"))
                    //   ? JSON.parse(sessionStorage.getItem("videoData")).play_url
                    //   : state.play_url
                  }}
                  onGetInstance={instance => {
                    // console.log(instance);
                    this.setState({ instance });
                  }}
                />
              ) : (
                ""
              )}
            </div>
            <div className="vpa-left-bottom">
              <span
                className="vpal-bottom-collection"
                onClick={() => this.collectionsFn("click")}
              >
                <Tooltip placement="bottom" title={collect_title}>
                  <span>
                    <IconFont
                      icon={`${collect_tag ? "icon-lovetaoxin" : "icon-love"}`}
                      iconClass={`vpalb-collection-item1${
                        collect_tag ? "" : " vpalb-collection-item1-active"
                      }`}
                    />
                  </span>
                </Tooltip>
                <span style={{ position: "relative" }}>
                  <span
                    className={`vpalb-collection-item2 ${
                      collect_tag ? "" : " vpalb-collection-active"
                    }`}
                  >
                    {/* {collect_tag ? "收藏" : "已收藏"} */}
                    {collectCountFn(collect_count)}
                  </span>
                  <span
                    className={`up-count-animation ${
                      upBool ? "" : " up-count-show"
                    }`}
                    style={{ position: "absolute" }}
                  >
                    +1
                  </span>
                </span>
              </span>
            </div>
          </div>

          <div className={`vp-area-right${show ? "" : " vp-area-right-width"}`}>
            <span
              className={`vpa-right-fold${show ? "" : " vpa-right-fold-left"}`}
              onClick={this.collapseFn}
            >
              <IconFont icon="icon-unfold" iconClass="vpar-fold-btn" />
              <Icon
                type="right"
                className={`vpar-fold-row${
                  show ? "" : " vpar-fold-row-rotate"
                }`}
              />
            </span>
            <div className={`vpa-right-title${show ? "" : " hide"}`}>
              {params.type === "single" ? "相关推荐" : "章节目录"}
            </div>
            <div
              className={`vpa-right-collapse${
                params.type === "subject" ? "" : " hide"
              }`}
            >
              {specialClass.length ? (
                <Collapse
                  bordered={false}
                  expandIconPosition="right"
                  className={`vpar-collapse-main${
                    show ? "" : " vpar-collapse-main-left"
                  }`}
                  defaultActiveKey={activeKey}
                >
                  {specialClass.map((item, index) => (
                    <Panel
                      header={
                        <span className="vparc-main-title">
                          <span className="vparcm-title-item1">
                            {item.title}
                          </span>
                          {/* <span className="vparcm-title-item2">图表绘制</span> */}
                        </span>
                      }
                      key={item.title}
                    >
                      <ul className="vpar-collapse-ul">
                        {item.arr.map((firstItem, findex) =>
                          firstItem.subArr.length ? (
                            <li key={findex}>
                              <Collapse
                                bordered={false}
                                className="vparcu-li-submain"
                                expandIcon={({ isActive }) => (
                                  <Icon
                                    type="caret-right"
                                    rotate={isActive ? 90 : 0}
                                  />
                                )}
                              >
                                <Panel
                                  header={
                                    <span className="vparcul-submain-title">
                                      {firstItem.videName}
                                    </span>
                                  }
                                >
                                  <ul className="vpar-collapse-ul">
                                    {firstItem.subArr.map(
                                      (secondItem, sindex) => (
                                        <li
                                          className={`vparc-ul-li ${
                                            secondItem.video_id === video_id
                                              ? " vparc-ul-li-active"
                                              : ""
                                          }`}
                                          key={sindex}
                                          onClick={() =>
                                            this.switchVideo(
                                              secondItem,
                                              "subject"
                                            )
                                          }
                                        >
                                          <div className="vparcu-li-title">
                                            <IconFont
                                              icon="icon-video1"
                                              style={{
                                                fontSize: 16,
                                                marginRight: 5
                                              }}
                                              className="vparcul-title-item1"
                                            />
                                            <span className="vparcul-title-item2">
                                              {secondItem.subVideoName}
                                            </span>
                                            {/* <span className="vparcul-title-item3">
                                                如何快速绘制图表？
                                              </span> */}
                                          </div>
                                          <div className="vparcu-li-time">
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
                              className={`vparc-ul-li vparc-ul-li-margin${
                                firstItem.video_id === video_id
                                  ? " vparc-ul-li-active"
                                  : ""
                              }`}
                              key={findex}
                              onClick={() =>
                                this.switchVideo(firstItem, "subject")
                              }
                            >
                              <div className="vparcu-li-title">
                                <IconFont
                                  icon="icon-video1"
                                  style={{
                                    fontSize: 16,
                                    marginRight: 5
                                  }}
                                  className="vparcul-title-item1"
                                />
                                <span className="vparcul-title-item2">
                                  {firstItem.videName}
                                </span>
                                {/* <span className="vparcul-title-item3">
                                    如何快速绘制图表？
                                  </span> */}
                              </div>
                              <div className="vparcu-li-time">
                                {firstItem.video_time}
                              </div>
                            </li>
                          )
                        )}
                      </ul>
                    </Panel>
                  ))}
                </Collapse>
              ) : (
                ""
              )}
            </div>
            <div
              className={`vpa-right-ul-wrap${
                params.type === "single" ? "" : " hide"
              }`}
            >
              <ul className={`vpa-right-ul${show ? "" : " vpa-right-ul-left"}`}>
                {recommend.map((item, index) => (
                  <li
                    className={`vpar-ul-li${
                      video_id === item.video_id ? " vpar-ul-li-active" : ""
                    }`}
                    onClick={() => this.switchVideo(item, "single")}
                    key={item.video_id}
                  >
                    <img
                      src={item.surface}
                      alt="图片"
                      className="vparu-li-img"
                    />
                    <div className="vparu-li-title">
                      <div className="vparul-title-item1">
                        {item.video_name}
                      </div>
                      <div className="vparul-title-item2">
                        {item.video_intro}
                      </div>
                    </div>
                  </li>
                ))}
                {/* <li className="vpar-ul-li">
                  <img
                    src={require("../../image/analysis.png")}
                    alt="图片"
                    className="vparu-li-img"
                  />
                  <div className="vparu-li-title">
                    <div className="vparul-title-item1">这是一个标题</div>
                    <div className="vparul-title-item2">这是副标题</div>
                  </div>
                </li> */}
              </ul>
            </div>
          </div>
        </div>
        <p className="video-play-introduce">内容简介：{introduce}</p>
      </div>
    );
  }
}
