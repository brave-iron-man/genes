import React, { Component } from "react";
const yunbeiImg = require("../../../image/not_signed.png");

class YunbeiCountContainer extends Component {
  render() {
    return (
      <div className="yunbei-count-container">
        <img src={yunbeiImg} />
        <span>{this.props.yunbei_count}</span>
      </div>
    );
  }
}

export default YunbeiCountContainer;
