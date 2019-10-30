import React, { Component } from "react";
import "../../../style/feedback";

export default class Feedback extends Component {
  render() {
    return (
      <div className="feedback">
        <div className="title">
          <div className="title-item1">
            <span className="title-granson1">消息中心</span>
            <span className="title-granson2">/</span>
            <span className="title-granson3">反馈</span>
          </div>
        </div>
        <div className="content">
          <div className="nodata">
            <img
              alt=""
              src={require("../../../image/feedback.png")}
              className="nodata-img"
            />
            <div className="nodata-txt">敬请期待</div>
          </div>
        </div>
      </div>
    );
  }
}
