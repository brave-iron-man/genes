import React, { Component } from "react";
import { Carousel } from "antd";
import HeaderNavBar from "@/components/common/HeaderNavBar";
import RetrievePassword from "../components/loginRegister/RetrievePassword";
import UpdateSuccess from "../components/loginRegister/UpdateSuccess";
import "../style/retrievePasswordContainer";
export default class RetrievePasswordContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {
      update: false
    };
  }

  filterFn = () => {
    this.setState({
      update: true
    });
  };
  render() {
    const { update } = this.state;
    return (
      <div className="retrieve-password-box">
        <HeaderNavBar
          background="transparent"
          menuVisible={false}
          width="80%"
        />
        <div className="retrieve-password-module">
          <Carousel dots={false} autoplay>
            <div className="login-bg1"></div>
            <div className="login-bg2"></div>
          </Carousel>
          <div className="retrieve-style">
            <RetrievePassword filter={this.filterFn} />
          </div>
        </div>
        <div className={`update-success-bg${update ? " show" : ""}`}></div>
        <div className={`update-success-box${update ? " show" : ""}`}>
          {update ? <UpdateSuccess /> : ""}
        </div>
      </div>
    );
  }
}
