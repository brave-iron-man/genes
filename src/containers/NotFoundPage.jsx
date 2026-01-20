import React, { Component } from "react";
import { history } from "../App";
import "../style/notFound";

export default class SportContainer extends Component {
  goHome = () => {
    // history.push("/home");
    window.open("/home", "_self");
  };

  render() {
    return (
      <div className="not-found">
        <div className="left-box">
          <div className="left">
            <div className="left-item1">未找到您要的页面！</div>
            <div onClick={this.goHome} className="left-item2">
              返回首页
            </div>
          </div>
        </div>
        <img src={require("../image/404.png")} alt="" className="right" />
      </div>
    );
  }
}
