import React, { Component } from "react";
import HeaderNavBar from "@/components/common/HeaderNavBar";
import Login from "../components/loginRegister/Login";
import "../style/loginRegister";

class LoginContainer extends Component {
  render() {
    return (
      <div className="login-container">
        <HeaderNavBar
          background="transparent"
          menuVisible={false}
          width="80%"
        />
        <div className="login-center">
          <div className="login-bg1"></div>
          <div className="login-style">
            <Login props={this.props} />
          </div>
        </div>
      </div>
    );
  }
}

export default LoginContainer;
