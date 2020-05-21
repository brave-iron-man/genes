import React, { PureComponent, Component } from "react";
import { message, Icon, Collapse } from "antd";
import { IconFont } from "../common/IconFontComponent";
import HomeNav from "../../components/home/HomeNav";
import "../../style/videoPlay";

const { Panel } = Collapse;
export default class videoPlay extends Component {
  state = { visible: true };

  showDrawer = () => {
    this.setState({
      visible: true
    });
  };
  onClose = () => {
    this.setState({
      visible: false
    });
  };
  render() {
    return (
      <div className="video-play">
        <HomeNav class="class-home" isClassroom={true} />
        <div className="video-play-empty"></div>
        <div className="video-play-area">
          <div className="vp-area-left">
            <div className="vpa-left-top"></div>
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

          <div className="vp-area-right">
            <span className="vpa-right-fold">
              <IconFont icon="icon-unfold" iconClass="vpar-fold-btn" />
              <Icon type="right" className="vpar-fold-row" />
            </span>
            <span className="vpa-right-title" onClick={this.showDrawer}>
              dafdas
            </span>
            <div className="vpa-right-collapse">
              <Collapse
                bordered={false}
                expandIconPosition="right"
                className="vpar-collapse-main"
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
              </Collapse>
            </div>
            {/* <ul className="vpa-right-ul">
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
            </ul> */}
          </div>
        </div>
        <p className="video-play-introduce">
          内容简介：派森诺-基于QIIME2平台的全新分析流程，派森诺-基于QIIME2平台的全新分析流程，派森诺-基于QIIME2平台的全新分析流程，派森诺-基于QIIME2平台的全新分析流程，派森诺-基于QIIME2平台的全新分析流程，派森诺-基于QIIME2平台的全新分析流程，派森诺-基于QIIME2平台的全新分析流程，派森诺-基于QIIME2平台的全新分析流程，
        </p>
      </div>
    );
  }
}
