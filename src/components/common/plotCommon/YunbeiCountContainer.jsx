import React, { Component } from "react";
import store from "../../../redux/config/Store";
const yunbeiImg = require("../../../image/not_signed.png");

class YunbeiCountContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {
      yunbei_count: 0
    };
  }
  componentDidMount() {
    let plot_list = store.getState().menuData.data,
      plot_type = window.location.pathname.split("/")[2];
    let yunbei_count = 0;
    plot_list.forEach(item => {
      if (item.plot_en_name === plot_type) {
        yunbei_count = item.yunbei;
      }
    });
    this.setState({
      yunbei_count: yunbei_count
    });
  }
  render() {
    return (
      <div className="yunbei-count-container">
        <img src={yunbeiImg} />
        <span>{this.state.yunbei_count}</span>
      </div>
    );
  }
}

export default YunbeiCountContainer;
