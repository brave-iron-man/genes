import React, { Component } from "react";
import LogResNav from "../components/loginRegister/LogResNav";
import Login from "../components/loginRegister/Login";
import "../style/loginRegister";

class LoginContainer extends Component {
  render() {
    return (
      <div className="login-container">
        <LogResNav login="register" props={this.props} />
        <div className="login-center">
          <div className="login-bg"></div>
          <Login props={this.props} />
        </div>
      </div>
    );
  }
}

export default LoginContainer;
