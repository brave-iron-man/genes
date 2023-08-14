import React, { Component } from "react";
import { Icon } from "antd";
import "../../style/ownNotification";

class OwnNotification extends Component {
  constructor(props) {
    super(props);
    this.state = {
      timer: null
    };
  }

  componentDidMount() {
    if (this.props.notify) {
      this.timeFn();
    }
  }

  componentWillUnmount() {
    clearTimeout(this.state.timer);
  }

  //定时器
  timeFn = () => {
    // time：延迟时间默认是3s
    this.state.timer = setTimeout(
      () => {
        this.props.notify.notifyFn();
      },
      this.props.notify && this.props.notify.time
        ? this.props.notify.time
        : 3000
    );
  };

  render() {
    return (
      <div
        className={`own-notification-wrap${
          this.props.notify && this.props.notify.bg
            ? " own-notification-wrap--bg"
            : ""
        }`}
      >
        <div
          style={this.props.notify && this.props.notify.style}
          className={`own-notification ${
            this.props.notify && this.props.notify.position
              ? this.props.notify.position
              : ""
          }`}
        >
          <div className="own-notification-popup">
            <div className="own-notification-popup-left">
              <Icon
                type={`${
                  this.props.notify && this.props.notify.type === "success"
                    ? "check-circle"
                    : this.props.notify && this.props.notify.type === "fail"
                    ? "close-circle"
                    : this.props.notify.type === "warning"
                    ? "exclamation-circle"
                    : "sound"
                }`}
                className={`own-notification-popup-left-img ${
                  this.props.notify && this.props.notify.type
                    ? this.props.notify.type
                    : "info"
                }`}
              />
              <div className="own-notification-popup-left-txt">
                {this.props.notify && this.props.notify.txt}
              </div>
            </div>
            {/* 关闭按钮 */}
            <Icon
              type="close"
              onClick={this.props.notify.notifyFn}
              className={`own-notification-popup-right${
                this.props.notify && this.props.notify.close ? " show" : " hide"
              }`}
            />
          </div>
        </div>
      </div>
    );
  }
}

export default OwnNotification;
