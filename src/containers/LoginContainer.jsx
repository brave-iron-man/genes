import React, { Component } from "react";
import { Carousel } from "antd";
import HeaderNavBar from "@/components/common/HeaderNavBar";
import Login from "../components/loginRegister/Login";
import "../style/loginRegister";

const imgList = ["../image/Passwordlogin.png", "../image/Messageslogin.png"];
const backgroundImage = "url(../image/Passwordlogin.png)";
class LoginContainer extends Component {
  render() {
    return (
      <div className="login-container">
        <HeaderNavBar
          type="home"
          background="transparent"
          menuVisible={false}
          width="80%"
        />
        <div className="login-center">
          <Carousel dots={false} autoplay>
            <div className="login-bg1"></div>
            <div className="login-bg2"></div>
          </Carousel>
          <div className="login-style">
            <Login props={this.props} />
          </div>
        </div>
        {/* <div className="login-bottom"></div> */}
      </div>
    );
  }
}

export default LoginContainer;
