import React, { Component } from "react";
import store from "../../../redux/config/Store";
const yunbeiImg = require("../../../image/not_signed.png");

class YunbeiCountContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {
      yunbei_count: 0,
      activity_name: "",
      discounted: 0
    };
    this.timeOut = null;
  }
  componentDidMount() {
    this.timeOut = setTimeout(() => {
      let plot_list = store.getState().menuData.data || this.props.args.data,
        plot_type = window.location.pathname.split("/")[2];
      let yunbei_count = 0,
        activity_name,
        discounted;
      plot_list.forEach(item => {
        if (item.plot_en_name === plot_type) {
          yunbei_count = item.yunbei;
          activity_name =
            item.activity_name !== undefined ? item.activity_name : "";
          discounted = item.discounted !== 0 ? item.discounted : 0;
        }
      });
      this.setState({
        yunbei_count: yunbei_count,
        activity_name: activity_name,
        discounted: discounted
      });
    }, 150);
  }
  render() {
    const { yunbei_count, activity_name } = this.state;
    return (
      <div className="yunbei-count-container">
        {activity_name !== "" && yunbei_count !== 0 ? (
          <div>
            <span
              style={{
                fontWeight: "500",
                marginLeft: "10px",
                padding: "5px 8px",
                background: "#FFF2ED",
                color: "#FA6400",
                borderRadius: "5px"
              }}
            >
              {activity_name}
            </span>
          </div>
        ) : (
          <div>
            {yunbei_count == 0 ? null : (
              <div>
                <img src={yunbeiImg} />
                <span style={{ position: "relative", top: 3 }}>
                  {yunbei_count}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
}

export default YunbeiCountContainer;
