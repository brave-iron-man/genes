import React, { Component } from "react";
import LogResNav from "../components/loginRegister/LogResNav";
import RetrievePassword from "../components/loginRegister/RetrievePassword";
import UpdateSuccess from "../components/loginRegister/UpdateSuccess";
import "../style/retrievePasswordContainer";
export default class RetrievePasswordContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {
      update: false
    };
    this.filterFn = this.filterFn.bind(this);
  }

  filterFn() {
    this.setState({
      update: true
    });
  }
  render() {
    return (
      <div className="retrieve-password-box">
        <div>
          <LogResNav login="register" props={this.props} />
        </div>
        <div className="retrieve-password-bg"></div>
        <div className="retrieve-password-img"></div>
        <div className="retrieve-password-module">
          <RetrievePassword filter={this.filterFn} />
        </div>
        <div
          className={`update-success-bg${this.state.update ? " show" : ""}`}
        ></div>
        <div
          className={`update-success-box${this.state.update ? " show" : ""}`}
        >
          {this.state.update ? <UpdateSuccess /> : ""}
        </div>
      </div>
    );
  }
}
