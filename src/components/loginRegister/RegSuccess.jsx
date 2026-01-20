import React, { Component } from "react";
import { history } from "../../App";
import "../../style/regSuccess";

class regSuccess extends Component {
  constructor(props) {
    super(props);
    this.state = {
      gCount: 6,
      goTimer: null,
      info: {
        name: "",
        tel: ""
      }
    };
  }

  componentDidMount() {
    this.setState({
      info: this.props.props
    });
    this.state.goTimer = setInterval(() => {
      if (this.state.gCount === 1) {
        this.goLogin();
        clearInterval(this.state.goTimer);
      } else {
        this.setState({
          gCount: --this.state.gCount
        });
      }
    }, 1000);
  }

  componentWillUnmount() {
    clearInterval(this.state.goTimer);
  }

  // 返回注册前页面(目前是回到当前页)
  goLogin = () => {
    history.push("/login");
  };

  render() {
    const { info, gCount } = this.state;
    return (
      <div className="res-success">
        <div className="icon">
          <img
            src={require("../../image/registration_success.png")}
            alt=""
            className="icon-item1"
          />
          <span className="icon-item2">注册成功!</span>
        </div>
        <div className="info">
          <div className="info-item1 clear">
            <div className="name fl">
              <span className="name-item1">用户名:</span>
              <span className="name-item2">{info.name ? info.name : ""}</span>
            </div>
            <div className="tel fr">
              <span className="tel-item1">手机号:</span>
              <span className="tel-item2">{info.tel ? info.tel : ""}</span>
            </div>
          </div>
          <div className="info-item2">
            <span className="email-title">绑定邮箱:</span>
            <span className="email-txt">前去绑定邮箱 &gt;</span>
          </div>
        </div>
        <div onClick={this.goLogin} className="back linear-gradient-btn-hover">
          返回注册前页面
        </div>
        <div className="go">{gCount}秒跳转到注册前页面</div>
      </div>
    );
  }
}

export default regSuccess;
