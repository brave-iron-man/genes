import React, { PureComponent, Component } from "react";
import { message, Icon, Collapse } from "antd";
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
  // source:
  //   '{"HD":"http://common.qupai.me/player/qupai.mp4","SD":"http://common.qupai.me/player/qupai.mp4"}',
  // source: "//player.alicdn.com/video/aliyunmedia.mp4",
  // source:
  //   "https://outin-d76c5b3b9e3111ea8a4100163e1c35d5.oss-cn-shanghai.aliyuncs.com/sv/4f163475-1724a8fc903/4f163475-1724a8fc903.mp4?Expires=1590647283&OSSAccessKeyId=LTAIwkKSLcUfI2u4&Signature=EX2aXNAxmEGIIEKgE%2F2apHB7KvM%3D",
  // source:
  //   "https://vdept.bdstatic.com/36656d616441747259614d506968466a/367a4c72596a6734/46e223aa1be1163874a08e778921ccdb4835b4f160dbb09ab02f95b512aff865888a30937e5764f86e4e8fa85ffd623134b40a244d3538752666cc7dede84cd1.mp4?auth_key=1590661334-0-0-091c9731e0ba240cd09b9ce34c8ab016",
  width: "100%",
  height: "100%",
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

export default class videoPlay extends Component {
  state = {
    show: true, // 推荐右侧显示隐藏
    instance: null, // 视频插件实例
    title: "", // 标题
    introduce: "", // 介绍
    recommend: [], // 推荐列表
    video_id: "", // 视频id
    collect_tag: true, // 是否收藏
    play_url: "" // 播放链接
  };
  componentDidMount() {
    this.videoList();
    // const { state } = this.props.location;

    if (sessionStorage.getItem("videoData")) {
      let videoData = JSON.parse(sessionStorage.getItem("videoData"));
      this.setState({
        play_url: videoData && videoData.play_url,
        video_id: videoData && videoData.video_id,
        title: videoData && videoData.video_name,
        introduce: videoData && videoData.video_intro,
        collect_tag: JSON.parse(sessionStorage.getItem("collect_tag"))
      });
    }
    // else {
    // if (state) {
    //   sessionStorage.setItem("videoData", JSON.stringify(state));
    //   sessionStorage.setItem("status", false);
    //   this.setState({
    //     video_id: state.video_id,
    //     title: state.video_name,
    //     introduce: state.video_intro
    //   });
    // }
    // if (state) {
    //   this.timesFn(state.video_id);
    //   this.colStatus(state.video_id);
    // }
    // }

    $(document).bind("click", e => {
      console.log($(e.target).hasClass("outter"));
      console.log($(e.target).hasClass("prism-play-btn"));
      console.log(JSON.parse(localStorage.getItem("status")));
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
    sessionStorage.removeItem("videoData");
    sessionStorage.removeItem("collect_tag");
  }

  collapseFn = () => {
    let { show } = this.state;
    // this.state.instance.loadByUrl(
    //   "https://outin-d76c5b3b9e3111ea8a4100163e1c35d5.oss-cn-shanghai.aliyuncs.com/sv/4f163475-1724a8fc903/4f163475-1724a8fc903.mp4?Expires=1590647283&OSSAccessKeyId=LTAIwkKSLcUfI2u4&Signature=EX2aXNAxmEGIIEKgE%2F2apHB7KvM%3D"
    // );
    // if (show) {
    //   this.state.instance.pause();
    // } else {
    //   this.state.instance.play();
    // }
    this.setState({
      show: show ? false : true
    });
  };

  // 切换视频
  switchVideo = (params, index) => {
    history.replace({
      pathname: `/cloudClassroom/video/single/${params.video_id}/${index}`
    });
    this.setState({
      play_url: params.play_url,
      video_id: params.video_id,
      title: params.video_name,
      introduce: params.video_intro
    });
    sessionStorage.setItem("status", false);
    sessionStorage.setItem("videoData", JSON.stringify(params));
    this.state.instance.loadByUrl(params.play_url);
    this.timesFn(params.video_id);
    this.colStatus(params.video_id);
  };

  // 视频列表当推荐用
  videoList = () => {
    const { params } = this.props.match;
    handleFetchGet(api.video_list)
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            recommend: data.video_list.slice(0, 10)
          });
          if (!sessionStorage.getItem("videoData")) {
            if (data.video_list[params.index].video_id === params.id) {
              this.setState({
                play_url: data.video_list[params.index].play_url,
                video_id: data.video_list[params.index].video_id,
                title: data.video_list[params.index].video_name,
                introduce: data.video_list[params.index].video_intro
              });
              this.timesFn(params.video_id);
              this.colStatus(params.video_id);
              sessionStorage.setItem("status", false);
              sessionStorage.setItem(
                "videoData",
                JSON.stringify(data.video_list[params.index])
              );
            } else {
              data.video_list.forEach((item, index) => {
                if (item.video_id === params.id) {
                  this.setState({
                    play_url: data.video_list[params.index].play_url,
                    video_id: data.video_list[params.index].video_id,
                    title: data.video_list[params.index].video_name,
                    introduce: data.video_list[params.index].video_intro
                  });
                  this.timesFn(item.video_id);
                  this.colStatus(item.video_id);
                  sessionStorage.setItem("status", false);
                  sessionStorage.setItem("videoData", JSON.stringify(item));
                }
              });
              if (!sessionStorage.getItem("videoData")) {
                console.log(11);
                history.push("/sportContainer");
              }
            }
          }
        } else {
          console.log(22);
          history.push("/sportContainer");
        }
      })
      .catch(err => {
        console.log(33);
        history.push("/sportContainer");
      });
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
          this.setState({
            collect_tag: data.collect_tag
          });
          sessionStorage.setItem("collect_tag", data.collect_tag);
        }
      })
      .catch(err => {});
  };

  // 收藏、取消
  collectionsFn = () => {
    let { collect_tag, video_id } = this.state;
    handleFetchPostJson(api.collections, {
      video_id,
      tag: collect_tag ? false : true
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            collect_tag: collect_tag ? false : true
          });
          sessionStorage.setItem("collect_tag", collect_tag ? false : true);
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
      play_url
    } = this.state;
    // const { state } = this.props.location;
    return (
      <div className="video-play">
        <HomeNav class="class-home" isClassroom={true} />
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
                    console.log(instance);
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
                onClick={this.collectionsFn}
              >
                <IconFont
                  icon={`${collect_tag ? "icon-lovetaoxin" : "icon-love"}`}
                  iconClass={`vpalb-collection-item1${
                    collect_tag ? "" : " vpalb-collection-item1-active"
                  }`}
                />
                <span className="vpalb-collection-item2">
                  {collect_tag ? "收藏" : "已收藏"}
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
              {/* {state
                ? state.is_special
                  ? state.special_class
                  : " 相关推荐"
                : ""} */}
              相关推荐
            </div>
            <div className="vpa-right-collapse hide">
              {/* <div
              className={`vpa-right-collapse${
                state && state.is_special ? "" : " hide"
              }`}
            > */}
              {/* <div
              className={`vpa-right-collapse${
                show ? "" : " vpa-right-collapse-opacity"
              }`}
            > */}
              <Collapse
                bordered={false}
                expandIconPosition="right"
                className={`vpar-collapse-main${
                  show ? "" : " vpar-collapse-main-left"
                }`}
              >
                <Panel
                  header={
                    <span className="vparc-main-title">
                      <span className="vparcm-title-item1">第一章节</span>
                      <span className="vparcm-title-item2">图表绘制</span>
                    </span>
                  }
                  key="1"
                >
                  <ul className="vpar-collapse-ul">
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                    <li>
                      <Collapse
                        bordered={false}
                        className="vparcu-li-submain"
                        expandIcon={({ isActive }) => (
                          <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                        )}
                      >
                        <Panel
                          header={
                            <span className="vparcul-submain-title">
                              1.1序列处理分析
                            </span>
                          }
                          key="11"
                        >
                          <ul className="vpar-collapse-ul">
                            <li className="vparc-ul-li">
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
                                  课时1:
                                </span>
                                <span className="vparcul-title-item3">
                                  如何快速绘制图表？
                                </span>
                              </div>
                              <div className="vparcu-li-time">12:32</div>
                            </li>
                          </ul>
                        </Panel>
                      </Collapse>
                    </li>
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                  </ul>
                </Panel>
                <Panel
                  header={
                    <span className="vparc-main-title">
                      <span className="vparcm-title-item1">第一章节</span>
                      <span className="vparcm-title-item2">图表绘制</span>
                    </span>
                  }
                  key="2"
                >
                  <ul className="vpar-collapse-ul">
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                    <li>
                      <Collapse
                        bordered={false}
                        className="vparcu-li-submain"
                        expandIcon={({ isActive }) => (
                          <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                        )}
                      >
                        <Panel
                          header={
                            <span className="vparcul-submain-title">
                              1.1序列处理分析
                            </span>
                          }
                          key="11"
                        >
                          <ul className="vpar-collapse-ul">
                            <li className="vparc-ul-li">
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
                                  课时1:
                                </span>
                                <span className="vparcul-title-item3">
                                  如何快速绘制图表？
                                </span>
                              </div>
                              <div className="vparcu-li-time">12:32</div>
                            </li>
                          </ul>
                        </Panel>
                      </Collapse>
                    </li>
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                  </ul>
                </Panel>
                <Panel
                  header={
                    <span className="vparc-main-title">
                      <span className="vparcm-title-item1">第一章节</span>
                      <span className="vparcm-title-item2">图表绘制</span>
                    </span>
                  }
                  key="3"
                >
                  <ul className="vpar-collapse-ul">
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                    <li>
                      <Collapse
                        bordered={false}
                        className="vparcu-li-submain"
                        expandIcon={({ isActive }) => (
                          <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                        )}
                      >
                        <Panel
                          header={
                            <span className="vparcul-submain-title">
                              1.1序列处理分析
                            </span>
                          }
                          key="11"
                        >
                          <ul className="vpar-collapse-ul">
                            <li className="vparc-ul-li">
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
                                  课时1:
                                </span>
                                <span className="vparcul-title-item3">
                                  如何快速绘制图表？
                                </span>
                              </div>
                              <div className="vparcu-li-time">12:32</div>
                            </li>
                          </ul>
                        </Panel>
                      </Collapse>
                    </li>
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                  </ul>
                </Panel>
                <Panel
                  header={
                    <span className="vparc-main-title">
                      <span className="vparcm-title-item1">第一章节</span>
                      <span className="vparcm-title-item2">图表绘制</span>
                    </span>
                  }
                  key="4"
                >
                  <ul className="vpar-collapse-ul">
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                    <li>
                      <Collapse
                        bordered={false}
                        className="vparcu-li-submain"
                        expandIcon={({ isActive }) => (
                          <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                        )}
                      >
                        <Panel
                          header={
                            <span className="vparcul-submain-title">
                              1.1序列处理分析
                            </span>
                          }
                          key="11"
                        >
                          <ul className="vpar-collapse-ul">
                            <li className="vparc-ul-li">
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
                                  课时1:
                                </span>
                                <span className="vparcul-title-item3">
                                  如何快速绘制图表？
                                </span>
                              </div>
                              <div className="vparcu-li-time">12:32</div>
                            </li>
                          </ul>
                        </Panel>
                      </Collapse>
                    </li>
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                  </ul>
                </Panel>
                <Panel
                  header={
                    <span className="vparc-main-title">
                      <span className="vparcm-title-item1">第一章节</span>
                      <span className="vparcm-title-item2">图表绘制</span>
                    </span>
                  }
                  key="5"
                >
                  <ul className="vpar-collapse-ul">
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                    <li>
                      <Collapse
                        bordered={false}
                        className="vparcu-li-submain"
                        expandIcon={({ isActive }) => (
                          <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                        )}
                      >
                        <Panel
                          header={
                            <span className="vparcul-submain-title">
                              1.1序列处理分析
                            </span>
                          }
                          key="11"
                        >
                          <ul className="vpar-collapse-ul">
                            <li className="vparc-ul-li">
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
                                  课时1:
                                </span>
                                <span className="vparcul-title-item3">
                                  如何快速绘制图表？
                                </span>
                              </div>
                              <div className="vparcu-li-time">12:32</div>
                            </li>
                          </ul>
                        </Panel>
                      </Collapse>
                    </li>
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                  </ul>
                </Panel>
                <Panel
                  header={
                    <span className="vparc-main-title">
                      <span className="vparcm-title-item1">第一章节</span>
                      <span className="vparcm-title-item2">图表绘制</span>
                    </span>
                  }
                  key="6"
                >
                  <ul className="vpar-collapse-ul">
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                    <li>
                      <Collapse
                        bordered={false}
                        className="vparcu-li-submain"
                        expandIcon={({ isActive }) => (
                          <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                        )}
                      >
                        <Panel
                          header={
                            <span className="vparcul-submain-title">
                              1.1序列处理分析
                            </span>
                          }
                          key="11"
                        >
                          <ul className="vpar-collapse-ul">
                            <li className="vparc-ul-li">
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
                                  课时1:
                                </span>
                                <span className="vparcul-title-item3">
                                  如何快速绘制图表？
                                </span>
                              </div>
                              <div className="vparcu-li-time">12:32</div>
                            </li>
                          </ul>
                        </Panel>
                      </Collapse>
                    </li>
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                  </ul>
                </Panel>
                <Panel
                  header={
                    <span className="vparc-main-title">
                      <span className="vparcm-title-item1">第一章节</span>
                      <span className="vparcm-title-item2">图表绘制</span>
                    </span>
                  }
                  key="7"
                >
                  <ul className="vpar-collapse-ul">
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                    <li>
                      <Collapse
                        bordered={false}
                        className="vparcu-li-submain"
                        expandIcon={({ isActive }) => (
                          <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                        )}
                      >
                        <Panel
                          header={
                            <span className="vparcul-submain-title">
                              1.1序列处理分析
                            </span>
                          }
                          key="11"
                        >
                          <ul className="vpar-collapse-ul">
                            <li className="vparc-ul-li">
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
                                  课时1:
                                </span>
                                <span className="vparcul-title-item3">
                                  如何快速绘制图表？
                                </span>
                              </div>
                              <div className="vparcu-li-time">12:32</div>
                            </li>
                          </ul>
                        </Panel>
                      </Collapse>
                    </li>
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                  </ul>
                </Panel>
                <Panel
                  header={
                    <span className="vparc-main-title">
                      <span className="vparcm-title-item1">第一章节</span>
                      <span className="vparcm-title-item2">图表绘制</span>
                    </span>
                  }
                  key="8"
                >
                  <ul className="vpar-collapse-ul">
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                    <li>
                      <Collapse
                        bordered={false}
                        className="vparcu-li-submain"
                        expandIcon={({ isActive }) => (
                          <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                        )}
                      >
                        <Panel
                          header={
                            <span className="vparcul-submain-title">
                              1.1序列处理分析
                            </span>
                          }
                          key="11"
                        >
                          <ul className="vpar-collapse-ul">
                            <li className="vparc-ul-li">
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
                                  课时1:
                                </span>
                                <span className="vparcul-title-item3">
                                  如何快速绘制图表？
                                </span>
                              </div>
                              <div className="vparcu-li-time">12:32</div>
                            </li>
                          </ul>
                        </Panel>
                      </Collapse>
                    </li>
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                  </ul>
                </Panel>
                <Panel
                  header={
                    <span className="vparc-main-title">
                      <span className="vparcm-title-item1">第一章节</span>
                      <span className="vparcm-title-item2">图表绘制</span>
                    </span>
                  }
                  key="9"
                >
                  <ul className="vpar-collapse-ul">
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                    <li>
                      <Collapse
                        bordered={false}
                        className="vparcu-li-submain"
                        expandIcon={({ isActive }) => (
                          <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                        )}
                      >
                        <Panel
                          header={
                            <span className="vparcul-submain-title">
                              1.1序列处理分析
                            </span>
                          }
                          key="11"
                        >
                          <ul className="vpar-collapse-ul">
                            <li className="vparc-ul-li">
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
                                  课时1:
                                </span>
                                <span className="vparcul-title-item3">
                                  如何快速绘制图表？
                                </span>
                              </div>
                              <div className="vparcu-li-time">12:32</div>
                            </li>
                          </ul>
                        </Panel>
                      </Collapse>
                    </li>
                    <li className="vparc-ul-li">
                      <div className="vparcu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            marginRight: 5
                          }}
                          className="vparcul-title-item1"
                        />
                        <span className="vparcul-title-item2">课时1:</span>
                        <span className="vparcul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="vparcu-li-time">12:32</div>
                    </li>
                  </ul>
                </Panel>
              </Collapse>
            </div>
            <div className="vpa-right-ul-wrap">
              {/* <div
              className={`vpa-right-ul-wrap${
                state && state.is_special ? " hide" : ""
              }`}
            > */}
              <ul className={`vpa-right-ul${show ? "" : " vpa-right-ul-left"}`}>
                {recommend.map((item, index) => (
                  <li
                    className="vpar-ul-li"
                    onClick={() => this.switchVideo(item, index)}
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
