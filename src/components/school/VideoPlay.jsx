import React, { PureComponent, Component } from "react";
import { message, Icon, Collapse } from "antd";
import Player from "aliplayer-react";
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
    show: true,
    instance: null,
    title: "",
    introduce: ""
  };
  componentDidMount() {
    this.timesFn();
    const { state } = this.props.location;
    this.setState({
      title: state && state.video_name,
      introduce: state && state.video_intro
    });
  }
  componentWillUnmount() {}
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

  // 记录播放次数
  timesFn = () => {
    const { state } = this.props.location;
    if (!state || !state.video_id) return;
    handleFetchPostJson(api.times, {
      video_id: state.video_id
    })
      .then(res => {})
      .catch(err => {});
  };

  render() {
    const { show, title, introduce } = this.state;
    const { state } = this.props.location;
    return (
      <div className="video-play">
        <HomeNav class="class-home" isClassroom={true} />
        <div className="video-play-empty"></div>
        <div className="video-play-area">
          <div className={`vp-area-left${show ? "" : " vp-area-left-center"}`}>
            <div className="vpa-left-top">{title}</div>
            <div className="vpa-left-center" id="vpa-left-center">
              <Player
                config={{
                  ...config,
                  // cover: state.surface,
                  source: state.play_url
                }}
                onGetInstance={instance => {
                  console.log(instance);
                  this.setState({ instance });
                }}
              />
            </div>
            <div className="vpa-left-bottom">
              <span className="vpal-bottom-collection">
                <IconFont
                  icon="icon-lovetaoxin"
                  iconClass="vpalb-collection-item1"
                />
                <span className="vpalb-collection-item2">收藏</span>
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
              {state
                ? state.is_special
                  ? state.special_class
                  : " 相关推荐"
                : ""}
            </div>
            <div
              className={`vpa-right-collapse${
                state && state.is_special ? "" : " hide"
              }`}
            >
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
            <div
              className={`vpa-right-ul-wrap${
                state && state.is_special ? " hide" : ""
              }`}
            >
              <ul className={`vpa-right-ul${show ? "" : " vpa-right-ul-left"}`}>
                <li className="vpar-ul-li">
                  <img
                    src={require("../../image/analysis.png")}
                    alt="图片"
                    className="vparu-li-img"
                  />
                  <div className="vparu-li-title">
                    <div className="vparul-title-item1">这是一个标题</div>
                    <div className="vparul-title-item2">这是副标题</div>
                  </div>
                </li>
                <li className="vpar-ul-li">
                  <img
                    src={require("../../image/analysis.png")}
                    alt="图片"
                    className="vparu-li-img"
                  />
                  <div className="vparu-li-title">
                    <div className="vparul-title-item1">这是一个标题</div>
                    <div className="vparul-title-item2">这是副标题</div>
                  </div>
                </li>
                <li className="vpar-ul-li">
                  <img
                    src={require("../../image/analysis.png")}
                    alt="图片"
                    className="vparu-li-img"
                  />
                  <div className="vparu-li-title">
                    <div className="vparul-title-item1">这是一个标题</div>
                    <div className="vparul-title-item2">这是副标题</div>
                  </div>
                </li>
                <li className="vpar-ul-li">
                  <img
                    src={require("../../image/analysis.png")}
                    alt="图片"
                    className="vparu-li-img"
                  />
                  <div className="vparu-li-title">
                    <div className="vparul-title-item1">这是一个标题</div>
                    <div className="vparul-title-item2">这是副标题</div>
                  </div>
                </li>
                <li className="vpar-ul-li">
                  <img
                    src={require("../../image/analysis.png")}
                    alt="图片"
                    className="vparu-li-img"
                  />
                  <div className="vparu-li-title">
                    <div className="vparul-title-item1">这是一个标题</div>
                    <div className="vparul-title-item2">这是副标题</div>
                  </div>
                </li>
                <li className="vpar-ul-li">
                  <img
                    src={require("../../image/analysis.png")}
                    alt="图片"
                    className="vparu-li-img"
                  />
                  <div className="vparu-li-title">
                    <div className="vparul-title-item1">这是一个标题</div>
                    <div className="vparul-title-item2">这是副标题</div>
                  </div>
                </li>
                <li className="vpar-ul-li">
                  <img
                    src={require("../../image/analysis.png")}
                    alt="图片"
                    className="vparu-li-img"
                  />
                  <div className="vparu-li-title">
                    <div className="vparul-title-item1">这是一个标题</div>
                    <div className="vparul-title-item2">这是副标题</div>
                  </div>
                </li>
                <li className="vpar-ul-li">
                  <img
                    src={require("../../image/analysis.png")}
                    alt="图片"
                    className="vparu-li-img"
                  />
                  <div className="vparu-li-title">
                    <div className="vparul-title-item1">这是一个标题</div>
                    <div className="vparul-title-item2">这是副标题</div>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <p className="video-play-introduce">内容简介：{introduce}</p>
      </div>
    );
  }
}
