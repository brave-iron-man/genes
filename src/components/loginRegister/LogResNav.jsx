import React from "react";
import { Link } from "react-router-dom";
import { history } from "../../App";
import { IconFont } from "../common/IconFontComponent";
import InviteRewardComponent from "./../common/InviteRewardComponent";
import "../../style/logResNav";

class LogResNav extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      login: "login"
    };
  }

  componentDidMount() {
    this.setState({
      login: this.props.login
    });
  }

  goHome = () => {
    // history.push("/home");
    window.open("/home", "_self");
  };

  render() {
    const { login } = this.state;
    return (
      <div className="lr-nav">
        <div className="nav">
          <Link to="/home">
            <IconFont
              icon="icon-logo_white"
              style={{
                position: "relative",
                top: 4,
                color: "#fff",
                fontSize: 31
              }}
            />
          </Link>
          <div className="nav-item2" style={{ whiteSpace: "nowrap" }}>
            <InviteRewardComponent boxStyle={{ marginTop: -7 }} />
            <div className={login === "login" ? "show" : "hide"}>
              已有帐号？
              <Link to={{ pathname: "/login", state: { login: "login" } }}>
                <span className="login-btn">立即登录</span>
              </Link>
            </div>
            <div className={login === "register" ? "show" : "hide"}>
              没有帐号？
              <Link
                to={{ pathname: "/register", state: { login: "register" } }}
              >
                <span className="register-btn">立即注册</span>
              </Link>
            </div>
          </div>
        </div>
        <div className="border"></div>
      </div>
    );
  }
}

export default LogResNav;
