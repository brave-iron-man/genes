import React, { Component } from "react";
import { Modal } from "antd";
import { IconFontSymbol, IconFont } from "../../common/IconFontComponent";
import "../../../style/yunbei.less";
const yunbeiImg = require("../../../image/not_signed.png");
const yunbeiImg1 = require("../../../image/sign_in.png");

class SigninModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: true
    };
  }

  handleOk = e => {
    this.setState({
      visible: false
    });
  };

  handleCancel = e => {
    this.setState({
      visible: false
    });
  };

  render() {
    const modalTitle = (
      <div className="top-title">
        <span>
          <IconFontSymbol
            icon="icon-left_decoration"
            style={{ fontSize: 25 }}
          />
        </span>
        <span>签到得云贝</span>
        <span>
          <IconFontSymbol
            icon="icon-right_decoration"
            style={{ fontSize: 25 }}
          />
        </span>
      </div>
    );

    return (
      <Modal
        title={modalTitle}
        visible={this.state.visible}
        onOk={this.handleOk}
        onCancel={this.handleCancel}
        footer={null}
        width={760}
        wrapClassName="yunbei-modal-container"
      >
        <div className="modal-content-container">
          <div className="top-container">
            <div className="tips">
              <div>签到成功！恭喜获得10个云贝</div>
              <div>
                <span>我的云贝</span>
                <span>400</span>
              </div>
            </div>
            <div className="image-container">
              <div className="all-image">
                <div className="old">+5</div>
                <div>
                  <img src={yunbeiImg1} />
                  <span className="arrow_right"></span>
                  <span className="arrow_right right"></span>
                </div>
                <div className="old">第一天</div>
              </div>
              <div className="all-image">
                <div className="old">+5</div>
                <div>
                  <img src={yunbeiImg1} />
                  <span className="arrow_right"></span>
                  <span className="arrow_right right"></span>
                </div>
                <div className="old">第二天</div>
              </div>
              <div className="all-image">
                <div className="old">+5</div>
                <div>
                  <img src={yunbeiImg1} />
                  <span className="arrow_right"></span>
                  <span className="arrow_right right"></span>
                </div>
                <div className="old">第三天</div>
              </div>
              <div className="all-image">
                <div>+5</div>
                <div>
                  <img src={yunbeiImg} />
                  <span className="arrow_right"></span>
                  <span className="arrow_right right"></span>
                </div>
                <div>第四天</div>
              </div>
              <div className="all-image">
                <div className="red">+15</div>
                <div>
                  <img src={yunbeiImg} />
                  <span className="arrow_right"></span>
                  <span className="arrow_right right"></span>
                </div>
                <div>第五天</div>
              </div>
              <div className="all-image">
                <div>+5</div>
                <div>
                  <img src={yunbeiImg} />
                  <span className="arrow_right"></span>
                  <span className="arrow_right right"></span>
                </div>
                <div>第六天</div>
              </div>
              <div className="all-image">
                <div className="red">+25</div>
                <div>
                  <img src={yunbeiImg} />
                </div>
                <div>第七天</div>
              </div>
            </div>
          </div>
          <div className="middle-title top-title">
            <span>
              <IconFontSymbol
                icon="icon-left_decoration"
                style={{ fontSize: 25 }}
              />
            </span>
            <span>做任务赚云贝</span>
            <span>
              <IconFontSymbol
                icon="icon-right_decoration"
                style={{ fontSize: 25 }}
              />
            </span>
          </div>
          <div className="bottom-container">
            <div className="all-task">
              <div className="left-img">
                <div className="image">
                  <IconFont icon="icon-youxiang" style={{ fontSize: "20px" }} />
                </div>
                <div className="image-right">
                  <div>绑定邮箱</div>
                  <div>+10 云贝</div>
                </div>
              </div>
              <div className="right-button">去绑定</div>
            </div>
            <div className="all-task">
              <div className="left-img">
                <div className="image old-background">
                  <IconFont
                    icon="icon-wechat_white"
                    style={{ fontSize: "20px" }}
                  />
                </div>
                <div className="image-right">
                  <div>绑定微信</div>
                  <div className="old-color">+10 云贝</div>
                </div>
              </div>
              <div className="old-right-button">已完成</div>
            </div>
            <div className="all-task">
              <div className="left-img">
                <div className="image">
                  <IconFont icon="icon-invite" style={{ fontSize: "20px" }} />
                </div>
                <div className="image-right">
                  <div>邀请好友，多邀多得</div>
                  <div>+10 云贝</div>
                </div>
              </div>
              <div className="right-button">去绑定</div>
            </div>
          </div>
        </div>
      </Modal>
    );
  }
}

export default SigninModal;
