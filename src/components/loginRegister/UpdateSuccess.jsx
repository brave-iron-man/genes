import React, { Component } from "react";
import { history } from "../../App";
import "../../style/updateSuccess";
export default class UpdateSuccess extends Component {
  constructor(props) {
    super(props);
    this.state = {
      uCount: 5,
      uTimer: null
    };
  }
  componentDidMount() {
    clearInterval(this.state.uTimer);
    this.state.uTimer = setInterval(() => {
      if (this.state.uCount == 1) {
        this.goLogin();
        clearInterval(this.state.uTimer);
      } else {
        this.setState({
          uCount: --this.state.uCount
        });
      }
    }, 1000);
  }
  componentWillUnmount() {
    clearInterval(this.state.uTimer);
  }
  goLogin = () => {
    history.push({
      pathname: "/login",
      state: {
        login: "login"
      }
    });
  };
  render() {
    return (
      <div className="update-box">
        <div className="update">
          <img src="../../image/change_password.png" alt="" className="icon" />
          <div className="txt">密码修改成功</div>
          <div className="time">{this.state.uCount + "秒后将跳转."}</div>
          <div
            onClick={this.goLogin}
            className="back linear-gradient-btn-hover"
          >
            立即登录
          </div>
        </div>
      </div>
    );
  }
}
